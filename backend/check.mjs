import assert from 'node:assert/strict'
import {api} from '../build.mjs'
const base='http://127.0.0.1:8712'
async function get(path){
 const r=await fetch(base+path,{signal:AbortSignal.timeout(6000)})
 assert.equal(r.status,200)
 return r.json()
}
const h=await get('/healthz')
assert.equal(h.guides,7)
assert.equal(h.redis,'PONG')
assert.ok(h.postgresql)
console.log(h)
const page=await (await fetch(base+'/')).text()
assert.match(page,/数据库已连接/)
assert.match(page,/connect-src 'self'/)
let cold=0
for(const a of api.list){
 const first=await get('/api/guide/'+a.id)
 const next=await get('/api/guide/'+a.id)
 assert.deepEqual(first.steps,a.steps)
 assert.deepEqual(next.steps,a.steps)
 assert.equal(next.source,'redis')
 if(first.source===h.engine)cold++
 console.log(a.id,first.source,'->',next.source)
}
assert.equal((await fetch(base+'/api/guide/missing')).status,404)
assert.equal((await fetch(base+'/api/guide/exam',{method:'POST'})).status,405)
console.log('verified 7 guides, cold reads:',cold,'repeat hits: 7')
if(process.argv.includes('--cold'))assert.equal(cold,7)
