import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {youtube} from './canal.js'
import {finish} from './materia.js'
// Guia do olhar em coordenadas da cabine. A aproximação final muda para o referencial do telefone.
const track=spline([[646,1.48,.38,2.1,-.105,.249,-.05,24,-6],[683,1.27,.45,1.91,-.098,.282,-.08,28,-4],
 [707,1.09,.463,1.89,-.068,.3,-.079,30,-2],[736,.833,.488,1.93,-.05,.31,-.075,31,-.6],[758,.57,.512,1.82,-.037,.306,-.043,31.5,.35],[778,.29,.587,1.685,.048,.263,.04,31.4,.9],
 [798,-.105,.571,1.373,.206,.188,.121,31.9,1.1],[819,-.298,.452,.99,.291,.136,.191,33.2,1],[843,-.34,.335,.665,.332,.132,.15,38,0],[870,-.273,.264,.451,.35,.142,.164,42,-1.2]])
const close=spline([[786,.55,.145,1.29,0,-.015,32,6],[822,.29,.076,.861,0,-.012,37,4],[843,.133,.038,.702,0,.005,41,2.3],[871,.072,.016,.654,0,.015,47,1],[897,.018,.001,.578,0,.033,53,-2],[925,-.018,-.005,.548,0,.039,56,-3],[949,-.031,.004,.538,0,.039,57,-1.5],[980,-.024,.009,.529,.002,.042,56,.6],[1027,.009,.03,.554,.004,.047,54,1.3]])
const skin=mat(0xbd7048,{roughness:.62}),skin2=mat(0xd08258,{roughness:.54}),nail=mat(0xe79e7a),hair=mat(0x241d22),brown=mat(0x3a2524),charcoal=mat(0x161b23),silver=mat(0xb9c9df,{roughness:.29,metalness:.23}),trim=mat(0x93adc4),vinyl=mat(0x1f3148),linen=mat(0x314f77,{roughness:.92}),knit=mat(0xdf6726,{roughness:.8}),hem=mat(0xb34119,{roughness:.78}),glint=flat(0xfffaf1)
function ell(r,p,s,m,a=[0,0,0]){let o=oval(r,...s,m,...p);o.rotation.set(...a);return o}
function between(r,p1,p2,radius,material){
 let a=v(...p1),b=v(...p2),d=b.clone().sub(a)
 let o=mesh(r,new T.CapsuleGeometry(radius,d.length(),7,18),material,...a.clone().lerp(b,.5).toArray())
 o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o
}
function traveller(sc){
 const person=group(sc,-.49,0,0)
 ell(person,[.064,-.045,0],[.291,.445,.354],knit,[0,0,-.088])
 ell(person,[.115,-.226,.01],[.304,.245,.313],knit)
 ell(person,[.364,-.448,.145],[.44,.15,.15],vinyl)
 ell(person,[.364,-.448,-.145],[.44,.15,.15],vinyl)
 ell(person,[0,.274,0],[.284,.12,.3],hem)
 ell(person,[-.044,.306,.006],[.25,.117,.324],knit)
 ell(person,[.047,.39,0],[.144,.194,.155],skin)
 let h=group(person,.075,.638,.016)
 ell(h,[0,.016,0],[.241,.276,.233],skin2)
 ell(h,[0,-.078,.053],[.216,.194,.197],skin2)
 ell(h,[0,-.16,.077],[.188,.133,.169],skin)
 ell(h,[0,-.159,.109],[.18,.114,.145],skin2)
 const eyes=[]
 for(let s of [-1,1]){
  ell(h,[s*.229,-.021,.016],[.041,.077,.057],skin)
  let eye=group(h,s*.094,-.024,.216);eye.rotation.y=s*.399
  eyes.push(eye)
  ell(eye,[0,0,.001],[.039,.034,.014],mat(0xfff0dc))
  ell(eye,[-.003,-.008,.011],[.024,.025,.009],brown)
  ell(eye,[-.003,-.008,.016],[.017,.018,.008],charcoal)
  ell(eye,[-.01,.001,.023],[.0055,.0055,.003],glint)
  tube(eye,[[-.038,0,.009],[-.018,.025,.012],[.014,.028,.015],[.04,0,.009]],.0046,hair)
  tube(h,[[s*.046,.047,.226],[s*.098,.062,.21],[s*.148,.043,.178]],.013,hair)
 }
 ell(h,[0,-.046,.243],[.036,.065,.034],skin2,[-.23,0,0])
 ell(h,[0,-.078,.269],[.048,.035,.043],skin2)
 for(let s of [-1,1])ell(h,[s*.024,-.098,.288],[.009,.004,.008],skin)
 tube(h,[[-.066,-.148,.239],[-.026,-.158,.253],[.022,-.158,.254],[.068,-.148,.24]],.0052,brown)
 tube(h,[[-.039,-.171,.244],[0,-.175,.246],[.032,-.171,.244]],.0066,skin)
 // Cabelo e fones com arco, almofada e concha independentes
 ell(h,[0,.108,-.06],[.268,.228,.239],hair)
 ell(h,[0,-.009,-.146],[.237,.205,.151],hair)
 for(let i=0;i<28;i++){
  let a=i*2.4,d=.214*Math.sqrt((i+.2)/28),x=d*Math.sin(a),z=d*Math.cos(a),y=.254+.055*rand(i)-.39*d
  ell(h,[x,y,z-.007],[.079+rand(i*9)*.045,.079,.123],i%6?hair:brown,[.1,a*.32,.32])
 }
 for(let i=0;i<7;i++)ell(h,[(i-3)*.056,.175-.019*Math.sin(i),.18],[.073,.096,.089],hair,[.11,.41,-.57])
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
  between(sc,wr,[.336,-.1,.148+side*.137],.068,skin2)
 }
 return f=>{
   let k=ss(718,767,f);h.rotation.set(.46+.122*k+.024*Math.sin(f*.071),1.1+.11*k,.023*Math.sin(f*.031),'YXZ')
   h.position.y=.636+.008*Math.sin(f*.055)
   let blink=1-.97*(ss(739,742,f)-ss(742,746,f))
   for(let eye of eyes)eye.scale.y=blink
 }
}
function grip(p){
 for(let s of [-1,1]){
  ell(p,[s*.101,-.091,-.041],[.059,.097,.05],skin2,[0,.1,s*.22])
  for(let j=0;j<4;j++){
   const y=.007-.041*j+(s===1?-.03:.014),x=s*(.127-.004*j)
   between(p,[s*.035,y-.004,-.054],[s*.101,y,-.053],.019,skin)
   between(p,[s*.101,y,-.053],[x,y-.005,-.021],.019,skin2)
   ell(p,[x,y-.005,-.018],[.02,.019,.021],skin2)
  }
 }
 // Polegar esquerdo em apoio e polegar direito com flexão na rolagem
 between(p,[-.142,-.123,-.018],[-.141,-.069,.013],.025,skin2)
 between(p,[-.141,-.069,.013],[-.114,-.048,.02],.023,skin2)
 ell(p,[-.115,-.046,.039],[.014,.018,.006],nail,[0,0,-.31])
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
 sc.add(new T.HemisphereLight(0xfff1db,0x947b81,1.39))
 sun(sc,0xffdeb3,1.98,1.8,3,-1);sun(sc,0xc4d9ff,.93,3,.7,4);sun(sc,0xb1d9ff,1.78,-4,1,-3)
 const view=ctx(580,804),sky=tex(view,false),cloud=await img('nuvem1.png')
 const wall=mat(0xb8c9d9),panel=mat(0xeaedf0),rubber=mat(0x364966)
 box(sc,11,5,.14,.05,wall,0,.214,-.921)
 box(sc,11,.14,.21,.05,panel,0,1.194,-.789)
 box(sc,11,.041,.137,.018,flat(0xffedcb),0,1.124,-.757)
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
 const channel=await youtube()
 let held=group(sc),device=phone(held,channel.map);device.scale.setScalar(.235)
 let shell=finish(0x0b1d43,0x325389,.4,.09);shell.transparent=false;device.children[0].material=shell
 for(let [x,y] of [[.298,.809],[.1,.666],[.301,.522]]){
  oval(device,.117,.117,.027,charcoal,x,y,-.141);oval(device,.087,.087,.031,rubber,x,y,-.145);oval(device,.046,.046,.022,vinyl,x,y,-.157)
 }
 const hand=grip(held)
 return function(c,f){
  view.fillStyle=grad(view,0,0,0,804,'#3468c6','#58acfa','#f2f3f9');view.fillRect(0,0,580,804)
  let k=(f-646)*2.2
  for(let j=0;j<6;j++){let w=756+j*101;view.drawImage(cloud,286*(j%4)-586-k*(.52+.11*j),267+j*64,w,w*.5)}
  sky.needsUpdate=true
  channel.draw(f);move(f);hand(f)
  let rise=ss(711,799,f)
  held.position.set(.353+.011*Math.sin(f*.042),.081+.071*rise+.007*Math.sin(f*.065),.163+.016*Math.cos(f*.05))
  held.rotation.set(-.421+.082*rise+.021*Math.cos(f*.045),-1.213+.098*rise+.029*Math.sin(f*.038),.064*Math.cos(f*.031),'YXZ')
  let [px,py,pz,x,y,z,mm,r]=track(f),[cx,cy,cz,tx,ty,mm2,r2]=close(f),b=ss(788,850,f)
  let pos=held.localToWorld(v(cx,cy,cz)),aim=held.localToWorld(v(tx,ty,0))
  cam.position.copy(v(px,py,pz).lerp(pos,b))
  cam.up.copy(v(0,1,0).lerp(v(0,1,0).applyQuaternion(held.quaternion),b))
  cam.lookAt(v(x,y,z).lerp(aim,b));cam.rotateZ(D*mix(r,r2,b));lens(cam,mix(mm,mm2,b))
  comp(c,rd,sc,cam)
  if(f<842){glow(c,1512,129,700,959,'#fff1d4',.183*(1-ss(759,842,f)))}
 }
}
