import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {youtube} from './canal.js'
import {botao3d} from './botao.js'
import {finish} from './materia.js'
// Guia do olhar em coordenadas da cabine. A aproximação final muda para o referencial do telefone.
// Sensor vertical de 36 mm. O eixo vai do olhar, no recorte da janela, às duas mãos.
// Em seguida a câmera orbita ao redor da dobradiça imaginária do polegar.
const track=spline([
 [646,1.283,.58,2.07,-.341,.634,.126,32,-6],
 [666,1.188,.55,2.008,-.337,.601,.122,33,-3.3],
 [677,1.128,.517,1.943,-.289,.526,.105,34.6,-2.1],
 [690,1.047,.397,1.883,-.168,.307,.067,36,-2.6],
 [710,.921,.294,1.839,-.089,.217,.021,36.1,-.4],
 [729,.788,.326,1.817,-.101,.197,.018,35.3,1.8],
 [747,.595,.436,1.778,-.076,.228,.038,32.6,1.6],
 [761,.427,.499,1.716,-.025,.237,.066,31.4,1.1],
 [778,.201,.541,1.593,.089,.225,.112,31.4,.2],
 [795,-.126,.544,1.347,.241,.19,.14,32.4,-1.8],
 [815,-.316,.44,.951,.283,.138,.183,34.2,-3.3],
 [837,-.336,.329,.637,.33,.126,.163,38.2,-1.9],
 [870,-.278,.275,.438,.36,.15,.163,42,-1]])
// Focais e distância ao aparelho conservam as duas bordas do botão após o clique.
const close=spline([
 [786,.566,.143,1.403,0,-.012,32,3],
 [816,.35,.085,1.023,0,-.004,35,5.8],
 [837,.216,.021,.94,0,.005,39.1,3.7],
 [862,.113,.016,.868,0,.007,44.2,1.1],
 [889,.042,.031,.819,0,.016,49.5,-2.4],
 [911,-.027,.026,.749,0,.026,52.7,-3.3],
 [932,-.046,.016,.725,0,.027,54.6,-1.4],
 [954,-.033,.012,.703,0,.031,55,.4],
 [981,-.006,.022,.679,.001,.033,54,1.5],
 [1027,.006,.031,.652,.001,.033,52,1.7]])
import {traveller,grip} from './passageiro.js'
const charcoal=mat(0x161b23),silver=mat(0xb9c9df,{roughness:.29,metalness:.23}),trim=mat(0x93adc4),vinyl=mat(0x1f3148),linen=mat(0x102550,{roughness:.92})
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
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,W/H,.002,30)
 sc.background=new T.Color(0xd7e5f2)
 sc.add(new T.HemisphereLight(0xddecff,0x525a76,.95))
 let key=sun(sc,0xfff2de,3.4,2.8,2.6,-.75)
 sun(sc,0xffe6d1,1.19,1.3,1.9,3);sun(sc,0x6da2ff,4.6,-4,1.8,-1)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.1,right:1.1,top:1.1,bottom:-1.1,near:.01,far:6.2});key.shadow.bias=-.00055;key.shadow.normalBias=.003;key.shadow.radius=4
 rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFShadowMap
 const view=ctx(580,804),sky=tex(view,false),cloud=await img('nuvem1.png')
 const wall=mat(0x8ba2be),panel=mat(0xcbd8ee),rubber=mat(0x364966)
 box(sc,11,5,.14,.05,wall,0,.214,-.921)
 box(sc,11,.14,.21,.05,panel,0,1.223,-.789)
 box(sc,11,.041,.137,.018,flat(0xe0f5ff),0,1.153,-.757)
 box(sc,11,1.12,.151,.06,trim,0,-.983,-.784)
 box(sc,11,.077,.2,.036,panel,0,-.408,-.731)
 for(let i=-3;i<=3;i++){
  let a=group(sc,.017+i*1.67,.409,-.83)
  box(a,.009,2,.011,.004,trim,-.779,0,.02)
  slab(a,.883,1.212,.152,.367,.059,panel)
  slab(a,.792,1.11,.117,.327,.032,trim,0,0,.049)
  slab(a,.752,1.07,.105,.317,.03,wall,0,0,.065)
  face(a,.701,1.026,.30,rubber,.121);face(a,.675,1,.29,flat(0xffffff,{map:sky}),.124)
  box(a,.211,.022,.027,.011,silver,0,.54,.14)
 }
 // Planos próprios do retrato, visíveis por cima e por baixo do enquadramento antigo.
 box(sc,12,.12,7,0,mat(0x172230),0,-1.326,1)
 box(sc,12,.092,5,.04,wall,0,1.84,1)
 for(let j=0;j<8;j++){
  const k=(j+.5)/8*Math.PI*.5,r=.73
  const panel=box(sc,12,.169,.091,.018,wall,0,1.115+r*Math.sin(k),-.08-r*Math.cos(k))
  panel.rotation.x=k
 }
 box(sc,11,.038,.045,.013,flat(0xe0f8ff),0,1.69,-.48)
 box(sc,11,.054,.027,.012,rubber,0,-.571,-.8)
 seat(sc,0);seat(sc,-1.67);seat(sc,2.11)
 const st=mat(0x272f40,{roughness:.42,metalness:.41})
 for(let s of [-1,1]){
   box(sc,.126,.519,.067,.025,st,-.264,-.991,.26*s)
   box(sc,.669,.073,.087,.023,st,-.22,-1.219,.26*s)
 }
 const flash=new T.PointLight(0xff7940,0,2.3,1.62);sc.add(flash);flash.position.set(.192,.582,-.55)
 const rim=new T.PointLight(0x69a1ff,.95,1.72,1.68);sc.add(rim);rim.position.set(-.78,1.13,-.17)
 const edge=new T.PointLight(0xfff1e0,.27,1.64,2);sc.add(edge);edge.position.set(.15,1.17,.42)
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
 let cast=new T.PointLight(0xd7eeff,.89,2.42,1.8);sc.add(cast);cast.position.set(.14,.467,-.464)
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
  let panic=1-ss(742,795,f)
  flash.intensity=panic*(.28+.21*Math.sin(f*.19)+.06*Math.sin(f*.44))
  channel.draw(f);hand(f)
  let rise=ss(711,799,f)
  lum.color.set(0xd2e6ff).lerp(new T.Color(0x2155ff),ss(943,972,f));lum.intensity=.057+.064*ss(952,981,f)
  held.position.set(.244+.107*rise+.011*Math.sin(f*.042),.065+.108*rise+.007*Math.sin(f*.065),.163+.016*Math.cos(f*.05))
  held.rotation.set(-.421+.082*rise+.021*Math.cos(f*.045),-1.213+.098*rise+.029*Math.sin(f*.038),.064*Math.cos(f*.031),'YXZ')
  held.position.y+=.014*panic*Math.cos(f*.267);held.rotation.z+=.064*panic*Math.sin(f*.226)
  move(f,held);subscribe.update(f)
  let [px,py,pz,x,y,z,mm,r]=track(f),[cx,cy,cz,tx,ty,mm2,r2]=close(f),b=ss(787,851,f)
  // A abertura cobre o retrato inteiro antes da emenda com a avenida.
  const plunge=ss(955,1010,f),dive=plunge**1.76
  const focal=mm2
  mm2=mix(mm2,18,ss(976,1009,f))
  const settle=ss(961,1004,f)
  cx=mix(cx,0,settle);cy=mix(cy,.03337,settle)
  tx=mix(tx,0,settle);ty=mix(ty,.03337,settle)
  const zoom=1+5.8*plunge**2.5+2.15*dive**4
  cz=.01222+(cz-.01222)/zoom*mm2/focal
  r2+=4.2*Math.sin(Math.PI*dive)
  let pos=held.localToWorld(v(cx,cy,cz)),aim=held.localToWorld(v(tx,ty,0))
  cam.position.copy(v(px,py,pz).lerp(pos,b))
  cam.up.copy(v(0,1,0).lerp(v(0,1,0).applyQuaternion(held.quaternion),b))
  cam.lookAt(v(x,y,z).lerp(aim,b));cam.rotateZ(D*(mix(r,r2,b)+panic*(1.91*Math.cos(f*.163)+.65*Math.sin(f*.293))));lens(cam,mix(mm,mm2,b))
  const plane=cam.getWorldDirection(v())
  const eye=plane.dot(move.eye().sub(cam.position))
  const touch=plane.dot(device.localToWorld(v(0,.142,.044)).sub(cam.position))
  const focus=mix(eye,touch,ss(770,804,f))
  comp(c,rd,sc,cam,{focus:Math.max(.002,focus),aperture:mix(38,17,ss(778,820,f))*(1-ss(984,1006,f)),max:13,ao:.5,clear:.083})
  if(window.profundo){subscribe.depth(c,cam);return}
  if(f<799){
   glow(c,934,807,582,924,'#ff7821',panic*(.153+.09*Math.cos(.36*f)))
   c.save();c.globalCompositeOperation='screen';glow(c,145,521,527,820,'#ff4b22',.12*panic*(1+Math.sin(f*.34)));c.restore()
  }

  if(f<842){glow(c,947,391,611,822,'#c2e1ff',.23*(1-ss(759,842,f)))}
 }
}
