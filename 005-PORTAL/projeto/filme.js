import {T,W,H,ctx,ss} from './base.js'
const out=document.querySelector('#filme'),c=out.getContext('2d',{alpha:false}),buf=ctx(W,H),passagem=ctx(W,H)
let rd=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setSize(W,H);rd.setClearColor(0,0)
await Promise.all([...document.fonts].map(f=>f.load()))
const bounds=[0,540,736,990,1140,1410,1500],func=[]
const names=['abertura','voo','cabine','cidade','tubo','fim'],args=new URLSearchParams(location.search)
for(let i=0;i<names.length;i++)if(!args.has('only')||args.get('only').includes(i)||i===3&&/[24]/.test(args.get('only')))func[i]=await (await import('./'+names[i]+'.js')).build(rd)
window.frame=(f,q=0)=>{
 let id=bounds.findLastIndex(x=>x<=f),fn=func[id],fast=f<65||f>120&&f<253||f>=290&&f<365||f>480&&f<563||f>617&&f<755||f>811&&f<854||f>963&&f<1022||f>1103&&f<1150||f>1326&&f<1425
 let n=q?(fast?3:1):1
 for(let j=0;j<n;j++){
  let u=f+(id===4?.28:.38)*((j+.5)/n-.5)
  // A rua é renderizada no mesmo instante e vista através de toda a superfície do botão.
  window.janelaLabs=null
  if(id===2&&u>938&&!window.medirRender){
    passagem.save();func[3](passagem,u);passagem.restore()
    window.janelaLabs=passagem.canvas
  }
  buf.save()
  if(id===2&&u>=983)buf.drawImage(passagem.canvas,0,0)
  else fn(buf,id===1?462+(u-540)*234/196:id===2?696+(u-736)*324/254:u)
  buf.restore()
  if(id===4&&u<1147&&!window.medirRender&&!window.profundo){
    passagem.save();func[3](passagem,u);passagem.restore()
    buf.save();buf.globalAlpha=1-ss(1139,1147,u);buf.drawImage(passagem.canvas,0,0);buf.restore()
  }
  c.globalAlpha=1/(j+1);c.drawImage(buf.canvas,0,0)
 }
 c.globalAlpha=1
}
window.pronto=true
if(!args.has('render')){
 const el=x=>document.querySelector(x),go=el('#go'),pos=el('#pos'),out=el('#tempo')
 let run=false,base=0,f=0
 function show(i){f=Math.max(0,Math.min(1499,i));window.frame(f);out.value='F'+String(f).padStart(4,'0')+'   '+(f/60).toFixed(2)+' s';pos.value=f}
 function stop(i){run=false;go.textContent='Reproduzir';show(i)}
 function tick(){if(run){show(Math.floor((performance.now()-base)*.06)%1500);requestAnimationFrame(tick)}}
 el('#depth').onclick=()=>{window.profundo=!window.profundo;el('#depth').textContent=window.profundo?'Ver imagem':'Ver profundidade';el('#depth').setAttribute('aria-pressed',String(!!window.profundo));stop(f)}
 go.onclick=()=>{if(run)stop(f);else{run=true;go.textContent='Pausar';base=performance.now()-f/.06;tick()}};pos.oninput=()=>stop(+pos.value)
 for(let [i,name] of [[27,'Impacto'],[103,'Agentes'],[198,'Pixels'],[315,'Gráfico'],[500,'Alta'],[628,'Avião'],[750,'Cabine'],[918,'Clique'],[968,'Portal'],[1028,'Cidade'],[1061,'Cores'],[1223,'Túnel'],[1460,'Labs']]){let b=document.createElement('button');b.textContent=name;b.onclick=()=>stop(i);el('nav').appendChild(b)}
 window.onkeydown=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')go.click();else stop(f+(e.key==='ArrowLeft'?-1:1))}}
 show(0)
}
