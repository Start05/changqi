let preference={}
const official=(url,title)=>`<a href="${url}" target="_blank" rel="noreferrer">${title} ↗</a>`
function schoolTiming(p,today){
 if(!p.dates&&!p.visa)return '<b>初试</b>　政治 / 英语二 / 数学二 / 408'
 const timeline=p.visa?`需签证　${p.visa[0]} 17:00<br>无需签证　${p.visa[1]} 10:00`:
 p.dates.map((d,i)=>`<span class="${d<today?'past':''}">${p.dates.length>1?'第 '+(i+1)+' 轮':'申请截止'}　${d}${d<today?' · 已过':''}</span>`).join('<br>')
 let status='所列日期已过，请复核最新安排'
 if(p.visa&&!preference.visa)status='先选英国签证情况，再计算余量'
 else if(p.upcoming.length){
  try{
   const delta=deadlineMargin(choicePlan,p.upcoming[0],today)
   status=`${p.upcoming[0]} · ${delta<0?'还差 '+(-delta)+' 天':delta===0?'没有缓冲时间':'可余 '+delta+' 天'}`
  }catch{status='请在申请推演补全出分与办证信息'}
 }
 return `${timeline}<div class="margin-note">${status}</div>${p.upcoming.length>1?'<button class="outline noprint" onclick="useDates('+programs.findIndex(x=>x.url===p.url)+')">带入最近两轮推演 →</button>':''}`
}
function useDates(index){
 const p=recommend(preference).find(x=>x.url===programs[index].url)
 if(!p||p.upcoming.length<2)return schools()
 if(!choicePlan.demo&&!confirm('替换两批日期并清空清单进度？成绩和办理设置会保留。'))return
 Object.assign(choicePlan,{first:p.upcoming[0],second:p.upcoming[1],source:p.school+' · 第 '+(1+p.dates.indexOf(p.upcoming[0]))+'、'+(1+p.dates.indexOf(p.upcoming[1]))+' 轮'})
 completed.clear();picked=null;planner()
}
function updateSchools(el){
 preference[el.name]=el.value
 $('program-results').innerHTML=schoolResults()
}
function schoolResults(){
 const today=todayText()
 return recommend(preference,today).map(p=>`<article class="box program">
 <div class="pair"><small>${p.area}</small><small>${p.why}</small></div>
 <h2>${p.school}</h2><strong>${p.name}</strong>
 <p>${p.rule}</p><p><b>准备建议　</b>${p.tip}</p>
 <div class="timeline">${schoolTiming(p,today)}</div>
 <div>${official(p.url,'招生原文')}　${p.extra?official(p.extra,'入学要求'):''}</div></article>`).join('')
}
function schools(){
 const field=(name,label,opts)=>`<label>${label}<select name="${name}" onchange="updateSchools(this)"><option value="">不限 / 未定</option>${opts.map(v=>`<option ${preference[name]===v?'selected':''}>${v}</option>`).join('')}</select></label>`
 const today=todayText()
 const state=today<'2026-10-15'?'正式报名尚未开始':today<='2026-10-24'?'请核对当日报名时段':'本届统考网报已结束'
 page('schools',`<div class="flight"><div class="overline">2027 入学　 /　 7 个硕士项目</div><h1>考研与留学选校</h1>
 <p>按地区筛选，按兴趣和本科背景排序。建议供选校调研使用，录取资格和成绩换算请向院校确认。</p></div>
 <div class="school-filters box">${field('area','申请地区',['国内统考','英国','新加坡','中国香港'])}${field('tag','感兴趣的方向',['计算机','人工智能','数据分析','跨专业'])}${field('bg','本科背景',['计算机或 IT','数学相关','其他专业'])}${field('visa','英国签证情况',['需签证','无需签证'])}</div>
 <div class="advice"><p><b>国内考研　${state}</b>　正式报名 2026-10-15 至 10-24，初试 12-19 至 12-20。已报名者核对准考证，准备下一届请等新目录。${official(examNotice,'研招公告')}　推免另查本校资格与${official('https://yz.chsi.com.cn/tm/','推免服务系统')}。</p>
 <p><b>境外申请　${choicePlan.demo?'示例参数':'当前参数'}</b>　按今天或延迟出分日中较晚者，加办证预留，与最近适用截止日比较。按自然日估算，另核对当地时区、名额与送分耗时。<button class="link" onclick="planner()">调整推演参数 →</button></p>
 <small>官网核对日期 2026-12-13 · 静态资料，点击原文查看更新。准备建议由常启整理。</small></div>
 <div id="program-results">${schoolResults()}</div>`)
}
