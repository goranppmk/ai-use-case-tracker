begin;

create schema tracker_private;
revoke create on schema public from public, anon, authenticated;
revoke all on schema tracker_private from public, anon, authenticated;

create table public.departments (
  id uuid primary key,
  name text not null unique check (name ~ '[^[:space:]]')
);
insert into public.departments (id, name) values
  ('00000000-0000-4000-8000-000000000001', 'Production'),
  ('00000000-0000-4000-8000-000000000002', 'Quality'),
  ('00000000-0000-4000-8000-000000000003', 'Logistics'),
  ('00000000-0000-4000-8000-000000000004', 'Finance'),
  ('00000000-0000-4000-8000-000000000005', 'HR');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (full_name ~ '[^[:space:]]'),
  department_id uuid not null references public.departments(id),
  role text not null default 'employee' check (role in ('employee','manager')),
  created_at timestamptz not null default now()
);
create table public.use_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id),
  title text not null check (title ~ '[^[:space:]]'),
  problem text not null check (problem ~ '[^[:space:]]'),
  ai_tool text not null check (ai_tool in ('ChatGPT','Claude','Copilot','Gemini','Other')),
  department_id uuid not null references public.departments(id),
  hours_saved_per_week numeric not null
    check (hours_saved_per_week >= 0 and hours_saved_per_week < 'Infinity'::numeric),
  status text not null default 'Idea' check (status in ('Idea','Testing','In use','Rejected')),
  manager_comment text default null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_department on public.profiles(department_id);
create index cases_by_author on public.use_cases(user_id, created_at desc, id desc);
create index cases_department on public.use_cases(department_id);
create index cases_status on public.use_cases(status);

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.use_cases enable row level security;
revoke all on public.departments, public.profiles, public.use_cases
  from public, anon, authenticated, service_role;

-- Separate the two definer capabilities. Neither owner can log in or bypass RLS.
create role tracker_signup nologin noinherit nobypassrls;
create role tracker_lookup nologin noinherit nobypassrls;
grant tracker_signup, tracker_lookup to postgres;
grant usage on schema public to tracker_signup, tracker_lookup;
grant usage, create on schema tracker_private to tracker_signup, tracker_lookup;
grant insert (id, full_name, department_id) on public.profiles to tracker_signup;
create policy signup on public.profiles for insert to tracker_signup
  with check (role = 'employee');

create function tracker_private.register_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := new.raw_user_meta_data;
begin
  if jsonb_typeof(meta->'full_name') is distinct from 'string'
    or jsonb_typeof(meta->'department_id') is distinct from 'string'
    or (meta->>'department_id') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
  then
    raise exception 'Invalid registration details' using errcode = '22023';
  end if;
  -- Required text and department FK checks abort the entire signup on failure.
  insert into public.profiles(id, full_name, department_id)
    values (new.id, regexp_replace(meta->>'full_name', '^[[:space:]]+|[[:space:]]+$', '', 'g'),
            (meta->>'department_id')::uuid);
  return new;
end
$$;
revoke all on function tracker_private.register_profile() from public, anon, authenticated, service_role;
create trigger tracker_registration after insert on auth.users
  for each row execute function tracker_private.register_profile();
alter function tracker_private.register_profile() owner to tracker_signup;

-- Supabase postgres may use auth, but cannot delegate schema USAGE.
-- Keep the caller's identity separate from profile and case access.
do $$
begin
  if current_user <> 'postgres'
     or not has_schema_privilege(current_user, 'auth', 'USAGE')
     or not has_function_privilege(current_user, 'auth.uid()', 'EXECUTE')
  then raise exception 'Unexpected identity helper migration context'; end if;
end;
$$;

create function tracker_private.current_user_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select auth.uid()
$$;
revoke all on function tracker_private.current_user_id()
  from public, anon, authenticated, service_role, tracker_signup;
grant execute on function tracker_private.current_user_id() to tracker_lookup;

grant select (id, role, full_name) on public.profiles to tracker_lookup;
grant select (user_id) on public.use_cases to tracker_lookup;
create policy lookup_profiles on public.profiles for select to tracker_lookup using (true);
create policy lookup_cases on public.use_cases for select to tracker_lookup using (true);

create function tracker_private.case_authors() returns table(id uuid, full_name text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name from public.profiles p
  where exists (select from public.profiles m where m.id = tracker_private.current_user_id() and m.role = 'manager')
    and exists (select from public.use_cases c where c.user_id = p.id)
$$;
create function public.case_authors() returns table(id uuid, full_name text)
language sql stable security invoker set search_path = '' as $$
  select * from tracker_private.case_authors()
$$;
revoke all on function tracker_private.case_authors(), public.case_authors()
  from public, anon, authenticated, service_role;
grant usage on schema public, tracker_private to authenticated;
grant execute on function tracker_private.case_authors(), public.case_authors() to authenticated;
alter function tracker_private.case_authors() owner to tracker_lookup;
revoke create on schema tracker_private from tracker_signup, tracker_lookup;
revoke tracker_signup, tracker_lookup from postgres;

grant select on public.departments, public.profiles, public.use_cases to authenticated;
grant delete on public.use_cases to authenticated;
grant insert (title, problem, ai_tool, department_id, hours_saved_per_week),
      update (title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment)
  on public.use_cases to authenticated;

create policy departments_read on public.departments for select to authenticated
  using (auth.uid() is not null);
create policy profile_read on public.profiles for select to authenticated using (id = auth.uid());

-- Restrictive policy applies to all operations, including previously issued sessions.
create policy active_profile on public.use_cases as restrictive for all to authenticated
  using (exists (select from public.profiles where id = auth.uid()));
create policy case_read on public.use_cases for select to authenticated
  using (user_id = auth.uid() or exists (select from public.profiles where id = auth.uid() and role = 'manager'));
create policy case_insert on public.use_cases for insert to authenticated
  with check (user_id = auth.uid() and status = 'Idea' and manager_comment is null);
create policy case_delete on public.use_cases for delete to authenticated using (user_id = auth.uid());
-- PostgreSQL reuses USING as WITH CHECK when the latter is omitted.
create policy case_update on public.use_cases for update to authenticated
  using (user_id = auth.uid() or exists (select from public.profiles where id = auth.uid() and role = 'manager'));

create function tracker_private.guard_case() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_name = 'a_business' and old.user_id is distinct from auth.uid() then
    raise insufficient_privilege using message = 'Owner required';
  elsif tg_name = 'b_review' and not exists (
    select from public.profiles where id = auth.uid() and role = 'manager'
  ) then
    raise insufficient_privilege using message = 'Manager required';
  elsif tg_name = 'z_timestamp' then
    if (new.id, new.user_id, new.created_at) is distinct from (old.id, old.user_id, old.created_at) then
      raise insufficient_privilege using message = 'Immutable case fields';
    end if;
    new.updated_at := clock_timestamp();
  end if;
  return new;
end
$$;
revoke all on function tracker_private.guard_case() from public, anon, authenticated, service_role;
create trigger a_business before update of title, problem, ai_tool, department_id, hours_saved_per_week
  on public.use_cases for each row execute function tracker_private.guard_case();
create trigger b_review before update of status, manager_comment
  on public.use_cases for each row execute function tracker_private.guard_case();
create trigger z_timestamp before update on public.use_cases
  for each row execute function tracker_private.guard_case();

-- Abort publication if an inherited grant defeats the explicit restrictions.
do $$
declare
  client text;
  target regclass;
  col text;
begin
  foreach client in array array['anon','authenticated'] loop
    if has_schema_privilege(client,'public','CREATE')
      or has_schema_privilege(client,'tracker_private','CREATE')
      or pg_has_role(client,'tracker_signup','MEMBER')
      or pg_has_role(client,'tracker_lookup','MEMBER')
      or has_function_privilege(client,'tracker_private.register_profile()','EXECUTE')
      or has_function_privilege(client,'tracker_private.current_user_id()','EXECUTE')
      or has_function_privilege(client,'tracker_private.guard_case()','EXECUTE')
      or (client = 'anon' and (
        has_function_privilege(client,'public.case_authors()','EXECUTE')
        or has_function_privilege(client,'tracker_private.case_authors()','EXECUTE')))
    then raise exception 'Unexpected helper access for %', client; end if;

    foreach target in array array['public.departments'::regclass,'public.profiles'::regclass,
                                  'public.use_cases'::regclass] loop
      if has_table_privilege(client,target,'INSERT, UPDATE, TRUNCATE, TRIGGER, REFERENCES, MAINTAIN')
        or (client = 'anon' and has_any_column_privilege(client,target,'SELECT'))
        or ((client = 'anon' or target <> 'public.use_cases'::regclass) and (
          has_table_privilege(client,target,'DELETE')
          or has_any_column_privilege(client,target,'INSERT, UPDATE')))
        or has_any_column_privilege(client,target,'REFERENCES')
      then raise exception 'Unexpected table access for % on %',client,target; end if;
    end loop;
  end loop;
  foreach col in array array['id','user_id','created_at','updated_at','status','manager_comment'] loop
    if has_column_privilege('authenticated','public.use_cases',col,'INSERT')
       or (col not in ('status','manager_comment')
         and has_column_privilege('authenticated','public.use_cases',col,'UPDATE'))
    then raise exception 'Unexpected write grant on %',col; end if;
  end loop;
end;
$$;

commit;
