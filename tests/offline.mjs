import assert from 'node:assert/strict'
import html,{api} from '../build.mjs'
import vm from 'node:vm'
const nodes={}
const ctx=vm.createContext({document:{getElementById:id=>nodes[id]??={}},window:{scrollTo(){}}})
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx)
const show=q=>{ctx.ask(q);return nodes.app.innerHTML}
assert.match(show('绩点排在前列有没有奖励'),/先选奖项/)
assert.match(show('校级奖学金'),/未收录校级/)
assert.match(show('国家奖学金怎么评审'),/核对条件与材料/)
assert.match(show('国奖和助学金有什么不同'),/找到多项/)
assert.match(show('奖学金名单有人叫小明吗'),/暂时没有可靠依据/)
assert.match(show('缓考需要准备什么材料'),/准备缓考申请表/)
assert.match(show('理论考试因病想缓考，还没有证明'),/第 2 步/)
assert.match(show('转专业怎么申请'),/第 1 步/)
assert.match(show('请假找谁'),/办理提示/)
assert.match(show('书面申诉交给谁'),/尽快向受理方/)
assert.match(show('国家助学金需要哪些材料'),/所需证明/)
assert.match(show('成绩单哪里办'),/联系所属学院/)
assert.match(show('校级奖学金有多少元'),/暂时没有可靠依据/)
assert.match(show('校级奖学金和国家奖学金是一样的吗'),/不能直接套用/)
assert.match(html,/connect-src 'none'/)
assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|api.modelarts/)
console.log('离线页面和网络限制检查 16/16')
