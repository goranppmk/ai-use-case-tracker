-- Run as the local operator before signup. Compare sorted output across builds.
with objects as (
  select oid, relname, relkind, relrowsecurity, relowner, relacl
  from pg_class where relnamespace = 'public'::regnamespace
  and relkind in ('r','v','m','f','p')
), clients(client) as (values ('anon'::text), ('authenticated')),
inventory(section, item, detail) as (
  select 'history', version, name from supabase_migrations.schema_migrations
  union all select 'initial', 'counts', json_build_array(
    (select count(*) from auth.users), (select count(*) from public.profiles),
    (select count(*) from public.use_cases))::text
  union all select 'department', id::text, name from public.departments
  union all select 'object', relname, concat_ws('/',relkind,relrowsecurity,relowner::regrole,relacl) from objects
  union all select 'column', table_name||'.'||column_name,
    concat_ws('/',ordinal_position,data_type,is_nullable,column_default)
    from information_schema.columns where table_schema='public'
  union all select 'constraint', conname, pg_get_constraintdef(oid)
    from pg_constraint where conrelid in (select oid from objects)
  union all select 'index', indexname, indexdef from pg_indexes where schemaname='public'
  union all select 'policy', tablename||'.'||policyname, concat_ws('/',permissive,roles,cmd,qual,with_check)
    from pg_policies where schemaname='public'
  union all select 'trigger', tgname, pg_get_triggerdef(oid)||' enabled='||tgenabled::text
    from pg_trigger where not tgisinternal and (tgrelid in (select oid from objects) or tgname='tracker_registration')
  union all select 'routine', p.oid::regprocedure::text,
    concat_ws('/',proowner::regrole,prosecdef,proconfig,proacl,
      has_function_privilege('anon',p.oid,'EXECUTE'),
      has_function_privilege('authenticated',p.oid,'EXECUTE'),
      case when proname in ('register_profile','guard_case','case_authors','current_user_id') then pg_get_functiondef(p.oid) end)
    from pg_proc p where pronamespace in ('public'::regnamespace,'tracker_private'::regnamespace)
  union all select 'schema', client||'.'||nspname,
    concat_ws('/',has_schema_privilege(client,oid,'USAGE'),has_schema_privilege(client,oid,'CREATE'))
    from clients cross join pg_namespace where nspname in ('public','tracker_private')
  union all select 'role', client||'.'||rolname, concat_ws('/',rolsuper,rolcanlogin,rolbypassrls,
    pg_has_role(client,oid,'MEMBER'),pg_has_role(client,oid,'USAGE'))
    from clients cross join pg_roles where rolname like 'tracker_%' or pg_has_role(client,oid,'MEMBER')
  union all select 'table grants', client||'.'||relname, privilege
    from clients cross join objects cross join unnest(array['SELECT','UPDATE','INSERT','DELETE','REFERENCES','TRIGGER','TRUNCATE','MAINTAIN']) privilege
    where has_table_privilege(client,oid,privilege)
  union all select 'column grants', client||'.'||relname||'.'||attname, privilege
    from clients cross join objects o join pg_attribute a on a.attrelid=o.oid
    cross join unnest(array['SELECT','UPDATE','INSERT','REFERENCES']) privilege
    where attnum>0 and not attisdropped and has_column_privilege(client,o.oid,attnum,privilege)
)
select * from inventory order by 1,2,3;
