import {studio,sky} from './estudio.js'
import {ignition,particles} from './ativacao.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {elenco,bot,bounce} from './agentes.js'
import {finish} from './materia.js'
import {chart} from './grafico.js'
// A tela avança pela diagonal. O giro engata na direção das velas.
const path=spline([[101,2556,2150,452,-86,18,-37],[128,1964,932,609,-79,21,-28],[148,1286,820,689,-62,13,-19],[165,764,951,697,-33,12,-13],[179,603,990,641,-20,-9,-8],[193,523,953,727,-14,-6,-4],[208,512,970,731,-12,-6,1],[222,528,993,758,-23,-8,5],[241,565,1026,838,-40,-12,8],[260,673,1051,1067,-55,-17,15],[275,791,1102,1311,-58,-23,18],[289,857,1137,1774,-57,-26,17],[307,989,1166,2288,-54,-30,10],[337,1316,1172,3487,-51,-40,1]])
function app(c,f){
 const ink='#f1faff',quiet='#a9b2d0',blue='#5edaff'
 c.save();c.fillStyle=grad(c,0,0,0,2100,'#0b1323','#010308','#090e17');c.fillRect(0,0,1000,2100)
 txt(c,'9:41',100,85,42,700);rect(c,368,32,264,78,50,'#000');rect(c,825,55,68,32,9,ink);for(let i=0;i<4;i++)rect(c,736+i*17,75-i*7,12,12+i*7,3,ink)
 txt(c,'Labs',64,272,120,800,ink)
 dot(c,884,224,49,'#232f49');txt(c,'PL',884,238,37,700,blue,'center')
 const reveal=ss(227,241,f)
 if(reveal<1)ignition(c,f)
 c.globalAlpha=reveal
 c.translate(0,(1-reveal)*114)
 txt(c,'Investimentos',62,436,81,650,ink)
 const tick=Math.round(f)
 let v=18545+Math.max(0,tick-227)*2.78+7*Math.sin(tick*.28)
 txt(c,'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),62,575,112,800,ink)
 txt(c,'Simulação',920,656,35,400,quiet,'right')
 txt(c,'↗  '+(2.4+(v-18545)*.002).toFixed(2).replace('.',',')+'% hoje',65,658,48,600,blue)
 c.save();c.translate(0,118*(1-ss(229,245,f)));c.globalAlpha*=ss(227,246,f)
 for(let i=0;i<6;i++){let x=101+160*i;if(i===1)rect(c,x-61,1395,122,87,44,'#24424d');txt(c,['1h','1D','1S','1M','1A','Tudo'][i],x,1454,40,600,i===1?blue:quiet,'center')}
 rect(c,61,1580,878,151,77,blue);txt(c,'Minha carteira',498,1674,55,650,'#101932','center')
 txt(c,'Início         Carteira         Atividade',500,1934,44,600,ink,'center')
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
 const plot=await chart(rd,cell)
 return (c,f)=>{
  let mm=mix(43,29,ss(211,332,f));mm=mix(mm,11,ss(433,509,f));let fl=lens(cam,mm)
  sky(c,f)
  environment(c,f,fl)
  cell.visible=f>121
  cast.draw(c,f,fl)
  if(cell.visible){
   let u=path(f)
   pose(cell,u,fl,1000)
   if(f<395){app(cc,f);map.needsUpdate=true}
   // A tela do app permanece atrás do gráfico até a expansão ocupar o campo.
   device.position.z=-1150*ss(307,380,f)
   device.visible=f<398
   plot.place(f,fl,u,ss(245,309,f),c)
  }
  let focus=mix(cast.focus(f),-cell.position.z,ss(164,183,f))
  if(f>=238)focus=mix(focus,plot.focus(),ss(238,281,f))
  comp(c,rd,sc,cam,{focus:Math.max(.26,focus),aperture:mix(18,8.1,ss(165,199,f))+4*ss(287,383,f),max:mix(10,6,ss(157,178,f)),ao:.55,clear:.074})
  if(window.profundo)return
  particles(c,cam,cast,cell,f)
  plot.effects(c,cam,f)
 }
}
