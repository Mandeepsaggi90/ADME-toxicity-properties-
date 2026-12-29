// Decorative ball-and-stick models, built from regular hexagons rather than compound records.
(()=>{
const canvas=document.querySelector('#chem'),c=canvas.getContext('2d')
const playButton=document.querySelector('#motion')
let w,h,time=0,last=0,active=!reduce,inView=true
const colors=['#124483','#008baf','#b4364d','#f19f28','#9fbcd5']
const models=[0,1].map(side=>{
 const atoms=[],bonds=[]
 function atom(x,y,z,t){atoms.push([x,y,z,t]);return atoms.length-1}
 function bond(a,b){bonds.push([a,b])}
 for(let i=0;i<6;i++){
  const a=Math.PI*i/3+.15
  atom(69*Math.cos(a),69*Math.sin(a),0,i===side+1?1:0)
  bond(i,(i+1)%6)
 }
 for(let i=0;i<6;i++){
  const [x,y]=atoms[i],long=[0,2,4].includes(i)
  const k=atom(x*(long?1.91:1.7),y*(long?1.91:1.7),long?14:0,long?(i===4?2:1):4)
  bond(i,k)
  if(long){
   const a=i*Math.PI/3+.15
   const m=atom(181*Math.cos(a+.21),181*Math.sin(a+.21),46,i===0?2:0)
   bond(k,m)
   bond(m,atom(212*Math.cos(a+.08),212*Math.sin(a+.08),77,4))
   if(i!==4)bond(k,atom(170*Math.cos(a-.23),170*Math.sin(a-.23),-31,i===0?0:3))
  }
 }
 return {atoms,bonds}
})
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const r=Math.min(2,devicePixelRatio)
 canvas.width=w*r;canvas.height=h*r;c.setTransform(r,0,0,r,0,0)
 draw()
}
function draw(){
 c.clearRect(0,0,w,h)
 models.forEach(({atoms,bonds},side)=>{
  c.save()
  const margin=Math.max(0,(w-720)/2),scale=Math.max(.54,Math.min(1.2,margin/320))
  c.translate(side?w-94*scale:94*scale,h*(side?.51:.52))
  c.scale((side?-1:1)*scale,scale)
  const a=.6*Math.sin(time*.24+side*2.3)+.36,b=.4*Math.cos(time*.38+side)+.12,zrot=side?-.66+time*.045:.14-time*.05
  const pts=atoms.map(([x,y,z,t])=>{
   const u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a)
   const m=y*Math.cos(b)-v*Math.sin(b),depth=y*Math.sin(b)+v*Math.cos(b),s=600/(600-depth)
   return [(u*Math.cos(zrot)-m*Math.sin(zrot))*s,(m*Math.cos(zrot)+u*Math.sin(zrot))*s,depth,t,s]
  })
  c.lineCap='round'
  for(const [i,j] of bonds){
   const [x,y]=pts[i],[u,v]=pts[j],len=Math.hypot(x-u,y-v)
   const g=c.createLinearGradient(x-4*(v-y)/len,y+4*(u-x)/len,x+4*(v-y)/len,y-4*(u-x)/len)
   g.addColorStop(0,'#608bae');g.addColorStop(.38,'#e6f6ff');g.addColorStop(1,'#396c95')
   c.strokeStyle=g;c.lineWidth=7;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  pts.sort((a,b)=>a[2]-b[2]).forEach(([x,y,z,t,s])=>{
   const r=s*(t===4?10:19)
   const g=c.createRadialGradient(x-.37*r,y-.44*r,.05*r,x,y,r)
   g.addColorStop(0,'#ffffff');g.addColorStop(.18,t===2?'#ff9f91':t===3?'#ffef94':'#a7ebff')
   g.addColorStop(.52,colors[t]);g.addColorStop(.89,t===2?'#6a1935':t===3?'#b55e14':t===4?'#759dc1':'#072752');g.addColorStop(1,colors[t])
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  })
  c.restore()
 })
 c.globalCompositeOperation='destination-in'
 const mask=c.createLinearGradient(0,0,w,0),edge=Math.max(.12,Math.min(.32,(w-650)/2/w))
 mask.addColorStop(0,'#fff');mask.addColorStop(edge*.5,'#fffd');mask.addColorStop(edge,'#fff0')
 mask.addColorStop(1-edge,'#fff0');mask.addColorStop(1-edge*.5,'#fffd');mask.addColorStop(1,'#fff')
 c.fillStyle=mask;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'
}
function loop(now){
 if(now-last>40){if(active&&inView&&!document.hidden){time+=Math.min(75,now-last)/1000;draw()}last=now}
 requestAnimationFrame(loop)
}
function label(){playButton.textContent=active?'Ⅱ':'▶';playButton.setAttribute('aria-label',active?'Pause molecular illustration':'Play molecular illustration')}
playButton.onclick=()=>{active=!active;label()}
new IntersectionObserver(([e])=>inView=e.isIntersecting).observe(canvas)
new ResizeObserver(resize).observe(canvas)
label();resize();requestAnimationFrame(loop)
})()
