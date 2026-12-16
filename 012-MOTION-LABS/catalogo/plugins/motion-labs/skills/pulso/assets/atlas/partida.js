import {T,group,mesh,ss,mix,D,TAU,flat,pose,tex,glow,grad,ctx,rand,clamp} from './base.js'
import {finish} from './materia.js'
// Um aro com o mesmo vidro do último plano lança o bot na diagonal.
export function launch(sc){
 const root=group(sc),disk=group(root),halo=ctx(512,512)
 glow(halo,256,256,256,256,'#133dfb',.68)
 glow(halo,256,256,147,147,'#54e8ff',1)
 const light=mesh(root,new T.PlaneGeometry(2.4,2.4),flat(0xffffff,{map:tex(halo),transparent:true,depthWrite:false}),0,0,-.23)
 light.rotation.x=.03
 const pane=ctx(512,512)
 let g=pane.createRadialGradient(254,266,0,254,266,251)
 for(let [d,col]of [[0,'#9afaff'],[.2,'#48b8ff'],[.65,'#0547f7'],[.895,'#0d1988'],[1,'#1c90ff']])g.addColorStop(d,col)
 pane.fillStyle=g;pane.fillRect(0,0,512,512)
 for(let i=0;i<72;i++){
  let a=i*2.39
  pane.fillStyle='#6fcfff77'
  pane.fillRect(256+168*Math.sin(a),256+168*Math.cos(a),1+rand(i)*6,3+rand(i*4)*13)
 }
 mesh(disk,new T.CircleGeometry(.46,120),flat(0xffffff,{map:tex(pane)}),0,0,-.048)
 const blue=finish(0x03116d,0x1d65ff,.72,.06,2.5);blue.transparent=false
 const inlay=finish(0x162f83,0xb6efff,1.51,.047,3.2);inlay.transparent=false
 const ice=flat(0xd7fdff)
 for(let [r,b,m,z]of [[.478,.047,blue,0],[.511,.012,inlay,.023],[.435,.009,ice,.016],[.477,.006,flat(0x8bcbff),.046],[.559,.006,inlay,-.036],[.39,.009,flat(0x9adfff),-.037]])mesh(disk,new T.TorusGeometry(r,b,18,144),m,0,0,z)
 const arcs=group(disk)
 for(let i=0;i<9;i++)mesh(arcs,new T.TorusGeometry(.55,.009,10,28,TAU*(i%2?.066:.027)),ice).rotation.z=TAU*i/9
 return (c,f,fl)=>{
   root.visible=f<29
   if(!root.visible)return
   const fall=ss(4,30,f),w=(674+27*Math.sin(.215*f))*(1-fall),x=434-197*fall,y=563-413*fall-7.3*f
   pose(root,[x,y,Math.max(1,w),10-fall*22,26+23*fall,15+fall*17],fl)
   root.position.multiplyScalar(2.75);root.scale.set(2.75,2.18,2.75);arcs.rotation.z=f*.081
   light.material.opacity=.85*(1-fall)
   for(let j=0;j<49;j++){
     const t=clamp((f+rand(j)*15-4)/28)
     if(!(t>0&&t<1))continue
     const a=TAU*rand(4*j+2),r=(.24+rand(j+61)*.35)*w
     const px=x+r*Math.cos(a)+t*(230+rand(j)*124),py=y+r*.53*Math.sin(a)+t*(150+rand(j+510)*362)
     c.save();c.translate(px,py);c.rotate(-.36);c.globalAlpha=Math.sin(Math.PI*t)*.61
     c.fillStyle=j%3?'#286eff':'#8cf8ff';c.fillRect(0,0,3+rand(j+835)*7,4+rand(j+73)*18);c.restore()
   }
 }
}
