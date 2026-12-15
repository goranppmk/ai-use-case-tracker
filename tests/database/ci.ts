import { Report, ProcessFailure, Stop } from './report.ts'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { childFailure, diagnostic, Trace } from './diagnostics.ts'
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import choices from '../../docs/registration-departments.json' with { type: 'json' }

const copy = process.argv[2]
const project = 'tracker-local-' + copy
const url = 'http://127.0.0.1:' + (copy === 'a' ? 54321 : 54421)
const run = randomBytes(12).toString('hex')
const inventory = '.supabase/run-' + run + '.log'
const file = (path: string) => readFileSync(path, 'utf8')
const report=new Report(copy)
report.stream='database'
let tc=1
function complete() {
  if(report.state==='pending') report.state='confirmed'
  report.finish()
}
let phase = 'isolation'
const trace = new Trace()
let setupFailure: ReturnType<typeof diagnostic> | undefined

function command(bin: string, args: string[], input = '', env = process.env) {
  const probe=bin===process.execPath
  const result = spawnSync(bin,args,{input,encoding:'utf8',env,
    stdio:probe ? ['pipe','pipe','pipe',1] : 'pipe'})
  // Never surface raw CLI output, SQL errors, credentials or inventories.
  if (result.status !== 0 && phase === 'TC-03') {
    if (probe) setupFailure = childFailure(result.stderr ?? '',result.status)
    else {
      trace.fields.actual = 'database_error'
      trace.fields.exitCode = result.status
      trace.fields.sqlstate = result.stderr?.match(/^ERROR:\s+([A-Z0-9]{5}):/m)?.[1]
    }
  }
  if (result.status !== 0 || result.error) {
    console.error(JSON.stringify({process:probe?'probe':bin==='docker'?'docker':'supabase',copy,exit:result.status,failures:[]}))
    if (!probe) report.observe(null,result.stderr?.match(/^ERROR:\s+([A-Z0-9]{5}):/m)?.[1])
    throw new ProcessFailure()
  }
  return result.stdout.trim()
}
function sql(input: string) {
  return command('docker', ['exec', '-i', 'supabase_db_' + project,
    'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-U', 'postgres', '-d', 'postgres'], input)
}
function rows(query: string) {
  return sql('select coalesce(json_agg(t), \'[]\') from (' + query + ') t;')
}
function empty() {
  report.start(tc,'operator','empty.users-profiles-cases','require empty.users-profiles-cases','pending')
  assert.equal(sql('select (select count(*) from auth.users),(select count(*) from profiles),(select count(*) from use_cases);'), '0|0|0')
  complete()
  report.start(tc,'operator','seeds.exact','require seeds.exact','pending')
  assert.deepEqual(JSON.parse(rows('select id,name from departments order by id')), choices)
  complete()
}

async function main() {
  report.start(tc,'operator','runner.github','require runner.github','not applicable')
  assert(process.env.GITHUB_ACTIONS === 'true' && ['a','b'].includes(copy))
  complete()
  report.start(tc,'operator','project.local','require project.local','not applicable')
  assert(file('supabase/config.toml').startsWith('project_id = "' + project + '"'))
  complete()
  report.start(tc,'operator','local.status','successful completion')
  const status = command('node_modules/.bin/supabase', ['status','-o','env'])
  complete()
  const key = status.match(/^(?:ANON_KEY|PUBLISHABLE_KEY)="?([\w.-]+)"?$/m)?.[1]
  report.start(tc,'operator','gateway.local-key','require gateway.local-key','not applicable')
  assert(key && status.includes(url))
  complete()
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, GITHUB_ACTIONS: 'true',
    DB_TEST_URL: url, DB_TEST_KEY: key, DB_TEST_RUN: run, DB_TEST_SECRET: randomBytes(32).toString('hex') }
  const probe = (stage: string) => {
    report.start(tc,'operator',stage+'.process','exit 0')
    const output = command(process.execPath,['tests/database/security.ts',stage],'',{...env,DB_REPORT_FD:'3'})
    complete()
    const count = output.match(/completed (\d+) counted probes/)
    if (stage === 'setup') {
      trace.check('setupExit',11,Number(count?.[1]))
      report.start(tc,'operator','setup.count-11','require setup.count-11','not applicable')
      assert.equal(Number(count?.[1]),11)
      complete()
    }
    report.start(tc,'operator','probe.exact-count','require probe.exact-count','not applicable')
    assert(count && Number(count[1]) === (stage==='setup'?11:183))
    complete()
    console.log(copy, stage, count[1], 'counted probes')
    return output
  }

  phase = 'Auth and gateway'
  const get = (path: string) => fetch(url + path, {
    headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(10000),
  })
  report.start(tc,'operator','settings.fetch','successful completion')
  const settings = await get('/auth/v1/settings')
  complete()
  report.start(tc,'operator','settings.http-ok','require settings.http-ok','not applicable')
  report.observe(settings.status)
  assert(settings.ok)
  complete()
  const auth = await settings.json()
  report.start(tc,'operator','email.enabled','require email.enabled','not applicable')
  assert.equal(auth.external.email, true)
  complete()
  report.start(tc,'operator','autoconfirm.enabled','require autoconfirm.enabled','not applicable')
  assert.equal(auth.mailer_autoconfirm, true)
  complete()
  report.start(tc,'operator','signup.enabled','require signup.enabled','not applicable')
  assert.equal(auth.disable_signup, false)
  complete()
  report.start(tc,'operator','anonymous.disabled','require anonymous.disabled','not applicable')
  assert.equal(auth.external.anonymous_users, false)
  complete()
  report.start(tc,'operator','graphql.fetch','successful completion')
  const graph = await get('/graphql/v1?query=%7B__typename%7D')
  complete()
  report.start(tc,'operator','graphql.denied','require graphql.denied','not applicable')
  report.observe(graph.status)
  assert([403,404,406].includes(graph.status))
  complete()
  report.start(tc,'operator','auth.inspect','successful completion')
  const limits = command('docker', ['inspect','--format','{{json .Config.Env}}','supabase_auth_' + project])
  complete()
  const rates = (JSON.parse(limits) as string[]).filter(v => /^GOTRUE_RATE_LIMIT_[A-Z_]+=\d+$/.test(v)).sort()
  report.start(tc,'operator','limits.present','require limits.present','not applicable')
  assert(rates.length > 0)
  complete()
  console.log(copy, rates.join(' '))

  phase = 'TC-01 catalog'
  empty()
  report.start(tc,'operator','postgres.17','require postgres.17','not applicable')
  assert.equal(sql('show server_version_num;').slice(0,2), '17')
  complete()
  report.start(tc,'operator','migration.20261213000100','require migration.20261213000100','not applicable')
  assert.equal(sql('select version from supabase_migrations.schema_migrations;'), '20261213000100')
  complete()
  report.start(tc,'operator','catalog.query','successful completion')
  const catalog = rows(file('tests/database/catalog.sql').trim().replace(/;$/, ''))
  complete()
  writeFileSync('catalog.json',JSON.stringify({catalog,rates}),{flag:'wx',mode:0o600})
  const entries: {section:string, item:string, detail:string}[] = JSON.parse(catalog)
  const section = (name: string) => entries.filter(e => e.section === name)
  report.inspect(tc,'tables.exact','require tables.exact',()=>assert.deepEqual(section('object').map(e => e.item), ['departments','profiles','use_cases']))
  report.inspect(tc,'rls.enabled','require rls.enabled',()=>assert(section('object').every(e => /^r\/(t|true)\/postgres\//.test(e.detail))))
  report.inspect(tc,'columns.18','require columns.18',()=>assert.equal(section('column').length, 18))
  report.inspect(tc,'policies.10','require policies.10',()=>assert.equal(section('policy').length, 10))
  report.inspect(tc,'triggers.exact','require triggers.exact',()=>assert.deepEqual(section('trigger').map(e => e.item), ['a_business','b_review','tracker_registration','z_timestamp']))
  report.inspect(tc,'triggers.enabled','require triggers.enabled',()=>assert(section('trigger').every(e => e.detail.endsWith('enabled=O'))))
  report.inspect(tc,'functions.5','require functions.5',()=>assert.equal(section('routine').length, 5))
  report.inspect(tc,'function.privileges','require function.privileges',()=>assert.equal(sql("select count(*) from pg_proc where pronamespace in ('public'::regnamespace,'tracker_private'::regnamespace) and proconfig @> array['search_path=\"\"'] and not has_function_privilege('anon',oid,'execute') and (prosecdef and oid='tracker_private.current_user_id()'::regprocedure and proowner='postgres'::regrole or prosecdef and proowner::regrole::text in ('tracker_lookup','tracker_signup') or not prosecdef and proowner::regrole::text='postgres');"), '5'))
  report.inspect(tc,'roles.restricted','require roles.restricted',()=>assert.equal(sql("select count(*) from pg_roles where rolname in ('tracker_signup','tracker_lookup') and not (rolcanlogin or rolbypassrls or rolsuper or rolinherit);"), '2'))
  report.inspect(tc,'tables.permissions','require tables.permissions',()=>assert(section('table grants').every(e => e.item.startsWith('authenticated.') &&
    (e.detail === 'SELECT' || (e.item === 'authenticated.use_cases' && e.detail === 'DELETE')))))
  report.inspect(tc,'table-grants.4','require table-grants.4',()=>assert.equal(section('table grants').length, 4))
  const business = ['title','problem','ai_tool','department_id','hours_saved_per_week']
  for (const operation of ['INSERT','UPDATE']) {
    const allowed = operation === 'INSERT' ? business : [...business,'status','manager_comment']
    const grants = section('column grants').filter(e => e.detail === operation)
    report.inspect(tc,'grants.'+operation,'exact allowed columns',()=>assert.deepEqual(grants.map(e => e.item).sort(), allowed.map(c => 'authenticated.use_cases.'+c).sort()))
  }

  report.requireComplete([1])
  tc=3
  phase = 'TC-03'
  trace.start('privileges')
  report.start(tc,'operator','signup.privileges','require signup.privileges','not applicable')
  assert.equal(sql(`select p.prosecdef and p.proowner = 'tracker_signup'::regrole
    and has_schema_privilege(p.proowner,'public','USAGE')
    and has_column_privilege(p.proowner,'public.profiles','id','INSERT')
    and has_column_privilege(p.proowner,'public.profiles','full_name','INSERT')
    and has_column_privilege(p.proowner,'public.profiles','department_id','INSERT')
    and not has_column_privilege(p.proowner,'public.profiles','role','INSERT')
    from pg_proc p join pg_trigger t on t.tgfoid=p.oid
    where p.oid='tracker_private.register_profile()'::regprocedure
    and t.tgrelid='auth.users'::regclass and t.tgname='tracker_registration';`),'t')
  complete()
  trace.start('setupExit')
  const setup = probe('setup')
  trace.start('ready')
  trace.fields.actual = 'inventory_error'
  report.start(tc,'operator','inventory.read','successful completion')
  const log = file(inventory)
  complete()
  report.start(tc,'operator','setup.ready','require setup.ready','not applicable')
  assert(log.endsWith('ready\n'))
  complete()
  const attempts = [...log.matchAll(/^attempt (\d+)$/gm)].map(m => +m[1])
  trace.check('attempts',11,attempts.length)
  report.start(tc,'operator','attempts.ordered','require attempts.ordered','not applicable')
  assert.deepEqual(attempts, Array.from({length:11},(_,i) => i))
  complete()
  const ids = [0,1,2].map(i => {
    trace.start('identity',i)
    const id = log.split('\n').find(line => line.startsWith('user '+i+' '))?.split(' ')[2]
    report.start(tc,'operator','identity.uuid.'+i,'require identity.uuid','not applicable')
    assert(id && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id))
    complete()
    return id
  })
  const accounts = 'select id,email from auth.users order by email'
  const profiles = 'select p.* from profiles p join auth.users u on u.id=p.id order by u.email'
  const expected = ids.map((id,i) => ({ id, email: 'fixture-'+run+'-'+i+'@example.com' }))
  trace.start('accounts')
  report.start(tc,'operator','accounts.read','successful completion')
  const users = JSON.parse(rows(accounts))
  complete()
  trace.check('accounts',3,users.length)
  report.start(tc,'operator','accounts.exact','require accounts.exact','pending')
  assert.deepEqual(users, expected)
  complete()
  trace.start('profiles')
  report.start(tc,'operator','profiles.read','successful completion')
  const before = JSON.parse(rows(profiles))
  complete()
  trace.check('profiles',3,before.length)
  report.start(tc,'operator','profiles.three','require profiles.three','not applicable')
  assert.equal(before.length,3)
  complete()
  for (const [i,id] of ids.entries()) {
    trace.start('employee',i)
    report.start(tc,'operator','profile.employee.'+i,'require profile.employee','pending')
    assert.deepEqual(before[i], { id, role:'employee', department_id:choices[0].id,
      full_name:i === 2 ? 'Review Sample' : 'Shared Sample', created_at:before[i].created_at })
    complete()
  }
  tc=2
  phase = 'TC-02 rollback'
  report.start(tc,'operator','cases.empty','require cases.empty','pending')
  assert.equal(sql('select count(*) from use_cases;'), '0')
  complete()
  const duplicates=file('tests/database/duplicates.sql')
  for(const table of ['departments','profiles','use_cases']) {
    report.start(2,'operator','duplicate.'+table,'23505 for expected primary key','pending')
    const proof=sql("select set_config('tracker.duplicate','"+table+"',false);\n"+duplicates)
    assert.equal(proof,table+'\n23505')
    report.observe(null,'23505')
    complete()
  }
  report.start(tc,'operator','rollback.empty','require rollback.empty','pending')
  assert.equal(sql('select count(*) from use_cases;'), '0')
  complete()

  tc=4
  phase = 'TC-04 administrative promotion'
  const target = " where id='"+ids[2]+"' and id in (select id from auth.users where email='"+expected[2].email+"')"
  report.start(tc,'operator','promote.target','require promote.target','not applicable')
  assert.equal(sql("update profiles set role='manager'"+target+" and role='employee' returning id;"), ids[2])
  complete()
  const promoted = structuredClone(before)
  promoted[2].role = 'manager'
  report.start(tc,'operator','promotion.exact','require promotion.exact','pending')
  assert.deepEqual(JSON.parse(rows(profiles)), promoted)
  complete()
  const permissions = {
    "wrapper": "not prosecdef and proowner='postgres'::regrole and proconfig @> array['search_path=\"\"'] from pg_proc where oid='public.case_authors()'::regprocedure",
    "helper": "prosecdef and proowner='tracker_lookup'::regrole and proconfig @> array['search_path=\"\"'] from pg_proc where oid='tracker_private.case_authors()'::regprocedure",
    "public": "has_schema_privilege('authenticated','public','usage')",
    "private": "has_schema_privilege('authenticated','tracker_private','usage')",
    "invoke": "has_function_privilege('authenticated','public.case_authors()','execute')",
    "delegate": "has_function_privilege('authenticated','tracker_private.case_authors()','execute')",
    "anon": "not has_function_privilege('anon','public.case_authors()','execute') and not has_function_privilege('anon','tracker_private.case_authors()','execute')",
    "membership": "not pg_has_role('authenticated','tracker_lookup','member') and not pg_has_role('anon','tracker_lookup','member') and not pg_has_role('tracker_lookup','authenticated','usage')",
    context: "has_schema_privilege('postgres','auth','usage') and not has_schema_privilege('postgres','auth','usage with grant option') and has_function_privilege('postgres','auth.uid()','execute') and not (select rolsuper from pg_roles where rolname='postgres')",
    identity: "prosecdef and proowner='postgres'::regrole and proconfig @> array['search_path=\"\"'] and pronargs=0 and prorettype='uuid'::regtype and not proretset and provolatile='s' and btrim(prosrc, E' \\n\\r\\t')='select auth.uid()' from pg_proc where oid='tracker_private.current_user_id()'::regprocedure",
    access: "has_schema_privilege('tracker_lookup','tracker_private','usage') and has_function_privilege('tracker_lookup','tracker_private.current_user_id()','execute') and not pg_has_role('tracker_lookup','authenticated','member')",
    restricted: "not exists (select from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid='tracker_private.current_user_id()'::regprocedure and a.grantee not in ('postgres'::regrole,'tracker_lookup'::regrole)) and not exists (select from pg_roles where rolname in ('anon','authenticated','service_role','tracker_signup') and has_function_privilege(oid,'tracker_private.current_user_id()','execute'))",
    missing: "tracker_private.current_user_id() is null",
    "auth": "not has_schema_privilege('tracker_lookup','auth','usage')",
    "uid": "has_function_privilege('tracker_lookup','auth.uid()','execute')",
    "lookup": "has_schema_privilege('tracker_lookup','public','usage')",
    "profiles": "has_column_privilege('tracker_lookup','public.profiles','id','select') and has_column_privilege('tracker_lookup','public.profiles','full_name','select') and has_column_privilege('tracker_lookup','public.profiles','role','select')",
    "cases": "has_column_privilege('tracker_lookup','public.use_cases','user_id','select')",
    "minimal": "not has_table_privilege('tracker_lookup','public.profiles','select') and not has_table_privilege('tracker_lookup','public.use_cases','select')",
    "policies": "count(*)=2 from pg_policies where schemaname='public' and (tablename,policyname) in (('profiles','lookup_profiles'),('use_cases','lookup_cases')) and cmd='SELECT' and 'tracker_lookup'=any(roles) and qual='true' and permissive='PERMISSIVE'"
  }
  // Keep collecting independent API and cleanup evidence on a lookup defect.
  const flags = sql(Object.values(permissions).map(expr=>'select '+expr+';').join('\n')).split(/\r?\n/)
  Object.keys(permissions).forEach((name,i)=>report.inspect(1,'rpc.'+name,'effective RPC privilege',
    ()=>assert.equal(flags[i],'t')))
  // These disposable SQL sessions exercise the UUID boundary. Real JWTs are tested separately.
  report.inspect(1,'rpc.subject','effective RPC privilege',()=>assert.equal(sql(`
    begin;
    set local request.jwt.claims = '{"sub":"${ids[0]}","role":"authenticated"}';
    select tracker_private.current_user_id() = '${ids[0]}'::uuid;
    rollback;`),'t'))
  report.inspect(1,'rpc.invalid','effective RPC privilege',()=>assert.equal(sql(`
    begin;
    set local request.jwt.claims = '{"sub":"invalid"}';
    do $$
    begin
      perform tracker_private.current_user_id();
      raise exception 'Malformed identity accepted';
    exception when invalid_text_representation then null;
    end;
    $$;
    select true;
    rollback;`),'t'))
  phase = 'real API verification'
  let verify=''
  try { verify=probe('verify') }
  catch(error) {
    report.fail(error)
    if(!file(inventory).endsWith('verified\n')) throw new Stop()
  }
  report.start(tc,'operator','owner.cleanup-marker','require owner.cleanup-marker','not applicable')
  assert(file(inventory).endsWith('verified\n'))
  complete()
  tc=12
  phase = 'fixture cleanup'
  report.start(tc,'operator','cases.empty','require cases.empty','pending')
  assert.equal(sql('select count(*) from use_cases;'), '0')
  complete()
  report.start(tc,'operator','accounts.exact','require accounts.exact','pending')
  assert.deepEqual(JSON.parse(rows(accounts)), expected)
  complete()
  report.start(tc,'operator','profiles.exact','require profiles.exact','pending')
  assert.deepEqual(JSON.parse(rows(profiles)), promoted)
  complete()
  report.start(tc,'operator','demote.target','require demote.target','not applicable')
  assert.equal(sql("update profiles set role='employee'"+target+" and role='manager' returning id;"), ids[2])
  complete()
  report.start(tc,'operator','demotion.exact','require demotion.exact','pending')
  assert.deepEqual(JSON.parse(rows(profiles)), before)
  complete()
  const list = "('"+ids.join("','")+"')"
  report.start(tc,'operator','delete.fixtures','successful completion')
  sql('begin; delete from auth.sessions where user_id in '+list+'; delete from auth.users where id in '+list+'; commit;')
  complete()
  empty()
  report.start(tc,'operator','sessions.empty','require sessions.empty','pending')
  assert.equal(sql('select count(*) from auth.sessions;'), '0')
  complete()
  report.start(tc,'operator','inventory.remove','successful completion')
  unlinkSync(inventory)
  writeFileSync('.reconciled','confirmed',{flag:'wx',mode:0o600})
  complete()
  report.requireComplete([1,2,3,4,12])
  report.start(tc,'operator','compare.evidence','successful completion')
  writeFileSync('evidence.json', JSON.stringify({ catalog, rates, setup, verify }), { flag:'wx', mode:0o600 })
  complete()
  console.log(copy, 'catalog, inventory, promotion, API and cleanup passed')
}

main().catch(error => {
  if(!report.active && !(error instanceof Stop)) report.start(tc,'operator',phase,'normal completion')
  report.fail(error)
  if(tc!==12) {
    report.blocked(tc,'remaining')
    for(const id of [2,3,4,5,6,7,8,9,10,12]) {
      if(!report.covered.has(id) && (phase!=='real API verification' || id===12)) {
        report.blocked(id,id===12?'reconciliation':'prerequisites')
      }
    }
  }

  if (phase === 'TC-03') console.error(JSON.stringify(setupFailure ?? diagnostic(trace.fields)))

  process.exitCode = 1
})
