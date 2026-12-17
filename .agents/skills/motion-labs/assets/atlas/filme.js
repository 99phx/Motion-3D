import {amostragem} from './qualidade.js'
import {T,ctx,W,H} from './base.js'
import {build} from './abertura.js'
const c=document.querySelector('canvas').getContext('2d',{alpha:false}),tmp=ctx(W,H)
const rd=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
rd.setSize(W,H);rd.setClearColor(0,0)
await Promise.all([...document.fonts].map(f=>f.load()))
window.msaa=rd.getContext().getParameter(rd.getContext().SAMPLES)
const paint=await build(rd)
window.frame=(i,quality=0,z=false)=>{
 window.profundo=z
 const tipo=i<33?'macro':i>=148&&i<=200?'mergulho':i>=406?'fecho':i>=245&&i<403?'rapido':'leitura'
 const tempos=amostragem(i,tipo,quality&&!z),n=tempos.length
 for(let j=0;j<n;j++){
  tmp.save();paint(tmp,Math.max(0,tempos[j]));tmp.restore()
  c.globalAlpha=1/(j+1);c.drawImage(tmp.canvas,0,0)
 }
 c.globalAlpha=1
 if(rd.getContext().isContextLost())throw Error('WebGL 2 perdeu o contexto')
 return n
}
window.pronto=true
if(!location.search.includes('render')){
 const el=id=>document.getElementById(id)
 let i=0,t=0,run=false,z=false
 function paintFrame(f){i=Math.min(479,Math.max(0,f));frame(i,0,z);el('tempo').value='F'+i+' / '+(i/60).toFixed(2)+' s';el('pos').value=i}
 function stop(f){run=false;el('go').textContent='Reproduzir';paintFrame(f)}
 function tick(){if(run){paintFrame(Math.floor((performance.now()-t)*.06)%480);requestAnimationFrame(tick)}}
 el('go').onclick=()=>{if(run)stop(i);else{run=true;t=performance.now()-i/.06;el('go').textContent='Pausar';tick()}}
 el('pos').oninput=e=>stop(+e.target.value)
 el('depth').onclick=()=>{z=!z;el('depth').textContent=z?'Ver imagem':'Ver profundidade';stop(i)}
 for(const [f,label] of [[0,'Aro'],[29,'Queda'],[95,'Órbita'],[163,'Impacto'],[198,'Pixels'],[251,'Interface'],[308,'Relevo'],[366,'Curva'],[414,'Chegada'],[460,'Destino']]){
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>stop(f);document.querySelector('nav').appendChild(b)
 }
 window.onkeydown=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')el('go').click();else stop(i+(e.key==='ArrowLeft'?-1:1))}}
 paintFrame(0)
}
