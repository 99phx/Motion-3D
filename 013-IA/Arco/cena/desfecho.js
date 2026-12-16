import {T,vec,grp,plane,mesh,lathe,ring,arcBrand,box,pen,paint,spot,paper,face,lettering,pi,rad,tau,mix,ease,mola,pulso,trajetoria,stage} from './estudio.js'
import {palavras} from './cor.js'
import {buildFone} from './fone.js'
const S=2*Math.tan(17*rad)/1920
function arc(g,r,t,m){
 let node=grp(g)
 let arch=mesh(node,new T.TorusGeometry(r,t,36,136,pi),m)
 let arms=[],tips=[],attr=arch.geometry.attributes.position,src=attr.array.slice()
 for(let s of [-1,1]){
  let h=1.175
  arms.push(mesh(node,new T.CylinderGeometry(t,t,h,36),m,r*s,-h/2,0))
  tips.push(mesh(node,new T.SphereGeometry(t,36,16),m,r*s,-h,0))
 }
 node.fill=(k,length)=>{
  const radius=mix(2.837,r,k),b=mix(.149,1,k),depth=mix(.47,1.54,k)
  for(let i=0;i<src.length;i+=3){
    let x=src[i],y=src[i+1],z=src[i+2],rr=Math.hypot(x,y)
    let q=(radius+(rr-r)*b)/rr
    attr.setXYZ(i/3,x*q,y*q,z)
  }
  attr.needsUpdate=true
  for(let i=0;i<2;i++){
    let x=(i?1:-1)*radius,h=1.175*length
    arms[i].position.set(x,-h/2,0);arms[i].scale.set(b,length,1)
    tips[i].position.set(x,-h,0);tips[i].scale.set(b,b,1)
  }
 }
 return node
}
export function conclusion(sc,cam,phone,rig){
 let gallery=grp(sc),rows=[]
 const sequence=[
  [-1,-1,1],[0,-1,2],[1,-1,4],[-1,0,4],[1,0,1],[-1,1,2],[0,1,1],[1,1,3],
  [-1,-2,4],[0,-2,3],[1,-2,2],[-1,2,3],[0,2,4],[1,2,2]
 ]
 let models={}
 for(let [h,k,t] of sequence){
  let proto=models[t]
  if(!proto){
    let instance=buildFone(gallery,t);instance.arrange(336)
    proto=models[t]=instance.root
    proto.traverse(o=>{if(o.material?.uniforms?.head)o.material.uniforms.head.value=0})
  }
  let o=proto.clone();gallery.add(o)
  rows.push({h,k,t,o})
 }
 for(const p of Object.values(models))gallery.remove(p)
 let symbol=grp(sc)
 let china=paint('#1640f4','#ff5416',.12,.26,0,1,.045)
 let front=arc(symbol,2.71,.523,china),inner=arc(symbol,1.239,.523,china)
 let text=grp(sc)
 let word=palavras(text,'arco',237,800,'#ffffff',-.021)
 let sub=palavras(text,'Design 3D com IA',64,600,'#eaf2ff',-.023)
 return f=>{
  gallery.visible=f>494&&f<672
  if(gallery.visible){
   let z1=ease(497,563,f),z2=ease(602,670,f)
   let angle=(19-45*ease(507,649,f))*rad
   gallery.rotation.set(-.07*Math.sin(f*.044),.076*Math.cos(f*.033),angle)
   for(let {h,k,t,o} of rows){
    let i=k*6+h*3
    let start=ease(491+i,550+i*.43,f),out=ease(614-i,664-i*.52,f)
    let phase=ease(535+i,622+i,f)
    let sep=1+.56*(1-start)+.76*out
    o.position.set(h*8.73*sep,k*8.53*sep,-(1-start+out)*5+.68*Math.sin(f*.037+i*.55)-1.1)
    o.rotation.set((-17+13*Math.sin(f*.03+i*.16))*rad,(-44-134*phase-39*start-119*out+i*.29)*rad,(-12+9*Math.sin(f*.028+i*.43))*rad,'ZXY')
    o.scale.setScalar(Math.max(.001,.98*(1-.34*(1-start)-.21*out)))
   }
  }
  symbol.visible=f>=670
  text.visible=f>=753
  if(!symbol.visible)return
  let sz=(cam.position.z)*S
  let key=ease(675,702,f),innerK=ease(696,738,f),drop=mola(f-696,.128,.092),lock=ease(729,784,f)
  let drift=1+.047*ease(777,914,f)
  let b=ease(679,709,f),c=ease(703,753,f)
  china.uniforms.A.value.set('#1640f4').lerp(new T.Color('#f3f5ff'),c)
  china.uniforms.B.value.set('#ff5416')
  china.uniforms.pulse.value=pulso(f,690,710,728)*.63+pulso(f,747,765,809)*.22
  let x1=mix(0,-279*sz,lock),y1=mix(.35,74*sz,lock)
  symbol.position.set(x1*drift,y1*drift-.18*pulso(f,705,718,750),0)
  symbol.rotation.set((.19*Math.sin((f-695)*.079)*pulso(f,692,715,753))+.079*c,-.35*Math.sin((f-692)*.086)*pulso(f,692,736,805)-.088*Math.sin((f-774)*.051)*c,-.083*pulso(f,735,754,792))
  let unit=mix(1,208*sz/6.46,lock)*drift
  symbol.scale.setScalar(unit)
  let rise=ease(675,702,f)
  front.fill(key,.20+.80*ease(680,703,f))
  front.scale.set(1,1,.25+1.264*rise-.51*ease(705,740,f))
  front.visible=f>=671
  inner.visible=f>=696
  let p=Math.max(.0001,drop)
  inner.scale.set(p,p,p)
  inner.position.y=(2.71-1.239*p)*(1-innerK)
  let easeMark=ease(745,806,f)
  text.position.set(0,0,.05);text.scale.setScalar(sz*drift)
  word.root.position.set(120,94,0)
  word.animate(f-779,1400,3.02)
  sub.root.position.set(0,-128,0)
  sub.animate(f-796,1400,1.08)
 }
}
