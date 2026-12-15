import { Audit,manifest,supplementary } from './audit.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Report, RateLimit, ProcessFailure, Stop } from './report.ts'

const secret='PRIVATE_SENTINEL'
const stages=['catalog','constraint','registration','promotion','anonymous','owner','isolation',
  'review-fields','authors','timestamps','regression','cleanup']
for(const [index,operation] of stages.entries()) {
  test('safe failure and mandatory gate: '+operation,async()=>{
    const lines:string[]=[]
    const report=new Report(index%2?'b':'a',line=>lines.push(line))
    await report.attempt(index+1,'operator',operation,'exact',async()=>{
      report.observe(403,secret)
      assert.equal(secret,'expected')
    },true)
    report.blocked(index+1,'dependent')
    await report.attempt(index+1,'operator','independent','exact',async()=>{})
    assert.throws(()=>report.requireComplete(),Stop)
    const records=lines.map(line=>JSON.parse(line)).filter(r=>r.status!=='START')
    assert.deepEqual(records.map(r=>r.status),['FAIL','BLOCKED','PASS'])
    assert.equal(records[0].environment,index%2?'B':'A')
    assert.equal(records[0].operation,operation)
    assert.equal(records[0].test,'TC-'+String(index+1).padStart(2,'0'))
    assert.equal(records[0].http,403)
    assert.equal(records[0].code,null)
    assert.equal(records[0].lastCompleted,records[0].assertion)
    assert(!lines.join('').includes(secret))
  })
}

test('unsafe continuation is refused for exceptions and limits',async()=>{
  for(const [error,reason] of [
    [new Error(secret),'unexpected exception'],[new SyntaxError(secret),'invalid response'],
    [new RateLimit(secret),'rate limit'],[new ProcessFailure(secret),'subprocess failed'],
    [new DOMException(secret,'TimeoutError'),'timeout'],
  ] as const) {
    const lines:string[]=[]
    const r=new Report('b',line=>lines.push(line))
    await assert.rejects(r.attempt(5,'anonymous','read','denied',async()=>{ throw error },true))
    assert.equal(JSON.parse(lines.at(-1)!).reason,reason)
    assert(!lines.join('').includes(secret))
    assert.throws(()=>r.requireComplete(),Stop)
  }
})

test('skipped mandatory tests and incomplete state cannot pass',()=>{
  const lines:string[]=[]
  const r=new Report('a',line=>lines.push(line))
  r.check(1,'operator','initial','empty',()=>{})
  assert.throws(()=>r.requireComplete([1,3]),Stop)
  assert.equal(JSON.parse(lines.at(-1)!).status,'NOT RUN')
  r.start(6,'observer','persist','unchanged','pending')
  assert.throws(()=>r.requireComplete())
  r.observe(409,'23505')
  r.fail(new Error(secret))
  const last=JSON.parse(lines.at(-1)!)
  assert.equal(last.persisted,'unverified')
  assert.equal(last.code,'23505')
})

test('dedicated descriptor survives abrupt exit and excludes raw stderr',()=>{
  const script=`import { Report } from './tests/database/report.ts'
    import {writeSync} from 'node:fs'
    const r=new Report('a',line=>writeSync(3,line+'\\n'))
    r.check(4,'operator','promote','one',()=>{})
    r.start(5,'anonymous','read','denied')
    writeSync(2,'PRIVATE_SENTINEL')
    process.exit(17)`
  const result=spawnSync(process.execPath,['--input-type=module','-e',script],{
    stdio:['ignore','pipe','pipe','pipe'],encoding:'utf8'})
  assert.equal(result.status,17)
  const stream=result.output[3]!
  assert(!stream.includes(secret))
  const last=JSON.parse(stream.trim().split('\n').at(-1)!)
  assert.equal(last.status,'START')
  assert.match(last.lastStarted,/read/)
  assert.match(last.lastCompleted,/promote/)
})

test('both real probe entry points reject bad inputs through the CI descriptor',()=>{
  for(const stage of ['setup','verify']) {
    const result=spawnSync(process.execPath,['tests/database/security.ts',stage],{
      stdio:['ignore','pipe','pipe','pipe'],encoding:'utf8',
      env:{DB_REPORT_FD:'3',DB_TEST_URL:secret,DB_TEST_KEY:secret}})
    assert.equal(result.status,1)
    assert(!result.output.join('').includes(secret))
    const records=result.output[3]!.trim().split('\n').map(line=>JSON.parse(line))
    assert(records.some(r=>r.operation==='configuration.loopback' && r.status==='FAIL'))
    assert(records.some(r=>r.status==='BLOCKED'))
  }
})

test('operator rejects non-CI before executing commands',()=>{
  const result=spawnSync(process.execPath,['tests/database/ci.ts','b'],{env:{},encoding:'utf8'})
  assert.equal(result.status,1)
  assert.match(result.stderr,/runner.github/)
  assert.match(result.stderr,/BLOCKED/)
})

test('comparison collects independent mismatches and refuses missing evidence',()=>{
  const gate=resolve('tests/database/gate.ts')
  mkdirSync('build',{recursive:true})
  const cwd=mkdtempSync(resolve('build/report-'))
  try {
    for(const copy of ['a','b']) mkdirSync(resolve(cwd,copy))
    const compare=()=>spawnSync(process.execPath,[gate,'both','compare'],{cwd,encoding:'utf8'})
    assert.equal(compare().status,1)
    const base={catalog:'catalog',rates:['one'],setup:'setup',verify:'verify'}
    writeFileSync(resolve(cwd,'a/evidence.json'),JSON.stringify(base))
    writeFileSync(resolve(cwd,'b/evidence.json'),JSON.stringify({...base,catalog:secret,verify:secret}))
    const result=compare()
    assert.equal(result.status,1)
    assert(!result.stderr.includes(secret))
    assert.equal(result.stderr.match(/"status":"FAIL"/g)?.length,2)
    writeFileSync(resolve(cwd,'b/evidence.json'),JSON.stringify(base))
    assert.equal(compare().status,0)
  } finally { rmSync(cwd,{recursive:true}) }
})

test('actual API runner reports login failure and blocks dependent tests offline',()=>{
  const entry=resolve('tests/database/security.ts')
  mkdirSync('build',{recursive:true})
  for(const [id,port] of [['a','54321'],['b','54421']]) {
    const cwd=mkdtempSync(resolve('build/login-'+id+'-'))
    const run=id.repeat(24)
    try {
      mkdirSync(resolve(cwd,'supabase'))
      mkdirSync(resolve(cwd,'.supabase'))
      writeFileSync(resolve(cwd,'supabase/config.toml'),'project_id = "tracker-local-'+id+'"\n[api]\nenabled = true\nport = '+port+'\n')
      writeFileSync(resolve(cwd,'.supabase/run-'+run+'.log'),'ready\n')
      const preload=`globalThis.fetch=async()=>Response.json({error_code:'invalid_credentials',msg:'PRIVATE_SENTINEL'},{status:400})`
      const result=spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(preload),entry,'verify'],{
        cwd,encoding:'utf8',env:{DB_TEST_URL:'http://127.0.0.1:'+port,DB_TEST_KEY:'eyJ0.'+Buffer.from('{"role":"anon"}').toString('base64url')+'.test',
          DB_TEST_RUN:run,DB_TEST_SECRET:'b'.repeat(64)}})
      assert.equal(result.status,1)
      assert(!result.stderr.includes(secret))
      const records=result.stderr.trim().split('\n').filter(line=>line.startsWith('{')).map(line=>JSON.parse(line))
      assert(records.every(r=>r.environment===id.toUpperCase()))
      assert.equal(records.filter(r=>r.status==='PASS' && ['configuration.token-format','configuration.anonymous-key'].includes(r.operation)).length,2)
      assert(records.some(r=>r.status==='FAIL' && r.operation==='actor.0.login' && r.http===400 && r.code==='invalid_credentials'))
      assert(records.some(r=>r.status==='BLOCKED' && r.test==='TC-06'))
    } finally { rmSync(cwd,{recursive:true}) }
  }
})

// Synthetic transport only. Never injected into CI security verification.
function offlineTransport(departments:{id:string,name:string}[],fault:boolean|2) {
  type Row=Record<string,string>
  const profiles=[0,1,2].map(i=>({id:'user'+i,role:i===2?'manager':'employee',
    full_name:i===2?'Review Sample':'Shared Sample'}))
  const cases:Row[]=[]
  let login=0
  let badResponses=0
  globalThis.fetch=async(input,init)=>{
    const url=new URL(String(input))
    const table=url.pathname.split('/').at(-1)
    const method=init?.method??'GET'
    const headers=new Headers(init?.headers)
    const token=headers.get('Authorization')?.split(' ')[1]
    const i=Number(token?.at(-1))%3
    const user=profiles[i]
    const body=JSON.parse(String(init?.body??'{}'))
    const rows=(data:unknown[])=>Response.json(data,{headers:{'content-range':'*/'+data.length}})
    const error=(code:string,status=403)=>Response.json({code,message:'PRIVATE_SENTINEL'},{status})
    if(table==='token') {
      const n=login++
      return Response.json({access_token:'session'+n,refresh_token:'refresh',expires_in:3600,
        token_type:'bearer',user:profiles[n%3]})
    }
    if(table==='logout') return new Response(null,{status:204})
    if(table==='user') return Response.json(user)
    if(token==='invalid') return error('PGRST301',401)
    if(!user) return error('42501')
    if(headers.has('Accept-Profile')) return error('PGRST106',406)
    if(method==='GET' && table==='departments') return rows(departments)
    const id=url.searchParams.get('id')?.slice(3)
    if(method==='GET' && table==='profiles') return rows(!id || id===user.id?[user]:[])
    if(table==='case_authors' && method==='GET') {
      return rows(i===2?profiles.filter(p=>cases.some(c=>c.user_id===p.id))
        .map(p=>({id:p.id,full_name:p.full_name})):[])
    }
    if(url.pathname.includes('/rpc/')) return error('PGRST202',404)
    if(table!=='use_cases') {
      if(fault===2) profiles[0].role='manager'
      if(fault && badResponses++<2) return error('23505',409)
      return error('42501')
    }
    const allowed=['title','problem','department_id','hours_saved_per_week','ai_tool']
    if(method==='POST') {
      if(Object.keys(body).some(k=>!allowed.includes(k))) return error('42501')
      if(allowed.some(k=>body[k]==null)) return error('23502',400)
      if(!body.title.trim() || !body.problem.trim() || body.ai_tool==='chatgpt' ||
          body.hours_saved_per_week!==0) return error('23514',400)
      if(body.department_id!==departments[0].id) return error('23503',409)
      const time=new Date(10000+cases.length*1000).toISOString()
      const row={...body,id:'00000000-0000-4000-8000-00000000000'+cases.length,user_id:user.id,
        created_at:time,updated_at:time,status:'Idea',manager_comment:null}
      cases.push(row)
      return rows([row])
    }
    const row=cases.find(c=>c.id===id)
    if(method==='GET') {
      const data=cases.filter(c=>(i===2 || c.user_id===user.id) &&
        [...url.searchParams].every(([k,v])=>!v.startsWith('eq.') || c[k]===v.slice(3)))
      if(url.searchParams.get('select')==='profiles(*)') return rows([{profiles:null}])
      if(url.searchParams.get('order')?.startsWith('created_at')) data.reverse()
      return rows(data)
    }
    if(!row) return error('42501')
    if(method==='DELETE' && row.user_id===user.id) {
      cases.splice(cases.indexOf(row),1)
      return rows([row])
    }
    if(method!=='PATCH' || Object.keys(body).some(k=>allowed.includes(k)?row.user_id!==user.id:
      i!==2 || !['status','manager_comment'].includes(k))) return error('42501')
    if(body.status===null) return error('23502',400)
    if(body.status==='in use') return error('23514',400)
    Object.assign(row,body,{updated_at:new Date(Date.parse(row.updated_at)+100).toISOString()})
    return rows([row])
  }
}

test('offline traversal validates counts, two independent denials, observer checks and cleanup',()=>{
  const entry=resolve('tests/database/security.ts')
  const departments=JSON.parse(readFileSync('docs/registration-departments.json','utf8'))
  mkdirSync('build',{recursive:true})
  for(const fault of [false,true,2]) {
    const cwd=mkdtempSync(resolve('build/traversal-'))
    const run='c'.repeat(24)
    try {
      mkdirSync(resolve(cwd,'supabase'))
      mkdirSync(resolve(cwd,'.supabase'))
      writeFileSync(resolve(cwd,'supabase/config.toml'),'project_id = "tracker-local-b"\n[api]\nenabled = true\nport = 54421\n')
      const inventory=resolve(cwd,'.supabase/run-'+run+'.log')
      writeFileSync(inventory,'user 0 user0\nuser 1 user1\nuser 2 user2\nready\n')
      const preload='('+offlineTransport.toString()+')('+JSON.stringify(departments)+','+fault+')'
      const result=spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(preload),entry,'verify'],{
        cwd,encoding:'utf8',maxBuffer:16*1024*1024,timeout:30000,
        env:{DB_TEST_URL:'http://127.0.0.1:54421',DB_TEST_KEY:'sb_publishable_synthetic',
          DB_TEST_RUN:run,DB_TEST_SECRET:'b'.repeat(64)}})
      assert(!result.stderr.includes(secret))
      const records=result.stderr.trim().split('\n').filter(line=>line.startsWith('{')).map(line=>JSON.parse(line))
      if(!fault) {
        const expected=manifest()
        const ids=records.filter(r=>r.status==='PASS').map(r=>r.assertion)
        const stream=records[0].stream
        assert.equal(new Set(ids).size,ids.length)
        assert.equal(ids.length,[...expected.keys()].filter(id=>id.split('.')[1]===stream).length)
        for(const r of records) assert.equal(expected.get(r.assertion),r.expected)
      }
      const failures=records.filter(r=>r.status==='FAIL')
      assert.equal(result.status,fault?1:0,JSON.stringify(failures.slice(-3)))
      if(fault===2) {
        assert(failures.some(r=>r.persisted==='mismatch' && r.operation.endsWith('.persistence')))
        assert(records.some(r=>r.test==='TC-06' && r.status==='BLOCKED'))
        assert(!readFileSync(inventory,'utf8').endsWith('verified\n'))
        continue
      }
      assert.equal(failures.length,fault?2:0,JSON.stringify(failures.slice(-3)))
      assert.equal(records.filter(r=>r.persisted==='unchanged' && r.status==='PASS').length,167)
      assert(readFileSync(inventory,'utf8').endsWith('verified\n'))
    } finally {rmSync(cwd,{recursive:true})}
  }
})

test('setup streams all signup assertions through fd 3 and rejects a wrong wire code',()=>{
  const entry=resolve('tests/database/security.ts')
  const department=JSON.parse(readFileSync('docs/registration-departments.json','utf8'))[0].id
  mkdirSync('build',{recursive:true})
  for(const fault of [false,true]) {
    const cwd=mkdtempSync(resolve('build/setup-'))
    try {
      mkdirSync(resolve(cwd,'supabase'))
      writeFileSync(resolve(cwd,'supabase/config.toml'),'project_id = "tracker-local-a"\n[api]\nenabled = true\nport = 54321\n')
      const preload=`let n=-1
        globalThis.fetch=async input=>{
          if(String(input).includes('/logout')) return new Response(null,{status:204})
          if(String(input).includes('/signup')) n++
          const user={id:'user'+n,created_at:'2026-01-01T00:00:00Z'}
          if(String(input).includes('/profiles')) return Response.json([{...user,
            full_name:n===2?'Review Sample':'Shared Sample',role:'employee',department_id:'${department}'}],
            {headers:{'content-range':'0-0/1'}})
          if(n>=3) return Response.json({code:${fault}?'PRIVATE_SENTINEL':'unexpected_failure',
            message:'Database error saving new user'},{status:500})
          return Response.json({access_token:'session'+n,refresh_token:'refresh',expires_in:3600,
            token_type:'bearer',user})
        }`
      const result=spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(preload),entry,'setup'],{
        cwd,encoding:'utf8',stdio:['ignore','pipe','pipe','pipe'],
        env:{DB_TEST_URL:'http://127.0.0.1:54321',DB_TEST_KEY:'sb_publishable_synthetic',DB_REPORT_FD:'3',
          DB_TEST_RUN:'a'.repeat(24),DB_TEST_SECRET:'b'.repeat(64)}})
      assert(!result.output.join('').includes(secret))
      const records=result.output[3]!.trim().split('\n').map(line=>JSON.parse(line))
      if(!fault) {
        const expected=manifest()
        const ids=records.filter(r=>r.status==='PASS').map(r=>r.assertion)
        const stream=records[0].stream
        assert.equal(new Set(ids).size,ids.length)
        assert.equal(ids.length,[...expected.keys()].filter(id=>id.split('.')[1]===stream).length)
        for(const r of records) assert.equal(expected.get(r.assertion),r.expected)
      }
      const failures=records.filter(r=>r.status==='FAIL')
      assert.equal(result.status,fault?1:0,JSON.stringify(failures))
      if(fault) assert.equal(failures[0].operation,'signup.3.unexpected_failure')
      else assert.match(result.stdout,/completed 11 counted probes/)
    } finally {rmSync(cwd,{recursive:true})}
  }
})

test('manifest requires every unique start and result per environment even at equal counts',()=>{
  for(const mode of ['complete','duplicate','missing','no-start','blocked']) {
    const audit=new Audit()
    const plan=[...audit.pending]
    assert.equal(plan.length,8566)
    for(const [i,item] of plan.entries()) {
      if(mode==='missing' && !i) continue
      const [key,expected]=mode==='duplicate' && i===1?plan[0]:item
      const [environment,assertion]=key.split(':')
      const [test,stream,role,...rest]=assertion.split('.')
      const row={environment,assertion,test,stream,role,operation:rest.join('.'),expected}
      if(i || mode!=='no-start') audit.accept({...row,status:'START'})
      audit.accept({...row,status:!i && mode==='blocked'?'BLOCKED':'PASS'})
    }
    assert.equal(audit.complete(),mode==='complete')
  }
})

test('events cannot replace assertions or disclose untrusted output',()=>{
  const audit=new Audit()
  const size=audit.pending.size
  const event={copy:'b',process:'diagnostics',exit:1,failures:['node-12'],raw:secret}
  assert.deepEqual(supplementary(event),{copy:'b',event:'diagnostics',exit:1,failures:['node-12-safe-promotion']})
  assert.equal(supplementary({...event,failures:[secret]}),undefined)
  assert.equal(supplementary({...event,assertion:'TC-11.gate.operator.diagnostics'}),undefined)
  assert.equal(audit.accept(event),false)
  assert.equal(audit.pending.size,size)
  assert(!audit.complete())
})
