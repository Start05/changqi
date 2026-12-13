// Only the service ID leaves the browser. No questions or form values are sent.
const originalStep=stepCard
stepCard=function(a){
 const html=originalStep(a)
 const {index}=focusStep(a.id,question)
 return html+'<small data-cq="'+a.id+'" data-index="'+index+'">正在核对公开指引…</small>'
}
async function loadSteps(node){
 try{
  const id=node.dataset.cq
  const r=await fetch('/api/guide/'+id)
  if(!r.ok)throw Error()
  const d=await r.json()
  if(d.id!==id||JSON.stringify(d.steps)!==JSON.stringify(byId[id].steps))throw Error()
  const tag=node.previousElementSibling
  tag.lastChild.textContent=d.steps[Number(node.dataset.index)]
  node.textContent=d.source==='redis'?'指引已核对 · Redis 缓存':d.source==='pglite'?'指引已核对 · PGlite':'指引已核对 · PostgreSQL'
 }catch{node.textContent='在线核对不可用，已保留本地指引。'}
}
new MutationObserver(()=>{
 for(const node of app.querySelectorAll('[data-cq]:not([data-loaded])')){
  node.dataset.loaded='1'
  loadSteps(node)
 }
}).observe(app,{subtree:true,childList:true})
fetch('/healthz').then(r=>r.json()).then(h=>{
 if(h.guides===7&&h.redis==='PONG'&&h.postgresql)$('mode').textContent='数据库已连接'
}).catch(()=>{})
