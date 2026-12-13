const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\u4e00-\u9fffa-z0-9.]/g,'')
const grams=s=>{s=normalize(s);return [...s].slice(1).map((_,i)=>s.slice(i,i+2))}
const articles=Object.keys(charter),numbers=Object.fromEntries([2,3,90,91,92,119,120,121,122,123,127].map((x,i)=>[x,articles[i]]))
function index(rows){
 const tf=rows.map(s=>{const m=new Map;for(const t of grams(s))m.set(t,(m.get(t)||0)+1);return m})
 const len=rows.map(x=>grams(x).length),mean=len.reduce((a,b)=>a+b)/rows.length,df=new Map
 for(const m of tf)for(const k of m.keys())df.set(k,(df.get(k)||0)+1)
 return q=>{const tokens=[...new Set(grams(q))]
 return tf.map((m,i)=>[i,tokens.reduce((score,k)=>{
    const f=m.get(k)||0,d=df.get(k)||0
    return score+Math.log(1+(rows.length-d+.5)/(d+.5))*2.5*f/(f+1.5*(.25+.75*len[i]/mean))
 },0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])}
}
const full=index(articles.map(k=>k+charter[k]))
const serviceRank=index(list.map(x=>x.name+x.desc+x.answer))
// Train a nearest-centroid text classifier locally from labelled short questions.
function unit(v){let l=Math.hypot(...v.values())||1;for(const [k,n] of v)v.set(k,n/l);return v}
function features(s){
 let v=new Map
 for(let k of grams(s))v.set(k,1)
 for(let k of normalize(s))v.set(k,.27)
 return unit(v)
}
const centers=list.map(a=>{
 const sum=new Map
 for(const s of a.train.split('|'))for(const [k,n] of features(s))sum.set(k,(sum.get(k)||0)+n)
 return unit(sum)
})
function rank(q){
 let v=features(q)
 let sim=centers.map((m,i)=>[i,[...v].reduce((z,[k,n])=>z+n*(m.get(k)||0),0)]).sort((a,b)=>b[1]-a[1])
 let rrf=list.map(()=>0)
 for(let route of [sim,serviceRank(q)])route.slice(0,3).forEach(([i,s],j)=>{if(s>0)rrf[i]+=1/(5+j)})
 return sim.map(([i,s])=>({id:list[i].id,s,score:rrf[i]+s})).sort((a,b)=>b.score-a.score)
}
const hints={exam:/缓考|延考|推迟考试|考试延期|考试延后|不能参加考试|考不了试|考不成|推迟考核|延迟考核|缺考|错过.{0,3}考/,major:/转专业|换专业|转系|转入.{0,6}专业|转到.{0,6}专业/,cert:/成绩明细|在读证明|在校证明|成绩单|学籍证明|绩点说明|电子证明|学校.{0,4}读书.{0,3}证明|在校.{0,5}证明/,leave:/请假|病假|事假|请.{1,4}天假|缺课|上课.{0,4}去不了|不能到课|无法到课|请个假/,award:/奖学金|国奖/,aid:/助学金|困难认定|困难补助|贫困生.{0,6}补助|家庭经济困难|经济拮据|家庭贫困|生活费不足/,appeal:/申诉|处分不服|处分决定|处理决定有异议|处分.{0,8}(重新审查|复核|复查)/}
const topics={'校庆':'第一百二十三条','校区':'第三条','学校地址':'第三条','英文名':'第二条','校址':'第三条','权利':'第九十条','义务':'第九十一条','社团':'第九十条','校徽':'第一百一十九条','校标':'第一百二十条','校歌':'第一百二十二条','校旗':'第一百二十一条','校风':'学校简介','校训':'学校简介','谁解释':'第一百二十七条'}
function match(question){
 const q=normalize(question).replace(/学生.{0,4}什么义务/,'学生义务')
 if(!q||/下雨|下雪|纳新|打款|天气|彩票|外卖|股票|几路车|吃什么|工资|手机号|密码|分数线|预测|到账|发多少钱|多少钱|具体金额|名单|演出|晚会|节目单|活动安排|录取结果|到卡|宿舍|wifi|研究生奖学金|研究生缓考|成绩单造假|奖学金金额|食堂|校车|快递|研究生请假|励志奖学金/.test(q))return []
 const exact=articles.find(k=>q.includes(k))||numbers[q.match(/第(\d+)条/)?.[1]]
 if(exact)return [exact];if(/第[零一二三四五六七八九十百0-9]+条/.test(q))return []
 const ids=Object.keys(hints).filter(id=>hints[id].test(q))
 const ranked=rank(q)
 if(ids.length)return ranked.filter(x=>ids.includes(x.id)).map(x=>x.id)
 const topic=Object.keys(topics).find(t=>q.includes(t))
 if(topic)return [topics[topic]]
 if(ranked[0].s>=.24&&ranked[0].s-ranked[1].s>=.06)return [ranked[0].id]
 const hit=full(q)[0]
 if(hit&&hit[1]>=7.3&&grams(q).filter(t=>charter[articles[hit[0]]].includes(t)).length>=2)return [articles[hit[0]]]
 return []
}
function prefill(id,q){
 q=normalize(q)
 const v={}
 if(id==='exam'){
   if(q.includes('理论考试'))v.course='理论考试'
   if(/实习|实践性环节|课程设计/.test(q))v.course='实践性环节'
   if(/病|发烧|住院/.test(q))v.why='因病'
   if(/没有证明|没开证明|没有病情证明|没有医院证明|没证明/.test(q))v.proof='还没有'
 }
 if(id==='major'){
  for(const [key,re] of [['earned',/已修(?:满)?(\d+(?:\.\d+)?)/],['total',/总学分(?:为|是)?(\d+(?:\.\d+)?)/]]){
   const m=q.match(re);if(m&&+m[1]<=500)v[key]=m[1]
  }
  if(/已按期提交|已提交/.test(q))v.applied='已按期提交'
  if(/转入一年级/.test(q))v.year='一年级'
  if(/转入[二三四]年级/.test(q))v.year='二年级及以上'
 }
 if(id==='leave'){
  if(/病假|生病/.test(q))v.type='病假'
  if(q.includes('事假'))v.type='事假'
  const m=q.match(/(\d+)天/)
  if(m&&+m[1]<=365&&!q.includes('.'))v.days=m[1]
 }
 if(id==='cert')for(const k of byId.cert.fields[1].slice(2))if(q.includes(k))v.kind=k
 if(id==='award'&&q.includes('大一'))v.year='大一'
 return v
}


// 在单一事项检索之外处理缺少奖项名称的提问。
function awardChoice(text){
 const q=normalize(text)
 if(/奖学金|国奖|奖励/.test(q)&&/金额|多少钱|多少元|到账|打款|名单|名额|发多少|几块钱/.test(q))return 'live'
 if(/校级奖学金|学校奖学金|校奖学金|校内奖学金|学院奖学金/.test(q))return 'school'
 if(/金额|多少元|多少钱|到账|打款|名单|名额|研究生|励志奖学金|国奖|国家奖学金|助学金|转专业|竞赛|比赛|奖学金和/.test(q))return ''
 if(/奖励|奖学金|拿奖|获奖/.test(q)&&/绩点|成绩|排名|排在|综测|综合测评|学习|奖学金/.test(q))return 'ask'
 return ''
}
function focusStep(id,text){
 const q=normalize(text)
 const map={exam:[1,0,0],major:[1,2,0],cert:[1,2,0],leave:[0,0,0],award:[1,1,0],aid:[1,1,0],appeal:[2,1,0]}
 const k=/材料|交什么|带什么|准备|证明文件|还没有证明/.test(q)?0:/找谁|部门|受理|哪里办|交给谁|联系谁/.test(q)?1:2
 return {index:map[id][k],label:['材料提示','办理提示','先看这一步'][k]}
}
