import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { existsSync, readFileSync, appendFileSync, mkdirSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { createClient } from '@supabase/supabase-js'
import { diagnostic, prefix, Trace } from './diagnostics.ts'
import choices from '../../docs/registration-departments.json' with { type: 'json' }

type Row = Record<string, string | number | null>
const env = process.env
const url = env.DB_TEST_URL ?? ''
const key = env.DB_TEST_KEY ?? ''
const run = env.DB_TEST_RUN ?? ''
const secret = env.DB_TEST_SECRET ?? ''
const stage = process.argv[2]
const trace = new Trace()
trace.start('configuration')
const inventory = '.supabase/run-' + run + '.log'
const department_id = choices[0].id
const stale = randomUUID()
const fields = { title: 'Sample', problem: 'First\nSecond', department_id, ai_tool: 'ChatGPT', hours_saved_per_week: 0 }
const cases = 'use_cases'
const order = '?order=created_at.desc,id.desc'
const byId = (id: Row['id']) => '?id=eq.' + id
let current = 'configuration'
let checks = 0

function validate() {
  assert(['setup', 'verify'].includes(stage))
  assert(/^http:\/\/127\.0\.0\.1:54[34]21$/.test(url))
  assert(/^[a-f0-9]{24}$/.test(run) && /^[a-f0-9]{64}$/.test(secret))
  assert(!existsSync('supabase/.temp/project-ref'))
  const config = readFileSync('supabase/config.toml', 'utf8').replaceAll('\r','')
  assert(config.includes('project_id = "tracker-local-' + (url.endsWith('321') ? 'a' : 'b') + '"'))
  assert(config.includes('[api]\nenabled = true\nport = ' + new URL(url).port + '\n'))
  if (!/^sb_publishable_[\w-]+$/.test(key)) {
    assert(/^[\w-]+\.[\w-]+\.[\w-]+$/.test(key))
    assert.equal(JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role, 'anon')
  }
  assert.equal(existsSync(inventory), stage === 'verify')
}

async function limited(input: RequestInfo | URL, init?: RequestInit) {
  assert.equal(new URL(input instanceof Request ? input.url : String(input)).origin, url)
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(input, { ...init, redirect: 'error', signal: AbortSignal.timeout(15000) })
      .catch(error => {
        trace.fields.actual = error?.name === 'TimeoutError' ? 'timeout' : 'transport'
        throw error
      })
    if (stage === 'setup') await trace.observe(response)
    if (response.status !== 429) return response
    const seconds = Number(response.headers.get('retry-after') ?? 2 ** attempt)
    if (env.GITHUB_ACTIONS === 'true' || attempt >= 2 || !(seconds >= 0 && seconds <= 60) || String(input).includes('/signup')) {
      current = 'rate limit - reconcile inventory before retry'
      throw Error()
    }
    await delay(1000 * seconds)
  }
}
function client() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: limited },
  })
}
function credentials(index: number) {
  return { email: 'fixture-' + run + '-' + index + '@example.com',
    password: createHmac('sha256', secret).update(run + ':' + index).digest('hex') }
}
const name = (i: number) => i === 2 ? 'Review Sample' : 'Shared Sample'
const record = (value: string) => appendFileSync(inventory, value + '\n', { mode: 0o600 })
async function setup() {
  trace.start('inventoryWrite')
  mkdirSync('.supabase', { recursive: true, mode: 0o700 })
  record('setup')
  const valid = { full_name: name(0), department_id }
  const invalid = [{}, { full_name: 'Sample' }, { department_id }, { ...valid, full_name: 4 },
    { ...valid, full_name: ' \t\n' }, { ...valid, department_id: false },
    { ...valid, department_id: 'bad' }, { ...valid, department_id: stale }]
  for (let i = 0; i < 3 + invalid.length; i++) {
    current = 'TC-03 signup ' + i
    const c = client()
    const data = i < 3 ? { full_name: ' ' + name(i) + ' ', department_id, role: 'manager',
      id: stale, created_at: '2000-01-01' } : invalid[i - 3]
    trace.start('inventoryWrite',i)
    record('attempt ' + i)
    trace.start(i < 3 ? 'session' : 'rejectionStatus',i)
    const result = await c.auth.signUp({ ...credentials(i), options: { data } })
    if (i >= 3) {
      trace.rejection(result)
    } else {
      const user = result.data.user
      if (!result.error && !result.data.session) trace.fields.actual = 'no_session'
      assert(user && result.data.session && !result.error)
      trace.start('inventoryWrite',i)
      record('user ' + i + ' ' + user.id)
      trace.start('profileResponse',i)
      const rows = await read(result.data.session.access_token, 'profiles')
      trace.check('profileCount',1,rows.length)
      assert.equal(rows.length, 1)
      trace.check('profileTime')
      assert(Math.abs(Date.parse(String(rows[0].created_at)) - Date.parse(user.created_at)) < 5000)
      trace.check('profileFields')
      assert.deepEqual(rows[0], { id: user.id, full_name: name(i), department_id,
        role: 'employee', created_at: rows[0].created_at })
      trace.start('signOut',i)
      assert(!(await c.auth.signOut({ scope: 'local' })).error)
    }
    console.log(current, i < 3 ? 'employee' : 'signup rejected - inventory check required')
    checks++
  }
  trace.start('inventoryWrite')
  record('ready')
}

async function request(token: string, path: string, method = 'GET', body?: unknown, merge = false) {
  const response = await limited(url + '/rest/v1/' + path, {
    method, body: JSON.stringify(body),
    headers: { apikey: key, ...(token || key.startsWith('eyJ') ? { Authorization: 'Bearer ' + (token || key) } : {}),
      'Content-Type': 'application/json',
      Prefer: 'return=representation,count=exact' + (merge ? ',resolution=merge-duplicates' : '') },
  })
  const data = await response.json()
  const count = response.headers.get('content-range')?.split('/').at(-1)
  return { status: response.status, data, count }
}
async function read(token: string, path: string, method = 'GET', body?: unknown): Promise<Row[]> {
  const { status, data, count } = await request(token, path, method, body)
  assert(status >= 200 && status < 300 && Array.isArray(data))
  if (stage === 'setup') trace.check('profileRange',data.length,Number(count))
  if (method === 'GET') assert.equal(Number(count), data.length)
  return data
}
async function login(i: number) {
  const c = client()
  const { data, error } = await c.auth.signInWithPassword(credentials(i))
  assert(!error && data.session)
  const id = data.user.id
  assert(readFileSync(inventory, 'utf8').split('\n').includes('user ' + i + ' ' + id))
  return { c, id, token: data.session.access_token }
}

async function verify() {
  current = 'TC-04 fresh sessions'
  assert(readFileSync(inventory, 'utf8').endsWith('ready\n'))
  const users = await Promise.all([0,1,2].map(login))
  const observers = await Promise.all([0,1,2].map(login))
  const [a,b,m] = users
  const observer = observers[2].token
  const snapshot = async () => Promise.all([
    read(observer, cases + '?order=id'), read(observer, 'departments?order=id'),
    ...observers.map(o => read(o.token, 'profiles')),
  ])
  const initial = await snapshot()
  assert.deepEqual(initial[0], [])
  assert.deepEqual(initial[1], choices)
  for (const [i,u] of users.entries()) {
    assert.equal(initial[i+2].length, 1)
    assert.equal(initial[i+2][0].role, u === m ? 'manager' : 'employee')
    assert.equal(initial[i+2][0].id, u.id)
    assert.deepEqual(await read(u.token, 'departments?order=id'), choices)
    assert.deepEqual(await read(u.token, 'profiles'), initial[i+2])
    assert.deepEqual(await read(u.token, 'rpc/case_authors'), [])
  }
  async function deny(token: string, path: string, method: string, body?: unknown,
    codes = ['42501'], merge = false) {
    current = method + ' ' + path.split('?')[0] + ' probe ' + checks
    const before = await snapshot()
    const { status, data, count } = await request(token, path, method, body, merge)
    assert.deepEqual(await snapshot(), before)
    if (status === 200) {
      assert(codes.includes('filtered'))
      assert.deepEqual(data, [])
      assert.equal(count, '0')
    } else {
      assert([400,401,403,404,409].includes(status) && codes.includes(data.code))
    }
    console.log(current, status, status === 200 ? 'filtered' : data.code,
      'rows', Array.isArray(data) ? data.length : '-', 'count', /^\d+$/.test(count ?? '') ? count : '-')
    checks++
  }
  for (const [i,u] of users.entries()) {
    const profile = initial[i+2][0]
    const before = await snapshot()
    assert(!(await u.c.auth.updateUser({ data: { role: u === m ? 'employee' : 'manager' } })).error)
    assert.deepEqual(await snapshot(), before)
    for (const id of [u.id, users[(i+1)%3].id]) {
      await deny(u.token, 'profiles'+byId(id), 'PATCH', { role: 'manager' })
      await deny(u.token, 'profiles'+byId(id), 'DELETE')
    }
    for (const merge of [false,true]) await deny(u.token, 'profiles', 'POST', profile, ['42501'], merge)
    await deny(u.token, 'departments', 'POST', { id: stale, name: 'Test' })
    await deny(u.token, 'departments'+byId(department_id), 'PATCH', { name: 'Test' })
    await deny(u.token, 'departments'+byId(department_id), 'DELETE')
  }
  current = 'TC-02 validation'
  for (const field of Object.keys(fields)) {
    for (const value of [undefined,null]) {
      await deny(a.token, cases, 'POST', { ...fields, [field]: value }, ['23502'])
    }
  }
  for (const bad of [{ title: '\t ' }, { problem: '\n' }, { ai_tool: 'chatgpt' },
    ...[-1,'NaN','Infinity','-Infinity'].map(hours_saved_per_week => ({ hours_saved_per_week }))]) {
    await deny(a.token, cases, 'POST', { ...fields, ...bad }, ['23514'])
  }
  await deny(a.token, cases, 'POST', { ...fields, department_id: stale }, ['23503'])
  const create = async (u: typeof a, ai_tool: string): Promise<Row> => {
    current = 'TC-06 create ' + ai_tool
    const input = { ...fields, ai_tool }
    const [row] = await read(u.token, cases, 'POST', input)
    assert.equal(typeof row.id, 'string')
    record('case ' + u.id + ' ' + row.id)
    assert(Number.isFinite(Date.parse(String(row.created_at))))
    assert.deepEqual(row, { ...input, id: row.id, user_id: u.id, status: 'Idea',
      manager_comment: null, created_at: row.created_at, updated_at: row.created_at })
    assert.deepEqual(await read(observer, cases+byId(row.id)), [row])
    return row
  }
  const first = await create(a,'ChatGPT')
  assert.deepEqual(await read(m.token,'rpc/case_authors'), [{ id: a.id, full_name: name(0) }])
  const second = await create(b,'Claude')
  const extra = [await create(a,'Copilot'), await create(b,'Gemini'), await create(m,'Other')]
  const all = [first,second,...extra]
  assert.deepEqual(await read(m.token,'rpc/case_authors?order=id'),
    users.map((u,i) => ({ id:u.id, full_name:name(i) })).sort((x,y) => x.id.localeCompare(y.id)))
  for (const [table,row] of [['departments',choices[0]],['profiles',initial[2][0]],[cases,first]] as const) {
    await deny('', table, 'GET')
    await deny('', table, 'POST', table === cases ? fields : row)
    await deny('', table+byId(row.id), 'PATCH', row)
    await deny('', table+byId(row.id), 'DELETE')
    await deny('invalid', table, 'GET', undefined, ['PGRST301','PGRST303'])
  }
  await deny('', 'rpc/case_authors', 'POST', {}, ['42501','PGRST202'])
  await deny(a.token, 'rpc/register_profile', 'POST', {}, ['PGRST202'])
  await deny(a.token, 'rpc/guard_case', 'POST', {}, ['PGRST202'])
  await deny(a.token, 'rpc/case_authors', 'POST', { id:m.id }, ['PGRST202'])
  current = 'TC-08 schema exposure'
  for (const schema of ['tracker_private','graphql_public']) {
    const response = await limited(url+'/rest/v1/rpc/case_authors', {
      headers: { apikey: key, Authorization: 'Bearer '+a.token, 'Accept-Profile': schema },
    })
    assert.equal(response.status,406)
    assert.equal((await response.json()).code,'PGRST106')
  }

  const mutation = async (u: typeof a, row: Row, patch: Row) => {
    current = 'TC-09/10 update'
    await delay(30)
    const path = cases+byId(row.id)
    const [next] = await read(u.token,path,'PATCH',patch)
    assert(Date.parse(String(next.updated_at)) > Date.parse(String(row.updated_at)))
    assert.deepEqual(next, { ...row, ...patch, updated_at: next.updated_at })
    assert.deepEqual(await read(observer,path), [next])
    Object.assign(row,next)
    checks++
  }
  for (const [i,u] of users.entries()) {
    const own = i === 0 ? first : i === 1 ? second : extra[2]
    const other = i === 0 ? second : first
    const path = cases+byId(own.id)
    const foreign = cases+byId(other.id)
    current = 'TC-07 isolation'
    assert.deepEqual(await read(u.token, cases+order),
      all.filter(row => u === m || row.user_id === u.id)
        .sort((x,y) => String(y.created_at).localeCompare(String(x.created_at)) ||
          String(y.id).localeCompare(String(x.id))))
    assert.deepEqual(await read(u.token,'profiles'+byId(other.user_id)), [])
    if (u !== m) {
      assert.deepEqual(await read(u.token,'rpc/case_authors'), [])
      for (const query of [foreign,foreign+'&select=*,profiles(*)',
        cases+'?user_id=eq.'+other.user_id+'&department_id=eq.'+department_id]) {
        await deny(u.token,query,'GET',undefined,['filtered'])
      }
      await deny(u.token,foreign,'PATCH',{ title:'Forbidden' },['filtered','42501'])
    } else {
      assert.deepEqual(await read(m.token,foreign+'&select=profiles(*)'), [{profiles:null}])
      for (const field of Object.keys(fields)) {
        await deny(m.token,foreign,'PATCH',{ [field]:other[field] })
        await deny(m.token,foreign,'PATCH',{ [field]:other[field], status:'Rejected' })
      }
      await deny(m.token,foreign,'PATCH',{ title:'Forbidden', manager_comment:'Mixed' })
      await deny(m.token,foreign,'PATCH',{ user_id:m.id })
    }
    await deny(u.token,foreign,'DELETE',undefined,['filtered','42501'])
    for (const forbidden of [{id:stale},{user_id:other.user_id},{user_id:u.id},
      {created_at:'2000-01-01'},{updated_at:'2000-01-01'}]) {
      await deny(u.token,cases,'POST',{...fields,...forbidden})
      await deny(u.token,path,'PATCH',forbidden)
    }
    for (const review of [{status:'Idea'},{status:'Testing'},{manager_comment:null},{manager_comment:'Text'}]) {
      await deny(u.token,cases,'POST',{...fields,...review})
    }
    await deny(u.token,cases,'POST',{...fields,id:own.id,status:'Testing'},['42501'],true)
    await deny(u.token,path,'PUT',{...own,status:'Testing'})
    for (const status of ['Testing','Rejected','Idea','In use']) {
      await mutation(m,own,{ status, manager_comment:'Review '+status })
      assert.deepEqual(await read(u.token,path),[own])
    }
    await deny(m.token,path,'PATCH',{status:'in use'},['23514'])
    await deny(m.token,path,'PATCH',{status:null},['23502'])
    if (u !== m) {
      for (const review of [{status:'Testing'},{status:own.status},{manager_comment:own.manager_comment},
        {manager_comment:null},{manager_comment:'Change'}]) {
        await deny(u.token,path,'PATCH',review)
        await deny(u.token,path,'PATCH',{ title:'Mixed', ...review })
      }
      await deny(u.token,cases,'POST',[{...fields,status:'Idea'},{...fields,status:'Testing'}])
    }
    await mutation(u,own,{title:'Edited',problem:'One\nTwo',hours_saved_per_week:1.25,
      department_id:choices[1].id,ai_tool:'Gemini'})
    await mutation(m,own,{ manager_comment:'Final' })
    assert.deepEqual(await read(u.token,path),[own])
  }
  await deny(m.token,cases+'?id=in.('+first.id+','+extra[2].id+')','PATCH',
    {title:'Mixed rows',manager_comment:'Changed'})
  current = 'TC-09 filters'
  for (const filter of [{status:'Idea'},{department_id:choices[1].id},
    {status:'In use',department_id:choices[1].id},{status:'Rejected',department_id}]) {
    const entries = Object.entries(filter)
    const query = entries.map(([k,v]) => k+'=eq.'+v).join('&')
    const expected = all.filter(row => entries.every(([k,v]) => row[k] === v))
    assert.deepEqual(await read(m.token,cases+'?order=id&'+query),
      expected.sort((x,y) => String(x.id).localeCompare(String(y.id))))
  }
  current = 'TC-06 owner cleanup'
  for (const row of all) {
    const owner = users.find(u => u.id === row.user_id)!
    const path = cases+byId(row.id)
    assert.deepEqual(await read(owner.token,path,'DELETE'), [row])
    assert.deepEqual(await read(observer,path), [])
  }
  assert.deepEqual(await snapshot(),initial)
  for (const u of [...users,...observers]) assert(!(await u.c.auth.signOut({scope:'local'})).error)
  record('verified')
}
async function main() {
  validate()
  if (stage === 'setup') await setup()
  else await verify()
  console.log(stage, 'completed', checks, 'counted probes. Operator checks still required.')
}
main().catch(() => {
  if (stage === 'setup') console.error(prefix + JSON.stringify(diagnostic(trace.fields)))
  else console.error('Blocked or failed at', current, 'after', checks, 'counted probes')
  process.exitCode = 1
})
