import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {elenco,bot,bounce} from './agentes.js'
import {finish} from './materia.js'
import {chart} from './grafico.js'
const path=spline([[100,3677,1682,481,-90,18,-29],[130,2538,341,609,-82,33,-22],[152,1546,328,658,-62,19,-19],[165,1201,547,671,-36,12,-14],[179,1054,598,593,-20,-7,-7],[193,963,525,657,-17,-4,-5],[207,932,579,584,-20,-6,0],[223,949,566,636,-32,-8,4],[241,988,555,693,-51,-14,7],[260,1131,552,829,-59,-21,10],[275,1259,601,1044,-58,-29,10],[289,1365,654,1598,-56,-34,9],[307,1504,707,2387,-55,-36,7],[337,1872,705,3627,-51,-40,3]])
function app(c,f){
 const ink='#f1faff',quiet='#a9b2d0',blue='#8fd5ff'
 c.save();c.fillStyle=grad(c,0,0,0,2100,'#151a31','#060a1a','#191b37');c.fillRect(0,0,1000,2100)
 txt(c,'9:41',100,85,42,700);rect(c,368,32,264,78,50,'#000');rect(c,825,55,68,32,9,ink);for(let i=0;i<4;i++)rect(c,736+i*17,75-i*7,12,12+i*7,3,ink)
 txt(c,'Labs',64,272,120,800,ink)
 dot(c,884,224,49,'#232f49');txt(c,'PL',884,238,37,700,blue,'center')
 let reveal=ss(217,234,f)
 c.save();c.globalAlpha=1-reveal
 glow(c,500,978,340,270,'#1a41ec',.17)
 for(let j=0;j<11;j++)for(let i=0;i<13;i++){
  let k=j*13+i
  if(f<175+rand(k)*21)continue
  let open=(i-6)**2+(j-5)**2<=27,ears=false
  if(!open&&!ears)continue
  let eye=(i===4||i===8)&&j>=4&&j<7,smile=(i===6&&j===8||Math.abs(i-6)===1&&j===7)
  let s=ss(174+rand(k)*21,181+rand(k)*21,f)
  rect(c,217+i*44,650+j*44,40*s,40*s,6,eye||smile?'#ffffff':(i+j<8?'#5696ff':'#1a41ec'))
 }
 txt(c,'Ativando agente',500,1340,65,650,ink,'center')
 rect(c,167,1426,666,18,9,'#35445c');rect(c,167,1426,666*ss(175,221,f),18,9,blue)
 c.restore()
 c.globalAlpha=reveal;c.translate(0,(1-reveal)*82)
 txt(c,'Investimentos',62,436,81,650,ink)
 const tick=Math.round(f)
 let v=18545+Math.max(0,tick-227)*2.78+7*Math.sin(tick*.28)
 txt(c,'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),62,575,112,800,ink)
 txt(c,'Simulação',920,656,35,400,quiet,'right')
 txt(c,'↗  '+(2.4+(v-18545)*.002).toFixed(2).replace('.',',')+'% hoje',65,658,48,600,blue)
 for(let i=0;i<6;i++){let x=101+160*i;if(i===1)rect(c,x-61,1395,122,87,44,'#24424d');txt(c,['1h','1D','1S','1M','1A','Tudo'][i],x,1454,40,600,i===1?blue:quiet,'center')}
 rect(c,61,1580,878,151,77,blue);txt(c,'Minha carteira',498,1674,55,650,'#101932','center')
 txt(c,'Início         Carteira         Atividade',500,1934,44,600,ink,'center')
 c.globalAlpha=.13*(1-ss(269,305,f))
 let d=ss(163,285,f)*1970-550
 c.fillStyle=grad(c,d-81,0,d+371,173,'#e0edff00','#acdeff66','#dff6ffef','#a6ddff00');c.fillRect(0,0,1000,2100)
 c.globalAlpha=1;rect(c,292,2050,416,13,10,ink);c.restore()
}
export async function build(rd){
 let sc=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.88,22000)
 sc.add(new T.HemisphereLight(0xffffff,0x8397bd,1.9));sun(sc,0xfff4da,2.25,3,7,4);sun(sc,0x8ebcff,2.1,-6,2,1)
 const cast=elenco(sc),cell=group(sc),cc=ctx(1000,2100),map=tex(cc,false),device=phone(cell,map)
 device.scale.setScalar(1000)
 let steel=finish(0x2f374b,0xc4d2e4,1.06,.1);steel.transparent=false;device.children[0].material=steel
 const plot=await chart(rd,cell)
 return (c,f)=>{
  let mm=mix(43,29,ss(211,332,f));mm=mix(mm,11,ss(433,509,f));let fl=lens(cam,mm)
  c.fillStyle=grad(c,0,0,0,H,'#b3cdfd','#edf5ff','#ffffff','#e2edff','#b7d0fa');c.fillRect(0,0,W,H)
  if(f<169){
   c.save();c.globalAlpha=1-ss(104,169,f)
   c.fillStyle=grad(c,0,0,0,H,'#7499ff','#cbe3ff','#eff7ff','#f8fbff','#c5dcff','#6191ff')
   c.fillRect(0,0,W,H);glow(c,960,440,985,589,'#ffffff',.85)
   glow(c,132,1102,1470,312,'#1a41ec',.71)
   glow(c,1680,1084,1115,281,'#1052ff',.72);c.restore()
  }
  let dark=ss(188,256,f);c.save();c.globalAlpha=dark;c.fillStyle='#030617';c.fillRect(0,0,W,H)
  glow(c,975,633,1150,812,'#1a41ec',.72);glow(c,1510,881,780,640,'#102b8a',.75);c.restore()
  cell.visible=f>121
  cast.draw(c,f,fl)
  if(cell.visible){
   let u=path(f)
   pose(cell,u,fl,1000)
   if(f<352){app(cc,f);cc.fillStyle="rgba(5,10,26,"+ss(303,345,f)+")";cc.fillRect(0,0,1000,2100);map.needsUpdate=true}
   device.visible=f<352
   plot.place(f,fl,u,ss(265,313,f),c)
  }
  let focus=mix(cast.focus(f),-cell.position.z,ss(171,180,f))
  if(f>=238)focus=mix(focus,plot.focus(),ss(238,281,f))
  comp(c,rd,sc,cam,{focus:Math.max(.26,focus),aperture:mix(18,8.1,ss(165,199,f))+4*ss(287,383,f),max:mix(11,7,ss(157,178,f)),ao:.55,clear:.074})
  if(window.profundo)return
  if(f>158&&f<225){
   const [x,y]=cast.get(cam),target=cell.localToWorld(v(0,120,20)).project(cam),X=(1+target.x)*960,Y=(1-target.y)*540
   c.save();c.globalCompositeOperation='source-over'
   for(let i=0;i<330;i++){
    let k=clamp((f-160-rand(i)*24)/29),z=rand(i+829),s=3+z*13
    if(k<=0||k===1)continue
    let a=rand(i*36)*TAU,d=(74+rand(i*13)*280)*(1-k)
    let px=mix(x,X,k)+Math.cos(a)*d-270*Math.sin(k*Math.PI)*z,py=mix(y,Y,k)+Math.sin(a)*d-.95*s
    c.globalAlpha=Math.sin(k*Math.PI)
    glow(c,px,py,s*1.24,s*1.24,'#224eff',.25);rect(c,px-s/2,py-s/2,s,s,1,i%3?'#3f77ff':'#c3efff')
   }
   glow(c,X,Y,145,111,'#3275ff',Math.exp(-(((f-190)/4)**2))*.34)
   c.restore()
  }
  plot.effects(c,cam,f)
 }
}
