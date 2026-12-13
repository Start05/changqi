function examplePlan(){
 const now=dayNumber(todayText())
 return {credits:'60',current:'3.30',scale:'4',target:'3.40',pending:'15',expected:'3.90',days:'5',release:isoDay(now+15),first:isoDay(now+17),second:isoDay(now+35),level:'其他学院',kind:'英文材料等其他需求',demo:true}
}
let choicePlan=examplePlan(),picked=null,completed=new Set()
function dateLabel(n){return isoDay(n).slice(5).replace('-',' / ')}
function planField(key,label,type='number',options=[]){
 const v=choicePlan[key]
 const disabled=choicePlan.imported&&['credits','current'].includes(key)||+choicePlan.pending===0&&['expected','release'].includes(key)
 return `<label>${label}${type==='select'?`<select name="${key}">${options.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${key}" type="${type}" ${type==='number'?'step="'+(key==='days'?1:.01)+'" min="0"':''} value="${esc(v)}" ${disabled?'disabled':''}>`}</label>`
}
function delayPlan(el){
 choicePlan.delay=+el.value;completed.clear();picked=null
 $('delay-label').textContent=el.value+' 天'
 $('comparison').innerHTML=renderRounds()
}
function planner(){
 const f=planField, v=choicePlan
 page('plan',`<div class="flight"><div><div class="overline">常州工学院　 /　 考研、留学与交换</div>
 <h1>哪一批能用上新成绩？</h1><p>从截止日倒推办证时间，比一比两批申请的成绩和材料。</p></div>
 <svg class="routeart" viewBox="0 0 385 148" aria-hidden="true">
 <g fill="none" stroke="#74c7b0" stroke-width="1" opacity=".56"><circle cx="246" cy="131" r="116"/><ellipse cx="246" cy="131" rx="66" ry="116"/><ellipse cx="246" cy="131" rx="112" ry="44"/><path d="M130 131H362M246 15V148M150 66Q240 26 343 66"/></g>
 <path d="M18 116 Q105 -24 195 76 T340 37" stroke="#fdd488" stroke-width="2.4" fill="none" stroke-dasharray="5 6"/><circle cx="18" cy="116" r="6" fill="#ffce7e"/><path fill="#fff9e9" d="M307 25l61 -14 -32 51 -5 -22z"/><path fill="#ffce7e" d="M331 40l37 -29 -32 37 -11 6z"/></svg>
 </div><div class="plan-tools noprint"><span id="plan-mode">${planNote()}</span><div><button onclick="schools()">查看考研与留学院校 →</button><button onclick="chooseFile()">${icon('paper',16)} 导入留学无忧课程</button><input id="course-file" type="file" accept=".json" hidden onchange="importCourses(this)"><button onclick="resetPlan(false)">清空重填</button><button onclick="resetPlan(true)">载入示例</button></div></div>
 <div id="course-msg" role="alert"></div>
 <div class="plan-grid"><div class="plan-form box" id="plan-form" oninput="editPlan(event.target)">
 <div class="pair"><h2>成绩与时间</h2><small>同一满分制</small></div>
 <div class="plan-fields">${f('scale','绩点满分','select',['4','5'])}${f('target','自定目标 GPA')}${f('credits','已计入学分')}${f('current','当前 GPA')}${f('pending','待出分学分')}${f('expected','待出分预估 GPA')}</div>
 ${v.imported?'<button class="link" onclick="unlinkCourses()">改为手填成绩</button>':''}
 <div class="plan-fields dates">${f('release','预计出分日','date')}${f('days','办证预留（自然日）')}${f('first','第一批截止','date')}${f('second','第二批截止','date')}</div>
 <div id="stress" class="stress" ${+v.pending?'':'hidden'}><label for="delay" class="pair">如果出分延后 <b id="delay-label">${v.delay||0} 天</b></label><input id="delay" type="range" min="0" max="30" step="1" value="${v.delay||0}" oninput="event.stopPropagation();delayPlan(this)"></div>
 <div class="plan-fields campus-info">${f('level','所属学院','select',byId.cert.fields[0].slice(2))}${f('kind','证明需求','select',byId.cert.fields[1].slice(2))}</div>
 <small>导入前请选择满分制，仅导入已计分课程。使用项目公布的要求和预计日期。预留天数由你填写，含节假日，不代表学校办理承诺。信息仅在本页保留。</small></div>
 <div id="comparison" aria-live="polite">${renderRounds()}</div></div>
 <div class="more-help noprint"><b>还有校内手续要办？</b><button onclick="ask('如何开具在读证明')">在读证明</button><button onclick="ask('缓考怎么申请')">缓考申请</button><button onclick="home()">校园问答 →</button></div>`)
}
function planNote(){
 const v=choicePlan
 if(v.source)return v.source+' · '+(v.demo?'成绩与办理为示例':'请核对参数')+' · GPA 目标为个人假设'
 return v.demo?'示例数据 · 日期与绩点均为演示值':v.imported?'已导入 '+v.imported.count+' 门课 · 请核实目标和日期':'自定义推演 · 请逐项确认所有输入'
}
function resetPlan(demo){
 if(!choicePlan.demo&&!confirm('替换本页输入和清单进度？'))return
 choicePlan=examplePlan()
 if(!demo)Object.assign(choicePlan,{credits:'',current:'',target:'',pending:'0',expected:'',release:'',first:'',second:'',days:'',demo:false})
 picked=null;completed.clear();planner()
}
function unlinkCourses(){delete choicePlan.imported;completed.clear();picked=null;planner()}
function chooseFile(){$('course-file').click()}
async function importCourses(input){
 const file=input.files[0];if(!file)return
 try{
  if(file.size>150000)throw Error('文件超过 150 KB，请仅导入课程数据')
  const summary=courseSummary(JSON.parse(await file.text()),+choicePlan.scale)
  Object.assign(choicePlan,{credits:String(summary.credits),current:summary.current,imported:summary,demo:false})
  picked=null;completed.clear();planner()
 }catch(e){$('course-msg').textContent=e instanceof SyntaxError?'无法读取 JSON 文件，请重新导出。':e.message;input.value=''}
}
function editPlan(el){
 if(!el.name)return
 const v=choicePlan
 if(el.name==='scale'&&v.imported){el.value=v.scale;$('course-msg').textContent='请先改为手填成绩，切换满分制后重新导入。';return}
 if(['first','second'].includes(el.name))delete v.source
 v[el.name]=el.value;v.demo=false;picked=null;completed.clear()
 $('stress').hidden=+v.pending===0
 if(el.name==='pending'||el.name==='release'){v.delay=0;$('delay').value=0;$('delay-label').textContent='0 天'}
 for(const n of ['release','expected'])$('plan-form').querySelector('[name="'+n+'"]').disabled=+v.pending===0
 $('course-msg').textContent='';$('plan-mode').textContent=planNote();$('comparison').innerHTML=renderRounds()
}
function roundInfo(r,p){
 if(r.expired)return '申请已截止，请核对下一批通知。'
 if(r.late)return '按当前预留时间，已少 '+(-r.lead)+' 天。'
 if(p.need===null)return '没有待出分课程，按当前成绩核算。'
 return r.included?'可计入新成绩，出分后留有 '+r.slack+' 天余量。':'出分比最晚启动日晚 '+(-r.slack)+' 天，仅计现有成绩。'
}
function planItems(p,r){
 return ['确认项目接受的成绩单版本、绩点口径和截止时区',...(+choicePlan.pending?[r.included?'出分后核对更新的成绩单':'向接收方确认能否后补成绩']:[]),
 ...p.office.items, ...p.office.checks.map(c=>c.label),'按接收方要求提交并保存回执']
}
function changeRound(i){picked=i;$('comparison').innerHTML=renderRounds()}
function checkPlan(el){
 if(el.checked)completed.add(el.value);else completed.delete(el.value)
 $('count-plan').textContent=document.querySelectorAll('.plan-list input:checked').length+' / '+document.querySelectorAll('.plan-list input').length
}
function saveDates(){
 const p=planRounds(choicePlan),r=p.rows[picked??(p.recommend===-1?1:p.recommend)]
 if(r.late)return
 const u=URL.createObjectURL(new Blob([planCalendar(r)],{type:'text/calendar;charset=utf-8'}))
 const link=document.createElement('a');link.href=u;link.download='常启-第'+(r.i+1)+'批.ics';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
}
function renderRounds(){
 let p
 try{p=planRounds(choicePlan)}catch(e){return `<section class="box prompt"><h2>完善推演条件</h2><p>${esc(e.message)}</p>填写两批日期和成绩后，将自动比较可用的成绩单。没有待出分课程时填 0。</section>`}
 const v=choicePlan,i=picked??(p.recommend===-1?1:p.recommend),r=p.rows[i],items=planItems(p,r)
 const name=['第一批','第二批']
 const stamp=p.need===null?'不计待出分课程':'按 '+isoDay(p.available)+' 出分'
 const last=p.rows[1].slack
 const tip=p.need===null||p.rows[1].late?'':last<0?'第二批也赶不上新成绩，请核实是否允许后补。':'再延后 '+(last+1)+' 天，第二批将无法计入新成绩。'
 const requirement=p.need===null?'仅使用已计入学分。':p.need>+v.scale?'即使待出分课程全部满分，也无法达到目标。':'新成绩计入时，待出分课程加权 GPA 至少需 '+p.need.toFixed(2)+'。'
 return `<section class="plan-out"><div class="decision"><h2>${p.recommend===-1?'两批均有缺口，先核对条件':'优先准备'+name[p.recommend]}</h2>
 <p>${requirement}${p.office.state==='ask'?'证明办理方式需向学院确认。':''}</p>
 <small>${stamp}。${tip}按未舍入值判断，不代表录取。${v.demo?'当前为示例。':''}</small></div>
 <div class="rounds">${p.rows.map(x=>`<button aria-pressed="${x.i===i}" class="round ${x.i===i?'chosen':''}" onclick="changeRound(${x.i})">
 <span class="pair"><b>${name[x.i]}</b><span class="flag ${x.viable?'good':''}">${x.reason}</span></span>
 <span class="metric">${!x.pass&&x.gpa.toFixed(2)===p.goal.toFixed(2)?'&lt; '+p.goal.toFixed(2):x.gpa.toFixed(2)} <small>/ ${p.goal.toFixed(2)} 目标</small></span>
 <span class="meter"><i style="width:${100*x.gpa/+v.scale}%"></i><em style="left:${100*p.goal/+v.scale}%"></em></span>
 <span class="date-row"><span>${dateLabel(x.start)}<small>最晚启动</small></span>→<span>${dateLabel(x.end)}<small>申请截止</small></span></span>
 <span class="info">${roundInfo(x,p)}</span></button>`).join('')}</div>
 <div class="printonly">推演日期 ${todayText()} · ${planNote()} · 办理预留 ${v.days} 天 · ${name[i]}截止日 ${isoDay(r.end)} · 最晚启动 ${isoDay(r.start)}</div>
 <div class="plan-list box"><div class="pair"><h2>${name[i]} · 办理清单</h2><span class="tag" id="count-plan">${items.filter((_,j)=>completed.has(i+'-'+j)).length} / ${items.length}</span></div>
 <small>选择上方批次切换清单 · 修改条件将重置进度</small>
 ${items.map((x,j)=>`<label class="todo"><input type="checkbox" value="${i}-${j}" ${completed.has(i+'-'+j)?'checked':''} onchange="checkPlan(this)">${esc(x)}</label>`).join('')}
 <details><summary>查看学校依据和测算方式</summary><p>${byId.cert.answer}</p>${source(byId.cert)}
 <p>先从截止日减去预留天数。若新成绩在最晚启动日或之前可用，按各阶段绩点乘学分之和除以总学分。假设新成绩届时可出具，未考虑重修替代、免修和成绩单冻结。若截止日已过或办理时间不足，不推荐该批次。</p></details>
 <div class="choices noprint">${r.late?'':`<button class="primary" onclick="saveDates()">${icon('calendar',17)} 导出日历</button>`}<button class="outline" onclick="print()">打印清单</button><button class="link" onclick="openForm('cert',false,{level:choicePlan.level,kind:choicePlan.kind})">带入证明预检 →</button></div></div></section>`
}
