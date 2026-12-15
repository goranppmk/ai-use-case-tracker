import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Report } from './report.ts'

// The reviewed manifest is static. Never regenerate it from a live run.
export function manifest() {
  const entries=new Map<string,string>()
  function add(id:string,expected:string) {
    if(!expected || entries.has(id)) throw Error('invalid manifest')
    entries.set(id,expected)
  }
  const text=readFileSync(new URL('./assertions.txt',import.meta.url),'utf8')
  for(const line of text.trim().split(/\r?\n/)) {
    const split=line.indexOf('|')
    const id=line.slice(0,split), expected=line.slice(split+1)
    if(expected!=='snapshot') add(id,expected)
    else {
      for(const [role,table] of [['manager','use_cases'],['manager','departments'],
        ['employee-A','profiles'],['employee-B','profiles'],['manager','profiles']]) {
        const op=id.replace('.snapshot.','.'+role+'.')+'.GET.'+table
        add(op,'2xx array')
        add(op+'.count','exact content range')
      }
    }
  }
  if(entries.size!==4285) throw Error('incomplete manifest')
  return entries
}

export class Audit {
  pending=new Map<string,string>()
  started=new Set<string>()
  failed=false
  interrupted=false
  constructor() {
    for(const [id,expected] of manifest()) {
      const copies=id.startsWith('TC-12.gate.operator.compare.')?['A+B']:['A','B']
      for(const env of copies) this.pending.set(env+':'+id,expected)
    }
  }
  accept(r:Record<string,unknown>) {
    const key=r.environment+':'+String(r.assertion)
    const expected=this.pending.get(key)
    if(typeof r.environment!=='string' || typeof r.assertion!=='string' || typeof r.status!=='string' ||
       ![r.test,r.stream,r.role,r.operation].every(x=>typeof x==='string') || !expected || expected!==r.expected || [r.test,r.stream,r.role,r.operation].join('.')!==r.assertion ||
       !['START','PASS','FAIL'].includes(String(r.status))) {
      this.failed=true
      return false
    }
    if(r.status==='START') {
      if(this.started.has(key)) { this.failed=true; return false }
      this.started.add(key)
    } else {
      if(!this.started.delete(key)) { this.failed=true; return false }
      this.pending.delete(key)
      if(r.status!=='PASS') this.failed=true
    }
    return true
  }
  complete() { return !this.failed && this.pending.size===0 && this.started.size===0 }
}

// TAP ordinals in diagnostics.test.ts then report.test.ts, followed by Vitest in App.test.tsx.
const nodeTests=['configuration','auth-code','wire-code','rate-limit','identity','sqlstate','counts','redaction',
  ...['catalog','constraint','registration','promotion','anonymous','owner','isolation','review-fields',
    'authors','timestamps','regression','cleanup'].map(stage=>'safe-'+stage),
  'continuation','missing','descriptor','bad-input','non-ci','comparison','login-ab','traversal','signup','manifest','events']
const appTests=['home','footer-home','footer-missing','return-missing','return-encoded']
export function supplementary(r:Record<string,unknown>) {
  if(r.assertion!==undefined || !['a','b','both'].includes(String(r.copy)) || typeof r.copy!=='string') return
  if(typeof r.denied==='string' && ['schema auth','schema public','schema tracker_private','function uid',
    'function case_authors','table profiles','table use_cases','unknown'].includes(r.denied))
    return {copy:r.copy,event:'rpc_denial',object:r.denied}
  if(r.cleanup==='stack_removed' || r.cleanup==='fixture_reconciliation_unconfirmed')
    return {copy:r.copy,event:r.cleanup}
  if(r.event==='catalog_match' || r.event==='catalog_mismatch' || r.event==='verification_failed' || r.event==='comparison_blocked') return {copy:r.copy,event:r.event}
  if(typeof r.process==='string' && ['install','dependencies','regression','lint','typecheck','build','diagnostics','probe','docker','supabase','start','teardown'].includes(r.process)
    && (r.exit===null || Number.isInteger(r.exit) && Number(r.exit)>=0 && Number(r.exit)<=255)
    && Array.isArray(r.failures) && r.failures.every(x=>typeof x==='string' && /^(node-\d{1,4}|vitest-\d{1,4}|report-invalid)$/.test(x)))
    return {copy:r.copy,event:r.process,exit:r.exit,failures:r.failures.map((id:string)=>{
      const [suite,n]=id.split('-')
      const name=(suite==='node'?nodeTests:appTests)[Number(n)-1]
      return name?id+'-'+name:id
    })}
}

async function main() {
  const audit=new Audit()
  const safe=new Report('both',()=>{})
  const totals:Record<string,Record<string,number>>={}
  function count(env:string,test:string,status:string) {
    const row=totals[env+'.'+test]??={PASS:0,FAIL:0,BLOCKED:0,'NOT RUN':0}
    row[status]++
  }
  const reasons=['unexpected response','unexpected status','assertion mismatch','rate limit','subprocess failed',
    'invalid response','timeout','unexpected exception','duplicate assertion']
  for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})) {
    if(!line.trimStart().startsWith('{')) {
      if(line.trim()) console.log('AUDIT non-record',createHash('sha256').update(line).digest('hex').slice(0,16))
      continue
    }
    try {
      const r=JSON.parse(line)
      const extra=supplementary(r)
      if(extra) {
        console.log('EVENT',JSON.stringify(extra))
        if(!['stack_removed','rpc_denial'].includes(extra.event)) audit.failed=true
        continue
      }
      if(!audit.accept(r)) {
        const fingerprint=createHash('sha256').update(String(r.assertion)).digest('hex').slice(0,16)
        console.log('AUDIT',r.status==='BLOCKED'?'dependency':'invalid or duplicate',fingerprint)
        continue
      }
      if(r.status==='START') continue
      safe.observe(r.http,r.code)
      const reason=reasons.includes(r.reason)?r.reason:null
      const actual=r.actual===r.expected || r.actual===safe.wire.code ||
        ['HTTP 200','unchanged','unrecognized response',...reasons].includes(r.actual) ||
        (typeof r.actual==='string' && /^number \d{1,4}$/.test(r.actual))?r.actual:'mismatch'
      const persisted=['not applicable','pending','unchanged','confirmed','mismatch','unverified'].includes(r.persisted)
        ? r.persisted:'unverified'
      count(r.environment,r.test,r.status)
      // The identifier includes test, stream, role and operation.
      console.log('RESULT',JSON.stringify({environment:r.environment,assertion:r.assertion,status:r.status,
        expected:r.expected,actual,...safe.wire,persisted,reason}))
    } catch { audit.failed=true; console.log('AUDIT malformed record') }
  }
  const blocked=audit.failed
  for(const [key,expected] of audit.pending) {
    const [environment,assertion]=key.split(':')
    const interrupted=audit.started.has(key)
    const status=interrupted?'FAIL':blocked?'BLOCKED':'NOT RUN'
    count(environment,assertion.slice(0,5),status)
    console.log('RESULT',JSON.stringify({environment,assertion,status,expected,actual:'no terminal result',
      http:null,code:null,persisted:'unverified',reason:interrupted?'interrupted':blocked?'prerequisite unavailable':'missing'}))
  }
  for(const [group,row] of Object.entries(totals).sort()) console.log('TOTAL',group,JSON.stringify(row))
  if(!audit.complete()) process.exitCode=1
}
if(import.meta.main) await main()
