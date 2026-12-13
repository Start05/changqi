import assert from 'node:assert/strict'
import {api} from '../build.mjs'
import fs from 'node:fs'
import vm from 'node:vm'
const {planRounds,courseSummary,planCalendar,isoDay,dayNumber}=api
const v={credits:60,current:'3.30',target:'3.40',scale:'4',pending:15,expected:3.90,days:5,release:'2027-01-02',first:'2027-01-04',second:'2027-01-20',level:'其他学院',kind:'英文材料等其他需求'}
const run=patch=>planRounds({...v,...patch},'2026-12-15')
const r=run({})
assert.equal(r.recommend,1)
assert.equal(r.need,3.8)
assert.equal(r.rows[0].gpa,3.3)
assert.equal(r.rows[1].gpa,3.42)
assert.equal(r.rows[0].slack,-3)
assert.equal(isoDay(r.rows[0].start),'2026-12-30')
assert.equal(run({release:'2026-12-30',expected:3.8}).recommend,0)
assert.equal(run({release:'2026-12-31',expected:3.8}).recommend,1)
assert.equal(run({expected:3.79}).recommend,-1)
assert.equal(run({pending:0,current:3.4,release:''}).recommend,0)
assert.equal(run({days:21,current:4}).rows[0].late,true)
assert.equal(run({days:20,current:4}).rows[0].late,false)
assert.equal(run({first:'2026-12-14'}).rows[0].expired,true)
assert.equal(run({target:4}).need,6.8)
assert.equal(run({scale:5,target:4,current:4.3,expected:4.6}).recommend,0)
assert.equal(run({kind:'日常证明，信息齐全',level:'赫特福德学院'}).office.state,'ok')
assert.equal(r.office.state,'ask')
assert.equal(isoDay(dayNumber('2028-03-01')-1),'2028-02-29')
for(const patch of [{first:'2027-01-20'},{second:'2026-12-10'},{release:'2026-02-29'},{days:1.2},{target:''},{current:4.1},{credits:0},{expected:-1},{scale:3},{kind:'??'}])assert.throws(()=>run(patch))
assert.equal(run({delay:13}).recommend,1)
assert.equal(run({delay:14}).recommend,-1)
assert.throws(()=>run({delay:-1}))
const ics=planCalendar(r.rows[0])
assert.equal(ics.match(/BEGIN:VEVENT/g).length,2)
assert.match(ics,/DTSTART;VALUE=DATE:20261230\r\n/)
assert.match(ics,/DTEND;VALUE=DATE:20270105\r\n/)
assert.ok(!ics.includes('GPA'))
const raw={format:'changqi.courses.v1',courses:[{credits:1,gpa:3.39},{credits:3,gpa:3.4}]}
const summary=courseSummary(raw,4)
assert.equal(summary.current,'3.40')
assert.equal(run({...summary,imported:summary,pending:0}).recommend,-1)
for(const bad of [null,{},[],{credits:1,gpa:4.1},{credits:0,gpa:3},{credits:1,gpa:''}])assert.throws(()=>courseSummary({...raw,courses:[bad]},4))
// Execute the actual Vue export function with synthetic course records, without starting Django.
const path=new URL('../liuxue-wuyou/frontend/src/pages/GpaManagement.vue',import.meta.url)
if(fs.existsSync(path)){
 const source=fs.readFileSync(path,'utf8')
 const fn=source.slice(source.indexOf('function exportChangqi()'),source.indexOf('async function loadGpa('))
 let output
 const semesterOptions={value:[{courses:[{name:'private',credits:1,gpa:3.39}]},{courses:[{code:'private',credits:3,gpa:3.4}]}]}
 vm.runInNewContext(fn+';exportChangqi()', {semesterOptions,Blob,URL:{createObjectURL:b=>{output=b;return 'blob:test'}},document:{createElement:()=>({click(){}})},setTimeout(){}})
 const data=JSON.parse(await output.text())
 assert.deepEqual(data,raw)
 assert.deepEqual(courseSummary(data,4),summary)
 console.log('Vue → JSON → 申请推演通过，未导出课程名或编号')
}
console.log('申请推演边界、证明联动、导入及日历检查通过')
