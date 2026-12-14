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
let phase = 'isolation'
const trace = new Trace()
let setupFailure: ReturnType<typeof diagnostic> | undefined

function command(bin: string, args: string[], input = '', env = process.env) {
  const result = spawnSync(bin, args, { input, encoding: 'utf8', env, stdio: 'pipe' })
  // Never surface raw CLI output, SQL errors, credentials or inventories.
  if (result.status !== 0 && phase === 'TC-03') {
    if (bin === 'npm') setupFailure = childFailure(result.stderr ?? '',result.status)
    else {
      trace.fields.actual = 'database_error'
      trace.fields.exitCode = result.status
      trace.fields.sqlstate = result.stderr?.match(/^ERROR:\s+([A-Z0-9]{5}):/m)?.[1]
    }
  }
  assert.equal(result.status, 0)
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
  assert.equal(sql('select (select count(*) from auth.users),(select count(*) from profiles),(select count(*) from use_cases);'), '0|0|0')
  assert.deepEqual(JSON.parse(rows('select id,name from departments order by id')), choices)
}

async function main() {
  assert(process.env.GITHUB_ACTIONS === 'true' && ['a','b'].includes(copy))
  assert(file('supabase/config.toml').startsWith('project_id = "' + project + '"'))
  const status = command('node_modules/.bin/supabase', ['status','-o','env'])
  const key = status.match(/^(?:ANON_KEY|PUBLISHABLE_KEY)="?([\w.-]+)"?$/m)?.[1]
  assert(key && status.includes(url))
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, GITHUB_ACTIONS: 'true',
    DB_TEST_URL: url, DB_TEST_KEY: key, DB_TEST_RUN: run, DB_TEST_SECRET: randomBytes(32).toString('hex') }
  const probe = (stage: string) => {
    const output = command('npm', ['run','--silent','test:db','--',stage], '', env)
    const count = output.match(/completed (\d+) counted probes/)
    if (stage === 'setup') {
      trace.check('setupExit',11,Number(count?.[1]))
      assert.equal(Number(count?.[1]),11)
    }
    assert(count && Number(count[1]) > 0)
    console.log(copy, stage, count[1], 'counted probes')
    return output
  }

  phase = 'Auth and gateway'
  const get = (path: string) => fetch(url + path, {
    headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(10000),
  })
  const settings = await get('/auth/v1/settings')
  assert(settings.ok)
  const auth = await settings.json()
  assert.equal(auth.external.email, true)
  assert.equal(auth.mailer_autoconfirm, true)
  assert.equal(auth.disable_signup, false)
  assert.equal(auth.external.anonymous_users, false)
  const graph = await get('/graphql/v1?query=%7B__typename%7D')
  assert([403,404,406].includes(graph.status))
  const limits = command('docker', ['inspect','--format','{{json .Config.Env}}','supabase_auth_' + project])
  const rates = (JSON.parse(limits) as string[]).filter(v => /^GOTRUE_RATE_LIMIT_[A-Z_]+=\d+$/.test(v)).sort()
  assert(rates.length > 0)
  console.log(copy, rates.join(' '))

  phase = 'TC-01 catalog'
  empty()
  assert.equal(sql('show server_version_num;').slice(0,2), '17')
  assert.equal(sql('select version from supabase_migrations.schema_migrations;'), '20261213000100')
  const catalog = rows(file('tests/database/catalog.sql').trim().replace(/;$/, ''))
  const entries: {section:string, item:string, detail:string}[] = JSON.parse(catalog)
  const section = (name: string) => entries.filter(e => e.section === name)
  assert.deepEqual(section('object').map(e => e.item), ['departments','profiles','use_cases'])
  assert(section('object').every(e => /^r\/(t|true)\/postgres\//.test(e.detail)))
  assert.equal(section('column').length, 18)
  assert.equal(section('policy').length, 10)
  assert.deepEqual(section('trigger').map(e => e.item), ['a_business','b_review','tracker_registration','z_timestamp'])
  assert(section('trigger').every(e => e.detail.endsWith('enabled=O')))
  assert.equal(section('routine').length, 4)
  assert.equal(sql("select count(*) from pg_proc where pronamespace in ('public'::regnamespace,'tracker_private'::regnamespace) and proconfig @> array['search_path=\"\"'] and not has_function_privilege('anon',oid,'execute') and (prosecdef and proowner::regrole::text in ('tracker_lookup','tracker_signup') or not prosecdef and proowner::regrole::text='postgres');"), '4')
  assert.equal(sql("select count(*) from pg_roles where rolname in ('tracker_signup','tracker_lookup') and not (rolcanlogin or rolbypassrls or rolsuper or rolinherit);"), '2')
  assert(section('table grants').every(e => e.item.startsWith('authenticated.') &&
    (e.detail === 'SELECT' || (e.item === 'authenticated.use_cases' && e.detail === 'DELETE'))))
  assert.equal(section('table grants').length, 4)
  const business = ['title','problem','ai_tool','department_id','hours_saved_per_week']
  for (const operation of ['INSERT','UPDATE']) {
    const allowed = operation === 'INSERT' ? business : [...business,'status','manager_comment']
    const grants = section('column grants').filter(e => e.detail === operation)
    assert.deepEqual(grants.map(e => e.item).sort(), allowed.map(c => 'authenticated.use_cases.'+c).sort())
  }

  phase = 'TC-03'
  trace.start('privileges')
  assert.equal(sql(`select p.prosecdef and p.proowner = 'tracker_signup'::regrole
    and has_schema_privilege(p.proowner,'public','USAGE')
    and has_column_privilege(p.proowner,'public.profiles','id','INSERT')
    and has_column_privilege(p.proowner,'public.profiles','full_name','INSERT')
    and has_column_privilege(p.proowner,'public.profiles','department_id','INSERT')
    and not has_column_privilege(p.proowner,'public.profiles','role','INSERT')
    from pg_proc p join pg_trigger t on t.tgfoid=p.oid
    where p.oid='tracker_private.register_profile()'::regprocedure
    and t.tgrelid='auth.users'::regclass and t.tgname='tracker_registration';`),'t')
  trace.start('setupExit')
  const setup = probe('setup')
  trace.start('ready')
  trace.fields.actual = 'inventory_error'
  const log = file(inventory)
  assert(log.endsWith('ready\n'))
  const attempts = [...log.matchAll(/^attempt (\d+)$/gm)].map(m => +m[1])
  trace.check('attempts',11,attempts.length)
  assert.deepEqual(attempts, Array.from({length:11},(_,i) => i))
  const ids = [0,1,2].map(i => {
    trace.start('identity',i)
    const id = log.split('\n').find(line => line.startsWith('user '+i+' '))?.split(' ')[2]
    assert(id && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id))
    return id
  })
  const accounts = 'select id,email from auth.users order by email'
  const profiles = 'select p.* from profiles p join auth.users u on u.id=p.id order by u.email'
  const expected = ids.map((id,i) => ({ id, email: 'fixture-'+run+'-'+i+'@example.com' }))
  trace.start('accounts')
  const users = JSON.parse(rows(accounts))
  trace.check('accounts',3,users.length)
  assert.deepEqual(users, expected)
  trace.start('profiles')
  const before = JSON.parse(rows(profiles))
  trace.check('profiles',3,before.length)
  assert.equal(before.length,3)
  for (const [i,id] of ids.entries()) {
    trace.start('employee',i)
    assert.deepEqual(before[i], { id, role:'employee', department_id:choices[0].id,
      full_name:i === 2 ? 'Review Sample' : 'Shared Sample', created_at:before[i].created_at })
  }
  phase = 'TC-02 rollback'
  assert.equal(sql('select count(*) from use_cases;'), '0')
  sql(file('tests/database/duplicates.sql'))
  assert.equal(sql('select count(*) from use_cases;'), '0')

  phase = 'TC-04 administrative promotion'
  const target = " where id='"+ids[2]+"' and id in (select id from auth.users where email='"+expected[2].email+"')"
  assert.equal(sql("update profiles set role='manager'"+target+" and role='employee' returning id;"), ids[2])
  const promoted = structuredClone(before)
  promoted[2].role = 'manager'
  assert.deepEqual(JSON.parse(rows(profiles)), promoted)
  phase = 'real API verification'
  const verify = probe('verify')
  assert(file(inventory).endsWith('verified\n'))
  phase = 'fixture cleanup'
  assert.equal(sql('select count(*) from use_cases;'), '0')
  assert.deepEqual(JSON.parse(rows(accounts)), expected)
  assert.deepEqual(JSON.parse(rows(profiles)), promoted)
  assert.equal(sql("update profiles set role='employee'"+target+" and role='manager' returning id;"), ids[2])
  assert.deepEqual(JSON.parse(rows(profiles)), before)
  const list = "('"+ids.join("','")+"')"
  sql('begin; delete from auth.sessions where user_id in '+list+'; delete from auth.users where id in '+list+'; commit;')
  empty()
  assert.equal(sql('select count(*) from auth.sessions;'), '0')
  unlinkSync(inventory)
  writeFileSync('evidence.json', JSON.stringify({ catalog, rates, setup, verify }), { flag:'wx', mode:0o600 })
  console.log(copy, 'catalog, inventory, promotion, API and cleanup passed')
}

main().catch(() => {
  if (phase === 'TC-03') console.error(JSON.stringify(setupFailure ?? diagnostic(trace.fields)))
  else console.error('Verification blocked at', phase)
  process.exitCode = 1
})
