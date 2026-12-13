// Additional authored probes. Run after freezing the first development set.
import {api} from '../build.mjs'
import {writeFileSync} from 'node:fs'
const cases=[
 ['考前一天突然住院，可以延考吗','exam'],['申请缓考可以让室友代办吗','exam'],
 ['想转入机器人专业需要面试么','major'],['读大二了还能换专业吗','major'],
 ['办签证要中英文在读证明，在哪里下载','cert'],['自助机还能打印成绩单么','cert'],
 ['病假一周需要什么证明','leave'],['请五天假要备案吗','leave'],
 ['国奖对综合排名有要求没','award'],['专业前百分之十五能报国家奖学金不','award'],
 ['家里困难如何申请生活补贴','aid'],['助学金在哪里填资料','aid'],
 ['收到一份处理决定，我能找谁申诉','appeal'],['申诉该交给哪个组织','appeal'],
 ['校旗底色是什么','第一百二十一条'],['辽河路校区的地址是什么','第三条'],
 ['学生都有什么义务','第九十一条'],['章程第一百二十七条怎么写的','第一百二十七条'],
 ['学校的英文名称怎么写','第二条'],['学校哪一天过校庆','第一百二十三条'],
 ['学生会纳新时间',''],['辽河路校区明天会下雨吗',''],['查一下明天我的课程表',''],['能不能借到图书馆的书',''],
 ['转专业今年什么时候开始报名','major'],['国奖哪天打款',''],['补考教室在几楼',''],['哪里能买到校园明信片','']
]
const results=cases.map(([q,want])=>[q,want,api.match(q).sort().join('+')])
const hit=results.filter(([,a,b])=>a===b).length
console.log('补充集',hit,'/',results.length)
console.table(results.filter(([,a,b])=>a!==b))
writeFileSync(new URL('./new-report.md',import.meta.url),['# 补充测试', '', '人工编写，未采集真实咨询。预期标签仅评价检索路由和拒答。', '', '|提问|预期|实测|','|---|---|---|',...results.map(r=>'|'+r.map(x=>x||'拒答').join('|')+'|')].join('\n'))
