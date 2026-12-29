// Exercise the table renderers without a browser or network access.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8')
const els={},$=s=>els[s]??={children:[],setAttribute(){},scrollIntoView(){},
 insertAdjacentHTML(_,v){this.innerHTML+=v},replaceChildren(){this.value=0},
 querySelectorAll(){return []},querySelector(){return {click:()=>run('sv,2')}}}
const document={querySelectorAll:()=>[]},location={hash:''},base='',reduce=true,Option=class{}
function buttons(el,keys,callback){
 el.children=keys.map((_,i)=>({click:()=>callback(i)}))
 callback(0)
}
function run(key){
 $('#archive').onclick({target:{closest:()=>({dataset:{run:key}})}})
 return $('#archiveDetail').innerHTML
}
const page=read('page')
const [runs,table]=eval(['metrics','models','archive','inference'].map(read).join('\n;\n')+
 '\n;'+page.slice(page.indexOf('const hwPanels='),page.indexOf('const modal='))+
 '\n;'+read('lab')+'\n;[savedRuns,table2]')
assert.equal($('#archiveTask').value,'HIA')
assert.ok($('#measurements').innerHTML.includes('0.7938'))
assert.ok($('#archiveDetail').innerHTML.includes('69.05%'))
let cells=0,curves=0
for(const [task,score] of Object.entries({HIA:'87.20%',CARC:'79.95%',DILI:'80.33%'})){
 $('#archiveTask').onchange({target:{value:task}})
 const keys=Array.from($('#archive').innerHTML.matchAll(/data-run="([^"]+)"/g),m=>m[1])
 assert.equal(keys.length,12)
 for(const key of keys){
  const html=run(key)
  assert.ok(!/undefined|NaN/.test(html))
  if(key==='qasmnoise,16'){
   assert.ok(html.includes(score)&&html.includes('Published Table 2')&&!html.includes('_results.csv'))
   $('#paperJump').onclick()
   assert.ok($('#measurements').innerHTML.includes(score))
   for(const fold of table[task].flat())assert.ok($('#measurements').innerHTML.includes('>'+fold+'<'))
  }else{
   const [s,n]=key.split(','),values=runs[task][s][n]
   assert.equal(html.includes('Mean accuracy'),values.length===4)
   assert.equal((html.match(/Saved score /g)||[]).length,values.length)
   for(const v of values)assert.ok(html.includes((100*v).toFixed(2)+'%'))
   curves+=(html.match(/<polyline /g)||[]).length
  }
  cells++
 }
}
$('#demoTabs').children[3].click()
assert.equal($('#archiveTask').value,'DILI')
$('#endpoints').children[1].click()
assert.ok($('#measurements').innerHTML.includes('71.28%'))
assert.equal(curves,160)
console.log(cells,'cells and',curves,'ROC traces checked. All four published endpoints retained.')

for (const [i,task] of ['HIA','CARC','DILI','CYP2D6'].entries()){
 $('#hardwareTasks').children[i].click()
 const html=$('#hwChart').innerHTML
 assert.ok(html.includes(task+' · 8 features')&&html.includes(task+' · 16 features'))
 assert.equal((html.match(/<image href="assets\/qadme\/figure7.png"/g)||[]).length,2)
 assert.equal((html.match(/<rect /g)||[]).length,2)
}
console.log('All eight hardware panels use the original Figure 7.')
