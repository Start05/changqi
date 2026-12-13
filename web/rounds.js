// The two plans share a GPA scale. Dates are calendar days, not school working days.
const DAY_MS=86400000
function dayNumber(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('请补全日期')
 const ms=Date.parse(s+'T00:00:00Z')
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==s||s<'1900-01-01'||s>'9998-12-31')throw Error('请核对日期')
 return ms/DAY_MS
}
const isoDay=n=>new Date(n*DAY_MS).toISOString().slice(0,10)
function todayText(){
 const d=new Date()
 return isoDay(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY_MS)
}
function decimal(raw,max,label,min=0){
 if(!['string','number'].includes(typeof raw)||!/^\d+(\.\d{1,2})?$/.test(String(raw))||+raw>max||+raw<min)throw Error('请核对'+label+'（'+min+' 至 '+max+'，最多两位小数）')
 return Math.round(Number(raw)*100)
}
function courseSummary(file,scale){
 if(file?.format!=='changqi.courses.v1'||!Array.isArray(file.courses)||!file.courses.length||file.courses.length>500)throw Error('请选择留学无忧导出的课程文件（1 至 500 门）')
 let credits=0,points=0
 for(const c of file.courses){
  const count=decimal(c?.credits,100,'课程学分',0.01)
  credits+=count;points+=count*decimal(c?.gpa,scale,'课程绩点')
 }
 if(credits>100000)throw Error('总学分超出范围')
 return {credits:credits/100,current:(Math.round(points/credits)/100).toFixed(2),points,count:file.courses.length}
}
function planRounds(v,today=todayText()){
 const now=dayNumber(today),max=Number(v.scale)
 if(![4,5].includes(max))throw Error('请选择同一绩点满分制')
 const done=decimal(v.credits,1000,'已计入学分',0.01),pending=decimal(v.pending,200,'待出分学分')
 const past=decimal(v.current,max,'当前绩点'),goal=decimal(v.target,max,'目标绩点')
 const expect=pending?decimal(v.expected,max,'预估绩点'):0
 const weighted=v.imported?.points??done*past
 if(v.imported&&(!Number.isSafeInteger(weighted)||weighted<0||weighted>done*max*100||Math.round(weighted/done)!==past||v.imported.credits!==done/100))throw Error('请重新导入成绩')
 const need=pending?Math.max(0,Math.ceil((goal*(done+pending)-weighted)/pending))/100:null
 const delay=Number(v.delay??0)
 if(!Number.isInteger(delay)||delay<0||delay>30)throw Error('请核对延后天数')
 const available=pending?dayNumber(v.release)+delay:now
 if(!/^\d+$/.test(String(v.days))||+v.days>180)throw Error('办理预留请填 0 至 180 个整日')
 const a=dayNumber(v.first),b=dayNumber(v.second)
 if(b<=a)throw Error('第二批截止日应晚于第一批')
 const office=inspect('cert',{level:v.level,kind:v.kind})
 if(office.state==='missing')throw Error('请确认学院和材料要求')
 const rows=[a,b].map((end,i)=>{
  const start=end-Number(v.days),expired=now>end,late=now>start
  const included=pending>0&&available<=start
  const num=weighted+(included?pending*expect:0),den=done+(included?pending:0)
  const gap=num-goal*den,pass=gap>=0
  const reason=expired?'已截止':late?'预留不足':!pass?'绩点不足':included?'预计达标':'当前达标'
  return {i,end,start,expired,late,included,pass,reason,viable:!late&&pass,gpa:num/den/100,lead:start-now,slack:start-available}
 })
 return {now,rows,need,office,available,goal:goal/100,recommend:rows.findIndex(r=>r.viable)}
}
function planCalendar(row){
 const events=[[row.start,'核对成绩单与在读证明'],[row.end,'核对项目申请截止时间']]
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Changqi//Planner//ZH']
 events.forEach(([d,title],n)=>lines.push('BEGIN:VEVENT','UID:cq-'+row.i+'-'+d+'-'+n+'@changqi.invalid','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+isoDay(d).replaceAll('-',''),'DTEND;VALUE=DATE:'+isoDay(d+1).replaceAll('-',''),'SUMMARY:常启 · 第'+(row.i+1)+'批 · '+title,'END:VEVENT'))
 return lines.concat('END:VCALENDAR','').join('\r\n')
}
