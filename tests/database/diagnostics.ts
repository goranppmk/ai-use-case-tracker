import assert from 'node:assert/strict'

// Only fixed text and bounded numbers may cross the subprocess boundary.
const checks = {
  configuration: ['configure', 'isolated local client'],
  inventoryWrite: ['record fixture', 'private inventory written'],
  session: ['signup', 'user and session without error'],
  rejectionStatus: ['signup', 'HTTP 500'],
  rejectionCode: ['signup', 'unexpected_failure'],
  rejectionMessage: ['signup', 'database rejection message'],
  rejectionIdentity: ['signup', 'no user or session'],
  profileResponse: ['read profile', 'successful array response'],
  profileRange: ['read profile', 'exact content range'],
  profileCount: ['read profile', 'one visible profile'],
  profileTime: ['read profile', 'creation times within 5 seconds'],
  profileFields: ['read profile', 'matching employee profile'],
  signOut: ['end session', 'successful local sign-out'],
  setupExit: ['run setup', 'exit 0 with counted probes'],
  ready: ['read inventory', 'ready marker'],
  attempts: ['read inventory', 'ordered attempts 0 through 10'],
  identity: ['read inventory', 'valid recorded UUID'],
  accounts: ['reconcile Auth', 'only the three recorded identities'],
  profiles: ['reconcile profiles', 'three profiles'],
  employee: ['reconcile profiles', 'matching employee fields'],
  privileges: ['check registration trigger', 'signup owner and required privileges'],
} as const
type Check = keyof typeof checks
const codes = ['unexpected_failure','email_address_invalid','email_address_not_authorized',
  'email_provider_disabled','email_exists','user_already_exists','over_request_rate_limit',
  'over_email_send_rate_limit','signup_disabled','validation_failed','weak_password','bad_json']
const states = ['22023','22P02','23502','23503','23505','23514','42501','42P01','42883','P0001']
const outcomes = ['mismatch','transport','timeout','http_error','invalid_response','no_session',
  'unexpected_identity','process_error','database_error','inventory_error','count_mismatch']
const allowed = (list: string[], value: unknown) =>
  typeof value === 'string' && list.includes(value) ? value : null
const number = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null

export const prefix = 'TC03_SAFE '
export function diagnostic(input: Record<string, unknown>) {
  const id = input.assertion
  const assertion = typeof id === 'string' && Object.hasOwn(checks,id) ? id as Check : 'setupExit'
  const [operation,expected] = checks[assertion]
  const attempt = number(input.attempt,0,10)
  const actual = allowed(outcomes,input.actual) ?? 'mismatch'
  const httpStatus = number(input.httpStatus,100,599)
  const authCode = allowed(codes,input.authCode)
  const sqlstate = allowed(states,input.sqlstate)
  const category = httpStatus === 429 ? 'rate_limit' : sqlstate ? 'database' :
    actual === 'transport' || actual === 'timeout' ? 'network' :
    authCode ? 'auth' : actual === 'mismatch' ? 'assertion' : actual
  return { scenario:'TC-03', attempt, role:attempt === null ? 'batch' :
    ['employee-A','employee-B','employee-before-promotion'][attempt] ?? 'invalid-registration',
    operation, expected, actual, httpStatus, authCode, sqlstate,
    expectedCount:number(input.expectedCount,0,10000), actualCount:number(input.actualCount,0,10000),
    assertion, category, exitCode:number(input.exitCode,0,255), cleanup:'pending' }
}

export function childFailure(stderr: string, exitCode: number | null) {
  const line = stderr.split(/\r?\n/).find(s => s.startsWith(prefix))
  if (line && line.length < 1500) {
    try {
      const parsed = JSON.parse(line.slice(prefix.length))
      if (parsed?.scenario === 'TC-03' && typeof parsed.assertion === 'string' &&
          Object.hasOwn(checks,parsed.assertion)) return diagnostic({ ...parsed, exitCode })
    } catch { /* Fall back to a fixed result, never echo child output. */ }
  }
  return diagnostic({ assertion:'setupExit', actual:'process_error', exitCode })
}

export class Trace {
  fields: Record<string,unknown> = {}
  start(assertion: Check, attempt?: number) {
    this.fields = { assertion, attempt }
  }
  check(assertion: Check, expectedCount?: number, actualCount?: number) {
    Object.assign(this.fields,{ assertion, expectedCount, actualCount,
      actual: expectedCount !== actualCount ? 'count_mismatch' : 'mismatch' })
  }
  async observe(response: Response) {
    this.fields.httpStatus = response.status
    if (response.ok) return
    this.fields.actual = 'http_error'
    try {
      const data = await response.clone().json()
      const code = typeof data.code === 'string' ? data.code : data.error_code
      this.fields.authCode = allowed(codes,code)
      this.fields.sqlstate = allowed(states,data.sqlstate) ?? allowed(states,code)
    } catch { this.fields.actual = 'invalid_response' }
  }
  rejection(result: {error: {status?: number, code?: string, message: string} | null,
    data:{user:unknown,session:unknown}}, step:(id:string,fn:()=>void)=>void=(_,fn)=>fn()) {
    this.fields.assertion = 'rejectionStatus'
    assert.equal(this.fields.httpStatus,500)
    assert.equal(result.error?.status,500)
    // auth-js 2.120.0 drops the code on 500. Require it on the same wire response.
    const error=result.error
    step('unexpected_failure',()=>{
      this.check('rejectionCode')
      assert.equal(this.fields.authCode,'unexpected_failure')
      if (error.code !== undefined) assert.equal(error.code,'unexpected_failure')
    })
    step('database rejection message',()=>{
      this.check('rejectionMessage')
      assert.match(error.message,/database error saving new user/i)
    })
    step('no identity',()=>{
      this.check('rejectionIdentity')
      if (result.data.user || result.data.session) this.fields.actual = 'unexpected_identity'
      assert(!result.data.user && !result.data.session)
    })
  }
}
