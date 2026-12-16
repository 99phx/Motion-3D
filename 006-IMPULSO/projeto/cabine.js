import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {youtube} from './canal.js'
import {botao3d} from './botao.js'
import {finish} from './materia.js'
// Guia do olhar em coordenadas da cabine. A aproximação final muda para o referencial do telefone.
const track=spline([[646,1.48,.38,2.1,-.105,.308,-.05,23,-6],[683,1.27,.45,1.91,-.098,.365,-.08,25,-4],
 [707,1.09,.463,1.89,-.068,.351,-.079,27.8,-2],[736,1.01,.488,1.93,-.04,.344,-.075,28.7,-.6],[758,.71,.512,1.82,-.037,.34,-.043,29.5,.35],[778,.34,.587,1.685,.048,.263,.04,29.6,.9],
 [798,-.105,.571,1.373,.206,.188,.121,31.9,1.1],[819,-.298,.452,.99,.291,.136,.191,33.2,1],[843,-.34,.335,.665,.332,.132,.15,38,0],[870,-.273,.264,.451,.35,.142,.164,42,-1.2]])
const close=spline([[786,.55,.145,1.29,0,-.015,32,6],[822,.29,.076,.861,0,-.012,37,4],[843,.133,.038,.702,0,.005,41,2.3],[871,.072,.016,.654,0,.015,47,1],[897,.018,.001,.578,0,.033,53,-2],[925,-.018,-.005,.548,0,.039,56,-3],[949,-.031,.004,.538,0,.039,57,-1.5],[980,-.024,.009,.529,.002,.042,56,.6],[1027,.009,.03,.554,.004,.047,54,1.3]])
import {traveller,grip} from './passageiro.js'
const charcoal=mat(0x161b23),silver=mat(0xb9c9df,{roughness:.29,metalness:.23}),trim=mat(0x93adc4),vinyl=mat(0x1f3148),linen=mat(0x102e80,{roughness:.92})
function seat(sc,x){
 let chair=group(sc,x,0,0)
 box(chair,.246,1.47,.997,.11,vinyl,-.805,.095,0).rotation.z=.096
 box(chair,.188,.91,.899,.091,linen,-.698,-.008,0).rotation.z=.083
 box(chair,.269,.538,.934,.118,linen,-.751,.606,0).rotation.z=.048
 box(chair,.234,.46,.673,.113,vinyl,-.718,.622,0)
 box(chair,.202,.306,.696,.098,mat(0xd6e4f5),-.682,.727,0)
 for(let i of [-1,1]){
  box(chair,.212,.535,.138,.066,vinyl,-.704,.57,.423*i).rotation.z=.14
  box(chair,.941,.106,.138,.041,vinyl,-.18,-.298,.446*i)
  box(chair,.851,.081,.139,.033,mat(0x78889d),-.191,-.353,.447*i)
  box(chair,.177,.342,.132,.068,vinyl,-.213,-.516,.443*i)
 }
 box(chair,1.016,.245,.89,.115,linen,-.24,-.616,0)
}
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.004,30)
 sc.background=new T.Color(0xd7e5f2)
 sc.add(new T.HemisphereLight(0xe0eaff,0x46619e,1.16))
 let key=sun(sc,0xf3f9ff,3.24,1.72,2.2,-1.4)
 sun(sc,0xffebda,1.34,2,1.1,3);sun(sc,0x6f9fff,3.89,-4,1,-3)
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
 for(let m of [linen,vinyl]){
   m.map=noise;m.needsUpdate=true
 }
 const channel=await youtube()
 let cast=new T.PointLight(0xcbe5ff,1.33,2.3,1.6);sc.add(cast);cast.position.set(.54,.45,-.38)
 let lum=new T.PointLight(0xb1dfff,.061,1.18,1.2);sc.add(lum);lum.position.set(.32,.225,.213)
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
  const eye=plane.dot(move.eye().sub(cam.position))
  const touch=plane.dot(device.localToWorld(v(0,.142,.044)).sub(cam.position))
  const focus=mix(eye,touch,ss(765,803,f))
  comp(c,rd,sc,cam,{focus:Math.max(.002,focus),aperture:mix(37,18,ss(778,820,f))*(1-ss(984,1006,f)),max:13,ao:.53,clear:.079})
  if(window.profundo){subscribe.depth(c,cam);return}
  if(f<799){
   glow(c,1479,309,782,724,'#ff7821',panic*(.153+.09*Math.cos(.36*f)))
   c.save();c.globalCompositeOperation='screen';glow(c,370,138,680,710,'#ff4b22',.12*panic*(1+Math.sin(f*.34)));c.restore()
  }

  if(f<842){glow(c,1512,129,770,801,'#c2e1ff',.23*(1-ss(759,842,f)))}
 }
}
