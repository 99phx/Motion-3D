import {T,W,H,ctx} from './base.js'
const out=document.querySelector('#filme'),c=out.getContext('2d',{alpha:false}),buf=ctx(W,H)
let rd=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setSize(W,H);rd.setClearColor(0,0)
await Promise.all([...document.fonts].map(f=>f.load()))
const frames=[0,462,696,1020],func=[]
const args=new URLSearchParams(location.search)
for(let i=0;i<3;i++)if(!args.has('only')||args.get('only').includes(i))func[i]=await (await import('./'+['abertura','voo','cabine'][i]+'.js')).build(rd)
window.frame=(f,q=0)=>{
 let fn=func[f<462?0:f<696?1:2],fast=(f<30||f>49&&f<89||f>135&&f<206||f>250&&f<329||f>388&&f<510||f>570&&f<719||f>790&&f<865)
 let n=q?(fast?4:1):1
 for(let j=0;j<n;j++){
  buf.save();fn(buf,f+.39*((j+.5)/n-.5));buf.restore()
  c.globalAlpha=1/(j+1);c.drawImage(buf.canvas,0,0)
 }
 c.globalAlpha=1
}
window.pronto=true
if(!args.has('render')){
 const el=x=>document.querySelector(x),go=el('#go'),pos=el('#pos'),out=el('#tempo')
 let run=false,base=0,f=0
 function show(i){f=Math.max(0,Math.min(1019,i));window.frame(f);out.value='F'+String(f).padStart(4,'0')+'   '+(f/60).toFixed(2)+' s';pos.value=f}
 function stop(i){run=false;go.textContent='Reproduzir';show(i)}
 function tick(){if(run){show(Math.floor((performance.now()-base)*.06)%1020);requestAnimationFrame(tick)}}
 go.onclick=()=>{if(run)stop(f);else{run=true;go.textContent='Pausar';base=performance.now()-f/.06;tick()}};pos.oninput=()=>stop(+pos.value)
 for(let [i,name] of [[28,'Labs'],[106,'Ucrânia'],[225,'Investimentos'],[348,'Velas'],[421,'Faíscas'],[568,'11 mm'],[679,'Janela'],[752,'Passageiro'],[895,'Canal'],[951,'Clique']]){let b=document.createElement('button');b.textContent=name;b.onclick=()=>stop(i);el('nav').appendChild(b)}
 window.onkeydown=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')go.click();else stop(f+(e.key==='ArrowRight'?1:-1))}}
 show(0)
}
