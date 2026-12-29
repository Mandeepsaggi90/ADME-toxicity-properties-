// The worked example and the explorer use the same inference path.
(()=>{
const task=$('#labTask'), split=$('#labSplit'), row=$('#labRow')
const names={HIA:'Human intestinal absorption',CARC:'Carcinogenicity',DILI:'Drug-induced liver injury',CYP2D6:'CYP2D6 folder · liver files'}
const hint={HIA:'In this dataset, 1 marks the positive absorption class and 0 the negative class.',CARC:'The repository supplies binary carcinogenicity labels.',DILI:'The repository supplies binary liver injury labels.',CYP2D6:'The repository calls this folder CYP2D6data but names the files liver. We retain the original binary labels without inferring a clinical meaning.'}
const tabs=[...document.querySelectorAll('#lessonNav button')]
const fixed=n=>n.toFixed(3),pct=n=>(100*n).toFixed(1)+'%'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const bar=(title,n)=>`<div class="prob">${title}<span><i style="width:${100*n}%"></i></span>${pct(n)}</div>`
let stage=0, guided=true, peer=0
function show(i){
 stage=i
 const t=task.value, m=qModels[t], set=m[split.value], r=set.examples[+row.value]
 const train=m.train.examples, b=train[peer], prob=kernel(b.a,r.a)
 const result=i===4?infer(m,r.a):{terms:[],margin:0}, positive=result.terms.filter(x=>x>0).reduce((a,v)=>a+v,0)
 const test=split.value==='test'
 const steps=[
 ['Read one molecule',`SMILES is a line of text that describes atoms and bonds. RDKit draws the structure shown here from that text. The dataset also supplies an answer called Y. ${hint[t]}`,
 `<img class="molPic" src="${base}images/${r.img}" alt="Structure of ${esc(r.name)}"><strong>${esc(r.name)} · Y = ${r.y}</strong><code>${esc(r.smiles)}</code>`,'Encode the molecule'],
 ['Turn bonds into two angles',`RDKit checks paths of up to seven bonds and switches on ${r.active.length} of 2,048 fingerprint bits. PCA summarizes this pattern using two directions learned from the training set. We scale each coordinate to 0–π radians using training limits and clip values outside that range.`,
 `<small>Fingerprint · 2,048 bits</small><canvas width="512" height="112" id="finger" aria-label="${r.active.length} active bits"></canvas><div class="fine">Teal = on · First active positions ${r.active.slice(0,5).join(', ')}</div>${r.a.map((v,j)=>`<div class="labLine">PC ${j+1} &nbsp; ${fixed(r.pc[j])} <b>→ ${fixed(v)} rad</b></div>`).join('')}`,'Compare two states'],
 ['Measure a quantum overlap',`Two quantum bits (qubits) start at 00. Two rounds of gates spread the state over four outcomes and change its phases using each angle and their interaction. This is the ZZ feature map. We run the training example’s circuit backwards. The probability of returning to 00 is the kernel score. It measures state overlap. Changing the reference changes this one comparison. The model still uses all support vectors.`,
 `<label>Training reference<select id="peer">${train.map((x,j)=>`<option value="${j}" ${j===peer?'selected':''}>${esc(x.name)} · Y = ${x.y}</option>`).join('')}</select></label>
 <div class="labFlow">00 → Encode input → Undo reference → Read</div><div class="formula">K = |⟨φ(ref) | φ(input)⟩|² = ${fixed(prob[0])}</div>${prob.map((v,j)=>bar(['00','01','10','11'][j],v)).join('')}`,'See how training works'],
 ['Learn from training labels',`Before this page opened, we compared each training molecule with every other one. The SVM used this table and the training labels to learn a boundary. It retained ${m.sv.length} influential examples called support vectors. Each has a signed weight. The test labels played no role in fitting the model.`,
 `<small>Full training kernel · ${m.train.count} × ${m.train.count}</small><div id="gram">${train.map((u,j)=>train.map((v,k)=>{const n=kernel(u.a,v.a)[0];return `<button data-pair="${j},${k}" aria-label="Training rows ${u.id} and ${v.id}, similarity ${fixed(n)}" style="background:rgba(77,230,211,${.07+.9*n});color:${n>.55?'#041b36':'white'}">${n.toFixed(2)}</button>`}).join('')).join('')}</div><div id="pair" class="fine">Eight training examples · Select a cell to identify the pair. Brighter means greater overlap.</div>`,'Run inference'],
 ['Check the prediction',`The browser compares this molecule with all ${m.sv.length} support vectors. It multiplies each overlap by its learned weight and adds a constant called the bias. A positive sum gives class 1. A negative sum gives class 0. Only now do we check the prediction against Y.`,
 `<small>Live decision · ${split.value} row ${r.id}</small><div class="labLine">Positive terms <b>+${fixed(positive)}</b></div><div class="labLine">Negative terms <b>${fixed(result.margin-positive-m.bias)}</b></div><div class="labLine">Bias <b>${fixed(m.bias)}</b></div><div class="labLine">Decision score <b>${fixed(result.margin)}</b></div><h3>Predicted ${result.label} &nbsp; · &nbsp; Actual ${r.y}</h3><strong>${result.label===r.y?'Correct classification':'Misclassification'}</strong><p class="fine">${test?'This molecule was held out during training.':'This training example was used to fit the model.'} The score is a signed margin, not a confidence percentage.</p>`,guided?'Try another molecule':'View split results']
 ]
 const [title,text,visual,next]=steps[i]
 $('#lessonNum').textContent=(guided?'Guided example':'Explorer')+' · '+t+' / '+split.value+' / '+r.name+' · '+(i+1)+' of 5'
 $('#lessonTitle').textContent=title
 $('#lessonText').innerHTML=`<p>${text}</p><p class="fine">${names[t]} · ${m.train.count} train / ${m.test.count} test${m.excluded?' · One train/test overlap excluded from test':''}</p>`
 $('#lessonVisual').innerHTML='<div>'+visual+'</div>'
 $('#previousStep').disabled=!i
 $('#nextStep').textContent=next+' →'
 tabs.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
 $('#csvSource').href='https://github.com/deepquantum88/ADME-toxicity-properties-/blob/5b0521fd153b9ba9890d25a9336cf705e60f7168/datasets/'+m.prefix+'_'+split.value+'.csv'
 if(i===1){
  const ctx=$('#finger').getContext('2d')
  ctx.fillStyle='#55ecda'
  r.active.forEach(k=>ctx.fillRect(k%128*4,Math.floor(k/128)*7,3,6))
 }
 if(i===2)$('#peer').onchange=e=>{peer=+e.target.value;show(2);$('#peer').focus({preventScroll:true})}
 if(i===3)$('#gram').onclick=e=>{
  if(!e.target.dataset.pair)return
  const [u,v]=e.target.dataset.pair.split(',').map(k=>train[k])
  $('#pair').textContent=u.name+' × '+v.name+' · K = '+fixed(kernel(u.a,v.a)[0])
 }
}
function refresh(){
 const examples=qModels[task.value][split.value].examples
 row.replaceChildren(...examples.map((r,j)=>new Option('#'+r.id+' · '+r.name+' · Y = '+r.y,j)))
 peer=split.value==='train'?1:0
 show(0)
}
function explore(){
 guided=!guided
 $('#labControls').hidden=guided
 $('#explore').textContent=guided?'Explore other records →':'↻ Restart guided example'
 if(guided){task.value='HIA';split.value='test';refresh();syncResults()}
 else show(0)
 $(guided?'#kernel':'#labControls').scrollIntoView()
}
tabs.forEach((b,i)=>b.onclick=()=>show(i))
$('#previousStep').onclick=()=>show(stage-1)
$('#nextStep').onclick=()=>{
 if(stage<4)show(stage+1)
 else if(guided)explore()
 else {syncResults();$('#labResults').scrollIntoView()}
}
$('#explore').onclick=explore
task.onchange=()=>{refresh();syncResults()}
split.onchange=refresh
row.onchange=()=>show(stage)
const keys=Object.keys(qModels)
function syncResults(){
 $('#demoTabs').children[keys.indexOf(task.value)].click()
 $('#endpoints').children[endpoints.indexOf(task.value)].click()
}
function matrix(d,label){
 const [[tn,fp],[fn,tp]]=d.cm
 return `<div><h3>${label} · ${d.count} records</h3><div class="fine">Accuracy ${pct((tn+tp)/d.count)} · Class 1 recall ${pct(tp/(tp+fn))}</div><table><thead><tr><th>Label</th><th>Predict 0</th><th>Predict 1</th></tr></thead><tbody>${d.cm.map((line,j)=>`<tr><th>Actual ${j}</th>${line.map((n,k)=>`<td style="background:rgba(${j===k?'38,189,166':'249,137,92'},${.09+.47*n/(line[0]+line[1])})">${n} <small>${pct(n/(line[0]+line[1]))}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
buttons($('#demoTabs'),keys,i=>{
 const t=keys[i],m=qModels[t], saved=savedRuns[t]
 $('#splitResults').innerHTML=`<p>${names[t]} · Teal cells show correct predictions. Orange cells show errors. Percentages run across each row.</p><div class="matrixPair">${matrix(m.train,'Training')+matrix(m.test,'Held-out test')}</div><p class="fine">Training scores describe examples used to fit the model. Test scores measure performance on unseen rows. The explorer shows eight examples per split, while these matrices include every evaluated row. ${m.excluded?'One CARC test structure also appeared in training and was excluded.':''} ${hint[t]}</p>`
 $('#archiveDetail').textContent=''
 const widths=[2,4,8,16,24].filter(n=>n!==24||saved?.sv?.[n])
 $('#archive').innerHTML=saved?`<div class="scroll"><table><thead><tr><th>${t}</th>${widths.map(n=>'<th>'+n+' features</th>').join('')}</tr></thead><tbody>${[['sv','Statevector'],['qasm','QASM'],['qasmnoise','Noisy QASM']].map(([s,name])=>`<tr><th>${name}</th>${widths.map(n=>{
  const a=saved[s]?.[n]
  if(!a)return '<td>—</td>'
  const mean=a.reduce((a,b)=>a+b,0)/a.length
  return `<td><button data-run="${s},${n}" style="background:rgba(0,170,176,${a.length===4?mean*.52:.05})">${a.length===4?pct(mean):a.length+' rows*'}</button></td>`
 }).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">— No file available. * Extra rows have no verified grouping, so no mean is shown. The archive includes runs outside the paper’s feature grid. Headerless files use the first column as accuracy.</p>`:'<p>No CYP2D6 simulator CSVs were supplied. See Table 2 below for the published noisy QASM results.</p>'
 $('#archive').onclick=e=>{
  if(!e.target.dataset.run)return
  const [s,n]=e.target.dataset.run.split(',')
  $('#archiveDetail').textContent=t.toLowerCase()+'_'+s+'_'+n+'comp_results.csv · Recorded accuracy in file order · '+saved[s][n].map(pct).join(' / ')
 }
 $('#endpoints').children[endpoints.indexOf(t)].click()
})
task.value='HIA'
split.value='test'
refresh()
})()
