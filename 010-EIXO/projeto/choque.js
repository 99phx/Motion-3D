import {finish} from './materia.js'
import {fromFlight,air,unit as step,rows} from './subida.js'
import {greenCandle,coat} from './esmalte.js'
// As duas partes da asa, as velas e os efeitos compartilham o teste de profundidade.
import {vapor} from './atmosfera.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
export function acao(r,cam,pulse){
 // Interseção da face inferior da malha Wings em X=2.72 e Z=7.40.
 const joint=v(2.72,-.7347272,7.4),hit=462+65*234/196
 const wing=group(r,...joint.toArray())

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
 // Chapa de fechamento e nervuras visíveis apenas depois que as malhas se separam.
 const seam=group(r),steel=mat(0x475574,{roughness:.43,metalness:.28})
 let rib=box(seam,2.39,.18,.08,.035,steel,1.81,-.637,7.396)
 for(let j=0;j<7;j++)box(seam,.045,.18,.13,.01,mat(0x96b1c3),.79+j*.344,-.637,7.392)
 function poseWing(f){
  const t=Math.max(0,f-hit)
  const q=Math.max(0,t-.67)
  // A asa primeiro flete para cima. O pedaço perde velocidade de avanço
  // enquanto o avião continua avançando. A rotação nasce no ponto do toque.
  wing.position.copy(joint).add(v(-.145*q-.0047*q*q,.214*t-.0068*t*t,.089*q))
  wing.rotation.set(-.017*t+.00087*t*t,-.017*q,.019*q)
  wing.visible=t<70
  seam.visible=q>1
 }
 const spray=vapor(r,joint,hit)
 const green=coat(finish(0x007955,0x16ff87,.43,.049,.049)),red=coat(finish(0xb81341,0xff5842,.46,.05,.041))
 const path=group(r.parent)
 const hero=greenCandle()
 // Mesmas malhas, pavios, chanfros e acabamentos do aplicativo.
 const bars=Array.from({length:30},(_,j)=>{
   const i=29-j,a=group(path),m=j?(rows[i]>rows[i+1]?green:red):hero
   a.scale.setScalar(1/step)
   const body=box(a,17.3,34,15,1.52,m),wick=box(a,2.05,1,2.05,0,m)
   return {i,j,body,wick,a}
 })
 const points=Array.from({length:72},(_,j)=>box(path,.045,.16,.047,0,flat(j%3?0xadffcc:0x04d88c)))
 const focal=11*H/36
 function update(f,pre=false){
   cam.updateMatrixWorld(true)
   const p=r.localToWorld(joint.clone()).applyMatrix4(cam.matrixWorldInverse)
   let t=f-hit
   const d=Math.max(.01,-p.z)
   const approach=ss(462,521,f)
   let dist=d*(.29+.71*approach)
   // Coeficiente de transferência de luz conforme a distância até a superfície.
   let gap=5.91*(1-Math.exp(Math.min(t,0)*.088))
   pulse.set(Math.exp(-gap*.81)*ss(482,521,f)*(1-ss(0,5,t)),ss(-.15,2,t)*(1-ss(4,14,t)),ss(8,12,t)*(1-ss(16,48,t)))
   spray(f)
   path.visible=!pre&&t<47
   if(path.visible){
     const u=fromFlight(f),[x,y,scale,yaw,pitch,roll,height]=air(u)
     // A aderência à asa é resolvida na projeção da objetiva de 11 mm.
     // A junção física assume o movimento antes da pancada.
     const lock=ss(476,524,f),q=Math.max(0,t)
     const impact=.165*(1-Math.exp(-q*2.1))-.035*q-.0145*q*q
     const anchor=joint.clone().add(v(.04*gap-.034*q-.0094*q*q,impact-gap,.075*gap+.126*q))
     const target=r.localToWorld(anchor).applyMatrix4(cam.matrixWorldInverse)
     const last=Math.max(.1,-target.z)
     dist=mix(dist,last,lock)
     const ux=mix((x-540)/focal,target.x/last,lock)
     const uy=mix((960-y)/focal,target.y/last,lock)
     const unit=mix(scale/focal,.686/last,lock)*dist
     path.position.set(ux*dist,uy*dist,-dist).applyMatrix4(cam.matrixWorld)
     path.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(pitch*D,yaw*D,-roll*D,'ZXY')))
     const basis=r.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),.933))
     path.quaternion.slerp(basis,lock)
     path.scale.setScalar(unit)
     const lift=mix(height,4.42+(5.91-gap)/unit-.78*ss(0,3,q)+.55*ss(3,9,q),lock)
     const energy=ss(470,520,f)*(1-ss(0,5,t))
     const glow=hero.uniforms
     glow.strength.value=.51+.25*energy
     const stem=9.8*(1-ss(-1.05,.45,t))+.25*step*ss(6,13,t)
     for(const {i,j,a,body,wick} of bars){
       const top=j?Math.min(rows[i],rows[i+1]):808-lift*step
       const bottom=j?Math.max(rows[i],rows[i+1]):808
       const up=j?13+rand(i)*23:stem,down=j?11+rand(i+100)*22:0
       a.position.set(-j*29.2/step,(808-(top+bottom)*.5)/step-lift,0)
       body.scale.y=(bottom-top)/34
       wick.scale.set(.875,bottom-top+up+down,1.1);wick.position.y=(up-down)*.5
     }
     for(let [j,o] of points.entries()){
       let dt=((f-462)*.049+rand(j+73))%1
       let a=j*2.39,d=(.33+rand(j+756)*2.5)*dt
       o.position.set(d*Math.cos(a),(.24+.98*rand(j+137))*dt-dt*dt*3.38,d*Math.sin(a))
       o.rotation.z=a*.5+f*.018
       o.scale.setScalar(.9*ss(462,487,f)*(1-ss(-4,0,t))*Math.sin(dt*Math.PI))
     }
   }
   return dist
 }
 return {poseWing,update,joint,hit,path}
}
