// The worked example and the explorer use the same inference path.
(()=>{
const task=$('#labTask'), split=$('#labSplit'), row=$('#labRow')
const names={HIA:'Human intestinal absorption',CARC:'Carcinogenicity',DILI:'Drug-induced liver injury',CYP2D6:'CYP2D6 folder · liver files'}
const hint={HIA:'In this dataset, 1 marks the positive absorption class and 0 the negative class.',CARC:'The repository supplies binary carcinogenicity labels.',DILI:'The repository supplies binary liver injury labels.',CYP2D6:'The repository calls this folder CYP2D6data but names the files liver. We retain the original binary labels without inferring a clinical meaning.'}
const tabs=[...document.querySelectorAll('#lessonNav button')]
const fixed=n=>n.toFixed(3),pct=n=>(100*n).toFixed(1)+'%'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const bar=(title,n)=>`<div class="prob">${title}<span><i style="width:${100*n}%"></i></span>${pct(n)}</div>`
function molecule(r,t){
 const name=esc(r.name.replace(/\.mol$/i,''))
 return t==='CARC'||t==='DILI'?'Record '+name:name
}
function accuracy(set){
 const correct=set.cm[0][0]+set.cm[1][1]
 return `${correct} of ${set.count} correct (${pct(correct/set.count)})`
}
function className(t,y){
 if(t==='CYP2D6')return 'Repository class '+y
 return ['Negative','Positive'][y]+' ('+y+')'
}
let stage=0, guided=true, peer=0
function show(i){
 stage=i
 const t=task.value, m=qModels[t], set=m[split.value], r=set.examples[+row.value]
 const train=m.train.examples, b=train[peer], prob=kernel(b.a,r.a)
 const result=i===4?infer(m,r.a):{terms:[],margin:0}, positive=result.terms.filter(x=>x>0).reduce((a,v)=>a+v,0)
 const test=split.value==='test'
 const name=molecule(r,t)
 const outcome=result.label===r.y
 const splitName=test?'Held-out test':'Training'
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
 ['Prediction for '+(t==='DILI'||t==='CARC'?'record '+r.name:r.name.replace(/\.mol$/i,'')),
 `<p><b>${names[t]}</b><br>${t==='CYP2D6'?'The repository uses liver filenames, so only numeric classes are shown.':('The model places '+name+' in the '+(result.label?'positive':'negative')+' class for '+names[t].toLowerCase()+'.')} The recorded label is ${r.y}.  ${test?'The model never saw this molecule during training.':'This molecule helped train the model, so this is a training check.'}</p>
 <div class="engine"><small>Demo simulator</small><b>Ideal statevector · 2 qubits</b>Two PCA features · No device noise or sampled measurements</div>
 <p class="fine"><b>${t} · Entire ${split.value} split</b><br>${accuracy(set)}. This percentage describes the whole split. It gives no confidence estimate for this molecule.</p>
 <details class="mathBox"><summary>How did the model decide?</summary><div>The SVM compares this input with ${m.sv.length} support vectors. It multiplies each overlap by its learned weight, adds the results and includes a constant called the bias.
 <div class="labLine">Positive terms <b>+${fixed(positive)}</b></div><div class="labLine">Negative terms <b>${fixed(result.margin-positive-m.bias)}</b></div><div class="labLine">Bias <b>${fixed(m.bias)}</b></div><div class="labLine">Decision score <b>${fixed(result.margin)}</b></div>A score above zero gives class 1. A score below zero gives class 0. Values shown are rounded.</div></details>`,
 `<small>${t} · ${splitName} · Row ${r.id}</small>
 <img class="molPic predictionPic" src="${base}images/${r.img}" alt="Structure of ${name}">
 <b>${name}</b><code>${esc(r.smiles)}</code>
 <div class="classPair"><div>Model prediction<strong>${className(t,result.label)}</strong></div><div>Dataset label<strong>${className(t,r.y)}</strong></div></div>
 <div class="verdict ${outcome?'':'miss'}">${outcome?'✓ Correct classification':'× Incorrect classification'}</div>`,guided?'Try another molecule':'View split results']
 ]
 const [title,text,visual,next]=steps[i]
 $('#lessonNum').textContent=(guided?'Guided example':'Explorer')+' · '+t+' / '+split.value+' / '+r.name+' · '+(i+1)+' of 5'
 $('#lessonTitle').textContent=title
 $('#lessonText').innerHTML=i===4?text:`<p>${text}</p><p class="fine">${names[t]} · ${m.train.count} train / ${m.test.count} test${m.excluded?' · One train/test overlap excluded from test':''}</p>`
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

}
function matrix(d,label){
 const [[tn,fp],[fn,tp]]=d.cm
 return `<div><h3>${label} · ${d.count} records</h3><div class="fine">${accuracy(d)}</div><table><thead><tr><th>Label</th><th>Predict 0</th><th>Predict 1</th></tr></thead><tbody>${d.cm.map((line,j)=>`<tr><th>Actual ${j}</th>${line.map((n,k)=>`<td style="background:rgba(${j===k?'38,189,166':'249,137,92'},${.09+.47*n/(line[0]+line[1])})">${n} <small>${pct(n/(line[0]+line[1]))}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
const precise=n=>(100*n).toFixed(2)+'%'
function foldGuide(){
 return `<section class="foldGuide"><small>Illustration · Four-fold cross-validation</small>
 <h3>Why would there be four scores?</h3>
 <p>In the paper’s four-fold method, the model learns from three groups and predicts the fourth. Each group gets one turn as the test set. Averaging the four scores gives each turn equal weight.</p>
 <div class="foldGrid">${[0,1,2,3].map(i=>`<div style="--turn:${i}"><b>Fold ${i+1}</b>${['A','B','C','D'].map((g,j)=>`<span class="${i===j?'held':''}">${g} · ${i===j?'Test':'Train'}</span>`).join('')}</div>`).join('')}</div>
 <button id="playFolds">↻ Play four folds</button>
 <p class="fine">A–D illustrate the method. The saved files do not identify which molecules belonged to each group.</p></section>`
}
function rocPanel(curves){
 if(!curves)return '<p>No matching ROC file was available for this setting.</p>'
 const ticks=[0,.25,.5,.75,1]
 return `<section class="rocPanel"><small>Saved ROC curves</small><h3>How well were the classes separated?</h3>
 <p>Each curve traces the trade-off between true and false positives as the decision threshold changes. AUC measures the area under that curve. Accuracy counts correct labels at one threshold.</p>
 <svg viewBox="0 0 390 250" role="img" aria-label="Four saved ROC curves and their mean, with a diagonal chance line">
 ${ticks.map(v=>`<path d="M54 ${210-194*v}h316 M${54+316*v} 16v194" stroke="#dce6f2"/><text x="44" y="${214-194*v}" text-anchor="end">${v}</text><text x="${54+316*v}" y="227" text-anchor="middle">${v}</text>`).join('')}
 <path d="M54 210L370 16" stroke="#94a5bd" stroke-dasharray="5 4"/>
 <text x="212" y="246" text-anchor="middle">False positive rate</text><text transform="translate(11 113) rotate(-90)" text-anchor="middle">True positive rate</text>
 ${curves.map((c,i)=>`<polyline data-line="${i}" class="ink${i}" fill="none" points="${c.points.map(([x,y])=>[54+316*x,210-194*y].join(',')).join(' ')}" stroke="currentColor" stroke-width="${i===4?3:1.7}" stroke-linejoin="round"/>`).join('')}</svg>
 <div class="rocKeys">${curves.map((c,i)=>`<button class="ink${i}" data-roc="${i}" aria-pressed="false"><i></i>${i===4?'Mean curve':'Curve '+(i+1)} <b>${c.auc.toFixed(4)}</b></button>`).join('')}</div>
 <p class="fine">Select a curve to highlight it. Select it again to show all five. The dashed diagonal represents chance.</p></section>`
}
function bindCharts(){
 const play=$('#playFolds')
 if(play){
  play.onclick=()=>{
   const grid=$('.foldGrid')
   grid.classList.remove('playing')
   void grid.offsetWidth
   grid.classList.add('playing')
  }
  if(!reduce)play.click()
 }
 const keys=[...document.querySelectorAll('[data-roc]')]
 keys.forEach(btn=>btn.onclick=()=>{
  const selected=btn.getAttribute('aria-pressed')==='true'?null:btn.dataset.roc
  keys.forEach(b=>b.setAttribute('aria-pressed',b.dataset.roc===selected))
  document.querySelectorAll('[data-line]').forEach(line=>{
   line.style.opacity=selected===null||line.dataset.line===selected?1:.12
  })
 })
}
buttons($('#demoTabs'),keys,i=>{
 const t=keys[i],m=qModels[t]
 $('#splitResults').innerHTML=`<p>${names[t]} · Teal cells show correct predictions. Orange cells show errors. Percentages run across each row.</p><div class="matrixPair">${matrix(m.train,'Training')+matrix(m.test,'Held-out test')}</div><p class="fine">Training scores describe examples used to fit the model. Test scores measure performance on unseen rows. The explorer shows eight examples per split, while these matrices include every evaluated row. ${m.excluded?'One CARC test structure also appeared in training and was excluded.':''} ${hint[t]}</p>`
 $('#splitResults').insertAdjacentHTML('beforeend',`<h3>Inspect a test prediction · ${t}</h3><div class="sampleStrip">${m.test.examples.map((r,j)=>{
  const y=infer(m,r.a).label
  return `<button data-example="${j}"><img loading="lazy" src="${base}images/${r.img}" alt=""><b>${molecule(r,t)}</b>Predicted ${y} · Label ${r.y}<span class="${y===r.y?'':'miss'}">${y===r.y?'✓ Correct':'× Incorrect'} ↗</span></button>`
 }).join('')}</div>`)
 $('#splitResults').onclick=e=>{
  const btn=e.target.closest('[data-example]')
  if(!btn)return
  if(guided){guided=false;$('#labControls').hidden=false;$('#explore').textContent='↻ Restart guided example'}
  task.value=t;split.value='test';refresh();row.value=btn.dataset.example;openPrediction()
 }
})
function renderArchive(t){
 const saved=savedRuns[t]
 const simulators={sv:'Statevector',qasm:'QASM',qasmnoise:'Noisy QASM'}
 const widths=[2,4,8,16]
 const published=(s,n)=>s==='qasmnoise' && Number(n)===16
 const data=(s,n)=>published(s,n)?table2[t][0].map(Number):saved[s][n]
 const labels=(s,n)=>published(s,n)?paperMean(table2[t][0]).percent:precise(data(s,n).reduce((a,b)=>a+b,0)/4)
 $('#archiveTask').value=t
 $('#archive').innerHTML=`<div class="scroll"><table><thead><tr><th>${t}</th>${widths.map(n=>'<th>'+n+' features</th>').join('')}</tr></thead><tbody>${Object.entries(simulators).map(([s,name])=>`<tr><th>${name}</th>${widths.map(n=>{
  const a=data(s,n)
  const mean=a.reduce((a,b)=>a+b,0)/a.length
  const caption=a.length===4?labels(s,n):a.length+' scores*'
  return `<td><button data-run="${s},${n}" aria-label="${t} · ${name} · ${n} features · ${caption} · ${published(s,n)?'Table 2':'CSV'}" class="backend-${s}" style="--depth:${a.length===4 ? .12+Math.max(0,mean-.5)*.66:.06}">${caption}${published(s,n)?'<span class="paperTag">Table 2</span>':''}</button></td>`
 }).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">Mean accuracy across four scores · ${t==='HIA'?'* Two HIA files have extra rows with unverified grouping. Select either cell to inspect its individual scores.':''} The 16-feature noisy QASM values come directly from published folds.</p>`
 $('#archive').onclick=e=>{
  const btn=e.target.closest('[data-run]')
  if(!btn)return
  const [s,n]=btn.dataset.run.split(',')
  const values=data(s,n),mean=values.reduce((a,b)=>a+b,0)/values.length
  $('#archive').querySelectorAll('[data-run]').forEach(el=>el.setAttribute('aria-pressed',el===btn))
  if(published(s,n)){
   $('#archiveDetail').innerHTML=`<div class="fileBreakdown fromPaper">
    <div class="scoreHeader"><div><small>Published Table 2 · ${t} · Noisy QASM · 16 PCA features</small>
    <h3>${names[t]}</h3><p>The paper reports these four test accuracies from four-fold cross-validation with simulated noise (error probability 0.05).</p></div>
    <div class="meanBadge"><b>${labels(s,n)}</b>Mean accuracy</div></div>
    <div class="rowScores">${values.map((v,j)=>`<div class="shade${j}">Fold ${j+1}<b>${precise(v)}</b><span><i style="width:${100*v}%"></i></span></div>`).join('')}</div>
    <p class="calc">(${table2[t][0].join(' + ')}) ÷ 4 = ${mean.toFixed(5).replace(/0+$/,'')} · ${labels(s,n)} accuracy</p>
    <a class="studyLink" id="paperJump" href="#results">See all four published metrics for ${t} ↓</a>
   </div>`
   $('#paperJump').onclick=()=>$('#endpoints').children[endpoints.indexOf(t)].click()
   return
  }
  const curves=savedROC[`${t}-${s}-${n}`],four=values.length===4
  const file=t.toLowerCase()+'_'+s+'_'+n+'comp_results.csv'
  $('#archiveDetail').innerHTML=`<div class="fileBreakdown">
  <div class="scoreHeader"><div><small>Archived result · ${t} · ${simulators[s]} simulator · ${n} PCA features</small>
  <h3>${names[t]}</h3><p>Accuracy is the fraction of predictions that matched the recorded class in each evaluation.</p></div>
  <div class="meanBadge"><b>${four?precise(mean):values.length+' rows'}</b>${four?'Mean accuracy':'Grouping unknown'}</div></div>
  <div class="rowScores">${values.map((value,j)=>`<div class="shade${j%4}">Saved score ${j+1}<b>${precise(value)}</b><span><i style="width:${100*value}%"></i></span></div>`).join('')}</div>
  <p class="calc">${four?`<b>How we got ${precise(mean)}</b> &nbsp; We added the four unrounded accuracy values and divided by four. The table rounds the mean to two decimal places.`:'The file contains extra rows with no verified grouping. We show every score in file order and leave the mean blank.'}</p>
  <p class="fine">${four&&curves?'Four scores and four individual ROC curves are consistent with the paper’s four-fold method. The files contain no fold IDs, so the score order and curve order cannot be linked.':'The scores appear in file order. No fold assignments are available.'} These are group results. They cannot tell us the prediction for a particular molecule.</p>
  <div class="sourceFiles"><div>Accuracy · column 1<code>${file}</code></div>${curves?`<div>ROC coordinates and AUC<code>${t.toLowerCase()}_${n}comp_${s}_mftpr.csv</code></div>`:''}</div>
  ${t==='HIA'?'<p class="fine">The HIA file has no header. We interpret column 1 as accuracy because column 2 is its complement and the labeled CARC and DILI files use this order.</p>':''}
  <div class="chartPair">${foldGuide()}${rocPanel(curves)}</div></div>`
  bindCharts()
 }
 $('#archive').querySelector('[data-run="sv,2"]')?.click()
}
function openPrediction(){
 show(4)
 $('.lesson').scrollIntoView({behavior:'instant'})
}
$('#jumpPrediction').onclick=e=>{e.preventDefault();openPrediction()}
$('#archiveTask').onchange=e=>renderArchive(e.target.value)
renderArchive('HIA')
task.value='HIA'
split.value='test'
refresh()
if(location.hash==='#prediction')show(4)
})()
