import * as T from './lib/three.module.min.js'
import formato from './config.js'
import {amostragem} from './qualidade.js'
import {montar} from './produto.js'

const {largura:w,altura:h,quadros}=formato
const [num,den=1]=String(formato.fps).split('/').map(Number),fps=num/den
const c=document.querySelector('canvas')
c.width=w;c.height=h
const ctx=c.getContext('2d',{alpha:false})
const rd=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
rd.setSize(w,h)
rd.toneMapping=T.ACESFilmicToneMapping
const gl=rd.getContext()
window.msaa=gl.getParameter(gl.SAMPLES)
const {desenhar,trecho,projetar}=await montar(T,rd,{w,h,fps,quadros})
window.frame=(i,alta=true)=>{
  const tempos=amostragem(i,trecho(i/fps),alta)
  // Recalcule luz, câmera e objeto para cada subquadro, sem depender da pose anterior.
  for(const [k,t] of tempos.entries()){
    desenhar(Math.max(0,t)/fps)
    ctx.globalAlpha=1/(k+1)
    ctx.drawImage(rd.domElement,0,0)
  }
  ctx.globalAlpha=1
  if(gl.isContextLost())throw Error('WebGL 2 perdeu o contexto')
  return tempos.length
}
if(projetar)window.trajetoria=i=>projetar(i/fps)
window.pronto=true
if(!location.search.includes('render')){
 const inicio=performance.now()
 function tick(t){window.frame(Math.floor((t-inicio)*fps/1000)%quadros,false);requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
