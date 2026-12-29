// Run from any directory with Node. Reference margins are sklearn decision_function outputs.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const read=name=>fs.readFileSync(path.join(root,name),'utf8')
const {models,infer,kernel}=vm.runInNewContext(read('models.js')+'\n'+read('inference.js')+'\n;({models:qModels,infer,kernel})')
let checked=0
for(const [task,m] of Object.entries(models)){
 for(const split of [m.train,m.test]){
  assert.equal(split.cm.flat().reduce((a,b)=>a+b),split.count)
  for(const r of split.examples){
   assert.ok(fs.existsSync(path.join(root,'images',r.img)))
   const result=infer(m,r.a)
   assert.ok(Math.abs(result.margin-r.expected)<1e-8,task+' row '+r.id)
   assert.equal(result.label,Number(r.expected>0))
   assert.ok(Math.abs(kernel(r.a,r.a)[0]-1)<1e-10)
   checked++
  }
 }
}
console.log(checked,'browser margins match scikit-learn')
