import {briefing as b} from './direcao.js'
import {studio,sky} from './estudio.js'
import {ignition,particles} from './ativacao.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {elenco,bot,bounce} from './agentes.js'
import {finish} from './materia.js'
import {relevo} from './mapa.js'
// A tela avança pela diagonal. O giro segue a trilha.
const path=spline([[92,2260,1640,430,-32,16,-16],[114,1620,1101,495,-32,12,-16],[127,1097,956,542,-33,8,-11],[141,841,976,568,-27,7,-7],[154,751,992,620,-23,3,-4],[164,680,980,661,-21,1,-3],[176,591,971,678,-16,-2,1],[191,514,967,722,-11,-5,-2],[209,527,961,722,-8,-4,1],[225,546,987,774,-15,-6,4],[241,579,1030,837,-28,-10,6],[260,704,1082,1018,-44,-14,10],[275,822,1102,1251,-49,-19,12],[289,857,1137,1664,-47,-21,12],[307,989,1166,2288,-48,-24,7],[337,1316,1172,3487,-51,-31,1]])
function app(c,f){
 const ink='#f1faff',quiet='#a9b2d0',blue='#5edaff'
 c.save();c.fillStyle=grad(c,0,0,0,2100,'#0b1323','#010308','#090e17');c.fillRect(0,0,1000,2100)
 txt(c,'9:41',100,85,42,700);rect(c,368,32,264,78,50,'#000');rect(c,825,55,68,32,9,ink);for(let i=0;i<4;i++)rect(c,736+i*17,75-i*7,12,12+i*7,3,ink)
 txt(c,b.marca,64,272,120,800,ink)
 dot(c,884,224,49,'#232f49');txt(c,b.sigla,884,238,37,700,blue,'center')
 const reveal=ss(227,241,f)
 if(reveal<1)ignition(c,f)
 c.globalAlpha=reveal
 c.translate(0,(1-reveal)*114)
 txt(c,b.categoria,64,420,54,600,quiet)
 txt(c,b.destino,59,564,118,800,ink)
 txt(c,b.distancia+'    /    '+b.estimativa,66,647,46,650,b.rota)
 rect(c,61,1542,878,154,77,b.rota);txt(c,b.cta,500,1637,58,650,'#001c2d','center')
 txt(c,'Explorar         Salvos         Perfil',500,1915,42,600,quiet,'center')
 c.restore();c.globalAlpha=.13*(1-ss(269,305,f))
 let d=ss(163,285,f)*1970-550
 c.fillStyle=grad(c,d-81,0,d+371,173,'#e0edff00','#acdeff66','#dff6ffef','#a6ddff00');c.fillRect(0,0,1000,2100)
 c.globalAlpha=1;rect(c,292,2050,416,13,10,ink);c.restore()
}
export async function build(rd){
 let sc=new T.Scene(),cam=new T.PerspectiveCamera(42,W/H,.88,22000)
 sc.add(new T.HemisphereLight(0xffffff,0x8397bd,1.9));sun(sc,0xfff4da,2.25,3,7,4);sun(sc,0x8ebcff,2.1,-6,2,1)
 const environment=studio(sc)
 const cast=elenco(sc),cell=group(sc),cc=ctx(1000,2100),map=tex(cc,false),device=phone(cell,map)
 device.scale.setScalar(1000)
 let steel=finish(0x2f374b,0xc4d2e4,1.06,.1);steel.transparent=false;device.children[0].material=steel
 const plot=relevo(cell)
 return (c,f)=>{
  let mm=mix(48,28,ss(224,320,f));mm=mix(mm,39,ss(376,461,f));let fl=lens(cam,mm)
  sky(c,f)
  environment(c,f,fl)
  if(f>273){c.save();c.globalAlpha=ss(273,283,f);c.fillStyle='#214caf';c.fillRect(0,0,W,H);c.restore()}
  cell.visible=f>108
  cast.draw(c,f,fl)
  if(cell.visible){
   let u=path(f)
   const dt=Math.max(0,f-163)
   const kick=ss(0,5,dt)*Math.exp(-dt*.103)*Math.cos((dt-4)*.195)
   u[0]+=88*kick;u[1]+=54*kick;u[2]-=64*kick;u[3]-=15*kick;u[4]+=8*kick;u[5]+=4*kick
   pose(cell,u,fl,1000)
   if(f<333){app(cc,f);map.needsUpdate=true}
   // A tela do app permanece atrás do relevo até a expansão ocupar o campo.
   device.position.z=-1250*ss(274,286,f)
   device.visible=f<283
   plot.place(f,fl,ss(251,294,f))
   cast.touch(f,cell,fl)
  }
  let focus=mix(cast.focus(f),-cell.position.z,ss(162,170,f))
  if(f>=238)focus=mix(focus,plot.focus(),ss(238,274,f))
  comp(c,rd,sc,cam,{focus:Math.max(.26,focus),aperture:mix(18,8.1,ss(165,199,f))+4*ss(287,383,f),max:mix(10,6,ss(157,178,f)),ao:.55,clear:.074})
  if(window.profundo)return
  particles(c,cam,cast,cell,f)
  plot.effects(c,cam,f)
 }
}
