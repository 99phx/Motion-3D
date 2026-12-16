// Cada célula tem um atraso determinístico. A mesma sequência luminosa
// percorre o botão na cabine e as quatro letras no fim da peça.
import {clamp,ss,mix,grad,rect,glow,rand} from './base.js'
export function stream(c,real){
 const intro=ss(829,898,real),press=ss(925,959,real)
 const phase=intro<1?intro:press,ping=intro===1
 if(phase<=0||phase>=1)return
 const hue=ping?'#e5faff':'#3ab8ff',n=ping?75:64,s=914/n
 const axis=ping?(.658-.95*phase):(-.14+1.29*phase)
 c.save()
 c.globalCompositeOperation='lighter'
 c.beginPath();c.roundRect(0,0,914,122,59);c.clip()
 function plume(x){
   let w=ping?119:149
   glow(c,x,61,w,141,'#0438ed',.57)
   glow(c,x,62,w*.59,76,hue,.205)
 }
 if(ping){plume(914*axis);plume(914*(1.316-axis))}else plume(axis*914)
 for(let j=0;j<=Math.ceil(122/s);j++)for(let i=0;i<n;i++){
  const id=i+107*j,r=rand(id),sx=(i+.5)/n,sy=(j+.5)*s
  const d=ping?(Math.abs(sx-.658)-.95*phase):sx-axis
  const phaseNoise=(r-.5)*.115+Math.cos(3*i+7*j)*.017-(sy-62)*.00017
  const t=1-Math.abs(d+phaseNoise)*10
  if(t<0)continue
  const x=sx*914,hot=.42+.58*Math.pow(t,1.7)
  const w=(s-.85)*hot
  c.globalAlpha=ss(.015,.51,t)*(sy>29&&sy<91&&x>273&&x<618?.36:1)
  rect(c,x-w/2,sy-w/2,w,w,.9,r>.88?'#faffff':r>.66?hue:r>.32?'#116aff':'#003fff')
  if(r>.86){
   glow(c,x,sy,25,22,hue,.78);glow(c,x,sy,44,2.6,'#bafcff',.54)
  }
 }
 c.restore()
}
