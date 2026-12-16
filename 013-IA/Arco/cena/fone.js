import { T,vec,grp,mesh,lathe,ring,box,paint,pi,rad,tau,arcBrand,stage,ease,mola,pulso,line,mix } from './estudio.js'
const curveGeo=(r0,h,w,t0,t1,n=142,b=44)=>{
 const a=[],u=[],i=[],q=v=>Math.sign(v)*Math.pow(Math.abs(v),.57)
 for(let k=0;k<=n;k++){
  let t=mix(t0,t1,k/n)
  for(let j=0;j<=b;j++){
   let g=j/b*tau,rr=r0+h*q(Math.cos(g)),z=w*q(Math.sin(g))
   a.push(Math.sin(t)*rr,.35+Math.cos(t)*rr,z);u.push(k/n,j/b)
   if(k*j){let v=k*(b+1)+j;i.push(v-b-2,v-1,v,v-b-2,v,v-b-1)}
  }
 }
 let res=new T.BufferGeometry()
 res.setAttribute('position',new T.Float32BufferAttribute(a,3));res.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 res.setIndex(i);res.computeVertexNormals();return res
}
export function buildFone(g,extra=0){
 const tone=[
  ['#1640f4','#ff5416','#142a9e','#bc280a','#10195a','#632406','#0724bd','#e8410b','#516eff','#ff8c2c'],
  ['#1640f4','#1640f4','#122591','#122591','#081354','#081354','#0424c0','#0424c0','#4b73ff','#4b73ff'],
  ['#f7e9c9','#f7e9c9','#b4967f','#b4967f','#967361','#967361','#d7c4ab','#d7c4ab','#ffefdf','#ffefdf'],
  ['#ff5416','#ff5416','#b22405','#b22405','#612407','#612407','#e84004','#e84004','#ff8c2c','#ff8c2c'],
  ['#282832','#282832','#202126','#202126','#10101a','#10101a','#151622','#151622','#515266','#515266']
 ][extra]
 const [a,b,c,d,e,f,h,i,j,k]=tone
 let blue=paint(a,b,.14,.34),blue2=paint(h,i,.08,.31),gloss=paint(j,k,.28,.17,0,1,.035),shadow=paint('#050b1c','#0d0809',.19,.7),
 steel=paint('#c4ced9','#e2d4c1',.91,.13),al=paint('#b8bec9','#d8d0c3',.60,.32,0,1,.15),
 woven=paint(c,d,.0,.83,1),pillow=paint(c,d,.0,.68,1),thread=paint(e,f,.11,.52,0),
 grille=paint(e,f,.12,.66,2),dial=paint(a,b,.30,.24,3),knurl=paint('#b8c0cd','#d5cfc4',.85,.33,4),logo=paint('#f4f4ff','#fff7eb',.26,.21)
 let root=grp(g),band=grp(root),horns=[]
 function arch(r,h,w,t,m){return mesh(band,curveGeo(r,h,w,-t,t),m)}
 arch(2.84,.155,.61,1.575,blue)
 arch(2.72,.075,.57,1.545,blue2)
 arch(2.60,.154,.539,1.05,woven)
 arch(2.68,.061,.544,1.09,thread)
 for(const s of [-1,1]){
  const z=s*.56
  let seam=arch(2.775,.018,.018,1.535,gloss);seam.position.z=z
  const cap=grp(band,s*2.835,.397,0)
  box(cap,blue2,.319,.289,1.222,.068,0,.013,0)
  box(cap,steel,.324,.041,1.203,.020,0,.17,0)
  box(cap,steel,.299,.095,1.16,.045,0,-.107,0)
  const slider=box(cap,steel,.188,.81,.699,.093,0,-.493,0)
  slider.rotation.z=-s*.062
  box(cap,shadow,.203,.173,.727,.074,0,-.76,0)
  box(cap,blue2,.343,.40,.842,.145,0,-.96,0)
  box(cap,steel,.326,.043,.805,.021,0,-.824,0)
  let pad=grp(band,s*2.25,1.67)
  pad.rotation.z=-s*1.045
  box(pad,woven,.35,.16,1.04,.078,0,0,0)
  const hinge=grp(root,s*2.43,-1.855,0)
  hinge.rotation.z=-s*.193
  const cup=grp(hinge);cup.rotation.y=s*pi/2
  let outer=grp(cup),inner=grp(cup),glass=grp(cup),detail=grp(cup)
  let shell=lathe(outer,blue,[[.0,-.42],[1.108,-.42],[1.19,-.41],[1.268,-.36],[1.30,-.30],[1.31,-.22],[1.31,.18],[1.299,.268],[1.273,.313],[1.196,.37],[1.08,.424],[.72,.461],[.0,.475]])
  shell.scale.y=1.082
  let lip=lathe(outer,blue2,[[.0,-.46],[1.234,-.46],[1.29,-.42],[1.302,-.39],[1.294,-.33],[1.24,-.31]])
  lip.scale.y=1.082;ring(outer,shadow,1.285,.019,-.367).scale.y=1.082
  ring(outer,steel,1.306,.018,-.235).scale.y=1.082
  ring(outer,gloss,1.292,.024,.259).scale.y=1.082
  ring(outer,shadow,1.044,.031,.432)
  lathe(glass,al,[[0,-.14],[.94,-.13],[1.016,-.114],[1.03,-.083],[1.031,-.02],[1.017,.028],[.965,.065],[.915,.076],[.0,.08]],.544)
  ring(glass,steel,1.029,.014,.534)
  ring(glass,shadow,.935,.013,.613)
  lathe(detail,dial,[[0,-.071],[.862,-.068],[.897,-.054],[.918,-.046],[.924,-.013],[.913,.009],[.888,.023],[.0,.041]],.633)
  ring(detail,gloss,.886,.009,.658);ring(detail,blue2,.563,.014,.664)
  lathe(detail,blue2,[[0,.652],[.509,.65],[.543,.663],[.544,.685],[.527,.7],[.0,.711]])
  const icon=arcBrand(detail,logo,.516,.095);icon.position.set(0,-.035,.716);icon.scale.z=.132
  const muff=lathe(inner,pillow,[[.56,-.405],[.587,-.749],[.592,-.921],[.617,-1.061],[.67,-1.128],[.745,-1.178],[.875,-1.205],[1.006,-1.201],[1.109,-1.174],[1.184,-1.112],[1.232,-1.027],[1.253,-.879],[1.251,-.70],[1.23,-.564],[1.184,-.488],[1.059,-.452],[.56,-.405]])
  muff.scale.y=1.13
  for(const [rr,zz,th,m] of [[1.201,-.49,.043,thread],[1.242,-.64,.019,thread],[1.24,-.923,.012,thread],[.61,-.95,.019,thread]]){
   ring(inner,m,rr,th,zz).scale.y=1.13
  }
  lathe(inner,grille,[[0,-.534],[.91,-.532],[.943,-.402],[0,-.40]]).scale.y=1.124
  let dialBar=grp(outer,1.287,-.091,.03);dialBar.rotation.y=pi/2
  lathe(dialBar,shadow,[[0,-.03],[.201,-.03],[.200,.02],[.184,.053],[0,.055]])
  lathe(dialBar,knurl,[[0,0],[.173,.006],[.179,.026],[.179,.146],[.17,.15],[.166,.151],[.155,.164],[0,.164]])
  ring(dialBar,steel,.151,.009,.165)
  let off=grp(outer,1.30,.33,0);off.rotation.z=.23;off.rotation.y=pi/2
  box(off,steel,.092,.282,.053,.025,0,0,0)
  const slots=grp(outer)
  let vent=new T.InstancedMesh(new T.SphereGeometry(.024,10,6),shadow,13)
  let o=new T.Object3D()
  for(let a=0;a<13;a++){
   let th=2.14+a*.047
   o.position.set(Math.cos(th)*1.31,Math.sin(th)*1.416,-.005);o.scale.set(1,.91,1.3);o.updateMatrix();vent.setMatrixAt(a,o.matrix)
  }
  vent.material=shadow.clone();Object.assign(vent.material.uniforms,stage)
  vent.material.vertexShader=vent.material.vertexShader.replace('P=(modelMatrix*vec4','P=(modelMatrix*instanceMatrix*vec4')
  slots.add(vent)
  horns.push({s,cup,hinge,outer,inner,glass,detail,slider})
 }
 function arrange(time){
  for(let {s,cup,outer,inner,glass,detail,slider,hinge} of horns){
   let f=time-(s<0?0:6)
   function flight(a,b){let u=pulso(f,a,b,b+29);return u-.091*pulso(f,b+29,b+33,b+42)+.035*pulso(f,b+42,b+47,b+56)}
   let open=flight(184,238),assembled=flight(206,252),seal=flight(218,261)
   inner.position.z=-.515*open;outer.position.z=.053*open;glass.position.z=.837*assembled;detail.position.z=Math.max(0,glass.position.z,1.58*seal)
   detail.rotation.z=-.41*seal
   if(s===1)cup.position.z=-.104*pulso(f+6,437,441,448)+.029*pulso(f+6,448,451,460)
   let close=ease(660,700,time)
   cup.rotation.y=s*(pi/2-.047-.29*open+.041*ease(282,311,time))
   cup.rotation.x=.16*open*s;hinge.position.x=s*(2.43+.303*close)
   hinge.position.y=-1.855+1.40*close-.149*pulso(time,648,660,673)
   hinge.scale.setScalar(Math.max(.00001,1-.99999*close))
   hinge.rotation.z=-s*(.193-.16*close)
   hinge.visible=time<700
  }
 }
 return {root,band,horns,arrange}
}
