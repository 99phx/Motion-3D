import {T,paper} from './estudio.js'
import {build} from './cena.js'
let scale=+new URL(location.href).searchParams.get("size")||1
window.size=scale
const W=Math.round(1080*scale),H=Math.round(1920*scale),c=document.querySelector('canvas').getContext('2d',{alpha:false})
c.canvas.width=W;c.canvas.height=H
const rd=new T.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
rd.setSize(W,H);rd.setClearColor(0,1)
await Promise.all([...document.fonts].map(f=>f.load()))
const paint=await build(rd)
window.frame=(i,n=1,z=false)=>{
 window.profundo=z
 for(let j=0;j<n;j++){
  paint(i+((j+.5)/n-.5)*.59)
  c.globalAlpha=1/(j+1);c.drawImage(rd.domElement,0,0)
 }
 c.globalAlpha=1
}
window.pronto=true
if(!location.search.includes('render')){
 const el=id=>document.getElementById(id)
 let i=0,t=0,run=false,z=false
 function show(f){i=Math.min(899,Math.max(0,f));frame(i,1,z);el('tempo').value='F'+i+' / '+(i/60).toFixed(2)+' s';el('pos').value=i}
 function stop(f){run=false;el('go').textContent='Reproduzir';show(f)}
 function tick(){if(run){show(Math.floor((performance.now()-t)*.06)%900);requestAnimationFrame(tick)}}
 el('go').onclick=()=>{if(run)stop(i);else{run=true;t=performance.now()-i/.06;el('go').textContent='Pausar';tick()}}
 el('pos').oninput=e=>stop(+e.target.value)
 el('depth').onclick=()=>{z=!z;el('depth').textContent=z?'Ver imagem':'Ver profundidade';el('depth').setAttribute('aria-pressed',z);stop(i)}
 for(const [f,label] of [[0,'Traço'],[130,'Toque'],[177,'Volume'],[254,'Montagem'],[332,'Cor'],[437,'Encaixe'],[541,'Textura'],[602,'Série'],[742,'Símbolo'],[830,'Marca']]){
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>stop(f);document.querySelector('nav').appendChild(b)
 }
 window.onkeydown=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')el('go').click();else stop(i+(e.key==='ArrowLeft'?-1:1))}}
 show(0)
}
