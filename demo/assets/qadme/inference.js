// Two-qubit ZZ feature map: H on both qubits followed by single-qubit
// phases and a parity phase. The inverse reverses both order and phase.
function kernel(a,b){
 let state=[[1,0],[0,0],[0,0],[0,0]]
 function h(){
  state=state.map((_,j)=>state.reduce(([x,y],[re,im],k)=>{
   const sign=[0,3].includes(j&k) ? 0.5 : -0.5
   return [x+sign*re,y+sign*im]
  },[0,0]))
 }
 function phase([x,y],sign){
  state=state.map(([re,im],k)=>{
   const p=k&1,q=k>>1
   const angle=sign*2*(p*x+q*y+(p^q)*(Math.PI-x)*(Math.PI-y))
   return [re*Math.cos(angle)-im*Math.sin(angle),im*Math.cos(angle)+re*Math.sin(angle)]
  })
 }
 for(let i=0;i<2;i++){h();phase(b,1)}
 for(let i=0;i<2;i++){phase(a,-1);h()}
 return state.map(([x,y])=>Math.min(1,x*x+y*y))
}
function infer(model,angles){
 const terms=model.sv.map(([x,y,w])=>w*kernel([x,y],angles)[0])
 const margin=terms.reduce((a,b)=>a+b,model.bias)
 return {margin,label:Number(margin>0),terms}
}
