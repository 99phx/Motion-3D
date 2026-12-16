import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
export const bounce=(t,rate=.3,loss=.13)=>t<0?0:1-Math.exp(-loss*t)*(Math.cos(rate*t)+loss/rate*Math.sin(rate*t))
import {bot,colors,party} from './mascote.js'
export {bot,colors}
function origin(a,cam){let p=a.getWorldPosition(v()).project(cam);return [(p.x+1)*540,(1-p.y)*960]}
const fall=spline([[-11,-396,-746,1038,-64,24,55],[0,-119,119,779,-26,13,19],[11,-35,367,635,-14,1,-17],[23,18,941,590,7,-17,4],[26,12,1198,574,8,1,4],[29,-2,1276,569,11,-8,2],[33,-23,1111,611,4,-1,-5],[40,-32,722,621,-6,2,-9],[51,-11,862,610,-10,6,-3],[60,2,1173,493,-7,-3,6],[70,11,972,400,5,3,1],[90,9,1012,383,8,1,-4],[109,-12,1024,351,-2,6,3],[128,-11,993,366,-10,-5,-4],[149,-464,1209,274,19,0,7],[174,-1531,1726,125,63,-18,33]])
export function elenco(sc){
 let parent=group(sc),bots=colors.map((_,i)=>bot(parent,i,true)),shadow=ctx(400,200)
 glow(shadow,200,100,200,100,'#172a5f',.91)
 let map=tex(shadow),shadows=bots.map(()=>mesh(parent,new T.PlaneGeometry(1,1),flat(0xffffff,{map,transparent:true,depthWrite:false})))
 let flock=group(parent),photon=ctx(160,160);glow(photon,80,80,80,80,'#87fafa')
 const travel=spline([[114,879,971,166,20,-3,15],[130,647,734,204,-8,8,-10],[142,530,609,352,-9,15,11],[156,242,778,420,-13,-14,22],[166,265,845,385,7,1,-10],[184,439,908,222,17,6,-15],[202,547,981,108,28,-8,-21]])
 function draw(c,f,fl){
  if(f>=205){parent.visible=false;return}
  parent.visible=true
  let [x,y,w,p,t,r]=fall(f);x+=540
  let squish=ss(23,28.4,f)-ss(28.4,34.8,f),rem=ss(57,60,f)-ss(60,64,f),launch=ss(29,35,f)-ss(35,43,f)
  // O eixo de compressão parte do chão. A base mantém o contato até o impulso.
  let hNow=1-.39*squish+.2*launch-.16*rem
  const sole=1416-67*ss(32,54,f)
  y=mix(y,sole-.5*w*hNow,ss(22,27,f)*(1-ss(36,44,f)))
  let leader=bots[0];pose(leader.o,[x,y,w,p,t,r],fl)
  leader.o.scale.set(1+.31*squish-.103*launch+.13*rem,1-.39*squish+.2*launch-.16*rem,1)
  leader.wink(f,ss(36,42,f)-ss(49,54,f))
  leader.o.visible=f<174
  if(f<153){
    const fade=1-ss(116,153,f)
    c.save();c.globalAlpha=fade
    let base=1416-ss(40,64,f)*67
    let a=.05+.68*squish+.25*rem
    glow(c,x,base+1,w*(.32+.29*squish),w*(.028+.012*squish),'#020927',a)
    glow(c,x,base-3,w*.86,w*.11,'#005cff',.067+.13*squish)
    c.restore()
  }
  let fade=1-ss(126,167,f)
  for(let i=0;i<7;i++){
   let b=bots[i],sh=shadows[i],a=f-54-(i-1)*3.8
   const k=clamp(bounce(a,.23,.131),0,1.22),rad=365*Math.min(k,1.064),ang=(i-1)*TAU/6+.043*(f-117)+.098*Math.sin(.089*(f-117))
   let scale=(.92+.17*Math.sin(ang))*k,h=34*Math.cos(i*2+f*.096)+14*Math.sin(f*.192+i*2.64)
   let u=x+Math.cos(ang)*rad+.116*rad*Math.sin(ang+.024*f),l=1015+Math.sin(ang)*411*k+h-118*Math.sin(clamp(a/25)*Math.PI),size=197*scale
   if(i){
    // Mantém livre o rosto do líder nas passagens em primeiro plano.
    const foreground=ss(.14,.78,Math.sin(ang))*ss(65,75,f)*(1-ss(129,140,f))
    let around=1-ss(56,332,Math.abs(u-x))
    l+=foreground*around*Math.max(0,y+w*.44+size*.43-l)
    let topClearance=1-ss(365,592,Math.abs(u-540))
    l+=Math.max(0,474+size*.44-l)*topClearance*(1-ss(121,144,f))
    if(i===6){
      const dodge=ss(112,124,f)-ss(133,149,f)
      u+=dodge*118;l+=dodge*109
    }
    // Vermelho e verde abrem um corredor para o salto do agente ciano.
    if(i===4){
      const arc=ss(130,141,f)*(1-ss(148,161,f))
      u-=83*arc;l+=94*arc
    }
    if(i===5){
      const avoid=ss(120,134,f)*(1-ss(144,161,f))
      u-=199*avoid;l-=97*avoid
    }
    let z=-fl/300+Math.sin(ang)*2.18
    b.o.visible=k>.001&&f<171
    b.o.position.set((u-540)*-z/fl,(960-l)*-z/fl,z)
    b.o.rotation.set(.14*Math.cos(ang*2),-.32*Math.cos(ang),-.16*Math.sin(ang*2+f*.1))
    b.o.scale.setScalar(-z*size/fl*(1-ss(139,166,f)))
    if(i===1&&f>=114){
      let A=ss(114,135,f),j=travel(f),V=-fl/j[2]
      b.o.position.lerp(v((j[0]-540)*-V/fl,(960-j[1])*-V/fl,V),A)
      b.o.rotation.set(mix(b.o.rotation.x,j[4]*D,A),mix(b.o.rotation.y,j[3]*D,A),mix(b.o.rotation.z,j[5]*D,A))
      b.o.scale.setScalar(mix(-z*size/fl,1,A)*(1-.17*ss(169,195,f)))
      b.o.visible=f<196
      b.decay.value=(f-160)/34
    }
    b.wink(f)
   }
   const sw=i?size*1.32:w*1.44
   pose(sh,[i?u:x,i?l+size*.57:1412-ss(40,64,f)*67,Math.max(sw,2),0,0,0],fl,1)
   sh.scale.y=i?.17:.124+.086*(1-squish);sh.position.z-=.09;sh.material.opacity=i?.31*fade:.23+.60*squish+.21*rem
   sh.visible=i?k>0&&f<167:f<155
   if(i===1)sh.material.opacity*=1-ss(116,134,f)
  }
  if(f>26&&f<67){
   let k=ss(26,67,f)
   c.save();c.translate(540,1418);c.scale(1,.253);c.strokeStyle='rgba(44,112,255,'+(.73*(1-k))+')';c.lineWidth=11*(1-k)+1
   for(let r of [1,.82]){c.beginPath();c.arc(0,0,945*r*k,0,TAU);c.stroke()}c.restore()
  }
  if(f>55&&f<160){
   c.save();const s='Agentes de IA',width=125;c.font='800 125px Display';c.letterSpacing='-3.75px'
   const out=ss(122,157,f)
   for(let i=0;i<s.length;i++){
    let t=f-56-i*1.39,k=bounce(t,.27,.133)
    c.globalAlpha=ss(0,10,t)*(1-out)
    txt(c,s[i],540-c.measureText(s).width/2+c.measureText(s.slice(0,i)).width-1122*out,377+(1-k)*142-104*out,width,800,i>=11?'#1a41ec':'#07123a','left',-.03)
   }
   c.restore()
  }
  c.save()
  for(let i=0;i<76;i++){
   let dt=f-28-rand(i+12)*11,k=clamp(dt/51),a=i*2.39
   if(k===0||k===1)continue
   let x=540+Math.cos(a)*k*(326+rand(i)*469),y=1384-4*k*(1-k)*(110+rand(i+16)*380)+k*98
   let w=(5+rand(i+50)*14)*Math.sin(Math.PI*k)
   rect(c,x,y,w,w,w*.24,party[i%7])
  }
  c.restore()
 }
 return {draw,agent:bots[1],get:cam=>origin(bots[1].o,cam),focus:f=>mix(-bots[0].o.position.z-.39,-bots[1].o.position.z-.38,ss(128,151,f))}
}
