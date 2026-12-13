import {api} from '../build.mjs'
import {writeFileSync} from 'node:fs'
const labels=[
 ['考试前发烧了要申请缓考找谁','exam'],['生病考不成了能挪到下学期么','exam'],['实训课可以推迟考核吗','exam'],
 ['我想改读别的专业','major'],['修过一百学分了可以转专业不','major'],['本学年转专业交表日期','major'],
 ['需要中文成绩单办签证','cert'],['我要开一张还在学校读书的证明','cert'],['在读证明信息不完整找哪个办公室','cert'],
 ['大学生请事假八天该怎么批','leave'],['感冒了今天不能到课','leave'],['请假要不要交书面材料','leave'],
 ['本科第一年可以申请国奖不','award'],['综测第十二名能评国家奖学金吗','award'],['绩点排在前列有没有奖励','award'],
 ['请问生活费困难可以申请什么资助','aid'],['申请国家助学金需要困难认定吗','aid'],['经济拮据怎么找学校帮忙','aid'],
 ['不接受处分该如何提出申诉','appeal'],['学校给了我处分想要求重新审查','appeal'],['谁受理我的书面申诉','appeal'],
 ['下学期什么时候放寒假',''],['四级准考证怎么补打',''],['明天下午有课吗',''],['奖学金名单有人叫小明吗',''],['校庆当天有哪些演出',''],['高数考了几分',''],['学校附近哪里吃火锅',''],['有几家奶茶店',''],['如何办理宿舍换寝','']]
const rows=labels.map(([q,t])=>[q,t,api.match(q).join('+')])
const stat=group=>[group.filter(([,x,y])=>x===y).length,group.length].join('/')
console.log('单项',stat(rows.slice(0,21)),'拒答',stat(rows.slice(21)))
console.table(rows.filter(([,x,y])=>x!==y))
writeFileSync(new URL('holdout.md',import.meta.url),['# 新措辞测试','首轮报告见 before.md，以下是修订后的结果。这组问题已用于改进规则。只检验事项编号或是否拒答。','', '|提问|预期|实测|','|---|---|---|',...rows.map(r=>'|'+r.map(x=>x||'拒答').join('|')+'|')].join('\n'))

