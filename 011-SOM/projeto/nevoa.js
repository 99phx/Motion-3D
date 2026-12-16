// Acabamento local da 008. A posição, a projeção da vela e a asa continuam
// regidas pelos módulos originais. As franjas passam pela lente em 30 quadros.
import {img,ss,ctx,glow,W,H} from './base.js'
export async function vapor(){
 const cache=await Promise.all([0,1,2,3,4,5].map(i=>img('nuvem'+i+'.png')))
 const layer=ctx(W,H)
 return (c,f)=>{
  if(f<=422.5||f>=452.5||window.profundo||window.medirRender)return
  const t=f-435
  const weight=ss(422.5,433,f)*(1-ss(436,452.5,f))
  layer.clearRect(0,0,W,H)
  layer.save()
  layer.fillStyle='#acc9ee';layer.fillRect(0,0,W,H)
  // O relevo da borda se move por cima da passagem clara da Pulso.
  for(let [j,d,dx,dy,L,vy,vx,dz,a,r] of [
   [4,1.22,76,-725,3020,27,4,.011,.85,.06],
   [2,1.15,-387,-188,2403,29,-3,.008,.96,-.22],
   [3,1.04,684,-210,2116,21,8,.009,.9,.18],
   [1,1,-34,449,2346,36,8,.013,.86,.10],
   [0,.87,-663,4,1670,45,-6,.012,.89,.14],
   [5,.82,641,215,1542,42,11,.014,.75,-.24],
   [3,.81,-210,819,1810,29,-9,.009,.86,-.16]
  ]){
    const z=d-dz*t,w=L/z
    layer.save();layer.translate(540+(dx+vx*t)/z,960+(dy+vy*t)/z)
    layer.rotate(r);layer.globalAlpha=a;layer.drawImage(cache[j],-.5*w,-.25*w,w,w*.5)
    layer.restore()
  }
  // Manter o corpo verde legível e deixar a sua base entrar na bruma.
  layer.globalCompositeOperation='destination-out'
  const x=540-72*ss(436,457,f)
  const mask=layer.createRadialGradient(0,0,0,0,0,1)
  mask.addColorStop(0,'#000');mask.addColorStop(.30,'#000')
  mask.addColorStop(.59,'rgba(0,0,0,.54)');mask.addColorStop(1,'rgba(0,0,0,0)')
  layer.save();layer.translate(x,1466);layer.scale(216,326)
  layer.fillStyle=mask;layer.fillRect(-1,-1,2,2);layer.restore()
  layer.restore()
  c.save();c.globalAlpha=.665*weight;c.drawImage(layer.canvas,0,0)
  // Uma franja curta em primeiro plano suaviza a troca na base do pavio.
  const foot=ss(422.5,428,f)*(1-ss(435,441,f))
  c.globalAlpha=.72*foot
  const w=1236+19*(t+10)
  c.drawImage(cache[2],515-w/2,1880+t*9-w*.24,w,w*.5)
  c.restore()
 }
}
