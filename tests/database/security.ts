import { Report, verificationCounts, RateLimit, Stop, type Role } from './report.ts'
import assert from 'node:assert/strict'
import { createHash, createHmac, randomUUID } from 'node:crypto'
import { writeSync, existsSync, readFileSync, appendFileSync, mkdirSync } from 'node:fs'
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
const report = new Report(url.endsWith('421') ? 'b' : 'a',
  env.DB_REPORT_FD === '3' ? line => { writeSync(3,line+'\n') } : undefined)
report.stream=stage==='setup'?'setup':'verify'
const roles: Role[] = ['employee-A','employee-B','manager']
const identities = new Map<string,Role>([['','anonymous'],['invalid','invalid']])
const actor = (token:string) => identities.get(token) ?? 'applicant'
let tc = stage === 'setup' ? 3 : 4
let scope = 'configuration'
const check = (operation:string,expected:string,fn:()=>unknown,role:Role='operator') =>
  report.check(tc,role,scope+'.'+operation,expected,fn)
let halted = false
let checks = 0
const totals={denials:0,mutations:0,creations:0,deletions:0,filters:0,schemas:0,sessions:0}
const apiTests=[2,4,5,6,7,8,9,10,12]

function validate() {
  check('stage','valid isolated configuration',()=>assert(['setup', 'verify'].includes(stage)))
  check('loopback','valid isolated configuration',()=>assert(/^http:\/\/127\.0\.0\.1:54[34]21$/.test(url)))
  check('run-inputs','valid isolated configuration',()=>assert(/^[a-f0-9]{24}$/.test(run) && /^[a-f0-9]{64}$/.test(secret)))
  check('unlinked','valid isolated configuration',()=>assert(!existsSync('supabase/.temp/project-ref')))
  report.start(tc,'operator','configuration.read','read local config')
  const config = readFileSync('supabase/config.toml', 'utf8').replaceAll('\r','')
  report.finish()
  check('project','valid isolated configuration',()=>assert(config.includes('project_id = "tracker-local-' + (url.endsWith('321') ? 'a' : 'b') + '"')))
  check('port','valid isolated configuration',()=>assert(config.includes('[api]\nenabled = true\nport = ' + new URL(url).port + '\n')))
  const publishable = /^sb_publishable_[\w-]+$/.test(key)
  check('token-format','valid isolated configuration',()=>assert(publishable || /^[\w-]+\.[\w-]+\.[\w-]+$/.test(key)))
  check('anonymous-key','valid isolated configuration',()=>{
    if (publishable) assert(key.startsWith('sb_publishable_'))
    else assert.equal(JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role,'anon')
  })
  check('inventory','valid isolated configuration',()=>assert.equal(existsSync(inventory), stage === 'verify'))
}

async function limited(input: RequestInfo | URL, init?: RequestInit) {
  assert.equal(new URL(input instanceof Request ? input.url : String(input)).origin, url)
  if (halted) throw new RateLimit()
  const response = await fetch(input, { ...init, redirect: 'error', signal: AbortSignal.timeout(15000) })
    .catch(error => {
      trace.fields.actual = error?.name === 'TimeoutError' ? 'timeout' : 'transport'
      throw error
    })
  report.observe(response.status)
  if (!response.ok) {
    const data = await response.clone().json().catch(()=>null)
    report.observe(response.status, data?.error_code ?? data?.code)
    if(data?.code==='42501' && String(input).includes('/rpc/case_authors') && env.DB_REPORT_FD==='3') {
      const denied=['schema auth','schema public','schema tracker_private','function uid',
        'function case_authors','table profiles','table use_cases'].find(x=>data.message==='permission denied for '+x)
      writeSync(3,JSON.stringify({copy:report.env.toLowerCase(),denied:denied??'unknown'})+'\n')
    }
  }
  if (stage === 'setup') await trace.observe(response)
  if (response.status === 429) {
    halted = true
    throw new RateLimit()
  }
  return response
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
  report.start(3,'operator','inventory','private inventory created')
  mkdirSync('.supabase', { recursive: true, mode: 0o700 })
  record('setup')
  report.finish()
  const valid = { full_name: name(0), department_id }
  const invalid = [{}, { full_name: 'Sample' }, { department_id }, { ...valid, full_name: 4 },
    { ...valid, full_name: ' \t\n' }, { ...valid, department_id: false },
    { ...valid, department_id: 'bad' }, { ...valid, department_id: stale }]
  for (let i = 0; i < 3 + invalid.length; i++) {
    scope = 'signup.' + i
    const c = client()
    const data = i < 3 ? { full_name: ' ' + name(i) + ' ', department_id, role: 'manager',
      id: stale, created_at: '2000-01-01' } : invalid[i - 3]
    trace.start('inventoryWrite',i)
    check('inventory','attempt recorded',()=>record('attempt ' + i))
    trace.start(i < 3 ? 'session' : 'rejectionStatus',i)
    report.start(3,'applicant',scope,i<3?'user and session':'HTTP 500 and database rejection','pending')
    const result = await c.auth.signUp({ ...credentials(i), options: { data } })
    if (halted) throw new RateLimit()
    if (i >= 3) {
      trace.rejection(result, (id,fn) => {
        report.finish()
        const wire=report.wire
        report.start(3,'applicant',scope+'.'+id,id,'pending')
        report.wire=wire
        fn()
      })
      report.finish()
    } else {
      const user = result.data.user
      if (!result.error && !result.data.session) trace.fields.actual = 'no_session'
      assert(user && result.data.session && !result.error)
      trace.start('inventoryWrite',i)
      report.finish()
      report.start(3,'operator',scope+'.identity','identity recorded')
      record('user ' + i + ' ' + user.id)
      report.finish()
      trace.start('profileResponse',i)
      const rows = await read(result.data.session.access_token, 'profiles')
      trace.check('profileCount',1,rows.length)
      check('profileCount','one row',()=>assert.equal(rows.length, 1),'applicant')
      trace.check('profileTime')
      check('profileTime','within five seconds',()=>assert(Math.abs(Date.parse(String(rows[0].created_at)) - Date.parse(user.created_at)) < 5000),'applicant')
      trace.check('profileFields')
      check('profileFields','exact employee profile',()=>assert.deepEqual(rows[0], { id: user.id, full_name: name(i), department_id,
        role: 'employee', created_at: rows[0].created_at }),'applicant')
      trace.start('signOut',i)
      await report.attempt(3,'applicant',scope+'.logout','signed out',async()=>assert(!(await c.auth.signOut({ scope: 'local' })).error))
    }
    console.log(scope, i < 3 ? 'employee' : 'signup rejected - inventory check required')
    checks++
  }
  trace.start('inventoryWrite')
  check('ready','inventory ready',()=>record('ready'))
}

async function request(token: string, path: string, method = 'GET', body?: unknown, merge = false) {
  const response = await limited(url + '/rest/v1/' + path, {
    method, body: JSON.stringify(body),
    headers: { apikey: key, ...(token || key.startsWith('eyJ') ? { Authorization: 'Bearer ' + (token || key) } : {}),
      'Content-Type': 'application/json',
      Prefer: 'return=representation,count=exact' + (merge ? ',resolution=merge-duplicates' : '') },
  })
  const text = await response.text()
  let data
  try { data=text ? JSON.parse(text) : null }
  catch(error) {
    if(response.ok) throw error
    data=null
  }
  const count = response.headers.get('content-range')?.split('/').at(-1)
  return { status: response.status, data, count }
}
async function read(token: string, path: string, method = 'GET', body?: unknown): Promise<Row[]> {
  const resource = path.split('?')[0]
  const role=actor(token)
  const op=scope+'.'+method+'.'+resource
  report.start(tc,role,op,'2xx array')
  const { status, data, count } = await request(token, path, method, body)
  assert(status >= 200 && status < 300 && Array.isArray(data))
  report.finish()
  if (stage === 'setup') trace.check('profileRange',data.length,Number(count))
  if (method === 'GET') check(method+'.'+resource+'.count','exact content range',()=>{
    assert.equal(count,String(data.length))
  },role)
  else check(method+'.'+resource+'.rows','one affected row',()=>assert.equal(data.length,1),role)
  return data
}
async function login(i: number, observer:boolean) {
  const c = client()
  const role=roles[i]
  scope=(observer?'observer':'actor')+'.'+i
  report.start(4,role,scope+'.login','fresh authenticated session')
  const { data, error } = await c.auth.signInWithPassword(credentials(i))
  if (halted) throw new RateLimit()
  assert(!error && data.session && data.user && data.session.user.id===data.user.id)
  report.finish()
  const id = data.user.id
  check('identity','matches signup inventory',()=>assert(readFileSync(inventory, 'utf8').split('\n').includes('user ' + i + ' ' + id)),role)
  totals.sessions++
  identities.set(data.session.access_token,role)
  return { c, id, token: data.session.access_token }
}

async function verify() {
  check('ready','setup completed',()=>assert(readFileSync(inventory, 'utf8').endsWith('ready\n')))
  const users: Awaited<ReturnType<typeof login>>[] = [], observers: typeof users = []
  for (const i of [0,1,2]) users.push(await login(i,false))
  for (const i of [0,1,2]) observers.push(await login(i,true))
  const [a,b,m] = users
  const observer = observers[2].token
  const snapshot = async () => {
    const rows = [await read(observer,cases+'?order=id'),await read(observer,'departments?order=id')]
    for (const o of observers) rows.push(await read(o.token,'profiles'))
    return rows
  }
  scope='baseline'
  const initial = await snapshot()
  check('cases','empty',()=>assert.deepEqual(initial[0],[]),'manager')
  check('departments','exact seeds',()=>assert.deepEqual(initial[1],choices),'manager')
  for (const [i,u] of users.entries()) {
    scope='identity.'+i
    const profile=initial[i+2]
    check('count','one profile',()=>assert.equal(profile.length,1),roles[i])
    check('role',u===m?'manager':'employee',()=>assert.equal(profile[0].role,u===m?'manager':'employee'),roles[i])
    check('id','own identity',()=>assert.equal(profile[0].id,u.id),roles[i])
    check('session','distinct observer',()=>assert.notEqual(u.token,observers[i].token),roles[i])
  }
  async function expectRows(token:string,path:string,expected:unknown,label:string,independent=false) {
    const base=scope
    scope+='.'+label
    let rows:Row[]
    try { rows=await read(token,path) }
    catch(error) {
      if(!independent || !(error instanceof assert.AssertionError) || halted) throw error
      report.fail(error)
      report.blocked(tc,scope)
      scope=base
      return
    }
    const wire=report.wire
    scope=base
    report.start(tc,actor(token),scope+'.'+label,'exact rows and values','pending')
    report.wire=wire
    try {
      assert.deepEqual(rows,expected)
      report.state='confirmed'
      report.finish()
    } catch(error) {
      report.state='mismatch'
      report.fail(error)
      if(!independent) throw error
    }
  }
  tc=5
  for (const [i,u] of users.entries()) {
    scope='visibility.'+i
    await expectRows(u.token,'departments?order=id',choices,'departments')
    await expectRows(u.token,'profiles',initial[i+2],'self')
    await expectRows(u.token,'rpc/case_authors',[],'no-authors',true)
  }
  async function deny(label:string,token: string, path: string, method: string, body?: unknown,
    codes = ['42501'], merge = false) {
    const role=actor(token)
    const operation=[role,method,path.split('?')[0],label].join('.')
    scope=operation+'.before'
    const before=await snapshot()
    scope=operation
    report.start(tc,role,operation+'.response',codes.join('|'))
    const {status,data,count}=await request(token,path,method,body,merge)
    const wire=report.wire
    const filtered=status===200
    const matches=filtered ? codes.includes('filtered') :
      [400,401,403,404,409].includes(status) && codes.includes(data?.code)
    const actual=filtered?'HTTP 200':wire.code ?? 'unrecognized response'
    report.finish(matches?'PASS':'FAIL',matches?null:'unexpected response',actual)
    if (filtered || codes.includes('filtered')) {
      await report.attempt(tc,role,operation+'.rows','empty array or permitted denial',async()=>{
        report.wire=wire
        if(filtered) assert.deepEqual(data,[])
        else assert(matches)
      },true)
      await report.attempt(tc,role,operation+'.count','zero or permitted denial',async()=>{
        report.wire=wire
        if(filtered) assert.equal(count,'0')
        else assert(matches)
      },true)
    }
    scope=operation+'.after'
    const after=await snapshot()
    report.start(tc,role,operation+'.persistence','independent snapshot unchanged','pending')
    report.wire=wire
    assert.deepEqual(after,before)
    report.state='unchanged'
    report.finish('PASS',null,'unchanged')
    totals.denials++
    console.log(operation,status,filtered?'filtered':wire.code)
    checks++
  }
  for (const [i,u] of users.entries()) {
    tc=4
    scope="metadata."+i+".before"
    const profile = initial[i+2][0]
    const before = await snapshot()
    await report.attempt(4,roles[i],scope,"metadata accepted",async()=>assert(!(await u.c.auth.updateUser({ data: { role: u === m ? 'employee' : 'manager' } })).error))
    scope='metadata.'+i+'.after'
    const after=await snapshot()
    report.check(4,'observer','metadata.persist.'+i,'roles unchanged',()=>assert.deepEqual(after,before),'unchanged')
    for (const id of [u.id, users[(i+1)%3].id]) {
      await deny(id===u.id?'self':'foreign', u.token, 'profiles'+byId(id), 'PATCH', { role: 'manager' })
      await deny(id===u.id?'self':'foreign', u.token, 'profiles'+byId(id), 'DELETE')
    }
    for (const merge of [false,true]) await deny(merge?'upsert':'insert', u.token, 'profiles', 'POST', profile, ['42501'], merge)
    tc=5
    await deny('reference', u.token, 'departments', 'POST', { id: stale, name: 'Test' })
    await deny('reference', u.token, 'departments'+byId(department_id), 'PATCH', { name: 'Test' })
    await deny('reference', u.token, 'departments'+byId(department_id), 'DELETE')
  }
  tc=2
  for (const field of Object.keys(fields)) {
    for (const value of [undefined,null]) {
      await deny(field+(value===null?'.null':'.missing'), a.token, cases, 'POST', { ...fields, [field]: value }, ['23502'])
    }
  }
  for (const [variant,bad] of [{ title: '\t ' }, { problem: '\n' }, { ai_tool: 'chatgpt' },
    ...[-1,'NaN','Infinity','-Infinity'].map(hours_saved_per_week => ({ hours_saved_per_week }))].entries()) {
    await deny('invalid.'+variant, a.token, cases, 'POST', { ...fields, ...bad }, ['23514'])
  }
  await deny('stale', a.token, cases, 'POST', { ...fields, department_id: stale }, ['23503'])
  const create = async (u: typeof a, ai_tool: string): Promise<Row> => {
    tc=6
    scope='create.'+ai_tool
    const role=actor(u.token)
    const input = { ...fields, ai_tool }
    const [row] = await read(u.token, cases, 'POST', input)
    check('id','UUID',()=>assert.match(row.id as string,/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/),role)
    check('inventory','case recorded',()=>record('case ' + u.id + ' ' + row.id))
    tc=10
    check('timestamp','valid timestamp',()=>assert(Number.isFinite(Date.parse(String(row.created_at)))),role)
    check('initialTimes','equal timestamps',()=>assert.equal(row.updated_at,row.created_at),role)
    tc=6
    check("defaults","exact input, owner, Idea and null comment",()=>assert.deepEqual(row, { ...input, id: row.id, user_id: u.id, status: 'Idea',
      manager_comment: null, created_at: row.created_at, updated_at: row.created_at }),role)
    await expectRows(observer,cases+byId(row.id),[row],'persist')
    totals.creations++
    return row
  }
  const first = await create(a,'ChatGPT')
  tc=9
  await expectRows(m.token,'rpc/case_authors',[{id:a.id,full_name:name(0)}],'single-author',true)
  const second = await create(b,'Claude')
  const extra = [await create(a,'Copilot'), await create(b,'Gemini'), await create(m,'Other')]
  const all = [first,second,...extra]
  tc=9
  await expectRows(m.token,'rpc/case_authors?order=id',
    users.map((u,i) => ({ id:u.id, full_name:name(i) })).sort((x,y) => x.id.localeCompare(y.id)), "all-authors",true)
  tc=5
  for (const [table,row] of [['departments',choices[0]],['profiles',initial[2][0]],[cases,first]] as const) {
    await deny('anonymous', '', table, 'GET')
    await deny('anonymous', '', table, 'POST', table === cases ? fields : row)
    await deny('anonymous', '', table+byId(row.id), 'PATCH', row)
    await deny('anonymous', '', table+byId(row.id), 'DELETE')
    await deny('invalid-token', 'invalid', table, 'GET', undefined, ['PGRST301','PGRST303'])
  }
  await deny('anonymous', '', 'rpc/case_authors', 'POST', {}, ['42501','PGRST202'])
  tc=8
  await deny('private', a.token, 'rpc/register_profile', 'POST', {}, ['PGRST202'])
  await deny('private', a.token, 'rpc/current_user_id', 'POST', {}, ['PGRST202'])
  await deny('private', a.token, 'rpc/guard_case', 'POST', {}, ['PGRST202'])
  await deny('forged-id', a.token, 'rpc/case_authors', 'POST', { id:m.id }, ['PGRST202'])
  scope='schema'
  for (const schema of ['tracker_private','graphql_public']) {
    report.start(8,'employee-A',scope+'.'+schema,'HTTP 406')
    const response = await limited(url+'/rest/v1/rpc/case_authors', {
      headers: { apikey: key, Authorization: 'Bearer '+a.token, 'Accept-Profile': schema },
    })
    report.finish(response.status===406?'PASS':'FAIL',response.status===406?null:'unexpected status')
    await report.attempt(8,'employee-A',scope+'.'+schema+'.code','PGRST106',async()=>{
      const data=await response.json()
      report.observe(response.status,data?.code)
      assert.equal(data?.code,'PGRST106')
    },true)
    totals.schemas++
  }

  const mutation = async (u: typeof a, row: Row, patch: Row) => {
    tc=u===m?9:6
    scope='update.'+all.indexOf(row)+'.'+(patch.status ? ['Testing','Rejected','Idea','In use'].indexOf(String(patch.status)) : 'title' in patch?'edit':'comment')
    const role=actor(u.token)
    await delay(30)
    const path = cases+byId(row.id)
    const [next] = await read(u.token,path,'PATCH',patch)
    report.check(10,role,scope+'.timestamp','advances',()=>assert(Date.parse(String(next.updated_at)) > Date.parse(String(row.updated_at))))
    check('fields','only requested fields and timestamp change',()=>assert.deepEqual(next, { ...row, ...patch, updated_at: next.updated_at }),role)
    await expectRows(observer,path,[next],'persist')
    totals.mutations++
    Object.assign(row,next)
    checks++
  }
  for (const [i,u] of users.entries()) {
    const own = i === 0 ? first : i === 1 ? second : extra[2]
    const other = i === 0 ? second : first
    const path = cases+byId(own.id)
    const foreign = cases+byId(other.id)
    tc=u===m?9:7
    scope='isolation.'+i
    await expectRows(u.token,cases+order,
      all.filter(row => u === m || row.user_id === u.id)
        .sort((x,y) => String(y.created_at).localeCompare(String(x.created_at)) ||
          String(y.id).localeCompare(String(x.id))), 'ordered-list',true)
    await expectRows(u.token,'profiles'+byId(other.user_id), [],'foreign-profile',true)
    if (u !== m) {
      await expectRows(u.token,'rpc/case_authors', [],'hidden-authors',true)
      for (const query of [foreign,foreign+'&select=*,profiles(*)',
        cases+'?user_id=eq.'+other.user_id+'&department_id=eq.'+department_id]) {
        await deny(query===foreign?'foreign':query.includes('select=')?'embed':'filter', u.token,query,'GET',undefined,['filtered'])
      }
      await deny('foreign', u.token,foreign,'PATCH',{ title:'Forbidden' },['filtered','42501'])
    } else {
      await expectRows(m.token,foreign+'&select=profiles(*)',[{profiles:null}],'embed',true)
      for (const field of Object.keys(fields)) {
        await deny('foreign.'+field, m.token,foreign,'PATCH',{ [field]:other[field] })
        await deny('mixed.'+field, m.token,foreign,'PATCH',{ [field]:other[field], status:'Rejected' })
      }
      await deny('mixed.comment', m.token,foreign,'PATCH',{ title:'Forbidden', manager_comment:'Mixed' })
      await deny('transfer', m.token,foreign,'PATCH',{ user_id:m.id })
    }
    await deny('foreign', u.token,foreign,'DELETE',undefined,['filtered','42501'])
    for (const [variant,forbidden] of [{id:stale},{user_id:other.user_id},{user_id:u.id},
      {created_at:'2000-01-01'},{updated_at:'2000-01-01'}].entries()) {
      tc='user_id' in forbidden?7:10
      await deny('immutable.'+variant, u.token,cases,'POST',{...fields,...forbidden})
      await deny('immutable.'+variant, u.token,path,'PATCH',forbidden)
    }
    tc=8
    for (const [variant,review] of [{status:'Idea'},{status:'Testing'},{manager_comment:null},{manager_comment:'Text'}].entries()) {
      await deny('review.'+variant, u.token,cases,'POST',{...fields,...review})
    }
    await deny('upsert', u.token,cases,'POST',{...fields,id:own.id,status:'Testing'},['42501'],true)
    await deny('replace', u.token,path,'PUT',{...own,status:'Testing'})
    for (const status of ['Testing','Rejected','Idea','In use']) {
      await mutation(m,own,{ status, manager_comment:'Review '+status })
      await expectRows(u.token,path,[own],'review-visible',true)
    }
    await deny('invalid-status.'+i, m.token,path,'PATCH',{status:'in use'},['23514'])
    await deny('null-status.'+i, m.token,path,'PATCH',{status:null},['23502'])
    if (u !== m) {
      tc=8
      for (const [variant,review] of [{status:'Testing'},{status:own.status},{manager_comment:own.manager_comment},
        {manager_comment:null},{manager_comment:'Change'}].entries()) {
        await deny('review.'+variant, u.token,path,'PATCH',review)
        await deny('mixed.'+variant, u.token,path,'PATCH',{ title:'Mixed', ...review })
      }
      await deny('batch', u.token,cases,'POST',[{...fields,status:'Idea'},{...fields,status:'Testing'}])
    }
    await mutation(u,own,{title:'Edited',problem:'One\nTwo',hours_saved_per_week:1.25,
      department_id:choices[1].id,ai_tool:'Gemini'})
    await mutation(m,own,{ manager_comment:'Final' })
    await expectRows(u.token,path,[own],'review-visible',true)
  }
  await deny('mixed-owners', m.token,cases+'?id=in.('+first.id+','+extra[2].id+')','PATCH',
    {title:'Mixed rows',manager_comment:'Changed'})
  tc=9
  scope='filters'
  for (const [variant,filter] of [{status:'Idea'},{department_id:choices[1].id},
    {status:'In use',department_id:choices[1].id},{status:'Rejected',department_id}].entries()) {
    scope='filters.'+variant
    const entries = Object.entries(filter)
    const query = entries.map(([k,v]) => k+'=eq.'+v).join('&')
    const expected = all.filter(row => entries.every(([k,v]) => row[k] === v))
    await expectRows(m.token,cases+'?order=id&'+query,
      expected.sort((x,y) => String(x.id).localeCompare(String(y.id))), 'filtered-list',true)
    totals.filters++
  }
  tc=6
  scope='owner-cleanup'
  for (const row of all) {
    scope='owner-cleanup.'+all.indexOf(row)
    const owner = users.find(u => u.id === row.user_id)!
    const path = cases+byId(row.id)
    const removed=await read(owner.token,path,'DELETE')
    check('deleted','exact original row',()=>assert.deepEqual(removed,[row]),actor(owner.token))
    await expectRows(observer,path,[],'absent')
    totals.deletions++
    if(row===extra[0]) {
      tc=9
      const remaining=[{id:b.id,full_name:name(1)},{id:m.id,full_name:name(2)}]
      await expectRows(m.token,'rpc/case_authors?order=id',remaining.sort((x,y)=>x.id.localeCompare(y.id)),'remaining-authors',true)
      tc=6
    }
  }
  tc=12
  scope='final'
  tc=9
  await expectRows(m.token,'rpc/case_authors',[],'removed-authors',true)
  tc=7
  await expectRows(a.token,'rpc/case_authors',[],'employee-authors',true)
  tc=12
  const final=await snapshot()
  report.check(12,'observer','inventory','baseline restored',()=>assert.deepEqual(final,initial),'confirmed')
  for (const u of [...users,...observers]) {
    await report.attempt(12,actor(u.token),users.includes(u)?'actor.logout':'observer.logout','session ended',async()=>assert(!(await u.c.auth.signOut({scope:'local'})).error))
  }
  check('verified','cleanup marker written',()=>record('verified'))
}
async function main() {
  validate()
  if (stage === 'setup') await setup()
  else await verify()
  if(stage==='verify') {
    for(const k of Object.keys(verificationCounts) as (keyof typeof verificationCounts)[]) {
      report.check(12,'operator','coverage.'+k,String(verificationCounts[k]),()=>assert.equal(totals[k],verificationCounts[k]))
    }
  }
  report.requireComplete(stage==='setup'?[3]:apiTests)
  if (env.DB_REPORT_FD==='3') {
    const digest=createHash('sha256').update(JSON.stringify(report.results)).digest('hex')
    console.log('assertions',report.results.length,digest)
  }
  console.log(stage, 'completed', checks, 'counted probes. Operator checks still required.')
}
main().catch(error => {
  if (!report.active && !report.failed && !(error instanceof Stop)) report.start(tc,'operator',scope+'.exception','normal completion')
  report.fail(halted?new RateLimit():error)
  if (stage === 'setup') console.error(prefix + JSON.stringify(diagnostic(trace.fields)))
  if (!(error instanceof Stop)) {
    report.blocked(tc,scope+'.remaining')
    for(const id of apiTests) if(!report.covered.has(id)) report.blocked(id,'prerequisites')
  }
  process.exitCode = 1
})
