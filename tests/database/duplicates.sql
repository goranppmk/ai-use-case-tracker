-- Operator only, disposable local build after setup, before verify.
begin;
do $$
declare
  author uuid;
  department uuid;
  fixture uuid;
begin
  select id, department_id into strict author, department from public.profiles order by id limit 1;
  insert into public.use_cases(user_id,title,problem,department_id,ai_tool,hours_saved_per_week)
    values(author,'Rollback','Rollback',department,'Other',0) returning id into fixture;
  if current_setting('tracker.duplicate', true) is null
     or current_setting('tracker.duplicate', true) = 'departments' then
    begin
      insert into public.departments values (department, 'Rollback');
      raise exception 'Department duplicate accepted';
    exception when unique_violation then
      if sqlerrm not like '%departments_pkey%' then raise; end if;
      perform set_config('tracker.proof', sqlstate, true);
    end;
  end if;
  if current_setting('tracker.duplicate', true) is null
     or current_setting('tracker.duplicate', true) = 'profiles' then
    begin
      insert into public.profiles select * from public.profiles where id=author;
      raise exception 'Profile duplicate accepted';
    exception when unique_violation then
      if sqlerrm not like '%profiles_pkey%' then raise; end if;
      perform set_config('tracker.proof', sqlstate, true);
    end;
  end if;
  if current_setting('tracker.duplicate', true) is null
     or current_setting('tracker.duplicate', true) = 'use_cases' then
    begin
      insert into public.use_cases select * from public.use_cases where id=fixture;
      raise exception 'Case duplicate accepted';
    exception when unique_violation then
      if sqlerrm not like '%use_cases_pkey%' then raise; end if;
      perform set_config('tracker.proof', sqlstate, true);
    end;
  end if;
end;
$$;
select current_setting('tracker.proof', true);
rollback;
