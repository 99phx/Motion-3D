import {edit,at} from './ritmo.js'
import {tempo} from './percurso.js'
import {T,W,H,ctx,ss} from './base.js'
const out=document.querySelector('#filme'),c=out.getContext('2d',{alpha:false}),buf=ctx(W,H),passagem=ctx(W,H)
let rd=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setSize(W,H);rd.setClearColor(0,0)
await Promise.all([...document.fonts].map(f=>f.load()))
const bounds=[0,540,736,990,1140,1410,1900],func=[]
const names=['abertura','voo','cabine','cidade','tubo','fim'],args=new URLSearchParams(location.search)
for(let i of [0,1,2,3,5])if(!args.has('only')||args.get('only').includes(i)||i===3&&/[24]/.test(args.get('only'))||i===1&&args.get('only').includes('0'))func[i]=await (await import('./'+names[i]+'.js')).build(rd)
func[4]=func[3]
window.frame=(f,q=0)=>{
 const local=tempo(edit(f))
 let id=f>=1560&&!window.medirRender?5:Math.min(4,bounds.findLastIndex(x=>x<=local)),fn=func[id]
 const fast=local<65||local>120&&local<253||local>=290&&local<365||local>480&&local<563||local>617&&local<755||local>811&&local<854||local>963&&local<991||local>1118&&local<1153||local>1340&&local<1430||f>1758&&f<1818
 let n=q?(fast||f<180||f>237&&f<439?5:3):1
 for(let j=0;j<n;j++){
  let sample=f+((id===4||id===5&&f<1630)?.48:.57)*((j+.5)/n-.5),u=tempo(edit(sample))
  // A rua é renderizada no mesmo instante e vista através de toda a superfície do botão.
  window.janelaLabs=null
  if(id===2&&u>938&&!window.medirRender){
    passagem.save();func[3](passagem,u);passagem.restore()
    window.janelaLabs=passagem.canvas
  }
  buf.save()
  if(id===5){
    const live=sample<1654
    if(live){passagem.save();func[3](passagem,u);passagem.restore()}
    fn(buf,sample,live?passagem.canvas:null)
  }else if(id===2&&u>=983)buf.drawImage(passagem.canvas,0,0)
  else fn(buf,id===1?462+(u-540)*234/196:id===2?696+(u-736)*324/254:u,id===0?func[1]:false)
  buf.restore()
  c.globalAlpha=1/(j+1);c.drawImage(buf.canvas,0,0)
 }
 c.globalAlpha=1
}
window.pronto=true
if(!args.has('render')){
 const el=x=>document.querySelector(x),go=el('#go'),pos=el('#pos'),out=el('#tempo')
 let run=false,base=0,f=0
 function show(i){f=Math.max(0,Math.min(2009,i));window.frame(f);out.value='F'+String(f).padStart(4,'0')+'   '+(f/60).toFixed(2)+' s';pos.value=f}
 function stop(i){run=false;go.textContent='Reproduzir';show(i)}
 function tick(){if(run){show(Math.floor((performance.now()-base)*.06)%2010);requestAnimationFrame(tick)}}
 el('#depth').onclick=()=>{window.profundo=!window.profundo;el('#depth').textContent=window.profundo?'Ver imagem':'Ver profundidade';el('#depth').setAttribute('aria-pressed',String(!!window.profundo));stop(f)}
 go.onclick=()=>{if(run)stop(f);else{run=true;go.textContent='Pausar';base=performance.now()-f/.06;tick()}};pos.oninput=()=>stop(+pos.value)
 for(let [i,name] of [[79,'Agentes'],[102,'Piscada'],[118,'Olhar'],[139,'Celular'],[163,'Contato'],[198,'Pixels'],[315,'Gráfico'],[465,'Alta'],[517,'Nuvens'],[555,'Avião'],[605,'Asa'],[750,'Cabine'],[918,'Clique'],[979,'Portal'],[1090,'Cidade'],[1154,'Cores'],[1297,'Entrada'],[1410,'Túnel'],[1607,'Reflexo'],[1697,'Órbita'],[1770,'Voo da estrela'],[1844,'Pixel Glow'],[1965,'Labs']]){let b=document.createElement('button');b.textContent=name;b.onclick=()=>stop(at(i));el('nav').appendChild(b)}
 window.onkeydown=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')go.click();else stop(f+(e.key==='ArrowLeft'?-1:1))}}
 show(0)
}
