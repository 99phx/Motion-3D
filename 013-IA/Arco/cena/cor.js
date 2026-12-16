import {T,vec,grp,plane,mesh,lathe,ring,arcBrand,box,pen,paint,spot,paper,face,lettering,pi,rad,tau,mix,ease,mola,pulso,trajetoria,stage} from './estudio.js'
export function palavras(g,text,size,bold,color,space=-.04){
  let root=grp(g), c=paper(64,64), glyphs=[]
  c.font=bold+' '+size+'px '+([650,800].includes(bold)?'Display':'Texto')
  let chars=Array.from(text), w=chars.reduce((s,ch)=>s+c.measureText(ch).width+size*space,0)-size*space
  let a=-w/2
  chars.forEach((ch,i)=>{
   let advance=c.measureText(ch).width, tx=paper(Math.ceil((advance+size*.39)*2),Math.ceil(size*3.18))
   if(ch!==' '){
    lettering(tx,ch,size*2,tx.canvas.width*.5,tx.canvas.height*.5,typeof color==='function'?color(i):color,bold,0)
    let o=face(root,tx,tx.canvas.width*.5,a+advance*.5,0,0);o.renderOrder=5;o.material.depthWrite=true;o.material.alphaTest=.002
    glyphs.push({o,i})
   }
   a+=advance+size*space
  })
  const animate=(f,end=1200,delay=1.47)=>{
   for(let {o,i} of glyphs){
    let dt=f-i*delay,t=mola(dt,.207,.147),k=ease(end,end+16,f-i*.52)
    o.visible=dt>0&&k<1
    o.material.opacity=ease(0,9,dt)*(1-k)
    o.position.y=size*(.60*(t-1)+k*.55)
    o.rotation.x=(1-t)*-.75-k*.36
   }
  }
  return {root,animate,width:w}
}
const S=2*Math.tan(17*rad)/1920
export function editColors(sc,cam,phone){
 let layer=grp(sc),tray=grp(layer,0,-572,0)
 let title=palavras(layer,'Do traço ao 3D.',100,800,i=>i>=12?'#1643ee':'#0a1937',-.014)
 title.root.position.set(0,633,0)
 let rail=pen('#fafbfd',.02,.68),dark=pen('#162346',.04,.54),rim=pen('#1343f6',.04,.38),milk=pen('#f8f9fd',0,.72)
 let railShadow=spot(tray,916,333,0,-19,-52,'#202f86',.43)
 let railMat=box(tray,rail,679,158,71,35,0,0,-16)
 let centers=[-231,-77,77,231],tones=['#1643f6','#ff591a','#f4e1be','#151a26'],chips=[]
 let top=grp(sc), target=phone.horns[1].detail
 let logo=paper(120,120)
 logo.strokeStyle='white';logo.lineWidth=12;logo.lineJoin='round';logo.lineCap='round'
 logo.beginPath();logo.moveTo(35,63);logo.lineTo(54,81);logo.lineTo(90,41);logo.stroke()
 let hole,gizmo,flash
 tones.forEach((col,i)=>{
   let base=grp(tray,centers[i],0,23)
   let seat=lathe(base,pen('#b5c2e1',.36,.46),[[0,-11],[53,-10],[58,-7],[59,-6],[59,-3],[58,-1],[56,0],[0,0]])
   let light=ring(base,milk,59,1.7,.2)
   let chip=grp(base)
   let mat=pen(col,.11,.30,0,.11)
   let cap=lathe(chip,mat,[[0,-3],[45,-3],[49,-2],[52,-1],[53,1],[53,4],[52,8],[49,11],[43,13],[0,15]])
   if(i===0){
    let top=face(chip,logo,95,0,0,16);top.renderOrder=1
    ring(chip,rim,62,3.25,0)
   }
   if(i===1){gizmo=chip;hole=base;top.add(gizmo)}
   chips.push({base,chip})
 })
 let q0=new T.Quaternion(),q1=new T.Quaternion(),spin=new T.Quaternion()
 let ringHit=ring(target,pen('#fff5ce',.23,.25),.533,.009,.736)
 let charcoal=new T.Color('#ff6016')
 let p0=vec(),p1=vec()
 let aim=vec(0,0,.731),rot=vec(.39,.76,.52).normalize()
 return f=>{
  layer.visible=f>293&&f<434;top.visible=f>309&&f<451;ringHit.visible=f>437&&f<453
  if(f<293||f>452)return
  let z=1.081,sz=(cam.position.z-z)*S
  layer.position.set(0,0,z);layer.scale.setScalar(sz)
  title.root.position.y=652+14*ease(296,378,f)
  title.animate(f-309,83,1.07)
  let enter=mola(f-302,.132,.118),exit=ease(391,429,f)
  tray.position.set(0,-557-542*(1-enter)-630*exit,0)
  tray.rotation.set(-.11-.18*(1-enter),.046-.08*ease(312,402,f),.09*(1-enter)+.02*Math.cos(f*.041))
  tray.scale.setScalar(.88+.12*enter)
  chips.forEach(({base,chip},i)=>{
   let j=mola(f-307-3.5*i,.225,.146)
   base.scale.setScalar(Math.max(.0001,j))
   base.position.z=23+10*(j-1)
   base.visible=j>0
   if(i!==1)chip.position.z=4.6*(1-j)
  })
  let spring=mola(f-369,.23,.147)
  hole.position.z+=9*pulso(f,363,370,379)-10*pulso(f,371,378,383)
  hole.getWorldPosition(p0);hole.getWorldQuaternion(q0)
  p1.copy(aim);target.localToWorld(p1);target.getWorldQuaternion(q1)
  // Vincular a cápsula ao alvo móvel. A velocidade relativa só zera depois de F437.
  let q=Math.max(0,Math.min(1,(f-376)/61))
  let t=q*q*(1.61-.61*q)
  let fly=Math.sin(q*pi),s0=hole.getWorldScale(vec()).x,s1=.534/53
  let p=p0.clone().lerp(p1,t)
  p.x+=fly*(-.70+.81*Math.sin(q*pi*2.1))
  p.y+=fly*(2.13+.22*Math.cos(q*pi*1.2))
  p.z+=fly*4.82
  gizmo.position.copy(p)
  let face=ease(388,430,f)
  gizmo.quaternion.copy(q0).slerp(q1,face)
  spin.setFromAxisAngle(rot,Math.PI*2*ease(378,429,f))
  gizmo.quaternion.multiply(spin)
  let s=mix(s0,s1,t)*(1+.70*fly+.105*pulso(f,437,441,448))*(1-ease(443,450,f))
  gizmo.scale.set(s,s,s*(1+2*fly)*(1-.86*ease(437,442,f)))
  gizmo.visible=s>.000002
  if(f>437){
    let h=ease(437,453,f)
    ringHit.scale.set(1+h,1+h,Math.max(.001,1-h))
    ringHit.position.z=.736-.025*h
    ringHit.material.uniforms.pulse.value=1.35*(1-h)
  }
  window.lastChip={f,gap:gizmo.position.distanceTo(p1),puck:gizmo.position.toArray(),target:p1.toArray()}
 }
}
