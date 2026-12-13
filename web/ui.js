function docLink(k){
 const intro=k==='学校简介'
 return '<a target="_blank" rel="noreferrer" href="'+(intro?'https://www.czu.cn/12/list.htm':'https://gjyj.czu.cn/_upload/article/files/21/9f/878f5f854eb9aff3f355effbe190/f58a28ad-19c6-4003-8eae-3400216b5910.pdf')+'">'+(intro?'常州工学院官网 · 学校简介':'《常州工学院章程》公开版 · 条文摘要')+' ↗</a>'
}
const $=id=>document.getElementById(id), app=$('app')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
let question='',answers=[]
function page(id,body){

 for(let n of ['home','hall','lib','plan','schools'])$(n).className=n===id?'active':''
 app.innerHTML=body;window.scrollTo(0,0)
}
function box(q=''){
 return `<form class="search" onsubmit="event.preventDefault();ask($('q').value)">${icon('search')}<input id="q" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();ask(this.value)}" aria-label="校园问题" maxlength="180" required autocomplete="off" placeholder="输入问题，例如因病如何申请缓考？" value="${esc(q)}"><button type="button" onclick="ask($('q').value)" class="primary">提问 ${icon('arrow',18)}</button></form>`
}
function cards(rows){
 return '<div class="grid">'+rows.map(a=>`<button class="tile" onclick="openForm('${a.id}',false)"><span class="icon">${icon(a.icon,25)}</span><span><h3>${a.name}</h3><small>${a.desc}</small></span>${icon('right',18)}</button>`).join('')+'</div>'
}
function home(){
 page('home',`<section class="hero">${campus()}<div class="eyebrow">常州工学院　 /　 校园办事助手</div>
 <h1>有事要办？问问常启</h1>${box()}
 <div class="links"><span>试试问</span>${['理论考试因病想缓考，还没有证明','绩点 3.2 能转专业吗','绩点排在前列有没有奖励'].map(q=>`<button onclick="ask('${q}')">${q}</button>`).join('')}</div></section>
 <button class="outline space" onclick="planner()">交换申请能赶上哪一批？打开推演 →</button><div class="section pair"><h2>常用事项</h2><button class="link" onclick="hall()">全部 7 项 ${icon('right',16)}</button></div>
 ${cards(list.slice(0,6))}
 <div class="section"><h2>政策问答</h2></div>
 <div class="grid">${['奖学金和助学金有什么区别？','对学校处分不服怎么办？','学生享有哪些权利？'].map(q=>`<button class="inline" onclick="ask('${q}')">${q}${icon('right',16)}</button>`).join('')}</div>`)
}
function hall(){
 page('hall','<h1>办事大厅</h1><p class="sub">选择事项，先核对适用范围，再生成个人准备清单。</p><div class="space">'+cards(list)+'</div><div class="callout">核对信息只在当前页面处理。请勿输入姓名、学号或联系方式。这里不会向学校提交申请。</div>')
}
function source(a){
 return `<div class="source">${icon('book',18)}　<a target="_blank" rel="noreferrer" href="${a.url}">${a.source} ↗</a>${a.extra?`<br><a href="${a.extra[1]}" target="_blank" rel="noreferrer">${a.extra[0]} ↗</a>`:''}</div>`
}
function library(filter=''){
 page('lib','<h1>政策库</h1><p class="sub">7 份办事指引、11 条章程摘要与学校简介　 /　资料整理于 2026 年 12 月 13 日</p><input type="search" id="filter" placeholder="输入关键词或条号，例如 申诉、第九十条" aria-label="搜索资料" oninput="filterData(this.value)"><div class="box space" id="results"></div>')
 $('filter').value=filter;filterData(filter)
}
function filterData(q){
 const f=q.trim()
 $('results').innerHTML=list.filter(a=>(a.name+a.answer+a.source).includes(f)).map(a=>`<details><summary>${a.name}　<small>${a.scope}</small></summary><p>${a.answer}</p>${source(a)}<button class="link" onclick="openForm('${a.id}',false)">开始预检 →</button></details>`).join('')+articles.filter(k=>(k+charter[k]).includes(f)).map(k=>`<details><summary>${k}　<small>${esc(charter[k].slice(0,30))}…</small></summary><p>${esc(charter[k])}</p><small>《常州工学院章程》${docLink(k)}</small></details>`).join('')||'没有匹配的资料，请换个关键词。'
}
function showAnswer(){
 page('home',`<button class="back" onclick="home()">${icon('left',18)} 返回首页</button><div class="question">${box(question)}</div>
 <div class="bar pair"><h2>${answers.length>1?'找到多项相关指引':answers.length?'查询结果':'暂时没有可靠依据'}</h2><span class="tag" id="origin">本地检索</span></div>
 ${answers.map(id=>{let a=byId[id];return a?`<div class="box"><div class="row"><div class="icon">${icon(a.icon)}</div><div><h2>${a.name}</h2><div class="sub">${a.scope}</div></div></div><p class="answer">${a.answer}</p>${stepCard(a)}${source(a)}<button class="primary" onclick="openForm('${id}',true)">核对条件与材料 ${icon('arrow',17)}</button></div>`:`<div class="box"><h3>${id==='学校简介'?'常州工学院学校简介':'《常州工学院章程》'+id}</h3><p class="answer">${esc(charter[id])}</p><small>${docLink(id)}</small></div>`}).join('')||'<div class="box"><h3>当前资料无法回答这个问题。</h3><p>请补充具体事项，例如“国家奖学金”或“国家助学金”，也可以直接联系主管部门。金额、实时名额和个案审批结果需要最新通知。</p><button class="outline" onclick="library()">查看政策库</button></div>'}
 `)
}
function stepCard(a){
 const {index,label}=focusStep(a.id,question)
 return `<div class="callout"><strong>${label} · 第 ${index+1} 步</strong><br>${esc(a.steps[index])}</div>`
}
function ask(q){
 if(!q.trim())return
 question=q.trim()
 if(/考研|选校|院校推荐|大学推荐|留学建议|留学推荐|推免/.test(question))return schools()
 if(/(留学|交换生|出国|海外|申请批次|升学).*(赶上|哪一批|规划|绩点|截止|推演|时间|排程)|成绩单.*赶上.*申请/.test(question))return planner()
 const choice=awardChoice(question)
 if(choice==='live'){answers=[];showAnswer();return}
 if(choice)return awardPanel(choice)
 answers=match(question);showAnswer()
}
function awardPanel(choice){
 const school=choice==='school'
 page('home',`<button class="back" onclick="home()">${icon('left',18)} 返回首页</button><div class="question">${box(question)}</div>
 <div class="bar pair"><h2>${school?'核对校级奖学金通知':'你想了解哪一类奖励？'}</h2><span class="tag">本地澄清</span></div>
 <section class="box"><h2>${school?'请先确认奖项全称和评选学年':'先选奖项，再核对条件'}</h2>
 <p class="answer">${school?'当前资料未收录校级奖学金评选细则。请向所在学院核实当年通知、评选范围和材料截止日期。国家奖学金的排名条件不能直接套用。':'仅凭绩点或排名无法判断能否获奖。选择国家奖学金可以查看已有指引，校级奖学金需要另查当年的通知。'}</p>
 <div class="choices">${school?'<button class="outline" onclick="awardPanel(&quot;ask&quot;)">重新选择奖项</button>':'<button class="primary" onclick="ask(&quot;国家奖学金怎么评审&quot;)">国家奖学金 →</button><button class="outline" onclick="awardPanel(&quot;school&quot;)">校级奖学金 →</button>'}</div></section>`)
}
function openForm(id,fromQ,values=null){
 let a=byId[id],v=values||prefill(id,fromQ?question:'')
 let fields=a.fields.map(([k,label,...opts])=>`<label class="field" id="line-${k}">${label}${k in v&&!values?'<em>从提问预填，请核对</em>':''}
 ${typeof opts[0]==='number'?`<input type="number" required name="${k}" min="${k==='days'?1:0}" max="${opts[0]}" step="${k==='days'?1:.01}" placeholder="${k==='days'?'填入整数天数':'请输入学分数，最多两位小数'}" value="${esc(v[k]??'')}">`:`<select required name="${k}"><option value="">请选择</option>${opts.map(o=>`<option ${v[k]===o?'selected':''}>${o}</option>`).join('')}</select>`}</label>`).join('')
 page('hall',`<button class="back" onclick="${fromQ?'showAnswer()':'hall()'}">${icon('left',18)} 返回${fromQ?'查询结果':'办事大厅'}</button>
 <div class="bar"><h1>${a.name}</h1><div class="sub">${a.scope}</div></div>
 <div class="split"><form class="box" id="intake"><h2>核对办理条件</h2>${fields}
 <button type="button" id="prepare" class="primary wide">生成准备清单 ${icon('arrow',18)}</button><div class="consent">信息仅用于本页核对，不会提交到学校。</div></form>
 <aside class="box"><span class="tag">政策依据</span><p>${a.answer}</p>${source(a)}<button class="link" onclick="ask('${a.name}怎么办')">返回问答查看指引 →</button></aside></div>`)
 const form=$('intake')
 function sync(){
 let data=Object.fromEntries(new FormData(form))
 for(let [k] of a.fields){
 const hide=(id==='leave'&&k==='paper'&&data.type!=='病假')
 form.elements[k].disabled=hide;$('line-'+k).style.display=hide?'none':'block'
 }}
 form.onchange=sync;sync()
 const prepare=()=>{sync();if(form.reportValidity())result(id,fromQ,Object.fromEntries(new FormData(form)))}
 $('prepare').onclick=prepare
 form.onsubmit=e=>{e.preventDefault();prepare()}
 form.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.tagName==='INPUT'){e.preventDefault();prepare()}}
}
function result(id,fromQ,v){
 const a=byId[id],r=inspect(id,v),title={ok:'所列条件已核对',ask:'需要人工确认',fix:'还有条件未满足',missing:'信息有缺失'}
 page('hall',`<button id="edit" class="back noprint">${icon('left',18)} 修改信息</button>
 <div class="pair bar"><h1>${a.name}准备清单</h1><button class="primary noprint" onclick="print()">打印 / 存为 PDF</button></div>
 <p class="sub bar">${a.scope}　 /　${new Date().toLocaleDateString('zh-CN')}　 /　自查结果不代表审批结论</p>
 <div class="split"><section><div class="box"><h2 class="${r.state}">${title[r.state]}</h2>
 ${r.checks.map(c=>`<div class="check"><b class="${c.state}">${{ok:'已核对',ask:'待确认',fix:'待补齐'}[c.state]}</b> ${c.label}</div>`).join('')}
 ${source(a)}<button class="link noprint" onclick="ask('${a.name}怎么办')">回到问答查依据 →</button></div>
 <div class="box"><div class="pair"><h2>准备事项</h2><b class="tag" id="progress">0 / ${r.items.length}</b></div>
 ${r.items.map(t=>`<label class="todo"><input type="checkbox" onchange="countTasks()">${t}</label>`).join('')}</div></section>
 <div class="box"><h2>下一步怎么做</h2><ol>${a.steps.map(s=>'<li>'+s+'</li>').join('')}</ol><div class="callout">${a.answer}</div><button class="outline noprint" onclick="hall()">查看其他事项</button></div></div>`)
 $('edit').onclick=()=>openForm(id,fromQ,v)
}
function countTasks(){$('progress').textContent=document.querySelectorAll('.todo :checked').length+' / '+document.querySelectorAll('.todo').length}
function about(){
 $('modal').innerHTML='<h2>常启的资料与运行方式</h2><p>本地使用例句分类与 BM25 检索，将提问关联到办事指引或章程条文。学生可编辑预填信息，规则只作准备提示。</p><p>本版本只在本机处理问题和表单，步骤提示来自收录的办事指引。</p><p class="sub">常州工学院参赛团队。非校方官方平台。历史文件仅供演示，外部来源需联网查看。</p><button class="primary" onclick="$(\'modal\').close()">知道了</button>'
 $('modal').showModal()
}
