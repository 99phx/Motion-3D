const marca={nome:'Orla',destino:'Lisboa',cor:'#12f58a',escura:'#06954f',itens:['Passeios','Transporte','Hospedagem','Embarque'],tons:[['#e2ffe2','#55dc97'],['#ffe8f3','#eb7599'],['#f2e6ff','#b493f1'],['#e5fcff','#7fbff5']]}
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t,s=(a,b,t)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)},out=(a,b,t)=>1-(1-clamp((t-a)/(b-a)))**3
function grad(c,x,y,xx,yy,...colors){let g=c.createLinearGradient(x,y,xx,yy);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function rect(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function txt(c,t,x,y,z,w=600,color='#11131a',align='left',ls=-.046){c.font=w+' '+z+'px "Inter Display","Helvetica Neue",Arial,sans-serif';c.textAlign=align;c.letterSpacing=ls*z+'px';c.fillStyle=color;c.fillText(t,x,y)}
function plane(c,x,y,z,col){
 c.save();c.translate(x,y);c.scale(z/100,z/100);c.fillStyle=col;c.fill(new Path2D('M-49 -6 Q-55 -11 -45 -15 L43 -46 Q49 -47 44 -42 L-15 4 Q-18 6 -22 5 Z M-11 10 Q-11 8 -6 4 L45 -38 Q50 -42 47 -32 L18 44 Q15 51 10 44 L-10 16 Q-12 13 -11 10 Z M-16 16 L-4 32 -16 42 Q-19 45 -19 40 Z'));c.restore()
}
function icon(){let c=canvas(720,720);rect(c,0,0,720,720,0,grad(c,0,0,380,830,'#39474a','#12171c','#091014','#076048'));plane(c,360,367,481,marca.cor);return c.canvas}
function card(i){
 let c=canvas(1440,880),main=i===4,colors=main?['#ffd6f7','#fff6ce','#bcf9f7','#c8c7ff','#f7cef4']:marca.tons[i];
 rect(c,0,0,1440,880,0,grad(c,0,180,1400,710,...colors))
 c.save();c.strokeStyle='#ffffff5c';c.lineWidth=2;
 for(let k=0;k<110;k++){c.beginPath();c.moveTo(-180,660+k*7);c.bezierCurveTo(550,260+k*12,610,1290-k*8,1540,174+k*8);c.stroke()}c.restore()
 plane(c,1080,624,611,'#ffffff48');plane(c,116,121,102,'#172027')
 txt(c,marca.nome,196,161,117,750);txt(c,main?'Passe de viagem':marca.itens[i],1360,147,55,570,'#172027','right')
 txt(c,main?marca.destino:('0'+(4-i)+'   /   '+marca.destino),79,764,main?144:66,680)
 return c.canvas
}
let passes=Array.from({length:5},(_,i)=>card(i))
function phone(){
 let c=canvas(920,1910);rect(c,0,0,920,1910,0,'#14151c');rect(c,14,14,892,1882,132,grad(c,0,0,400,1880,'#e1f9fa','#fff','#f1f5fa'))
 rect(c,346,42,228,64,40,'#101218');txt(c,'9:41',126,85,36);rect(c,729,56,62,27,8,'#17171b')
 plane(c,120,217,75,marca.escura);txt(c,marca.nome,178,246,82,700);txt(c,'Meu roteiro',840,237,42,500,'#49536a','right')
 txt(c,marca.destino,66,427,146,680);txt(c,'Quatro passes salvos',72,507,48,500,'#434652')
 for(let i=0;i<4;i++){let y=615+i*243;c.shadowColor='#3548601b';c.shadowBlur=28;c.shadowOffsetY=13;rect(c,60,y,800,212,45,'white');c.shadowColor='transparent'
 c.save();c.beginPath();c.roundRect(88,y+35,232,142,18);c.clip();c.drawImage(passes[3-i],88,y+35,232,142);c.restore()
 txt(c,marca.itens[3-i],360,y+122,55,610);txt(c,'›',803,y+121,66,500,'#8a9b9c','right')}
 rect(c,65,1652,790,131,66,'#121915');txt(c,'Ver viagem',460,1736,54,640,'white','center');rect(c,300,1843,320,14,8,'#1a1b1c')
 return c.canvas
}
const bad={model:slab(276,276,49,74,14),mat:2,tex:icon(),color:'#38e59b'},cards=passes.map((tex,i)=>({model:slab(818,500,8,43,3),mat:i===4?1:3,tex,color:['#73f694','#ffa7bf','#c69efa','#9edbff','#f2e5ff'][i]})),device={model:slab(572,1188,52,86,9),mat:0,tex:phone(),color:'#eeeffe'}
function scene(f){
 const b=Math.floor(f/2),v=tomadas[b].map((x,i)=>mix(x,tomadas[Math.min(b+1,b<58?57:113)][i],f/2-b));
 const [focus,pan,tilt,roll]=v,cam=[pan,tilt,roll],dist=focus,lens=2250,objects=[];
 function add(o,x,y,z,ax=0,ay=0,az=0){objects.push({...o,pos:[x,y,z],angle:[ax,ay,az]})}
 if(f<116){
  const t=out(3,27,f),u=s(40,64,f),q=clamp((f-95)/20)**3;
  let z=mix(1000,-510,t)-520*u,px=mix(930,556,t)-362*u-1280*q,py=mix(548,540,t)-73*u;
  const loc=turn([(px-960)*(dist-z)/lens,(py-540)*(dist-z)/lens,z],cam)
  add(bad,...loc,-16*(1-t)+9*Math.sin(f*.047),6,-10+13*t-6*u)
  const k=out(45,78,f);if(f>=45)add(cards[4],mix(679,481,k)-475*q,880*(1-k)-105*q,mix(-540,0,k)+1830*q,76-85*k+9*q,-6+5*k,33-23*k+3*q)
 }else{
  let start=out(116,145,f),unfold=out(116,142,f),zpush=clamp((f-210)/17)**3;
  for(let i=0;i<4;i++){
   let t=s(152+(3-i)*3,178+(3-i)*3,f)
   add(cards[i],mix(-190,426+i*58,start)+t*1480,mix(110,-202+i*99,start)+t*(-481+240*i),-235+i*78+1040*(1-start)+690*t,4-i*3+24*t,4-2*i+47*t,24*(1-unfold)+(-17+10*i)*unfold+27*t)
  }
  const t=out(153,193,f)
  if(t>0)add(device,1160-646*t-126*zpush,1135-1157*t+304*zpush,-660+221*t+766*zpush,18-22*t,-12+17*t,29-32*t+25*zpush)
 }
 return {objects,cam,lens,dist,f}
}
const draw3d=studio(),screen=document.querySelector('#film'),c=screen.getContext('2d',{alpha:false})
function render(f){
 let view=scene(f),day=f>=116;
 c.fillStyle=day?'#f4f7f9':'#05070a';c.fillRect(0,0,1920,1080)
 let g=c.createRadialGradient(1460,760,15,1300,630,1370);g.addColorStop(0,day?'#cfe9fa':'#0d4835');g.addColorStop(.6,day?'#f8f9fa':'#0a1318');g.addColorStop(1,day?'#e8edf1':'#010103');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 if(!day){
  let t=s(39,63,f),q=clamp((f-96)/19)**3;
  c.save();c.globalAlpha=s(16,30,f)*(1-q);txt(c,marca.destino,mix(709,333,t)-1135*q,598-82*t,154-26*t,680,'#fbfbfa')
  c.globalAlpha=s(44,59,f)*(1-q);txt(c,'num só passe.',97-1090*q,676+54*(1-t),119,660,marca.cor);c.restore()
 }else{
  let t=out(122,140,f),z=clamp((f-211)/16)**3;c.save();c.translate(116-480*z,493-54*(1-t));c.rotate(.135*(1-t)+.12*z);c.globalAlpha=t*(1-z)
  txt(c,'Sua viagem',0,0,124,670);c.globalAlpha=s(129,145,f)*(1-z);txt(c,'em quatro passos.',0,142,96,650,marca.escura);c.restore()
 }
 c.drawImage(draw3d(view),0,0)
 return view
}
