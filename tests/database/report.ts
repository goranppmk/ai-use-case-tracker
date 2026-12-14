import { writeSync } from 'node:fs'
import { AssertionError } from 'node:assert'

const codes = new Set(['42501','23502','23503','23505','23514','22023','22P02','42P01','42703',
  'P0001','PGRST106','PGRST116','PGRST202','PGRST204','PGRST301','PGRST302','PGRST303',
  'unexpected_failure','invalid_credentials','email_not_confirmed','over_request_rate_limit',
  'over_email_send_rate_limit','user_already_exists','weak_password','bad_jwt','session_not_found'])
export type Role = 'operator'|'anonymous'|'invalid'|'employee-A'|'employee-B'|'manager'|'observer'|'applicant'
export type State = 'not applicable'|'pending'|'unchanged'|'confirmed'|'mismatch'|'unverified'
type Outcome = 'PASS'|'FAIL'|'BLOCKED'|'NOT RUN'
export const verificationCounts = {denials:164, mutations:18, creations:5, deletions:5, filters:4, schemas:2, sessions:6}
export class Stop extends Error {}
export class ProcessFailure extends Error {}
export class RateLimit extends Error {}
export function classify(error: unknown) {
  if (error instanceof RateLimit) return 'rate limit'
  if (error instanceof AssertionError) return 'assertion mismatch'
  if (error instanceof ProcessFailure) return 'subprocess failed'
  if (error instanceof SyntaxError) return 'invalid response'
  if (error instanceof DOMException && error.name === 'TimeoutError') return 'timeout'
  return 'unexpected exception'
}

// Labels are internal constants or loop ordinals. Never pass a path, row, token or error message.
export class Report {
  env: string
  sink: (line:string)=>void
  seen = new Set<string>()
  stream: string
  failed = false
  lastStarted: string|null = null
  lastCompleted: string|null = null
  results: string[] = []
  wire: {http:number|null,code:string|null} = {http:null,code:null}
  state: State = 'not applicable'
  covered = new Set<number>()
  active?: {test:string, assertion:string, role:Role, operation:string, expected:string}
  constructor(copy:string, sink = (line:string)=>{ writeSync(2,line+'\n') }) {
    this.env = copy === 'b' ? 'B' : copy === 'a' ? 'A' : 'A+B'
    this.sink = sink
    this.stream = 'operator'
  }
  observe(status:number|null, code?:unknown) {
    this.wire = {http: status && Number.isInteger(status) && status>=100 && status<=599 ? status : null,
      code: typeof code === 'string' && codes.has(code) ? code : null}
  }
  start(tc:number, role:Role, operation:string, expected:string, state:State='not applicable') {
    if (this.active) throw new Stop()
    this.covered.add(tc)
    const test = 'TC-'+String(tc).padStart(2,'0')
    const assertion = [test,this.stream,role,operation].join('.')
    this.active = {test, assertion,role,operation,expected}
    this.lastStarted = assertion
    this.state = state
    this.observe(null)
    this.emit('START','pending',null)
    if(this.seen.has(assertion)) {
      this.finish('FAIL','duplicate assertion')
      throw new Stop()
    }
    this.seen.add(assertion)
  }
  private emit(status:Outcome|'START',actual:string,reason:string|null) {
    this.sink(JSON.stringify({environment:this.env,stream:this.stream,...this.active,...this.wire,status,actual,reason,
      persisted:this.state,lastStarted:this.lastStarted,lastCompleted:this.lastCompleted}))
  }
  finish(status:Outcome='PASS', reason:string|null=null, actual?:string) {
    if (!this.active) throw new Stop()
    if (status !== 'PASS') this.failed = true
    if (status === 'PASS' || status === 'FAIL') this.lastCompleted = this.active.assertion
    this.emit(status,actual ?? (status==='PASS' ? this.active.expected : reason ?? 'missing'),reason)
    this.results.push(JSON.stringify([this.active.assertion,status,this.wire,this.state]))
    this.active = undefined
  }
  fail(error:unknown) {
    if (this.state!=='not applicable') this.state=error instanceof AssertionError?'mismatch':'unverified'
    if (this.active) {
      const actual=error instanceof AssertionError ? error.actual : null
      const safeCount=typeof actual==='number' && Number.isSafeInteger(actual) && actual>=0 && actual<10000
      this.finish('FAIL',classify(error),safeCount ? 'number '+actual : this.wire.code ?? undefined)
    }
    this.failed = true
  }
  blocked(tc:number, operation:string, status:'BLOCKED'|'NOT RUN'='BLOCKED') {
    if (this.active) throw new Stop()
    const test='TC-'+String(tc).padStart(2,'0')
    this.active={test,assertion:test+'.'+operation,role:'operator',operation,expected:'complete'}
    this.observe(null)
    this.state='unverified'
    this.finish(status,'prerequisite unavailable')
  }
  // Execute an independent read-only check but never clear a prior failure.
  inspect(tc:number,operation:string,expected:string,fn:()=>unknown) {
    try { this.check(tc,'operator',operation,expected,fn) }
    catch(error) { if(!(error instanceof AssertionError)) throw error }
  }
  check(tc:number,role:Role,operation:string,expected:string,fn:()=>unknown, state:State='not applicable') {
    const wire=this.wire
    this.start(tc,role,operation,expected,state)
    this.wire=wire
    try { fn() } catch(error) { this.fail(error); throw error }
    this.finish()
  }
  async attempt(tc:number,role:Role,operation:string,expected:string,fn:()=>Promise<unknown>,independent=false) {
    this.start(tc,role,operation,expected)
    try { await fn(); this.finish() }
    catch(error) {
      this.fail(error)
      if (!independent || error instanceof RateLimit || !(error instanceof AssertionError)) throw error
    }
  }
  requireComplete(mandatory:number[] = []) {
    for (const tc of mandatory) {
      if (!this.covered.has(tc)) this.blocked(tc,'missing','NOT RUN')
    }
    if (this.failed || this.active || !this.results.length) throw new Stop()
  }
}
