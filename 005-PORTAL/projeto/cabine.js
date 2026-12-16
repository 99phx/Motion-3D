import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {youtube} from './canal.js'
import {botao3d} from './botao.js'
import {finish} from './materia.js'
// Guia do olhar em coordenadas da cabine. A aproximação final muda para o referencial do telefone.
const track=spline([[646,1.48,.38,2.1,-.105,.308,-.05,23,-6],[683,1.27,.45,1.91,-.098,.365,-.08,25,-4],
 [707,1.09,.463,1.89,-.068,.351,-.079,27.8,-2],[736,1.01,.488,1.93,-.04,.344,-.075,28.7,-.6],[758,.71,.512,1.82,-.037,.34,-.043,29.5,.35],[778,.34,.587,1.685,.048,.263,.04,29.6,.9],
 [798,-.105,.571,1.373,.206,.188,.121,31.9,1.1],[819,-.298,.452,.99,.291,.136,.191,33.2,1],[843,-.34,.335,.665,.332,.132,.15,38,0],[870,-.273,.264,.451,.35,.142,.164,42,-1.2]])
const close=spline([[786,.55,.145,1.29,0,-.015,32,6],[822,.29,.076,.861,0,-.012,37,4],[843,.133,.038,.702,0,.005,41,2.3],[871,.072,.016,.654,0,.015,47,1],[897,.018,.001,.578,0,.033,53,-2],[925,-.018,-.005,.548,0,.039,56,-3],[949,-.031,.004,.538,0,.039,57,-1.5],[980,-.024,.009,.529,.002,.042,56,.6],[1027,.009,.03,.554,.004,.047,54,1.3]])
const skin=mat(0xd59067,{roughness:.62}),skin2=mat(0xe4a37b,{roughness:.54}),nail=mat(0xf0b09a),hair=mat(0x211916),brown=mat(0x3a2524),charcoal=mat(0x161b23),silver=mat(0xb9c9df,{roughness:.29,metalness:.23}),trim=mat(0x93adc4),vinyl=mat(0x1f3148),linen=mat(0x102e80,{roughness:.92}),knit=mat(0x171925,{roughness:.8}),hem=mat(0x242431,{roughness:.78}),glint=flat(0xfffaf1)
function ell(r,p,s,m,a=[0,0,0]){let o=oval(r,...s,m,...p);o.rotation.set(...a);return o}
function between(r,p1,p2,radius,material){
 let a=v(...p1),b=v(...p2),d=b.clone().sub(a)
 let o=mesh(r,new T.CapsuleGeometry(radius,d.length(),7,18),material,...a.clone().lerp(b,.5).toArray())
 o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o
}
function surface(r,table,m){
 // [altura, raio x, raio z, deslocamento z, deslocamento x]
 let A=new T.CatmullRomCurve3(table.map(([y,x,z])=>v(x,y,z))),B=new T.CatmullRomCurve3(table.map(([y,,_,z,x=0])=>v(x,y,z))),g=new T.BufferGeometry(),vs=[],idx=[],col=[]
 for(let i=0;i<=60;i++){
   let a=A.getPoint(i/60),p=B.getPoint(i/60)
   for(let j=0;j<=80;j++){
    let t=TAU*j/80,k=i*81+j
    let u=a.x*Math.sin(t)+p.x,z=a.z*Math.cos(t)+p.z
    vs.push(u,a.y,z)
    const face=m===skin2
    let ambient=face?.75+.25*Math.cos((i/60-.48)*4)-.13*ss(.05,.19,a.y):.91+.075*Math.sin(t*4+.3)
    let cheek=face?.18*Math.exp(-(((Math.abs(u)-.124)**2+(a.y+.082)**2)/.00245))*ss(.06,.2,z):0
    col.push(ambient+cheek,.99*ambient-.38*cheek,ambient-.42*cheek)
    if(i&&j)idx.push(k-82,k-81,k,k-82,k,k-1)
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 let mm=m.clone();mm.vertexColors=true;mm.side=T.DoubleSide
 return mesh(r,g,mm)
}
function traveller(sc){
 const person=group(sc,-.49,0,0)
 surface(person,[[-.42,.03,.03,0,.106],[-.394,.226,.28,0,.115],[-.354,.29,.324,0,.113],[-.282,.31,.335,0,.119],[-.151,.285,.332,0,.105],[.055,.272,.347,0,.078],[.176,.25,.345,0,.049],[.264,.189,.259,0,.028],[.318,.095,.132,0,.022],[.326,.008,.01,0,0]],knit)
 for(let sign of [-1,1]){
   const cord=mat(0xd8bc93),zip=mat(0x4e2e22)
   tube(person,[[.238,.255,.097*sign],[.31,.156,.11*sign],[.345,.05,.11*sign],[.38,-.02,.084*sign]],.0085,cord)
   between(person,[.38,-.02,.084*sign],[.383,-.056,.08*sign],.0103,zip)
 }
 ell(person,[.364,-.448,.145],[.44,.15,.15],vinyl)
 ell(person,[.364,-.448,-.145],[.44,.15,.15],vinyl)
 ell(person,[-.09,.278,.006],[.218,.132,.315],knit)
 let hood=[]
 for(let i=0;i<=18;i++){let t=i*TAU/18;hood.push([.23*Math.cos(t),.291-.043*Math.cos(t),.261*Math.sin(t)])}
 tube(person,hood,.066,hem);ell(person,hood[0],[.066,.066,.066],hem)
 ell(person,[.008,.374,0],[.104,.177,.117],skin)
 let h=group(person,.022,.642,.016);h.scale.setScalar(.95)
 surface(h,[[-.274,.002,.01,.103],[-.258,.098,.128,.101],[-.218,.156,.166,.081],[-.157,.198,.205,.049],[-.086,.227,.223,.028],[-.023,.236,.23,.008],[.054,.24,.224,.004],[.167,.229,.21,-.01],[.219,.176,.16,0],[.28,.008,.008,0]],skin2)
 const eyes=[],brows=[]
 for(let s of [-1,1]){
  ell(h,[s*.229,-.021,.016],[.041,.077,.057],skin)
  let eye=group(h,s*.094,-.024,.22);eye.rotation.y=s*.399
  eyes.push(eye)
  ell(eye,[0,0,.001],[.039,.034,.014],mat(0xfff0dc))
  ell(eye,[-.003,-.008,.011],[.024,.025,.009],brown)
  ell(eye,[-.003,-.008,.016],[.017,.018,.008],charcoal)
  ell(eye,[-.01,.001,.023],[.0055,.0055,.003],glint)
  tube(eye,[[-.038,0,.009],[-.018,.025,.012],[.014,.028,.015],[.04,0,.009]],.0046,hair)
  brows.push(tube(h,[[s*.051,.046,.228],[s*.098,.063,.212],[s*.15,.043,.184]],.011,hair))
 }
 ell(h,[0,-.046,.243],[.036,.065,.034],skin2,[-.23,0,0])
 ell(h,[0,-.073,.258],[.044,.035,.038],skin2)
 for(let s of [-1,1])ell(h,[s*.024,-.094,.278],[.009,.004,.008],skin)
 const smile=tube(h,[[-.066,-.14,.245],[-.026,-.157,.258],[.022,-.157,.258],[.068,-.14,.245]],.0052,brown)
 const lip=tube(h,[[-.039,-.171,.244],[0,-.175,.246],[.032,-.171,.244]],.0066,skin)
 const mouth=group(h,0,-.15,.252)
 ell(mouth,[0,0,0],[.055,.047,.009],mat(0x311529))
 ell(mouth,[0,.023,.007],[.038,.014,.004],mat(0xfff2e0))
 ell(mouth,[0,-.023,.007],[.032,.014,.004],mat(0xd2575c))
 // Cabelo e fones com arco, almofada e concha independentes
 ell(h,[0,.108,-.06],[.268,.228,.239],hair)
 ell(h,[0,-.009,-.146],[.237,.205,.151],hair)
 for(let i=0;i<24;i++){
  let a=i*2.4,d=.214*Math.sqrt((i+.2)/28),x=d*Math.sin(a),z=d*Math.cos(a),y=.254+.055*rand(i)-.39*d
  ell(h,[x,y,z-.007],[.079+rand(i*9)*.045,.065,.118],hair,[.1,a*.32,.32])
 }
 for(let i=0;i<7;i++)ell(h,[(i-3)*.056,.175-.019*Math.sin(i),.18],[.073,.096,.089],hair,[.11,.41,-.57])
 for(let i=0;i<13;i++)ell(h,[(i-6)*.016,.18+.017*Math.sin(i*.82),.188],[.024,.107,.075],hair,[.19,.01,-.93])
 const band=[]
 for(let i=0;i<=16;i++){let a=i*Math.PI/16;band.push([.268*Math.cos(a),.42*Math.sin(a)-.032,-.012])}
 tube(h,band,.026,vinyl)
 for(let s of [-1,1]){
  ell(h,[s*.244,-.028,-.008],[.051,.129,.122],charcoal)
  ell(h,[s*.284,-.027,-.009],[.047,.124,.117],silver)
  ell(h,[s*.313,-.027,-.009],[.022,.107,.1],vinyl)
  ell(h,[s*.328,-.027,-.009],[.01,.09,.084],linen)
  tube(h,[[s*.272,.055,-.013],[s*.27,.107,-.014],[s*.245,.141,-.014]],.014,silver)
 }
 for(let side of [-1,1]){
  const p=[-.387,.128,side*.27],el=[-.167,-.231,side*.352],wr=[.277,-.153,.155+side*.142]
  between(sc,p,el,.127,knit);between(sc,el,wr,.102,knit)
  between(sc,[wr[0]-.109,wr[1]-.014,wr[2]+.016],wr,.094,hem)
 
 }
 let wrist=[-1,1].map(s=>mesh(sc,new T.CylinderGeometry(.049,.059,1,32),skin2))
 return (f,held)=>{
   for(let i=0;i<2;i++){
    let side=i*2-1,A=v(.265,-.15,.155+side*.142),B=held.localToWorld(v(side*.124,-.128,-.068)),U=B.clone().sub(A)
    wrist[i].position.copy(A.lerp(B,.5));wrist[i].scale.y=U.length()+.019;wrist[i].quaternion.setFromUnitVectors(v(0,1,0),U.normalize())
   }
   let k=ss(718,767,f);h.rotation.set(.472+.08*k+.024*Math.sin(f*.071),1.19+.1*k,.023*Math.sin(f*.031),'YXZ')
   h.position.y=.651+.012*Math.sin(f*.055)
   let blink=1-.97*(ss(739,742,f)-ss(742,746,f))
   let panic=(.79+.21*Math.sin(f*.3))*(1-ss(779,815,f))
   let jolt=panic*Math.sin(.56*f)
   h.rotation.x+=(-.245+.065*jolt)*panic
   h.rotation.y-=.5*panic
   h.rotation.z+=.071*jolt
   h.position.y+=.037*panic+.022*jolt
   for(let eye of eyes){eye.scale.y=blink*(1+.4*panic);eye.scale.x=1+.23*panic}
   for(let brow of brows)brow.position.y=.035*panic
   mouth.visible=panic>.14;mouth.scale.set(1,panic,1);smile.visible=lip.visible=!mouth.visible
 }
}
function grip(p){
 for(let s of [-1,1]){
  ell(p,[s*.129,-.106,-.061],[.053,.093,.044],skin2,[0,.1,s*.22])
  for(let j=0;j<4;j++){
   const y=.007-.041*j+(s===1?-.034:.01),x=s*(.127-.004*j)
   between(p,[s*.035,y-.004,-.054],[s*.101,y,-.053],.019,skin)
   between(p,[s*.101,y,-.053],[x,y-.005,-.021],.019,skin2)
   ell(p,[x,y-.005,-.018],[.02,.019,.021],skin2)
  }
 }
 // Polegar esquerdo em apoio e polegar direito com flexão na rolagem
 between(p,[-.142,-.123,-.018],[-.141,-.069,.013],.025,skin2)
 between(p,[-.141,-.069,.013],[-.116,-.039,.02],.023,skin2)
 ell(p,[-.116,-.036,.039],[.014,.018,.006],nail,[0,0,-.31])
 for(let side of [-1,1]){
    between(p,[side*.145,-.138,-.044],[side*.14,-.107,-.004],.032,skin2)
    ell(p,[side*.149,-.112,-.023],[.033,.052,.042],skin2)
  }
 let thumb=group(p,.139,-.133,.009)
 between(thumb,[0,-.018,-.025],[0,.04,.009],.03,skin)
 between(thumb,[0,.04,.009],[-.005,.105,.023],.026,skin2)
 ell(thumb,[-.005,.106,.043],[.017,.02,.007],nail)
 return f=>{
  const k=ss(683,726,f)-ss(776,823,f)
  thumb.rotation.z=.08+.34*k+.56*(ss(689,726,f)-ss(726,777,f))
  thumb.rotation.x=-.03-.15*k
  thumb.position.y=-.146+.063*k-.051*ss(723,784,f)+.04*ss(785,829,f)
 }
}
function seat(sc,x){
 let chair=group(sc,x,0,0)
 box(chair,.246,1.47,.997,.11,vinyl,-.805,.095,0).rotation.z=.096
 box(chair,.188,.91,.899,.091,linen,-.698,-.008,0).rotation.z=.083
 box(chair,.269,.538,.934,.118,linen,-.751,.606,0).rotation.z=.048
 box(chair,.234,.46,.673,.113,vinyl,-.718,.622,0)
 box(chair,.202,.306,.696,.098,mat(0xd6e4f5),-.682,.727,0)
 for(let i of [-1,1]){
  box(chair,.287,.54,.145,.07,vinyl,-.662,.57,.409*i).rotation.z=.14
  box(chair,.941,.106,.138,.041,vinyl,-.18,-.298,.446*i)
  box(chair,.851,.081,.139,.033,mat(0x78889d),-.191,-.353,.447*i)
  box(chair,.177,.342,.132,.068,vinyl,-.213,-.516,.443*i)
 }
 box(chair,1.016,.245,.89,.115,linen,-.24,-.616,0)
}
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.004,30)
 sc.background=new T.Color(0xd7e5f2)
 sc.add(new T.HemisphereLight(0xdceaff,0x385695,1.15))
 let key=sun(sc,0xf3f9ff,3.14,1.72,2.2,-1.4)
 sun(sc,0xffebda,.93,2,1.1,3);sun(sc,0x638aff,2.8,-4,1,-3)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.1,right:1.1,top:1.1,bottom:-1.1,near:.01,far:6.2});key.shadow.bias=-.00055;key.shadow.normalBias=.003;key.shadow.radius=4
 rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFShadowMap
 const view=ctx(580,804),sky=tex(view,false),cloud=await img('nuvem1.png')
 const wall=mat(0x94afd4),panel=mat(0xd1e2ff),rubber=mat(0x364966)
 box(sc,11,5,.14,.05,wall,0,.214,-.921)
 box(sc,11,.14,.21,.05,panel,0,1.194,-.789)
 box(sc,11,.041,.137,.018,flat(0xe0f5ff),0,1.124,-.757)
 box(sc,11,1.12,.151,.06,trim,0,-.983,-.784)
 box(sc,11,.077,.2,.036,panel,0,-.408,-.731)
 for(let i=-3;i<=3;i++){
  let a=group(sc,.52+i*1.67,.32,-.83)
  box(a,.009,2,.011,.004,trim,-.779,0,.02)
  slab(a,.883,1.212,.152,.367,.059,panel)
  slab(a,.792,1.11,.117,.327,.032,trim,0,0,.049)
  slab(a,.752,1.07,.105,.317,.03,wall,0,0,.065)
  face(a,.701,1.026,.30,rubber,.121);face(a,.675,1,.29,flat(0xffffff,{map:sky}),.124)
  box(a,.211,.022,.027,.011,silver,0,.54,.14)
 }
 seat(sc,0);seat(sc,-1.67);seat(sc,2.11)
 let move=traveller(sc)
 const weave=ctx(256,256)
 for(let i=0;i<256;i++)for(let j=0;j<256;j++){
  let point=Math.round(225+12*Math.sin(i*1.571+.85*Math.cos(j*1.571))+13*rand(i+257*j));weave.fillStyle='rgb('+point+','+point+','+point+')';weave.fillRect(i,j,1,1)
 }
 let noise=tex(weave);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(4,3)
 for(let m of [linen,knit,vinyl,hem]){
   m.map=noise;m.needsUpdate=true
 }
 const channel=await youtube()
 let cast=new T.PointLight(0xd3eaff,.88,2.3,1.6);sc.add(cast);cast.position.set(.54,.45,-.38)
 let lum=new T.PointLight(0x9ad4ff,.077,1.18,1.2);sc.add(lum);lum.position.set(.32,.225,.213)
 let held=group(sc),device=phone(held,channel.map);device.scale.setScalar(.235)
 let shell=finish(0x0b1d43,0x325389,.4,.09);shell.transparent=false;device.children[0].material=shell
 for(let [x,y] of [[.298,.809],[.1,.666],[.301,.522]]){
  oval(device,.117,.117,.027,charcoal,x,y,-.141);oval(device,.087,.087,.031,rubber,x,y,-.145);oval(device,.046,.046,.022,vinyl,x,y,-.157)
 }
 const hand=grip(held),subscribe=botao3d(device)
 sc.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})
 return function(c,f){
  view.fillStyle=grad(view,0,0,0,804,'#3468c6','#58acfa','#f2f3f9');view.fillRect(0,0,580,804)
  let k=(f-646)*2.2
  for(let j=0;j<6;j++){let w=756+j*101;view.drawImage(cloud,286*(j%4)-586-k*(.52+.11*j),267+j*64,w,w*.5)}
  sky.needsUpdate=true
  let panic=(1-ss(764,831,f))
  channel.draw(f);hand(f)
  let rise=ss(711,799,f)
  lum.color.set(0x9ad4ff).lerp(new T.Color(0x2155ff),ss(943,972,f));lum.intensity=.077+.124*ss(952,981,f)
  held.position.set(.353+.011*Math.sin(f*.042),.101+.058*rise+.007*Math.sin(f*.065),.163+.016*Math.cos(f*.05))
  held.rotation.set(-.421+.082*rise+.021*Math.cos(f*.045),-1.213+.098*rise+.029*Math.sin(f*.038),.064*Math.cos(f*.031),'YXZ')
  held.position.y+=.025*panic*Math.cos(f*.34);held.rotation.z+=.078*panic*Math.sin(f*.56)
  move(f,held);subscribe.update(f)
  let [px,py,pz,x,y,z,mm,r]=track(f),[cx,cy,cz,tx,ty,mm2,r2]=close(f),b=ss(788,850,f)
  let dive=ss(959,1018,f)**1.82
  cx=mix(cx,0,dive);cy=mix(cy,.033,dive);cz=mix(cz,.052,dive)
  tx=mix(tx,0,dive);ty=mix(ty,.033,dive)
  let focal=mm2;mm2=mix(mm2,18,ss(974,1010,f));cz=.014+(cz-.014)*mm2/focal;r2+=6.1*Math.sin(Math.PI*dive)
  let pos=held.localToWorld(v(cx,cy,cz)),aim=held.localToWorld(v(tx,ty,0))
  cam.position.copy(v(px,py,pz).lerp(pos,b))
  cam.up.copy(v(0,1,0).lerp(v(0,1,0).applyQuaternion(held.quaternion),b))
  cam.lookAt(v(x,y,z).lerp(aim,b));cam.rotateZ(D*(mix(r,r2,b)+panic*(3.2*Math.cos(f*.193)+1.8*Math.sin(f*.438))));lens(cam,mix(mm,mm2,b))
  const plane=cam.getWorldDirection(v())
  const eye=plane.dot(v(-.414,.59,.2).sub(cam.position))
  const touch=plane.dot(device.localToWorld(v(0,.142,.044)).sub(cam.position))
  const focus=mix(eye,touch,ss(756,801,f))
  comp(c,rd,sc,cam,{focus:Math.max(.002,focus),aperture:mix(37,18,ss(778,820,f))*(1-ss(984,1006,f)),max:13,ao:.56,clear:.077})
  if(window.profundo){subscribe.depth(c,cam);return}
  if(f<799){
   glow(c,1479,309,782,724,'#ff7821',panic*(.153+.09*Math.cos(.36*f)))
   c.save();c.globalCompositeOperation='screen';glow(c,370,138,680,710,'#ff4b22',.12*panic*(1+Math.sin(f*.34)));c.restore()
  }

  if(f<842){glow(c,1512,129,770,801,'#c2e1ff',.23*(1-ss(759,842,f)))}
 }
}
