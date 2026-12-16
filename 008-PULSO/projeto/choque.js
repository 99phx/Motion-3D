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
 const green=mat(0x05c379,{emissive:new T.Color(0x006539),roughness:.23,metalness:.19})
 const red=mat(0xe63459,{emissive:new T.Color(0x560922),roughness:.29,metalness:.17})
 const path=group(r.parent)
 // A mesma seção esmaltada da passagem pela nuvem. A espessura reaparece
 // durante a órbita, à medida que se enxerga a face lateral da barra.
 const enamel=ctx(128,8)
 enamel.fillStyle=grad(enamel,0,0,128,0,'#005641','#0bd581','#0ff092','#029063')
 enamel.fillRect(0,0,128,8);enamel.fillStyle='#027f53';enamel.fillRect(96,0,24,8)
 const hero=mat(0xffffff,{map:tex(enamel),roughness:.25,metalness:.09})

 const start=[0,1.4,2.42,4.18,3.42,5.02,6.49,5.51,7.59,9.32,11.4]
 const bars=start.slice(0,-1).map((h,j)=>{
   let a=group(path),m=start[j+1]>h?green:red
   let body=box(a,.93,1,.62,.072,j?m:hero)
   let wick=box(a,.091,1,.12,.017,j?m:flat(0x05bd7c))
   let rim=box(a,j?.037:.065,1,.026,.007,flat(j?0x9bffce:0xa8ffdd))
   let cap=box(a,.781,.075,.53,.018,flat(0x9bffe1))
   cap.visible=!j;rim.visible=m===green
   return {body,wick,rim,a,cap}
 })
 const points=Array.from({length:72},(_,j)=>box(path,.045,.16,.047,0,flat(j%3?0xadffcc:0x04d88c)))
 const cover=mesh(r.parent,new T.PlaneGeometry(1,1),flat(0xe8f2ff,{transparent:true,depthWrite:false}))
 const focal=11*H/36
 function update(f){
   cam.updateMatrixWorld(true)
   const p=r.localToWorld(joint.clone()).applyMatrix4(cam.matrixWorldInverse)
   let t=f-hit
   const d=Math.max(.01,-p.z)
   let approach=ss(462,521,f),turn=ss(462,516,f)
   let dist=d*(.29+.71*approach)
   // Coeficiente de transferência de luz conforme a distância até a superfície.
   let gap=5.91*(1-Math.exp(Math.min(t,0)*.088))
   pulse.set(Math.exp(-gap*.81)*ss(482,521,f)*(1-ss(0,5,t)),ss(-.15,2,t)*(1-ss(4,14,t)),ss(8,12,t)*(1-ss(16,48,t)))
   spray(f)
   cover.visible=f<488
   if(cover.visible){
     let plane=d*.67
     cover.position.set(0,0,-plane).applyMatrix4(cam.matrixWorld)
     cover.quaternion.copy(cam.quaternion);cover.scale.setScalar(plane*4)
     cover.material.opacity=1-ss(462,488,f)
   }
   path.visible=t<47
   if(path.visible){
     let ux=mix(0,p.x/d,approach)-.116*Math.sin(Math.PI*approach)
     let uy=mix((H*.5-1450)/focal,p.y/d-.35,approach)
     let unit=dist*(44.9-8*turn)/focal
     path.position.set(ux*dist,uy*dist,-dist).applyMatrix4(cam.matrixWorld)
     path.quaternion.copy(cam.quaternion)
     path.rotateY(.13+.32*turn);path.rotateX(.08*turn)
     // A partir daqui o gráfico e a asa estão no mesmo referencial.
     // A vela chega com velocidade positiva, comprime o pavio e recua.
     const lock=ss(491,521,f)
     const q=Math.max(0,t)
     let impact=.165*(1-Math.exp(-q*2.1))-.035*q-.0145*q*q
     const anchor=joint.clone().add(v(.04*gap-.034*q-.0094*q*q,impact-gap,.075*gap+.126*q))
     path.position.lerp(r.localToWorld(anchor),lock)
     let basis=r.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),.933))
     path.quaternion.slerp(basis,lock)
     unit=mix(unit,.686,lock)
     path.scale.set(unit,unit,unit*(.03+.97*ss(462,480,f)))
     const lift=mix(3.585+1.52*ss(462,473,f)-2.805*ss(473,497,f),2.17+(5.91-gap)/unit-.78*ss(0,3,q)+.55*ss(3,9,q),lock)
     const stem=.532*(1-ss(-1.05,.45,t))+.25*ss(6,13,t)
     for(let [j,{a,body,wick,rim,cap}] of bars.entries()){
       const k=j?ss(463+(j-1)*1.27,468+(j-1)*1.27,f):1
       a.visible=k>.001
       if(!a.visible)continue
       a.scale.setScalar(k)
       let h=j?Math.abs(start[j+1]-start[j]):lift
       a.position.set(-j*1.98,j?-lift+1.4-(start[j]+start[j+1])/2:-h/2,.031*j)
       body.scale.y=h;wick.scale.y=h+(j?1.14:stem+stem*turn);wick.position.y=j?0:stem*.5*(1-turn)
       rim.scale.y=h-.069;rim.position.set(j?.382:-.333,0,.309)
       cap.position.y=h/2-.031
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
 return {poseWing,update,joint,hit}
}
