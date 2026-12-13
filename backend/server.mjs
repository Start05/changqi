import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import pg from 'pg'
import {createClient} from 'redis'
import html,{api} from '../build.mjs'

const host='127.0.0.1'
const embedded=process.env.CQ_DB==='pglite'
const db=embedded?new (await import('@electric-sql/pglite')).PGlite():new pg.Pool({host,port:55432,user:process.env.CQ_PGUSER||'postgres',
 database:process.env.CQ_DATABASE||'postgres',max:3,connectionTimeoutMillis:4500,query_timeout:5000})
const redis=createClient({socket:{host,port:56379,reconnectStrategy:false,connectTimeout:4000},disableOfflineQueue:true})
if(!embedded)db.on('error',()=>console.error('数据库连接中断'))
redis.on('error',()=>console.error('缓存连接中断'))
const version=createHash('sha256').update(JSON.stringify(api.list)).digest('hex').slice(0,16)
const ids=api.list.map(a=>a.id)
const key=id=>'changqi:guide:'+version+':'+id
const js=readFileSync(new URL('./enhance.js',import.meta.url),'utf8')
const page=html.replace("connect-src 'none'","connect-src 'self'").replace('</body>',()=>'<script>'+js+'</script></body>')
async function initialize(){
 await redis.connect()
 await db.query('CREATE TABLE IF NOT EXISTS cq_public_guides_v1 (revision text, id text, steps jsonb NOT NULL, PRIMARY KEY(revision,id))')
 for(const a of api.list){
  await db.query('INSERT INTO cq_public_guides_v1 VALUES ($1,$2,$3) ON CONFLICT (revision,id) DO UPDATE SET steps=EXCLUDED.steps',[version,a.id,JSON.stringify(a.steps)])
  await redis.del(key(a.id))
 }
}
async function guide(id){
 const value=await redis.get(key(id))
 if(value!==null)return {id,source:'redis',steps:JSON.parse(value)}
 const row=await db.query('SELECT steps FROM cq_public_guides_v1 WHERE revision=$1 AND id=$2',[version,id])
 if(!row.rows.length)throw Error('missing')
 const steps=row.rows[0].steps
 await redis.set(key(id),JSON.stringify(steps),{EX:1800})
 return {id,source:embedded?'pglite':'postgresql',steps}
}
async function health(){
 const q=await db.query("SELECT count(*)::int AS n,current_setting('server_version') AS v FROM cq_public_guides_v1 WHERE revision=$1",[version])
 const pong=await redis.ping()
 return {engine:embedded?'pglite':'postgresql',postgresql:q.rows[0].v,redis:pong,guides:q.rows[0].n,version}
}
const server=createServer(async(req,res)=>{
 function send(code,obj){
  res.writeHead(code,{'Content-Type':(obj===page?'text/html':'application/json')+'; charset=utf-8','Cache-Control':'no-store'})
  res.end(obj===page?page:JSON.stringify(obj))
 }
 try{
  if(req.method!=='GET')return send(405,{error:'GET only'})
  if(req.url==='/')return send(200,page)
  if(req.url==='/healthz'){
   const h=await health()
   return send(h.guides===ids.length&&h.redis==='PONG'?200:503,h)
  }
  const id=req.url.match(/^\/api\/guide\/([a-z]+)$/)?.[1]
  if(!ids.includes(id))return send(404,{error:'unknown guide'})
  return send(200,await guide(id))
 }catch{return send(503,{error:'service unavailable'})}
})
await initialize()
server.listen(8712,host,()=>console.log('Changqi ready on local port 8712'))
