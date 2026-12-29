const $=s=>document.querySelector(s),base='assets/qadme/',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('open'))
$('nav').addEventListener('click',e=>{if(e.target.closest('a')){$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}})
window.addEventListener('scroll',()=>$('#progress').style.width=100*scrollY/(document.documentElement.scrollHeight-innerHeight)+'%',{passive:true})
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){entry.target.classList.remove('wait');observer.unobserve(entry.target)}
}),{threshold:.08})
document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('wait');observer.observe(el)})
// Coordinates follow the four panel boundaries in the 2083 x 997 published Figure 1.
const phases=[
 ['Molecular inputs','Four prediction tasks start with structures written as SMILES strings. The paper groups HIA and CYP2D6 under ADME, and DILI and CARC under toxicity.'],
 ['Feature processing','RDKit turns the structures into 2,048-bit fingerprints. PCA reduces each representation to 2, 4, 8 or 16 features for the quantum circuit.'],
 ['Quantum classification','The feature map prepares one state per input. A circuit estimates pairwise similarity, which the support vector classifier uses to assign a class.'],
 ['Evaluation','The study compares ROC curves and F-scores across four folds. Separate hardware runs use 8 and 16 input features on IBMQ Guadalupe.']
]
const bounds=[0,496,1002,1530,2083]
let run=!reduce,visible=false,clock=reduce?15800:0,last=0,current=-1
const panels=phases.map(([title],i)=>{
 const button=document.createElement('button'),tick=document.createElement('button')
 button.className='part';button.style.aspectRatio=(bounds[i+1]-bounds[i])+'/997'
 button.setAttribute('aria-label','Show stage '+(i+1)+' · '+title)
 tick.setAttribute('aria-label','Go to '+title)
 const src=base+'figure1.png',offset=-100*bounds[i]/(bounds[i+1]-bounds[i])
 const slice='<img alt="" src="'+src+'" style="left:'+offset+'%">'
 button.innerHTML='<div class="ghost">'+slice+'</div><div class="cut">'+slice+'</div>'
 button.onclick=tick.onclick=()=>{run=false;clock=i*3900+3350;paint()}
 $('#workflow').append(button);$('.timeline').append(tick)
 return {button,tick}
})
function paint(){
 const index=Math.min(3,Math.floor(clock/3900))
 if(current!==index){
  current=index
  $('#phase').textContent='Stage 0'+(index+1)+' / 04'
  $('#phaseTitle').textContent=phases[index][0]
  $('#explain').textContent=phases[index][1]
  panels.forEach(({button,tick},i)=>{button.setAttribute('aria-pressed',i===index);tick.setAttribute('aria-pressed',i===index)})
 }
 const clamp=x=>Math.max(0,Math.min(1,x))
 panels.forEach(({button,tick},i)=>{
  const ms=clock-i*3900
  const amount=clamp(ms/1750)
  const extent=.08+.92*amount
  button.style.setProperty('--hidden',100*(1-extent)+'%')
  button.style.setProperty('--scan',100*extent-9+'%')
  button.style.setProperty('--glow',amount>0&&amount<1?1:0)
  tick.style.setProperty('--done',100*clamp(ms/3900)+'%')
 })
 const label=run?'Pause workflow':'Play workflow'
 if($('#pause').title!==label){
  $('#pause').textContent=run?'Ⅱ':'▶';$('#pause').title=label;$('#pause').setAttribute('aria-label',label)
 }
}
paint()
new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:.16}).observe($('#workflow'))
function update(now){
 if(now-last>32){
  if(run&&visible&&!document.hidden&&!$('dialog').open){
   clock=(clock+Math.min(75,now-last))%21000;paint()
  }
  last=now
 }
 requestAnimationFrame(update)
}
requestAnimationFrame(update)
$('#restart').onclick=()=>{clock=0;run=true;paint()}
$('#pause').onclick=()=>{run=!run;paint()}
function buttons(el,items,select){
 const group=items.map((label,i)=>{
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>activate(i);el.append(b);return b
 })
 function activate(i){group.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));select(i)}
 activate(0)
}
function figures(id,list){
 const box=$(id)
 box.innerHTML='<div class="picker" role="group" aria-label="Select figure"></div><figure><button><img loading="lazy" alt=""></button><figcaption></figcaption></figure>'
 buttons(box.firstChild,list.map(v=>v[1]),i=>{
  const [n,name,caption]=list[i],img=box.querySelector('img'),b=box.querySelector('figure button')
  b.dataset.img='figure'+n+'.png';b.dataset.label='Figure '+n+' · '+name
  if(n===2) img.style.aspectRatio='904/466'; else img.style.aspectRatio='auto'
  img.alt=caption;img.src=base+b.dataset.img
  box.querySelector('figcaption').innerHTML='<b>Figure '+n+'</b> &nbsp; '+caption
 })
}
figures('#circuits',[
 [2,'Kernel circuit','A feature map for one input and the inverse map for another turn the state overlap into a measurement probability.'],
 [3,'Eight-qubit ZZ map','The diagram shows one repetition with linearly connected qubits. The full experimental setup used two repetitions.']
])
figures('#findings',[
 [7,'Quantum vs. classical','ROC AUC for eight and sixteen features. Blue bars show quantum simulators and hardware, while red and pink bars show classical models.'],
 [4,'ROC curves','Four-fold ROC curves for CARC, DILI, HIA and CYP2D6. Each row compares the feature counts for a single endpoint.'],
 [5,'Mean ROC AUC','Mean ROC AUC after PCA across the statevector, QASM and noisy QASM simulators.'],
 [6,'F-scores','Four-fold F-score distributions for each feature count and simulation setting.'],
 [8,'Published examples','The paper compares reference labels with quantum and classical predictions for examples drawn from HIA and CYP2D6.']
])
// Each Table 2 input has exactly three decimal places. Use integer sums for half-up rounding.
function paperMean(row){
 const sum=row.reduce((acc,v)=>acc+Number(v.replace('.','')),0)
 const format=(factor,digits)=>(Math.round(sum*factor/4000)/10**digits).toFixed(digits)
 return {fraction:format(10000,4),percent:format(10000,2)+'%'}
}
const endpoints=Object.keys(table2)
buttons($('#endpoints'),endpoints,i=>{
 const names=['Accuracy','Precision','Recall','F-score']
 const values=table2[endpoints[i]],avg=values.map(paperMean)
 const title=['Human intestinal absorption','CYP2D6 substrate status','Drug-induced liver injury','Carcinogenicity'][i]
 $('#measurements').innerHTML='<h3>'+title+'</h3><div class="bars">'+avg.map((v,j)=>'<div>'+names[j]+'<strong>'+v.percent+'</strong><span><i style="width:'+v.percent+'"></i></span></div>').join('')+'</div><div class="scroll" tabindex="0"><table><thead><tr><th>Metric</th><th>Fold 1</th><th>Fold 2</th><th>Fold 3</th><th>Fold 4</th><th>Mean</th></tr></thead><tbody>'+values.map((row,j)=>'<tr><th>'+names[j]+'</th>'+row.map(v=>'<td>'+v+'</td>').join('')+'<td>'+avg[j].fraction+'</td></tr>').join('')+'</tbody></table></div>'
 if(endpoints[i]==='DILI')$('#measurements').insertAdjacentHTML('beforeend','<p class="fine metricNote">The published F-scores for folds 1, 2 and 4 differ from the harmonic means of the displayed precision and recall. We retain the reported values. The table does not specify how these differences arose.</p>')
})
const modal=$('dialog'),picture=$('dialog img')
function zoom(large){
 picture.classList.toggle('big',large);$('#zoom').textContent=large?'Fit':'Zoom in';$('dialog div').scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-img]')
 if(!target)return
 picture.src=base+target.dataset.img
 picture.alt=$('dialog strong').textContent=target.dataset.label
 modal.showModal();zoom(false)
})
picture.onclick=$('#zoom').onclick=()=>zoom(!picture.classList.contains('big'))
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent='Copied'}
 catch{getSelection().selectAllChildren($('pre'));$('#copy').textContent=document.execCommand('copy')?'Copied':'Select and copy'}
 setTimeout(()=>$('#copy').textContent='Copy BibTeX',2000)
}
