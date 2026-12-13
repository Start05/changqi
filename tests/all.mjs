import './run.mjs'
import './new.mjs'
import './holdout.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {api} from '../build.mjs'
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8')
assert.equal(read('./report.md').includes('|否|'),false)
for(const file of ['new-report.md','holdout.md']){
 const examples=read('./'+file).split('\n').slice(5).filter(x=>x.startsWith('|')&&!x.startsWith('|---'))
 assert.equal(examples.length,file==='holdout.md'?30:28)
 const fail=examples.filter(x=>x.split('|')[2]!==x.split('|')[3])
 assert.equal(fail.length,file==='holdout.md'?1:0)
 if(fail.length)assert.ok(fail[0].includes('绩点排在前列有没有奖励'))
}
assert.equal(api.list.length,7)
assert.ok(api.list.every(x=>x.train.split('|').length===8&&x.url.startsWith('https://')))
console.log('当前预期为 157 / 158。已知未命中见 holdout.md。')


await import('./offline.mjs')
await import('./rounds.mjs')
await import('./programs.mjs')
