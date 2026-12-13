// 招生简章快照。日期仅作自然日推演，签证分支不参与轮次比较。
const examNotice='https://yz.chsi.com.cn/kyzx/jybzc/202609/20260924/2293971512.html'
const programs=[
 {school:'常州大学',area:'国内统考',name:'085404 计算机技术',tags:['计算机'],rule:'全日制专硕，不分方向。复试考程序设计与 C 语言。',tip:'希望在常州读研，可按复试科目安排 C 语言上机练习。',url:'https://gs.cczu.edu.cn/2026/1007/c1798a422809/page.htm'},
 {school:'南京审计大学',area:'国内统考',name:'085404 计算机技术',tags:['数据分析','计算机'],rule:'计算机学院全日制，含大数据审计技术、数据挖掘技术等方向。复试笔试为 C 程序设计。',tip:'想把数据分析用于审计，可准备一个可解释的数据异常分析案例。',url:'https://gs.nau.edu.cn/2026/0920/c4397a161925/page.htm'},
 {school:'上海师范大学',area:'国内统考',name:'085410 人工智能',tags:['人工智能','计算机'],rule:'信息与机电工程学院，全日制专硕。复试涉及外语听说、科研能力及机器学习与模式识别等。',tip:'用英语介绍一次模型实验，解释数据划分、评价指标和错误案例。',url:'https://gr.shnu.edu.cn/zsgl/zsmlgl/zsmlbzcx_ss_wz1.aspx?id=121085410'},
 {school:'曼彻斯特大学',area:'英国',name:'MSc Advanced Computer Science',tags:['计算机'],background:['计算机或 IT'],rule:'通常要求计算机学位且计算机内容至少占 50%。中国申请人须核对院校条件、四年制学位及 85% 或一等学位等值要求。雅思总分 7，单项至少 6.5。',tip:'按学分整理计算机课程，附课程描述。最后一轮后仅视余位考虑。',dates:['2026-11-06','2027-01-01','2027-02-26','2027-05-21'],url:'https://www.manchester.ac.uk/study/masters/courses/list/21573/msc-advanced-computer-science/'},
 {school:'伦敦大学学院',area:'英国',name:'Computer Science MSc',tags:['计算机','跨专业'],background:['数学相关','其他专业'],rule:'转专业项目，要求非计算机、非 IT 背景，至少英国二等一或同等学历。人工智能、机器学习、软件工程也属排除范围。',tip:'备好相当于英国 A-level 数学水平的证明与分析能力证据。两类截止时间均为英国当地时间。',visa:['2027-03-22','2027-08-27'],url:'https://www.ucl.ac.uk/study/prospective-students/graduate/courses/computer-science-msc'},
 {school:'新加坡国立大学',area:'新加坡',name:'Master of Computing · General Track',tags:['跨专业','计算机'],background:['数学相关','其他专业'],rule:'接受各学科良好荣誉学位或同等学历，适合非计算机背景。核对 GRE 或 GMAT 要求，非英语授课者须提交语言成绩，雅思最低 6。',tip:'2027 年 8 月入学。准备覆盖各学期的认证成绩单，检查考试成绩有效期。',dates:['2027-01-31'],url:'https://www.comp.nus.edu.sg/programmes/pg/mcomp-gen/application/',extra:'https://www.comp.nus.edu.sg/programmes/pg/mcomp-gen/admissions/'},
 {school:'香港科技大学',area:'中国香港',name:'MSc in Big Data Technology',tags:['数据分析','计算机'],background:['数学相关','计算机或 IT'],rule:'计算机工程、计算机科学、数学或相关学位。其他专业需 IT 和数学相关工作经验。雅思学术类总分 6.5、各项 5.5，豁免条件见官网。',tip:'按非本地全日制申请核对要求，列出数学课和数据项目中的个人贡献。',dates:['2026-12-01','2027-03-01'],url:'https://prog-crs.hkust.edu.hk/pgprog/2027-28/msc-bdt'}
]
function recommend(f={},today=todayText()){
 const now=dayNumber(today)
 return programs.filter(p=>!f.area||p.area===f.area).map(p=>{
  const interest=f.tag&&p.tags.includes(f.tag)
  const fit=f.bg&&p.background?p.background.includes(f.bg):null
  const dates=p.visa?(f.visa?[p.visa[f.visa==='需签证'?0:1]]:[]):p.dates||[]
  const upcoming=dates.filter(d=>dayNumber(d)>=now)
  const why=[interest?f.tag+'方向相关':'',fit===true?'背景方向相符':fit===false?'请优先复核专业背景':''].filter(Boolean)
  const score=(interest?3:0)+(fit===true?1:fit===false?-5:0)
  return {...p,upcoming,why:why.join(' · ')||p.tags.join(' / '),score}
 }).sort((a,b)=>b.score-a.score)
}
function deadlineMargin(v,end,today=todayText()){
 const now=dayNumber(today)
 if(!/^\d+$/.test(v.days)||+v.days>180)throw Error('请填写办证预留')
 const pending=decimal(v.pending,200,'待出分学分')
 const start=pending?Math.max(now,dayNumber(v.release)+Number(v.delay||0)):now
 return dayNumber(end)-start-Number(v.days)
}
