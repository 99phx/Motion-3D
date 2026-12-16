import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
export const bounce=(t,rate=.3,loss=.13)=>t<0?0:1-Math.exp(-loss*t)*(Math.cos(rate*t)+loss/rate*Math.sin(rate*t))
import {bot,colors,party} from './mascote.js'
export {bot,colors}
function origin(a,cam){let p=a.getWorldPosition(v()).project(cam);return [(p.x+1)*960,(1-p.y)*540]}
const fall=spline([[-11,-667,148,1223,-62,18,66],[0,-179,97,799,-30,12,28],[12,-38,185,605,-14,1,-14],[23,18,544,491,7,-17,4],[26,15,715,496,8,1,4],[29,2,777,501,10,-9,1],[33,-8,681,535,4,-1,-5],[40,-20,436,552,-5,2,-9],[51,-11,517,537,-10,6,-3],[60,1,617,491,-7,-3,6],[70,11,522,405,5,3,1],[90,3,551,341,8,1,-4],[109,-12,566,297,-2,6,3],[128,-11,534,303,-10,-5,-4],[149,-407,641,266,19,0,7],[174,-1644,754,165,63,-18,33]])
export function elenco(sc){
 let parent=group(sc),bots=colors.map((_,i)=>bot(parent,i,true)),shadow=ctx(400,200)
 glow(shadow,200,100,200,100,'#172a5f',.91)
 let map=tex(shadow),shadows=bots.map(()=>mesh(parent,new T.PlaneGeometry(1,1),flat(0xffffff,{map,transparent:true,depthWrite:false})))
 let flock=group(parent),photon=ctx(160,160);glow(photon,80,80,80,80,'#87fafa')
 const travel=spline([[119,1590,614,112,20,-3,15],[136,1245,376,211,-15,2,-18],[149,776,316,335,-15,9,14],[159,466,354,431,-24,-19,19],[170,609,460,363,9,1,-13],[183,728,546,307,18,6,-17],[198,970,532,136,33,-8,-26]])
 function draw(c,f,fl){
  if(f>=205){parent.visible=false;return}
  parent.visible=true
  let [x,y,w,p,t,r]=fall(f);x+=960
  let squish=ss(23,28.4,f)-ss(28.4,34.8,f),rem=ss(57,60,f)-ss(60,64,f),launch=ss(29,35,f)-ss(35,43,f)
  // O eixo de compressão parte do chão. A base mantém o contato até o impulso.
  let hNow=1-.39*squish+.2*launch-.16*rem
  const sole=900-157*ss(30,43,f)
  y=mix(y,sole-.5*w*hNow,ss(22,27,f)*(1-ss(36,44,f)))
  let leader=bots[0];pose(leader.o,[x,y,w,p,t,r],fl)
  leader.o.scale.set(1+.31*squish-.103*launch+.13*rem,1-.39*squish+.2*launch-.16*rem,1)
  leader.wink(f,ss(36,42,f)-ss(49,54,f))
  leader.o.visible=f<174
  if(f<153){
    const fade=1-ss(116,153,f)
    c.save();c.globalAlpha=fade
    let base=901-ss(49,87,f)*146
    let a=.05+.68*squish+.25*rem
    glow(c,x,base+1,w*(.32+.29*squish),w*(.028+.012*squish),'#020927',a)
    glow(c,x,base-3,w*.86,w*.11,'#005cff',.067+.13*squish)
    c.restore()
  }
  let fade=1-ss(126,167,f)
  for(let i=0;i<7;i++){
   let b=bots[i],sh=shadows[i],a=f-54-(i-1)*3.8
   const k=clamp(bounce(a,.23,.131),0,1.22),rad=700*k,ang=(i-1)*TAU/6+.046*(f-117)+.12*Math.sin(.099*(f-117))
   let scale=(.86+.18*Math.sin(ang))*k,h=59*Math.cos(i*2+f*.096)+17*Math.sin(f*.243+i*2.64)
   let u=x+Math.cos(ang)*rad,l=581+Math.sin(ang)*221+h-192*Math.sin(clamp(a/23)*Math.PI),size=209*scale
   if(i){
    // Mantém livre o rosto do líder nas passagens em primeiro plano.
    const foreground=ss(.14,.78,Math.sin(ang))*ss(65,75,f)*(1-ss(129,140,f))
    let around=1-ss(56,332,Math.abs(u-x))
    l+=foreground*around*Math.max(0,y+w*.44+size*.43-l)
    let topClearance=1-ss(365,592,Math.abs(u-960))
    l+=Math.max(0,298+size*.44-l)*topClearance*(1-ss(121,144,f))
    let z=-fl/300+Math.sin(ang)*2.43
    b.o.visible=k>.001&&f<171
    b.o.position.set((u-960)*-z/fl,(540-l)*-z/fl,z)
    b.o.rotation.set(.14*Math.cos(ang*2),-.32*Math.cos(ang),-.16*Math.sin(ang*2+f*.1))
    b.o.scale.setScalar(-z*size/fl*(1-ss(145,170,f)))
    if(i===1&&f>=117){
      let A=ss(117,136,f),j=travel(f),V=-fl/j[2]
      b.o.position.lerp(v((j[0]-960)*-V/fl,(540-j[1])*-V/fl,V),A)
      b.o.rotation.set(mix(b.o.rotation.x,j[4]*D,A),mix(b.o.rotation.y,j[3]*D,A),mix(b.o.rotation.z,j[5]*D,A))
      b.o.scale.setScalar(mix(-z*size/fl,1,A)*(1-.17*ss(169,195,f)))
      b.o.visible=f<196
      b.decay.value=(f-160)/34
    }
    b.wink(f)
   }
   const sw=i?size*1.32:w*1.44
   pose(sh,[i?u:x,i?l+size*.57:895-(f>50?ss(50,88,f)*134:0),Math.max(sw,2),0,0,0],fl,1)
   sh.scale.y=i?.17:.124+.086*(1-squish);sh.position.z-=.09;sh.material.opacity=i?.31*fade:.23+.60*squish+.21*rem
   sh.visible=i?k>0&&f<167:f<155
   if(i===1)sh.material.opacity*=1-ss(116,134,f)
  }
  if(f>26&&f<67){
   let k=ss(26,67,f)
   c.save();c.translate(960,907);c.scale(1,.166);c.strokeStyle='rgba(44,112,255,'+(.73*(1-k))+')';c.lineWidth=11*(1-k)+1
   for(let r of [1,.82]){c.beginPath();c.arc(0,0,1122*r*k,0,TAU);c.stroke()}c.restore()
  }
  if(f>55&&f<160){
   c.save();const s='Agentes de IA',width=133;c.font='800 133px Display';c.letterSpacing='-4px'
   const out=ss(122,157,f)
   for(let i=0;i<s.length;i++){
    let t=f-56-i*1.39,k=bounce(t,.27,.133)
    c.globalAlpha=ss(0,10,t)*(1-out)
    txt(c,s[i],960-c.measureText(s).width/2+c.measureText(s.slice(0,i)).width-1122*out,210+(1-k)*137-66*out,width,800,i>=11?'#1a41ec':'#07123a','left',-.03)
   }
   c.restore()
  }
  c.save()
  for(let i=0;i<76;i++){
   let dt=f-28-rand(i+12)*11,k=clamp(dt/51),a=i*2.39
   if(k===0||k===1)continue
   let x=960+Math.cos(a)*k*(456+rand(i)*639),y=866-4*k*(1-k)*(110+rand(i+16)*380)+k*98
   let w=(5+rand(i+50)*14)*Math.sin(Math.PI*k)
   rect(c,x,y,w,w,w*.24,party[i%7])
  }
  c.restore()
 }
 return {draw,agent:bots[1],get:cam=>origin(bots[1].o,cam),focus:f=>mix(-bots[0].o.position.z-.39,-bots[1].o.position.z-.38,ss(128,151,f))}
}
