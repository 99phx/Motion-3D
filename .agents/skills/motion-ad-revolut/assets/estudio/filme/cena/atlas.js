import {T,PI,tau,rng,textura} from './base.js'
// Ilustração cartográfica. A topologia urbana foi simplificada para esta passagem.
export function cidade(blocos=[]){
 return textura((c,w,h)=>{
 const R=rng(91)
 c.scale(w/2400,h/1760);c.translate(1200,880)
 c.lineJoin='round';c.lineCap='round'
 function line(d,k,l){c.lineWidth=l;c.strokeStyle=k;c.stroke(typeof d==='string'?new Path2D(d):d)}
 function shape(d,k){c.fillStyle=k;c.fill(new Path2D(d))}
 c.fillStyle='#deebf4';c.fillRect(-1200,-880,2400,1760)
 const zonas=[
  ['M-1300 -910H-440L-260 -407L-827 -111L-1300 450Z',-.36],
  ['M-1300 450L-827 -111L-260 -407L-110 -210L-195 102L-552 433L-1068 863L-1255 802Z',.68],
  ['M-1300 900L-801 642L-550 435L-190 92L120 330L-91 912Z',-.67],
  ['M-91 925L120 330L400 246L754 566L982 943Z',.31],
  ['M-190 92L-110 -210L107 -290L243 -131L400 246L120 330Z',-.45],
  ['M-450 -928L-260 -407L-110 -210L165 -310L521 -670L384 -900Z',-.10],
  ['M377 -900L512 -671L240 -149L400 246L745 576L957 920L1300 994L1260 -910Z',.07]
 ]
 for(let [d,a] of zonas){
  const p=new Path2D(d)
  c.save();c.clip(p);c.rotate(a)
  let xx,yy
  for(let i=-1700;i<1800;i+=26+R()*12){
   let j=i+(R()-.5)*14,r=new Path2D();r.moveTo(i,-1600);r.bezierCurveTo(j+73,-700,j-19,-120,i+15,1900)
   line(r,'#fdfdfe',2.5)
  }
  for(let i=-1600;i<1600;i+=43+R()*23){
    let j=i+(R()-.5)*83
    line('M-1700 '+i+'Q0 '+j+' 1700 '+(i+2),'#ffffff',3.2)
  }
  for(let j=0;j<5850;j++){
   c.fillStyle=R()>.85?'#b5d0d9':'#d0dfed'
   c.fillRect((R()-.5)*3000,(R()-.5)*3000,4+R()*9,3+R()*14)
  }
  c.restore();line(p,'#e9f2ff',5)
 }
 const green='#6adfc8'
 shape('M-580 610L-443 462Q-409 457 -362 520L-347 610L-413 670L-558 660Z',green)
 shape('M-836 -314Q-850 -283 -796 -238L-745 -277L-740 -320Z M-78 -395L-126 -442L-73 -503L-9 -455L-46 -385Z M418 303L457 256L513 303L472 360Z M-498 174L-556 221L-487 284L-449 230 Z',green)
 const rios=['M-1320 -537Q-1030 -461 -876 -545S-594 -677 -363 -639S-84 -520 97 -574S480 -748 683 -620S1074 -560 1454 -665','M-1119 973Q-1101 758 -1014 617T-972 128T-971 -234T-891 -553']
 for(let d of rios){line(d,'#fafbff',44);line(d,'#abd3f2',36);line(d,'#2695f2',17)}
 const arterias=['M-856 494L-576 253Q-477 142 -328 62L-102 -92Q-56 -124 33 -151T329 -186L623 -290L1003 -127L1321 -394',
 'M-568 -552 Q-553 -226 -319 -146 L-87 37 Q22 144 33 272 L126 904',
 'M-921 768L-655 505L-648 360L-377 118Q-267 -3 -75 -127 L45 -267L61 -579',
 'M-227 914L-162 484L-168 168Q-121 49 -9 -15T130 -97L449 -206L734 -460L860 -969',
 'M-1500 133L-898 72Q-619 23 -502 -100L-367 -284L-69 -305L314 -255L766 -290L1410 -232',
 'M-1530 924L-820 701Q-589 695 -523 488L-510 362L-267 191L-46 163Q58 160 186 279L342 706L578 928',
 'M-10 -600L-110 -196Q-209 -21 -102 83 L0 138Q125 121 166 -21L124 -205L235 -610',
 'M-716 84L-481 255L-273 457L441 202L688 -32L1191 120',
 'M-1269 -141L-672 -289L-114 -214L-37 -177L144 15L312 93L528 17L1390 395',
 'M1250 765L681 491L389 247L189 128Q-30 62 56 -134L112 -290L304 -360L835 -332L1295 -228']
 for(let d of arterias){line(d,'#a0b8d8',13);line(d,'#ffffff',9)}
 line('M-944 -356L-774 -216L-544 -91L-421 37L-244 231L-188 342L-185 617','#367dea',5)
 const labels= [['BELA VISTA',-216,124,-.15],['REPÚBLICA',-101,-184,0],['LIBERDADE',185,188,0],['JARDINS',-547,343,0],['BRÁS',518,-80,0],['CONSOLAÇÃO',-421,-67,0],['SANTA CECÍLIA',-425,-343,0],['VILA MARIANA',157,592,0],['PARI',400,-439,0],['MOÓCA',793,214,0],['PINHEIROS',-836,287,0],['Av. Paulista',-356,131,.8],['Parque Ibirapuera',-465,552,0]]
 // As fachadas verticais aparecem na mesma posição da sombra impressa na carta.
 const dados=c.getImageData(0,0,w,h).data
 const color=(x,y)=>4*(Math.floor((x+1200)*w/2400)+w*Math.floor((y+880)*h/1760))
 const occupied=new Set()
 for(let i=0;i<3870;i++){
   const x=Math.round((R()-.5)*1900),y=Math.round((R()-.5)*1330)
   const rad=Math.hypot(x,y*1.2)
   if(rad>749||rad<78||R()<.38+rad*.00064)continue
   if(labels.some(([_,a,b])=>Math.abs(x-a)<84&&Math.abs(y-b-9)<46))continue
   if(x<12&&x>-274&&Math.abs(y)<56)continue
   const cell=Math.floor(x/29)+200*Math.floor(y/29)
   if(occupied.has(cell))continue
   const sample=color(x,y)
   if(dados[sample]>223||dados[sample]<160)continue
   occupied.add(cell)
   let ang=x<-318&&y<50?-.36:x<-100&&y>92?-.64:x<220&&y<92?-.45:x>425?.09:.31
   let h0=(8+Math.pow(R(),3)*52)*(.216+.784*Math.pow(1.-rad/820,.82))
   let a=11+R()*9,b=10+R()*17
   if(R()<.027)h0*=1.55
   let colorID=R()
   blocos.push([x,y,a,b,h0,ang,colorID])
   c.save();c.translate(x,y);c.rotate(ang)
   c.fillStyle='#2b558926';c.fillRect(-a*.65,-b*.59,a*1.31,b*1.27)
   c.fillStyle='#23437047'
   c.beginPath();c.moveTo(a*.5,-b*.48);c.lineTo(a*.5+h0*.56,-b*.48+h0*.31)
   c.lineTo(a*.5+h0*.56,b*.48+h0*.31);c.lineTo(-a*.50+h0*.56,b*.48+h0*.31)
   c.lineTo(-a*.50,b*.48);c.closePath();c.fill();c.restore()
 }
 for(const [t,x,y,r] of labels){
   c.save();c.translate(x,y);c.rotate(r);c.textAlign='center';c.font=(r===.8?'14':'16')+'px Inter';c.letterSpacing=r===.8?'0px':'1.2px'
   c.lineWidth=6;c.strokeStyle='#f8fcff';c.strokeText(t,0,0);c.fillStyle=r===.8?'#1768b0':'#335476';c.fillText(t,0,0);c.restore()
 }
 },3840,2816)
}

// Coordenadas no plano tangente da cidade. O pé de cada volume assenta na esfera.
export function fachadas(blocos,alvo,leste,norte,escala){
 const pos=[],norm=[],mat=[]
 const a=new T.Vector3(),b=new T.Vector3()
 function face(p,q,r,s,type,id){
   const normal=a.copy(q).sub(p).cross(b.copy(r).sub(p)).normalize()
   for(const pt of [p,q,r,p,r,s]){
     pos.push(pt.x,pt.y,pt.z);norm.push(normal.x,normal.y,normal.z);mat.push(type,id)
   }
 }
 for(const [x,y,w,h,z,angle,id] of blocos) {
   const cos=Math.cos(angle),sin=Math.sin(angle)
   const vert=(i,j,k)=>{
     const dx=w*.5*i,dy=h*.5*j
     const dr=(x+cos*dx-sin*dy)*escala,dt=(y+sin*dx+cos*dy)*escala
     return alvo.clone().addScaledVector(leste,dr).addScaledVector(norte,-dt).normalize().multiplyScalar(1+escala*k)
   }
   const base=[[-1,1],[1,1],[1,-1],[-1,-1]]
   const suelo=base.map(([i,j])=>vert(i,j,-6)),techo=base.map(([i,j])=>vert(i,j,z))
   face(...techo,1,id)
   for(let j=0;j<4;j++){let k=(j+1)%4;face(suelo[j],suelo[k],techo[k],techo[j],0,id)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 geo.setAttribute('spec',new T.Float32BufferAttribute(mat,2))
 return geo
}
