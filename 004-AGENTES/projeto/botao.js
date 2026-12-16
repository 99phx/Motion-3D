import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
import {seta,percurso} from './canal.js'
export function botao3d(device){
 const outer=group(device,0,.142,0),r=group(outer),c=ctx(1828,244),map=tex(c,false)
 const dark=finish(0x08101d,0x304267,.55,.055);dark.transparent=false
 slab(r,.919,.128,.044,.063,.009,dark,0,0,-.0218)
 const layer=face(r,.908,.118,.057,flat(0xffffff,{map}),.001)
 const arrow=ctx(248,310);seta(arrow,26,20,0,2.13)
 const ptr=face(device,.124,.155,.004,flat(0xffffff,{map:tex(arrow),transparent:true,depthWrite:false}),.041)
 ptr.geometry.translate(.049,-.0675,0);ptr.renderOrder=16
 const portal=group(r,0,0,.003)
 const hole=mesh(portal,new T.CircleGeometry(.055,80),flat(0x091029))
 let circles=Array.from({length:7},(_,i)=>mesh(portal,new T.TorusGeometry(.05,.0013,6,56),flat(i%2?0x1a41ec:0x7ab8ff),0,0,.0002*(i+1)))
 function update(real){
  let f=real+23*ss(874,921,real)
  const lift=ss(824,894,real),press=ss(941,950,f)-ss(950,958,f),k=ss(950,959,f),b=Math.sin((f-950)*.34)*Math.exp(-Math.max(0,f-950)*.114)*ss(949,953,f)
  outer.position.z=.003+lift*.048-.029*press+.018*b
  outer.rotation.x=-.12*lift+.06*press
  r.scale.set(1-.05*press+.06*b,1-.08*press+.05*b,1)
  c.save();c.scale(2,2);c.fillStyle=grad(c,0,0,0,122,'#32394a','#10131c','#050810');c.fillRect(0,0,914,122)
  c.globalAlpha=k;c.fillStyle=grad(c,0,0,914,0,'#0d2c7b','#245bff','#1a41ec');c.fillRect(0,0,914,122)
  c.globalAlpha=1-ss(950,953,f);txt(c,'Inscrever-se',457,79,53,600,'#fff','center',-.027)
  c.globalAlpha=ss(953,957,f);txt(c,'Inscrito',478,79,52,600,'#fff','center',-.027);c.strokeStyle='white';c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D('M321 60 L334 74 L360 45'))
  c.globalAlpha=.26*lift;const gl=1800*ss(824,929,real)-450;let g=grad(c,gl-98,0,gl+47,0,'#ffffff00','#ffffff','#ffffff00');c.fillStyle=g;c.fillRect(0,0,914,122)
  c.restore();map.needsUpdate=true
  let [x,y,rz]=percurso(f);ptr.visible=f>861&&f<973
  ptr.position.set((x-500)/1000,(1050-y)/1000,outer.position.z+.017)
  ptr.rotation.z=-D*rz;ptr.scale.setScalar((1-.19*press)*(1-ss(959,973,f)))
  f=real
  portal.visible=f>966;portal.scale.setScalar(.001+ss(966,987,f))
  circles.forEach((o,i)=>o.scale.setScalar(.12+.96*((f*.031+i/7)%1)))
 }
 function enter(c,cam,f){
  if(f<=970)return
  let center=portal.localToWorld(v(0,0,0)).project(cam),X=(1+center.x)*960,Y=(1-center.y)*540
  let u=ss(971,1019,f),k=(.04+u**4*1.25)*ss(974,991,f)
  const rad=k*1440
  if(rad<1)return
  c.save();glow(c,X,Y,rad*1.6,rad*1.6,'#2956ff',.75)
  dot(c,X,Y,rad,'#070c21');c.clip()
  c.translate(X,Y);c.rotate(.01*f+u*.59)
  for(let i=0;i<10;i++){
   const t=(i/10+f*.013+u*.36)%1,d=rad*(.03+.98*t**2)
   c.globalAlpha=t;c.lineWidth=1+d*.021;c.strokeStyle=['#82ccff','#1a41ec','#488bff'][i%3];c.shadowBlur=14;c.shadowColor=c.strokeStyle
   c.beginPath();c.arc(0,0,d,0,TAU);c.stroke()
  }
  c.globalAlpha=1;glow(c,0,0,rad*.52,rad*.52,'#103fdb',.65)
  c.restore()
  c.fillStyle='rgba(3,12,56,'+(.8*ss(1012,1020,f))+')';c.fillRect(0,0,W,H)
 }
 return {update,enter}
}
