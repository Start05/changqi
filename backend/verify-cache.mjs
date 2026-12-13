import assert from 'node:assert/strict'
import {createClient} from 'redis'
import {api} from '../build.mjs'
const url='http://127.0.0.1:8712'
const state=await (await fetch(url+'/healthz')).json()
assert.equal(state.redis,'PONG')
assert.equal(state.guides,7)
const cache=createClient({socket:{host:'127.0.0.1',port:56379,reconnectStrategy:false,connectTimeout:3000}})
cache.on('error',()=>console.error('Redis unavailable'))
await cache.connect()
try{
 const info=await cache.info('server')
 console.log('Redis',info.match(/redis_version:([^\r\n]+)/)?.[1])
 for(const a of api.list){
  const key='changqi:guide:'+state.version+':'+a.id
  const ttl=await cache.ttl(key)
  assert.ok(ttl>=0&&ttl<=1800,a.id+' TTL out of range')
  assert.deepEqual(JSON.parse(await cache.get(key)),a.steps)
  const result=await (await fetch(url+'/api/guide/'+a.id)).json()
  assert.deepEqual(Object.keys(result).sort(),['id','source','steps'])
  assert.equal(result.source,'redis')
  assert.equal(result.id,a.id)
  assert.deepEqual(result.steps,a.steps)
  console.log(a.id,'ttl',ttl,'content OK')
 }
 assert.equal((await fetch(url+'/api/guide/exam?question=example')).status,404)
 console.log('7/7 Redis entries verified, query parameters rejected')
}finally{await cache.quit()}
