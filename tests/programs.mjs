import assert from 'node:assert/strict'
import vm from 'node:vm'
import html,{api} from '../build.mjs'
const date='2026-12-13'
const list=api.recommend({},date)
assert.equal(list.length,7)
assert.equal(list.filter(p=>p.area==='国内统考').length,3)
assert.ok(list.every(p=>new URL(p.url).protocol==='https:'))
assert.equal(api.recommend({tag:'人工智能'},date)[0].school,'上海师范大学')
assert.equal(api.recommend({bg:'计算机或 IT',area:'英国'},date)[0].school,'曼彻斯特大学')
assert.deepEqual(list.find(p=>p.visa).upcoming,[])
for(const [visa,d] of [['需签证','2027-03-22'],['无需签证','2027-08-27']])
 assert.deepEqual(api.recommend({visa},date).find(p=>p.visa).upcoming,[d])
assert.deepEqual(list.find(p=>p.area==='中国香港').upcoming,['2027-03-01'])
assert.equal(api.deadlineMargin({days:'5',pending:'15',release:'2026-12-28',delay:2},'2027-01-01',date),-3)
const nodes={}
const ctx=vm.createContext({document:{getElementById:id=>nodes[id]??={}},window:{scrollTo(){}}})
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx)
vm.runInContext("todayText=()=> '2026-12-13'",ctx)
ctx.ask('考研院校推荐')
assert.match(nodes.app.innerHTML,/南京审计大学/)
ctx.updateSchools({name:'area',value:'英国'})
assert.doesNotMatch(nodes['program-results'].innerHTML,/南京审计大学/)
ctx.useDates(3)
assert.match(nodes.app.innerHTML,/第 2、3 轮/)
assert.match(nodes.app.innerHTML,/2027-02-26/)
console.log('选校、签证分支、日期余量与真实轮次联动通过')
