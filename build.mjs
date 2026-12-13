import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8')
export const logic='const charter='+read('data/charter.json')+';\n'+read('web/policy.js')+'\n'+read('web/engine.js')
export const api=Function(logic+';return {awardChoice,focusStep,charter,match,list,byId,prefill,inspect,serviceRank,rank}')()
const js=logic+'\n'+read('web/art.js')+'\n'+read('web/ui.js')
new Function(js)
const html=read('web/page.html').replace('/*STYLE*/',()=>read('web/style.css')).replace('/*SCRIPT*/',()=>js)+ '\n<!--\n'+read('LICENSE.upstream')+'\n-->\n'
if(process.argv[1]===fileURLToPath(import.meta.url))fs.writeFileSync(new URL('index.html',import.meta.url),html)
export default html
