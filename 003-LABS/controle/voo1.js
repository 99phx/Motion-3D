import {T,ctx,tex,rect,dot,logo,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
// Câmera no referencial do avião. O eixo longitudinal da fuselagem é X.
const rail=spline([
 [450,13,7,45,12,8,9,-14],[469,12,5,38,25,9,18,-11],[497,9,1,26,39,13,22,-4],
 [524,4,0,18,50,11,19,0],[548,2.2,-1,12.6,52,6,12,5],[570,1,-.85,10.1,49,-3,2,7],
 [590,3,.13,9.8,35,-8,-5,5],[610,4.6,.46,8.5,24,-4,-3,3],[630,6,.39,6.1,17,5,1,-3],
 [650,7.09,.16,3.81,12,5,3,-4],[663,7.12,.15,3.04,7,2,2,-2],
 [675,7.13,.15,2.37,3,-2,1,0],[686,7.14,.15,1.978,.4,0,0,0],[693,7.14,.15,1.851,0,0,0,0],[702,7.14,.15,1.79,0,0,0,0]
])
function wing(r,points,m,depth,ax='y'){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 let o=mesh(r,new T.ExtrudeGeometry(s,{depth,bevelSize:.033,bevelThickness:.033,bevelSegments:3}),m)
 if(ax==='y')o.rotation.x=Math.PI/2
 return o
}
function shell(r,rows,m){
 let curve=new T.CatmullRomCurve3(rows.map(a=>v(...a))),pts=curve.getPoints(102),positions=[],idx=[],uv=[]
 for(let i=0;i<pts.length;i++){
  let {x,y,z}=pts[i]
  for(let j=0;j<81;j++){
   let a=TAU*j/80;positions.push(x,z+Math.sin(a)*y,Math.cos(a)*y);uv.push((x+18)/36,j/80)
   let k=i*81+j;if(j&&i)idx.push(k-82,k-1,k,k-82,k,k-81)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return mesh(r,g,m)
}
function jet(scene){
 const r=group(scene)
 const paint=mat(0xf4f8ff,{roughness:.29,metalness:.12,side:T.DoubleSide}),white=mat(0xe3ecf4,{roughness:.27}),navy=mat(0x1639b0,{metalness:.17,roughness:.26}),cobalt=mat(0x153df0),blue=flat(0x2a57ed),dark=mat(0x061734),silver=mat(0xb2c2df,{metalness:.36,roughness:.29}),black=mat(0x0d1427),light=flat(0xf3feff)
 shell(r,[[-18,.02,.87],[-17.5,.27,.85],[-15,.93,.47],[-12,1.51,.14],[-9,1.8,0],[-5,1.8,0],[3,1.8,0],[10.4,1.8,0],[12,1.77,-.01],[13.55,1.64,-.08],[14.6,1.39,-.21],[15.7,1.01,-.32],[16.6,.79,-.37],[17.3,.42,-.41],[17.57,.05,-.42],[17.57,.001,-.42]],paint)
 const panels=ctx(2000,390);logo(panels,35,33,322,'#203ddf');txt(panels,'Labs',447,335,402,800,'#122da3')
 const fin=ctx(400,400);logo(fin,27,42,324)
 const glass=ctx(200,360);glass.fillStyle=grad(glass,3,0,170,360,'#206299','#063064','#051d40','#274875');glass.fillRect(0,0,200,360)
 glow(glass,35,25,160,200,'#67b7ff',.6)
 const pane=flat(0xffffff,{map:tex(glass)})
 let portal
 for(let s of [-1,1]){
  // Asa enflechada, bordo metálico, flapes, winglet e estabilizador.
  const z=x=>s*x
  let wingroot=group(r,0,-.53,0);wingroot.rotation.x=-s*.067
  const wingPts=[[3.8,z(.4)],[-4.3,z(16.21)],[-5.59,z(16.3)],[-4.77,z(10.8)],[-4.04,z(5)],[-4.5,z(.4)]]
  let w=wing(wingroot,wingPts,white,.17)
  tube(wingroot,[[3.5,.025,z(.98)],[-.59,.019,z(8.95)],[-4.3,.014,z(16.2)]],.091,silver)
  for(let i=0;i<2;i++)tube(wingroot,[[-3.2-i*.52,.04,z(1)],[-3.6-i*.29,.04,z(6.55)],[-5.1-i*.25,.04,z(15.98)]],.012,silver)
  for(let i=0;i<3;i++)oval(wingroot,1.3,.135,.122,white,-3.45-i*.62,-.203,z(4+i*3.9))
  let tip=wing(wingroot,[[-4.32,.014],[-5.58,0],[-6.36,1.83],[-6.08,1.86]],cobalt,.06,'z')
  tip.position.z=z(16.16);tip.rotation.x=.29*s
  oval(wingroot,.094,.056,.075,flat(s===1?0xfe4b59:0x00ff8f),-4.46,.05,z(16.23))
  let tail=wing(r,[[-11.8,z(.11)],[-15.3,z(5.86)],[-16.83,z(5.82)],[-15.44,z(.11)]],white,.114);tail.position.y=.68;tail.rotation.x-=s*.072
  // As naceles têm parede interna, cubo e palhetas independentes.
  const eng=group(r,1.96,-1.41,z(5.24))
  let pylon=wing(eng,[[.6,0],[.14,1.13],[-2.94,1.17],[-1.9,.35]],silver,.22,'z');pylon.position.z=-.1
  shell(eng,[[-2,.76,0],[-1.6,.945,0],[-.39,1.084,0],[.91,1.058,0],[1.18,1,0]],navy)
  shell(eng,[[1.13,1.01,0],[1.29,.966,0],[1.31,.875,0],[1.19,.832,0]],silver)
  shell(eng,[[1.21,.839,0],[.64,.817,0],[.58,0,0]],black)
  shell(eng,[[-2.82,.04,0],[-2.4,.52,0],[-2,.61,0]],silver)
  oval(eng,.33,.222,.222,silver,.82,0,0)
  for(let j=0;j<22;j++){let a=TAU*j/22,b=box(eng,.085,.64,.065,.02,mat(0x3d5066),.87,.49*Math.cos(a),.49*Math.sin(a));b.rotation.x=a+.18}
  // Faixa inferior e cabine de comando
  for(let j=0;j<2;j++){
   let a=group(r,0,-.87-.141*j,s*(1.59-.083*j))
   let o=box(a,20.4,.071,.015,.006,j?blue:navy,0,0,0);o.rotation.x=-.5*s
  }
  let finlogo=face(r,1.65,1.65,.012,flat(0xffffff,{map:tex(fin),transparent:true}),.0);finlogo.position.set(-14.04,3.21,s*.166);if(s<0)finlogo.rotation.y=Math.PI
  for(let i=0;i<5;i++){
   let x=13.14+i*.43,zz=[1.50,1.416,1.29,1.14,.96][i]
   let wind=box(r,.51,.48,.11,.047,dark,x,.57-i*.085,s*zz);wind.rotation.y=s*(.19+i*.079);wind.rotation.x=-s*.43
  }
  let lettering=face(r,4.87,.95,.02,flat(0xffffff,{map:tex(panels),transparent:true}),0);lettering.position.set(6.5,.943,s*1.58);lettering.rotation.x=-s*.55;if(s<0)lettering.rotation.y=Math.PI
  for(let x of [-9.48,10.73]){
   let door=group(r,x,-.011,s*1.8);if(s<0)door.rotation.y=Math.PI
   face(door,1.08,1.91,.18,silver,0);face(door,1.02,1.85,.16,white,.007);face(door,.25,.32,.11,pane,.014);let handle=face(door,.2,.048,.02,silver,.018);handle.position.y=-.47
  }
  for(let j=-22;j<=3;j++){
   let xx=7.14+j*.704
   let frame=group(r,xx,.15,s*1.799);if(s<0)frame.rotation.y=Math.PI
   face(frame,.396,.571,.181,white,.006);face(frame,.356,.531,.169,silver,.009)
   face(frame,.319,.495,.155,dark,.012)
   let far=face(frame,.282,.449,.134,pane,.015)
   if(j===0&&s===1)portal=far
  }
 }
 let finObj=wing(r,[[-10.43,1.29],[-14.44,5.98],[-15.82,6.08],[-15.47,1.1],[-13.6,1.18]],navy,.205,'z');finObj.position.z=-.102
 oval(r,.094,.049,.064,flat(0xff2916),-.75,1.812,0)
 return {r,portal}
}
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,.006,300),fl=lens(cam,11)
 sc.add(new T.HemisphereLight(0xe3f6ff,0x8faff3,1.95));sun(sc,0xfff3d7,2.07,2,6,4);sun(sc,0xcde1ff,2.8,-5,3,-6)
 let {r,portal}=jet(sc)
 let clouds=await Promise.all(Array.from({length:6},(_,i)=>img('nuvem'+i+'.png')))
 let inside=ctx(1360,2040),texin=tex(inside,false),view=ctx(1920,1080),cabin
 let inner=flat(0xffffff,{map:texin})
 if(window.screen&&typeof window!=='undefined'){try{cabin=await (await import('./cabine.js')).build(rd)}catch(e){console.log('Preparação da janela',e.message)}}
 const sky=ctx(W,H);sky.fillStyle=grad(sky,0,0,0,1080,'#064fc5','#218eee','#87d7ff','#fafbff');sky.fillRect(0,0,W,H)
 glow(sky,1570,150,1180,956,'#fcecd5',.55);glow(sky,1580,152,227,227,'#fffde6',.88);glow(sky,1580,152,98,98,'#fffefa',1)
 return function(c,f){
   let [x,y,z,yaw,pitch,bank,roll]=rail(f),a=ss(478,677,f)
   c.drawImage(sky.canvas,0,0)
   const fly=(f-462)*.26+(f-462)**2*.0013
   c.save();c.translate(960,540);c.rotate(-D*(roll*.68+2));c.translate(-960,-540)
   for(let l=0;l<6;l++){
    let dist=220-l*34,w=fl*164/dist,space=w*.57
    for(let j=-3;j<=8;j++){
     let i=(j+11)*7+l,xx=space*(j+rand(i)*.29)-(fly*fl/dist)*2.4-300,yy=594+51*l-63*rand(i+3)-w*.21+130*Math.sin((f-490)*.02)*l*.13
     if(xx>2360||xx+w<-390)continue
     c.globalAlpha=.5+l*.097;c.drawImage(clouds[i%6],xx,yy,w,w*.5)
    }
   }
   c.globalAlpha=1
   for(let i=0;i<11;i++){
    let w=650+475*rand(i+631),xx=420*i-976-fly*11,yy=-296+rand(i+20)*454
    if(i%4===1||i%5===2)c.drawImage(clouds[(i+2)%6],xx,yy,w,w*.5)
   }
   c.restore()
   if(f>665&&cabin){
    cabin(view,f)
    let q=ss(664,690,f)
    inside.fillStyle='#0b1b34';inside.fillRect(0,0,1360,2040)
    let factor=clamp((z-1.814)/.282*1920/fl,1,2.75),w=1360*factor
    inside.globalAlpha=q;inside.drawImage(view.canvas,680-w/2,1020-w*.28125,w,w*.5625);inside.globalAlpha=1
    texin.needsUpdate=true;portal.material=inner
   }
   r.rotation.x=-bank*D
   let at=v(x,y,0).applyQuaternion(r.quaternion)
   let pos=v(z*Math.sin(yaw*D),z*Math.sin(pitch*D),z*Math.cos(yaw*D))
   cam.position.copy(at).add(pos);cam.up.set(0,1,0);cam.lookAt(at);cam.rotateZ(roll*D)
   comp(c,rd,sc,cam)
   for(let j=0;j<3;j++){
    let k=clamp((f-462)/[47,64,37][j]),w=2320+2280*k
    if(k<1)c.drawImage(clouds[j+2],[-380,500,-1370][j]-k*[2520,-2170,3220][j],[32,234,-585][j]+k*[977,899,-1074][j],w,w/2)
   }
   if(f<=490){c.fillStyle='rgba(239,248,255,'+(1-ss(461,489,f))+')';c.fillRect(0,0,W,H)}
   c.save();c.globalCompositeOperation='screen'
   glow(c,1530,80,712,712,'#ffe9ca',.31*(1-ss(567,642,f)));c.restore()
 }
}
