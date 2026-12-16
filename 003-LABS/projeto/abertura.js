import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {word,stream,finish} from './materia.js'
import {chart} from './grafico.js'
const mark=spline([[-14,-51,500,569,-27,10,5],[8,-19,511,284,-13,7,3],[26,22,529,0,-5,2,1],[48,9,502,-128,5,-3,-1],[68,-69,331,-319,13,-15,-5],[91,-279,104,-501,21,-24,-8]])
const dest=spline([[40,302,715,153,33,-2,-7],[64,94,596,42,14,5,-4],[90,6,529,-68,5,3,-1],[109,-15,515,-118,-3,-2,1],[134,-59,483,-143,-9,2,2],[155,-326,410,-105,-29,-17,8],[183,-1011,103,978,-47,-25,30]])
const ph=spline([[102,2751,1570,643,-77,21,40],[132,2240,1147,713,-61,16,31],[150,1785,817,683,-40,14,25],[168,1198,655,608,-31,6,14],[186,934,577,536,-17,-3,4],[208,943,560,516,-6,-8,-6],[230,963,566,567,5,-9,-9],[249,992,579,686,12,-6,-5],[268,1028,619,1191,6,-4,3],[286,893,714,2230,-1,-4,3],[300,736,799,3063,0,0,0],[320,388,870,3730,0,0,0]])
function app(c,f){
 const ink='#101826',quiet='#758090',blue='#123cdb'
 c.save();c.scale(1.32,1.32)
 c.fillStyle=grad(c,0,0,0,2100,'#f7faff','#ffffff','#f5f7fc');c.fillRect(0,0,1000,2100)
 txt(c,'9:41',103,85,39,700,ink);rect(c,358,32,284,79,50,'#010309');rect(c,825,55,68,32,9,ink);for(let i=0;i<4;i++)rect(c,736+i*17,75-i*7,12,12+i*7,3,ink)
 txt(c,'Labs',66,262,113,800,'#0a172c');dot(c,883,228,57,'#e7ecf7');txt(c,'PL',883,243,39,700,blue,'center')
 txt(c,'Investimentos',64,405,58,600,quiet);let val=(18542+(f-180)*1.67+Math.sin(f*.192)*17+Math.cos(f*.38)*7)
 txt(c,'R$ '+val.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),62,548,117,800,ink)
 txt(c,'↗  '+(2.48+(val-18542)*.0018).toFixed(2).replace('.',',')+'% hoje',65,634,51,600,'#007d51')
 txt(c,'Simulação',930,628,37,400,quiet,'right')
 c.fillStyle='#f5f7fa';c.fillRect(0,712,1000,592)
 for(let i=0;i<7;i++)rect(c,0,712+92*i,1000,2,1,'#dce3ed')
 for(let i=0;i<14;i++)rect(c,(-f*.86%102)+102*i,711,1.4,589,0,'#e7ebf1')
 for(let i=0;i<6;i++){let x=101+160*i;if(i===1)rect(c,x-61,1345,122,87,44,'#e4ebff');txt(c,['1h','1D','1S','1M','1A','Tudo'][i],x,1404,40,600,i===1?blue:quiet,'center')}
 rect(c,68,1546,864,149,75,'#143dd7');txt(c,'Minha carteira',500,1642,56,650,'white','center')
 txt(c,'Início         Carteira         Atividade',500,1934,44,600,ink,'center');rect(c,292,2050,416,13,10,ink);c.restore()
}
export async function build(rd){
 let sc=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.9,22000)
 sc.add(new T.HemisphereLight(0xffffff,0x7e86a5,1.4));sun(sc,0xfff4da,2.1,3,7,4);sun(sc,0x8ebcff,2.1,-6,2,1)
 const type=group(sc,0,0,-2133),name=word(type,'Labs'),destino=word(type,'Ucrânia',true),silk=[stream(type,0),stream(type,1)]
 const cell=group(sc),cc=ctx(1320,2772),map=tex(cc,false),device=phone(cell,map)
 device.scale.setScalar(1000)
 let steel=finish(0x202537,0x8c959f,1.03,.12);steel.transparent=false;device.children[0].material=steel
 const plot=await chart(rd,cell)
 return (c,f)=>{
  let mm=mix(40,11,ss(368,431,f)),fl=lens(cam,mm)
  c.fillStyle='#fff';c.fillRect(0,0,W,H);glow(c,810,1110,1540,620,'#dce3ef',.48)
  type.visible=f<213
  if(type.visible){name(f,-3,mark(f));destino(f,56,dest(f));silk.forEach(fn=>fn(f))}
  if(f<180){
    let tight=ss(81,105,f)
    glow(c,938,760-80*tight,523+57*tight,67,'#7c8ca4',.18*(1-ss(126,162,f)))
  }
  cell.visible=f>=115
  let scale=ss(275,302,f)
  if(cell.visible){
   let u=ph(f)
   if(f<303){
    app(cc,f);map.needsUpdate=true;pose(cell,u,fl,1000)
    glow(c,u[0],1075,u[2]*.71,86,'#798196',.34)
   }
   plot.place(f,fl,u,scale,c)
   device.visible=f<303
  }
  comp(c,rd,sc,cam)
  plot.effects(c,cam,f)
 }
}
