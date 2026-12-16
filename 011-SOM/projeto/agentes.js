import {launch} from './partida.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
export const bounce=(t,rate=.3,loss=.13)=>t<0?0:1-Math.exp(-loss*t)*(Math.cos(rate*t)+loss/rate*Math.sin(rate*t))
import {bot,colors,party} from './mascote.js'
export {bot,colors}
function origin(a,cam){let p=a.getWorldPosition(v()).project(cam);return [(p.x+1)*540,(1-p.y)*960]}
const fall=spline([[-15,-246,492,179,-3,6,-4],[0,-105,562,342,-6,7,11],[8,-27,599,446,-5,-5,7],[17,29,779,546,6,-9,0],[24,68,1087,535,4,-5,-5],[29,47,1289,526,4,5,-3],[33,18,1149,551,3,-1,-4],[42,-43,746,591,-7,3,-9],[50,-39,772,568,-8,4,-6],[58,-13,1045,505,-7,0,2],[64,4,1137,483,-3,-2,6],[74,17,975,412,7,5,4],[90,12,1008,373,6,3,-5],[109,-10,1017,357,-2,6,3],[121,-25,987,363,-10,-5,-4],[133,-175,1176,307,9,4,4],[146,-788,1225,207,16,0,11],[174,-1564,1574,120,54,-17,26]])
export function elenco(sc){
 let parent=group(sc),bots=colors.map((_,i)=>bot(parent,i,true)),shadow=ctx(400,200)
 glow(shadow,200,100,200,100,'#172a5f',.91)
 let map=tex(shadow),shadows=bots.map(()=>mesh(parent,new T.PlaneGeometry(1,1),flat(0xffffff,{map,transparent:true,depthWrite:false})))
 let flock=group(parent),photon=ctx(160,160);glow(photon,80,80,80,80,'#87fafa')
 const entrance=launch(sc)
 const travel=spline([[101,224,1315,157,-14,4,-12],[116,195,1050,197,2,3,1],[125,217,661,253,11,-7,12],[136,212,635,301,18,-7,11],[143,211,842,343,19,2,-3],[148,239,924,348,26,2,-12],[156,363,816,349,29,-2,-15],[163,617,879,356,-3,1,3],[171,825,974,343,-9,3,10],[189,725,974,267,-6,4,11]])
 function draw(c,f,fl){
  if(f>=205){parent.visible=false;return}
  parent.visible=true
  entrance(c,f,fl)
  let [x,y,w,p,t,r]=fall(f);x+=540
  let squish=ss(24,29.7,f)-ss(29.7,37,f),rem=ss(58,63,f)-ss(63,69,f),launch=ss(30,38,f)-ss(38,47,f)
  // O eixo de compressão parte do chão. A base mantém o contato até o impulso.
  let hNow=1-.343*squish+.168*launch-.112*rem
  const sole=1416-67*ss(32,54,f)
  y=mix(y,sole-.5*w*hNow,ss(22,28,f)*(1-ss(34,42,f)))
  let leader=bots[0];pose(leader.o,[x,y,w,p,t,r],fl)
  leader.o.scale.set(1+.263*squish-.078*launch+.089*rem,1-.343*squish+.168*launch-.112*rem,1)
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
   let b=bots[i],sh=shadows[i],a=f-55-(i-1)*3.04
   const k=clamp(bounce(a,.204,.128),0,1.22),rad=365*Math.min(k,1.064),ang=Math.PI+(i-1)*TAU/6+.039*(f-117)+.098*Math.sin(.089*(f-117))
   let scale=(.92+.17*Math.sin(ang))*k,h=34*Math.cos(i*2+f*.096)+14*Math.sin(f*.192+i*2.64)
   let u=x+Math.cos(ang)*rad+.116*rad*Math.sin(ang+.024*f),l=1015+Math.sin(ang)*411*k+h-118*Math.sin(clamp(a/25)*Math.PI),size=191*scale
   if(i){
    // Mantém livre o rosto do líder nas passagens em primeiro plano.
    const foreground=ss(.14,.78,Math.sin(ang))*ss(65,75,f)*(1-ss(129,140,f))
    let around=1-ss(56,332,Math.abs(u-x))
    l+=foreground*around*Math.max(0,y+w*.44+size*.43-l)
    let topClearance=1-ss(365,592,Math.abs(u-540))
    l+=Math.max(0,474+size*.44-l)*topClearance*(1-ss(121,144,f))
    // A abertura no grupo prepara o salto do agente ciano.
    if(i===2){u-=101*(ss(108,128,f)-ss(143,163,f));l-=118*(ss(107,125,f)-ss(143,155,f))}
    if(i===6){l+=67*ss(109,130,f)}
    if(i===2){u+=155*(ss(119,130,f)-ss(135,150,f))}
    let z=-fl/300+Math.sin(ang)*2.18
    b.o.visible=k>.001&&f<171
    b.o.position.set((u-540)*-z/fl,(960-l)*-z/fl,z)
    b.o.rotation.set(.14*Math.cos(ang*2),-.32*Math.cos(ang),-.16*Math.sin(ang*2+f*.1))
    b.o.scale.setScalar(-z*size/fl*(1-ss(123,147,f)))
    if(i===1&&f>=107){
      let A=ss(107,123,f),j=travel(f),V=-fl/j[2]
      b.o.position.lerp(v((j[0]-540)*-V/fl,(960-j[1])*-V/fl,V),A)
      b.o.rotation.set(mix(b.o.rotation.x,j[4]*D,A),mix(b.o.rotation.y,j[3]*D,A),mix(b.o.rotation.z,j[5]*D,A))
      b.o.scale.setScalar(mix(-z*size/fl,1,A)*(1-.17*ss(169,195,f)))
      b.o.visible=f<187
      b.decay.value=(f-167)/18
    }
    b.wink(f)
   }
   const sw=i?size*1.32:w*1.44
   pose(sh,[i?u:x,i?l+size*.57:1412-ss(40,64,f)*67,Math.max(sw,2),0,0,0],fl,1)
   sh.scale.y=i?.17:.124+.086*(1-squish);sh.position.z-=.09;sh.material.opacity=i?.31*fade:.23+.60*squish+.21*rem
   sh.visible=i?k>0&&f<167:f<155
   if(i===1)sh.material.opacity*=1-ss(107,121,f)
  }
  if(f>26&&f<67){
   let k=ss(26,67,f)
   c.save();c.translate(540,1418);c.scale(1,.253);c.strokeStyle='rgba(44,112,255,'+(.73*(1-k))+')';c.lineWidth=11*(1-k)+1
   for(let r of [1,.82]){c.beginPath();c.arc(0,0,945*r*k,0,TAU);c.stroke()}c.restore()
  }
  if(f>55&&f<160){
   c.save();const s='Agentes de IA',width=125;c.font='800 125px Display';c.letterSpacing='-3.75px'
   const out=ss(115,143,f)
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
 // Até F163 a face e o vidro estão separados. Depois do toque a pose
 // segue a tela, inclusive quando ela recua e o brilho se dispersa.
 function touch(f,cell,fl){
   if(f<126||f>204)return
   const b=bots[1],o=b.o,[px,py,size]=travel(f)
   let wind=ss(130,143,f)-ss(143,151,f),dart=ss(146,157,f)-ss(161,164,f)
   let squash=ss(163,166.8,f)-ss(166.8,175,f),spread=ss(167,171,f)-ss(171,185,f)
   let bind=ss(145,163,f),lock=ss(156,163,f)
   const r=538-49*ss(173,189,f)
   let nx=1+.07*wind+.15*dart-.31*squash+.37*spread
   let ny=1-.14*wind-.135*dart+.35*squash+.076*spread
   let nz=1-.83*squash-.63*spread
   nz=Math.max(.086,nz)
   const tip=cell.localToWorld(v(0,106,.5*r*nz+2.1))
   let depth=mix(fl/size,-tip.z,bind)
   // Velocidade de chegada diferente de zero. O impulso transfere-se ao telefone.
   const dt=Math.max(0,163-f),hit=ss(153,159,f)
   let x=mix(px,540+tip.x*fl/-tip.z-41*dt,hit)
   let y=mix(py,960-tip.y*fl/-tip.z-14*dt+.30*dt*dt,hit)
   o.position.set((x-540)*depth/fl,(960-y)*depth/fl,-depth)
   let sc=mix(size,r*fl/-tip.z,lock)*depth/fl
   o.scale.set(nx*sc,ny*sc,nz*sc)
   o.quaternion.slerp(cell.quaternion,ss(155,164,f))
   const engage=ss(151,163,f)
   b.body.position.multiplyScalar(1-engage)
   b.body.scale.lerp(v(1,1,1),engage)
   for(let k of ['x','y','z'])b.body.rotation[k]*=1-engage
   const d=b.body.children[0].material.uniforms
   d.surprise.value=ss(144,152,f)-ss(161,165,f)
   d.mood.value*=1-ss(141,151,f)
   let blink=ss(161,165,f)-ss(168,174,f)
   if(f>=157)d.blink.value.set(blink,blink)
 }
 return {draw,touch,agent:bots[1],get:cam=>origin(bots[1].o,cam),focus:f=>mix(-bots[0].o.position.z-.39,-bots[1].o.position.z-.435*bots[1].o.scale.z,ss(111,133,f))}
}
