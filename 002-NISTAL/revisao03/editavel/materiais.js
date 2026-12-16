const marca={nome:'Orla',destino:'Lisboa',cor:'#12f58a',escura:'#06954f',itens:['Passeios','Transporte','Hospedagem','Embarque'],tons:[['#e2ffe2','#55dc97'],['#ffe8f3','#eb7599'],['#f2e6ff','#b493f1'],['#e5fcff','#7fbff5']]}
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t,s=(a,b,t)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)},out=(a,b,t)=>1-(1-clamp((t-a)/(b-a)))**3
function grad(c,x,y,xx,yy,...colors){let g=c.createLinearGradient(x,y,xx,yy);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function rect(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function txt(c,t,x,y,z,w=600,color='#11131a',align='left',ls=-.046){c.font=w+' '+z+'px "Inter Display","Helvetica Neue",Arial,sans-serif';c.textAlign=align;c.letterSpacing=ls*z+'px';c.fillStyle=color;c.fillText(t,x,y)}
function plane(c,x,y,z,col){
 c.save();c.translate(x,y);c.scale(z/100,z/100);c.fillStyle=col;c.fill(new Path2D('M-49 -6 Q-55 -11 -45 -15 L43 -46 Q49 -47 44 -42 L-15 4 Q-18 6 -22 5 Z M-11 10 Q-11 8 -6 4 L45 -38 Q50 -42 47 -32 L18 44 Q15 51 10 44 L-10 16 Q-12 13 -11 10 Z M-16 16 L-4 32 -16 42 Q-19 45 -19 40 Z'));c.restore()
}
// Arte vetorial a partir da identidade de demonstração Orla.
function linhas(c,cor,w=1.2){
 c.save();c.strokeStyle=cor;c.lineWidth=w
 for(let k=0;k<129;k++){const t=k/128;c.beginPath();c.moveTo(-20,400+620*t);c.bezierCurveTo(440,1030-746*t,861,975+211*t,1500,112+410*t);c.stroke()}
 c.restore()
}
function icon(){
 const c=canvas(1024,1024)
 rect(c,0,0,1024,1024,0,grad(c,0,0,340,1140,'#192630','#0b1018','#060a11','#0c3833'))
 c.shadowColor='#00ffa294';c.shadowBlur=47;plane(c,515,513,655,'#13f5a0')
 c.shadowBlur=0;plane(c,515,513,655,grad(c,430,220,580,890,'#aefff1','#44ffbc','#00eb8b','#00ae67'))
 return c.canvas
}
function card(i){
 const c=canvas(2160,1320),main=i===4;c.scale(1.5,1.5)
 const colors=main?['#ffe2ef','#fffad6','#d2fff4','#dbd1ff','#ffedf0']:marca.tons[i]
 rect(c,0,0,1440,880,0,grad(c,150,0,1200,902,...colors))
 linhas(c,main?'#ffffff76':'#ffffff42',1.32)
 // Máscara tonal do avião e fios de segurança em relevo
 plane(c,1117,658,666,main?'#fffffff0':'#ffffff5d')
 c.save();c.lineWidth=2.2;c.strokeStyle='#ffffff85';c.beginPath();c.arc(1119,681,378,0,tau);c.stroke();
 for(let j=0;j<100;j++){c.beginPath();let t=tau*j/100;c.moveTo(1119+390*Math.cos(t),681+390*Math.sin(t));let R=395+(j%5===0?11:1);c.lineTo(1119+R*Math.cos(t),681+R*Math.sin(t));c.stroke()}c.restore()
 const ink='#121b26'
 plane(c,130,131,118,ink);txt(c,marca.nome,214,166,120,760,ink)
 txt(c,main?'Passe de viagem':marca.itens[i],1360,148,62,600,ink,'right')
 if(main){txt(c,marca.destino,73,759,140,675,ink)}
 else{txt(c,'0'+(4-i)+'   /   '+marca.destino,80,760,62,590,ink)}
 c.strokeStyle='#ffffff71';c.lineWidth=4;c.beginPath();c.roundRect(8,8,1424,864,65);c.stroke()
 return c.canvas
}
const passes=Array.from({length:5},(_,i)=>card(i))
function item(i){
 const c=canvas(1170,300);c.scale(1.5,1.5)
 rect(c,0,0,780,200,0,grad(c,0,0,555,195,marca.tons[3-i][0],'#ffffff','#fffeff'))
 c.save();c.beginPath();c.roundRect(22,23,248,152,20);c.clip();c.drawImage(passes[3-i],22,23,248,152);c.restore()
 txt(c,marca.itens[3-i],311,118,53,640);txt(c,'›',742,116,59,500,'#788493','right')
 return c.canvas
}
function phone(){
 const c=canvas(1380,2865);c.scale(1.5,1.5);
 rect(c,0,0,920,1910,0,'#0c0e13')
 rect(c,12,12,896,1886,132,grad(c,140,0,399,1905,'#dfedf4','#fdfdff','#edf3f4'))
 rect(c,340,41,240,68,40,'#0c0c0d');rect(c,524,53,44,44,22,'#121c28');rect(c,530,60,23,23,12,'#17263e');rect(c,534,62,11,11,6,'#3c506d')
 txt(c,'9:41',115,89,36,640);rect(c,742,61,57,27,8,'#11131b');rect(c,801,68,5,12,2,'#11131b')
 for(let k=0;k<4;k++)rect(c,675+12*k,78-5*k,8,10+5*k,3,'#12171c')
 plane(c,106,210,68,marca.escura);txt(c,marca.nome,157,237,69,720);txt(c,'Meu roteiro',839,227,41,540,'#535b68','right')
 txt(c,marca.destino,68,493,153,680);txt(c,'Quatro passes salvos',77,569,47,480,'#475056')
 for(let i=0;i<4;i++){
  const y=674+i*224;c.save();c.shadowColor='#1b304717';c.shadowBlur=34;c.shadowOffsetY=12;rect(c,70,y,780,200,38,'#f5f8fa');c.shadowColor='transparent';c.clip()
  if(i>0)c.drawImage(item(i),70,y,780,200);c.restore()
 }
 rect(c,70,1640,780,137,69,'#0e1a18');txt(c,'Ver viagem',460,1733,55,600,'white','center')
 rect(c,298,1831,324,13,7,'#191b22');return c.canvas
}
const badge={model:slab(296,296,38,85,17),mat:2,tex:icon(),color:'#38e59b',id:'marca'}
const cards=passes.map((tex,i)=>({model:slab(818,500,10,39,3.8),mat:i===4?1:3,tex,color:['#73f694','#ffa7bf','#c69efa','#9edbff','#f2e5ff'][i],id:'passe'+i}))
const device={model:slab(915.2,1900.8,88,141,16),mat:0,tex:phone(),color:'#eeeffe',id:'telefone'}
const selected={model:slab(776,199,9.6,37.8,4.2),mat:4,tex:item(0),color:'#54dfa4',id:'embarque'}
