import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { ProcessFailure, Report } from './report.ts'

const [copy,stage,status]=process.argv.slice(2)
const report=new Report(copy)
report.stream='gate'
const file=(path:string)=>readFileSync(path,'utf8')
const quality = [
  ['dependencies','ls'], ['regression','test','--','--reporter=json','--outputFile=build/regression-'+copy+'.json'], ['lint','run','lint'],
  ['typecheck','run','typecheck'], ['build','run','build'],
  ['diagnostics','--test','--test-reporter=tap','tests/database/diagnostics.test.ts','tests/database/report.test.ts'],
]
function verifyQuality() {
  for (const [label,...args] of quality) {
    report.start(11,'operator',label,'exit 0')
    const windowsNpm=process.platform==='win32' && label!=='diagnostics'
    if(windowsNpm) args.unshift(join(dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'))
    const result=spawnSync(windowsNpm || label==='diagnostics'?process.execPath:'npm',args,{
      encoding:'utf8',maxBuffer:16*1024*1024,stdio:'pipe'})
    if(result.error || result.status!==0) {
      const failures:string[]=[]
      if(label==='diagnostics') {
        for(const match of (result.stdout??'').matchAll(/^not ok (\d{1,4}) - /gm)) failures.push('node-'+match[1])
      }
      if(label==='regression') {
        try {
          const data=JSON.parse(file('build/regression-'+copy+'.json'))
          for(const suite of data.testResults) suite.assertionResults.forEach((r:{status:string},i:number)=>{
            if(r.status==='failed') failures.push('vitest-'+(i+1))
          })
        } catch { failures.push('report-invalid') }
      }
      console.error(JSON.stringify({process:label,copy,exit:result.status,failures}))
      report.fail(new ProcessFailure())
    }
    else report.finish()
  }
  for (const dir of ['src','dist','tests','docs']) {
    try {
      report.check(11,'operator','scan.'+dir,'no credential patterns',()=>{
        for (const entry of readdirSync(dir,{recursive:true,withFileTypes:true})) {
          if(!entry.isFile()) continue
          const content=file(entry.parentPath+'/'+entry.name)
          assert(!/sb_secret_[\w-]{15,}|gh[pousr]_[\w]{30,}|-----BEGIN (?:RSA )?PRIVATE KEY-----|eyJ[\w-]{12,}\.[\w-]{15,}\.[\w-]{15,}/.test(content))
        }
      })
    } catch { report.failed=true }
  }
  report.check(11,'operator','fallback','SPA fallback',()=>assert.equal(file('dist/_redirects').trim(),'/* /index.html 200'))
  report.requireComplete([11])
}

try {
  if(stage==='quality' && ['a','b'].includes(copy)) verifyQuality()
  else if(stage==='compare' && copy==='both') {
    const a=JSON.parse(file('a/evidence.json')), b=JSON.parse(file('b/evidence.json'))
    for (const field of ['catalog','rates','setup','verify']) {
      try {
        report.check(12,'operator','compare.'+field,'present and identical',()=>{
          assert(a[field]?.length>0)
          assert.deepEqual(a[field],b[field])
        },'confirmed')
      } catch { report.failed=true }
    }
    report.requireComplete([12])
  } else if(['a','b','both'].includes(copy) &&
    ['isolation','install','start','teardown','comparison','migration','verification'].includes(stage)) {
    const tc=stage==='install'?11:['teardown','comparison','verification'].includes(stage)?12:1
    if(status==='BLOCKED' || status==='NOT RUN') report.blocked(tc,stage,status)
    else {
      report.start(tc,'operator',stage,'exit 0')
      if(status==='PASS') report.finish()
      else report.fail(new ProcessFailure())
    }
    report.requireComplete()
  } else throw new Error()
} catch(error) {
  if(!report.active && !report.failed) report.start(stage==='quality'?11:12,'operator','gate.inputs','valid')
  report.fail(error)
  process.exitCode=1
}
