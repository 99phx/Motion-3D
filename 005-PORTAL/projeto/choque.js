// As duas partes da asa, as velas e os efeitos compartilham o teste de profundidade.
import {vapor} from './atmosfera.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
export function acao(r,cam,pulse){
 const wing=group(r,1,.11,7.4)

 for(let child of [...r.children]){
  if(!child.isMesh||!child.name)continue
  let g=child.geometry;g.computeBoundingBox()
  if(g.boundingBox.max.z<7.4)continue
  if(g.boundingBox.min.z>7.4){wing.add(child);child.position.sub(wing.position);continue}
  let buf=g.attributes.position.data?.array;if(!buf)continue
  const points=[[],[]]
  for(let i=0;i<buf.length;i+=24){
   let tri=[0,8,16].map(j=>Array.from(buf.slice(i+j,i+j+8)))
   for(let side=0;side<2;side++){
    let poly=[],sign=side?1:-1
    for(let j=0;j<3;j++){
     let a=tri[j],b=tri[(j+1)%3],aa=(a[2]-7.4)*sign,bb=(b[2]-7.4)*sign
     if(aa>=0)poly.push(a)
     if((aa>=0)!=(bb>=0))poly.push(a.map((x,k)=>mix(x,b[k],aa/(aa-bb))))
    }
    for(let q=1;q<poly.length-1;q++)points[side].push(...poly[0],...poly[q],...poly[q+1])
   }
  }
  child.visible=false
  for(let side=0;side<2;side++){
   if(!points[side].length)continue
   let geom=new T.BufferGeometry(),pack=new T.InterleavedBuffer(new Float32Array(points[side]),8)
   for(let [k,n,i] of [['position',3,0],['normal',3,3],['uv',2,6]])geom.setAttribute(k,new T.InterleavedBufferAttribute(pack,n,i))
   let part=mesh(side?wing:r,geom,child.material);if(side)part.position.sub(wing.position)
  }
 }
 function poseWing(f){
  const q=Math.max(0,f-540)
  wing.position.set(1-q*.235,.11- .012*q*q+Math.sin(q*.24)*.17,7.4+q*.046)
  wing.rotation.set(.026*q,-q*.013,.038*q);wing.visible=q<68
 }
 const spray=vapor(r)
 const green=mat(0x05c379,{emissive:new T.Color(0x006539),roughness:.23,metalness:.19})
 const red=mat(0xe63459,{emissive:new T.Color(0x560922),roughness:.29,metalness:.17})
 const path=group(r.parent)
 const start=[0,1.4,2.2,3.35,3.02,4.2,5.13,4.68,5.97,7.2,8.4]
 const bars=start.slice(0,-1).map((h,j)=>{
   let a=group(path),m=start[j+1]>h?green:red
   let body=box(a,.93,1,.62,.072,m)
   let wick=box(a,.091,1,.12,.017,m)
   let rim=box(a,.037,1,.024,.007,flat(j?0x9bffce:0xcaffea))
   rim.visible=m===green
   return {body,wick,rim,a}
 })
 const points=Array.from({length:72},(_,j)=>box(path,.045,.16,.047,0,flat(j%3?0xadffcc:0x04d88c)))
 const cover=mesh(r.parent,new T.PlaneGeometry(1,1),flat(0xe8f2ff,{transparent:true,depthWrite:false}))
 const hitPoint=v(2.72,-.71,7.4)
 function update(f){
   cam.updateMatrixWorld(true)
   const p=r.localToWorld(hitPoint.clone()).applyMatrix4(cam.matrixWorldInverse)
   const d=Math.max(.01,-p.z)
   let next=ss(462,540,f),turn=ss(462,516,f),exit=ss(541,557,f)
   let t=f-540
   let dist=d*(.29+.71*next)
   pulse.set(ss(470,534,f)*(1-ss(539,546,f)),ss(539,543,f)*(1-ss(545,559,f)),ss(545,550,f)*(1-ss(554,588,f)))
   spray(f)
   cover.visible=f<488
   if(cover.visible){
     let plane=d*.67
     cover.position.set(0,0,-plane).applyMatrix4(cam.matrixWorld)
     cover.quaternion.copy(cam.quaternion);cover.scale.setScalar(plane*4)
     cover.material.opacity=1-ss(462,488,f)
   }
   path.visible=t<17
   if(path.visible){
     let ux=mix(0,p.x/d,next)-.204*Math.sin(Math.PI*next)
     let uy=mix(-395/(11*1920/36),p.y/d,next*next)
     let unit=dist*(42-13*turn)/(11*1920/36)
     path.position.set(ux*dist,uy*dist-.075*clamp(t,0,14),-dist).applyMatrix4(cam.matrixWorld)
     path.quaternion.copy(cam.quaternion)
     path.rotateY(.15+.315*turn);path.rotateX(.096*turn);path.rotateZ(.035*Math.sin(next*Math.PI*2))
     path.scale.setScalar(unit*(1-exit))
     const lift=4.17-2.69*ss(462,497,f)+3.48*ss(506,540,f)
     for(let [j,{a,body,wick,rim}] of bars.entries()){
       let h=j?Math.abs(start[j+1]-start[j]):lift
       a.position.set(-j*1.45,j?-lift+1.4-(start[j]+start[j+1])/2:-h/2,.098*j)
       body.scale.y=h;wick.scale.y=h+1.14;wick.visible=j>0
       rim.scale.y=h-.069;rim.position.set(.382,0,.31)
     }
     for(let [j,o] of points.entries()){
       let dt=((f-462)*.049+rand(j+73))%1
       let a=j*2.39,d=(.33+rand(j+756)*2.5)*dt
       o.position.set(d*Math.cos(a),(.24+.98*rand(j+137))*dt-dt*dt*3.38,d*Math.sin(a))
       o.rotation.z=a*.5+f*.018
       o.scale.setScalar(.9*ss(462,487,f)*Math.sin(dt*Math.PI))
     }
   }
   return dist
 }
 return {poseWing,update}
}
