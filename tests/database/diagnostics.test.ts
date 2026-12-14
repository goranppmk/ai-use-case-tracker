import assert from 'node:assert/strict'
import test from 'node:test'
import { spawnSync } from 'node:child_process'
import { createClient } from '@supabase/supabase-js'
import { childFailure, diagnostic, prefix, Trace } from './diagnostics.ts'

const message = 'Database error saving new user'
const synthetic = 'PRIVATE_SENTINEL'

test('real setup subprocess fails closed before networking on invalid configuration',()=>{
  const result = spawnSync(process.execPath,['tests/database/security.ts','setup'],{
    encoding:'utf8',env:{DB_TEST_URL:'invalid',DB_TEST_SECRET:synthetic},
  })
  assert.equal(result.status,1)
  assert.equal(result.stdout,'')
  assert(!result.stderr.includes(synthetic))
  const report = childFailure(result.stderr,result.status)
  assert.equal(report.assertion,'configuration')
  assert.equal(report.exitCode,1)
})

async function rejection(code: string, status = 500) {
  const trace = new Trace()
  trace.start('rejectionStatus',3)
  let calls = 0
  // In-memory HTTP response only. No network or database authorization claims.
  const client = createClient('http://127.0.0.1:54321','synthetic',{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async () => {
      calls++
      const response = Response.json({code,message,detail:synthetic},{status})
      await trace.observe(response)
      return response
    }},
  })
  const result = await client.auth.signUp({email:'synthetic@example.com',password:synthetic})
  assert.equal(calls,1)
  return {trace,result}
}

test('auth-js drops the 500 code, but the original response still proves it',async () => {
  const {trace,result} = await rejection('unexpected_failure')
  assert.equal(result.error?.status,500)
  assert.equal(result.error?.code,undefined)
  trace.rejection(result)
})
test('wrong or unknown wire code fails even with the expected status and text',async () => {
  for (const code of [synthetic,'signup_disabled','']) {
    const {trace,result} = await rejection(code)
    assert.throws(()=>trace.rejection(result))
    assert.equal(trace.fields.assertion,'rejectionCode')
    assert(!JSON.stringify(diagnostic(trace.fields)).includes(synthetic))
  }
})
test('rate limit remains a failure with a bounded status and attempt',async () => {
  const {trace,result} = await rejection('over_request_rate_limit',429)
  assert.throws(()=>trace.rejection(result))
  const d = diagnostic(trace.fields)
  assert.equal(d.httpStatus,429)
  assert.equal(d.category,'rate_limit')
  assert.equal(d.attempt,3)
  assert.equal(d.authCode,'over_request_rate_limit')
})
test('unrelated 500, unexpected identity and conflicting SDK code remain failures',async () => {
  const {trace} = await rejection('unexpected_failure')
  const error = {status:500,message}
  const data = {user:null,session:null}
  assert.throws(()=>trace.rejection({error:{...error,message:synthetic},data}))
  assert.throws(()=>trace.rejection({error,data:{...data,user:{}}}))
  assert.throws(()=>trace.rejection({error,data:{...data,session:{}}}))
  assert.throws(()=>trace.rejection({error:{...error,code:'bad_json'},data}))
})
test('only a structured code is accepted as SQLSTATE',async () => {
  const trace = new Trace()
  trace.start('profileResponse',2)
  await trace.observe(Response.json({code:'42501',details:synthetic},{status:403}))
  const d = diagnostic(trace.fields)
  assert.equal(d.sqlstate,'42501')
  assert.equal(d.role,'employee-before-promotion')
  assert.equal(d.category,'database')
  trace.start('session',0)
  assert.equal(diagnostic(trace.fields).sqlstate,null)
  await trace.observe(new Response('42501 '+synthetic,{status:500}))
  assert.equal(diagnostic(trace.fields).sqlstate,null)
  assert.equal(diagnostic(trace.fields).actual,'invalid_response')
})
test('counts and failing assertion survive the subprocess boundary',()=>{
  const trace = new Trace()
  trace.start('profileResponse',1)
  trace.check('profileCount',1,0)
  const d = childFailure(prefix+JSON.stringify(diagnostic(trace.fields))+'\n',1)
  assert.equal(d.operation,'read profile')
  assert.equal(d.assertion,'profileCount')
  assert.equal(d.expectedCount,1)
  assert.equal(d.actualCount,0)
  assert.equal(d.exitCode,1)
  assert.equal(d.category,'count_mismatch')
  assert.equal(d.cleanup,'pending')
})
test('never relay arbitrary process text, injected fields, headers or invalid numbers',()=>{
  const malicious = {scenario:'TC-03',assertion:'accounts',operation:synthetic,role:synthetic,
    headers:{Authorization:synthetic},body:synthetic,actual:synthetic,authCode:synthetic,
    sqlstate:synthetic,attempt:999,httpStatus:999,expectedCount:-1,actualCount:synthetic,
    cleanup:synthetic,category:synthetic,password:synthetic,env:synthetic}
  const d = childFailure(synthetic+'\n'+prefix+JSON.stringify(malicious)+'\n'+synthetic,1)
  assert(!JSON.stringify(d).includes(synthetic))
  assert.equal(d.httpStatus,null)
  assert.equal(d.attempt,null)
  assert.equal(d.sqlstate,null)
  assert.equal(d.actualCount,null)
  for (const stderr of [synthetic,prefix+'{',prefix+'null',prefix+synthetic.repeat(200)]) {
    assert.equal(childFailure(stderr,null).actual,'process_error')
  }
})
