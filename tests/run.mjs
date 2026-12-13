import {api as a} from '../build.mjs'

import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const corpus={
 exam:'缓考需要准备几份申请表|考试撞期能推迟考试吗|生病去不了考场能缓考吗|不可抗力没赶上考试如何补办|申请延期考试找哪个部门|生病没法参加考试',
 major:'转专业是不是只看绩点|我想换个专业读书|怎么转系呢|转入其他专业有何要求|想转到机械工程专业|2025级申请转专业的门槛',
 cert:'成绩单怎么下载电子版|实习单位要在读证明|哪里拿英文绩点说明|在校证明线上开具|可信电子证明有英文版吗|我得打印一张成绩明细',
 leave:'生病缺课找谁批|老师我想请两天假|病假需病情证明吗|事假由什么人批准|超过一周请假手续|上课有事去不了',
 award:'大一有机会拿国奖吗|国家奖学金怎么评审|综测与学习排名要多少才能拿奖学金|评国奖有例外吗|申请国奖需要排名材料吗|综合测评靠前能申请奖励吗',
 aid:'国家助学金给哪些人|经济困难认定流程|家庭经济困难有什么资助|退役士兵怎么申请助学金|助学金要报什么|贫困生能得到补助吗',
 appeal:'不服处分如何申诉|处理决定有异议怎么办|处分不服去哪反映|学生申诉几天内寄出|收到处分决定书有意见|对处分要求复查',
 '学校简介':'学校的校训是什么|常工校风是什么','第三条':'辽河路校区在哪|学校地址是哪里','第一百二十二条':'校歌叫什么','第一百二十三条':'校庆是几月几号','第九十条':'学生享有哪些权利','第九十一条':'学生有哪些义务','第一百二十一条':'学校校旗的颜色','第九十二条':'章程第92条讲了什么',
 'aid+award':'国奖和助学金有什么不同|奖学金与助学金的区别','exam+leave':'请假能代替缓考吗|病假和缓考都要申请吗',
 '':'中午吃啥|今天食堂吃什么|校园卡余额|天气怎么样|网络怎么连|附近医院在哪里|几点发车|图书馆开放时间|奖学金啥时候到账|国奖金额多少钱|助学金发多少钱|转专业录取名单公布了吗|校车从辽河路校区几点开|能查本人成绩吗|辅导员的电话号码|今年考研录取分数线|宿舍电费怎么交|研究生缓考条件|毕业典礼时间|学费能退多少'
}
const rows=[]
function add(kind,q,want,got,base=''){rows.push({kind,q,want,got,pass:want===got,base})}
for(const [want,group] of Object.entries(corpus))for(const q of group.split('|')){
 const kind=!want?'拒答':want.includes('+')?'双事项':(want.startsWith('第')||want==='学校简介')?'章程':'单事项'
 add(kind,q,want,a.match(q).sort().join('+'),kind==='单事项'?a.list[a.serviceRank(q)[0]?.[0]]?.id||'-':'')
}
const cases={
exam:[['ok','理论考试','因病','已备齐'],['fix','理论考试','因病','还没有'],['ask','实践性环节','其他特殊原因','已备齐'],['ask','不确定','因病','不确定'],['missing','理论考试']],
major:[['ask','已按期提交','一年级',99.99,150,'否'],['fix','已按期提交','一年级',100,150,'否'],['fix','未提交','二年级及以上',40,150,'否'],['ask','已按期提交','二年级及以上',105,150,'是或不确定'],['missing','已按期提交','一年级',99,0,'否'],['ask','不确定','一年级',165,160,'否']],
leave:[['ok','事假',1],['fix','病假',6,'没有'],['ok','病假',7,'已有'],['ask','事假',8],['ask','事假',14],['missing','事假',0],['missing','事假',1.5]],
cert:[['ok','赫特福德学院','日常证明，信息齐全'],['ask','其他学院','申研或信息不全'],['missing','其他学院','虚构证明']],
award:[['fix','大一','均在前 10%'],['ask','大二及以上','均在前 10%'],['ask','大二及以上','均在前 30% 但未双进前 10%']],
aid:[['ask','普通申请'],['ask','退役士兵政策']],
appeal:[['ask','已收到复查结论'],['ask','送达或期限不清']]
}
for(let [id,tests] of Object.entries(cases))for(let [want,...inputs] of tests){
 let v=Object.fromEntries(inputs.map((val,i)=>[a.byId[id].fields[i][0],val]))
 add('预检',id+JSON.stringify(v),want,a.inspect(id,v).state)
}
assert.equal(Object.keys(a.charter).length,12)
assert.equal(a.prefill('major','绩点3.2能转专业吗').earned,undefined)
assert.equal(a.prefill('major','已修83.5学分').earned,'83.5')
assert.equal(a.prefill('exam','理论考试因病想缓考，还没有证明').proof,'还没有')
assert.equal(a.inspect('leave',{type:'事假',days:3}).items.includes('病情证明'),false)
for(let kind of new Set(rows.map(r=>r.kind))){
 let set=rows.filter(r=>r.kind===kind)
 console.log(kind,set.filter(r=>r.pass).length,'/',set.length,kind==='单事项'?'BM25='+set.filter(r=>r.base===r.want).length:'')
}
console.table(rows.filter(r=>!r.pass))
let report=['# 常启逐例评测','','使用 node tests/run.mjs 复现。空匹配标作“拒答”。单事项基线仅以名称、描述和指引构建 BM25，取第一名。完整方案还使用示例分类、别名和范围限制。其余任务不设基线。','','|组别|输入|预期|实际|通过|BM25|','|---|---|---|---|---|---|',...rows.map(r=>'|'+[r.kind,r.q,r.want||'拒答',r.got||'拒答',r.pass?'是':'否',r.base].join('|')+'|')].join('\n')
writeFileSync(new URL('report.md',import.meta.url),report)
if(rows.some(r=>!r.pass&&r.kind==='预检'))process.exitCode=1
