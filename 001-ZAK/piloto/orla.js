// Projeto independente. Os tempos são quadros a 60 fps. Edite aqui os textos, cores e curvas.
const cfg={name:'Orla',title:'Reserve seu ',accent:'voo',origin:'GRU',from:'São Paulo',dest:'LIS',to:'Lisboa',price:'R$ 2.480',action:'Reservar voo',result:'Voo reservado',base:'#fa471b',sun:'#ff8a2a',ink:'#201c22',closing:'Seu próximo destino.'};
const film=document.querySelector('#film'),C=film.getContext('2d',{alpha:false}),volume=studio(1080,1920);
const surface=(w,h)=>{let cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv.getContext('2d')},U=surface(900,1890),A=surface(800,800);
const {sin,cos,PI}=Math,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,e=(a,b,f)=>{let t=cl((f-a)/(b-a));return t*t*t*(10+t*(-15+6*t))},ease=(a,b,f)=>.5-.5*cos(PI*cl((f-a)/(b-a)));
function grad(c,a,b,x,y,...colors){let g=c.createLinearGradient(a,b,x,y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function box(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
function ink(c,t,x,y,s,w=600,color=cfg.ink,align='center',ls=-.045){
 c.font=w+' '+s+'px "Inter Display","Helvetica Neue",Arial,sans-serif';c.textAlign=align;c.letterSpacing=s*ls+'px';c.fillStyle=color;c.fillText(t,x,y);return c.measureText(t).width
}
function path(c,p,stroke,w=2){c.lineWidth=w;c.strokeStyle=stroke;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(p))}
function emblem(c,x,y,size,col){
 c.save();c.translate(x,y);c.scale(size/100,size/100);
 c.fillStyle=col;c.fill(new Path2D('M-49 -6 Q-55 -11 -45 -15 L43 -46 Q49 -47 44 -42 L-15 4 Q-18 6 -22 5 Z M-11 10 Q-11 8 -6 4 L45 -38 Q50 -42 47 -32 L18 44 Q15 51 10 44 L-10 16 Q-12 13 -11 10 Z M-16 16 L-4 32 -16 42 Q-19 45 -19 40 Z'));c.restore()
}
function shade(c,x,y,w,h,p){
 c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(90,38,21,'+p+')');g.addColorStop(.45,'rgba(140,70,35,'+p*.44+')');g.addColorStop(1,'rgba(166,89,55,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function waves(c,x,y,w,h,n,subtle=0){
 c.save();c.translate(x,y);c.scale(w,h);
 for(let i=0;i<n;i++){c.save();c.translate(.052*i,.074*i);c.beginPath();c.moveTo(-.42,1.03);c.bezierCurveTo(.31,.95,.86,.54,1.19,-.16);c.lineTo(1.23,1.3);c.lineTo(-.42,1.4);c.closePath();
 c.fillStyle=subtle?grad(c,.49,.64,.59,.85,'#fffef9','#fbdfcd','#a6614240'):grad(c,.7,.45,.84,.82,'#ffbc717d','#ffd08815','#99090445');c.fill();c.restore()}c.restore()
}
function ticket(c,y,ok,f){
 const W=772,h=ok?414:478;
 c.save();c.translate(64,y);
 c.shadowColor='#86391025';c.shadowBlur=42;c.shadowOffsetY=25;
 box(c,0,0,W,h,51,grad(c,95,0,295,h,cfg.sun,cfg.base,'#e33312'));c.shadowColor='transparent';c.clip();
 waves(c,190,68,680,416,4);
 ink(c,cfg.origin,51,144,100,700,'white','left');ink(c,cfg.dest,W-54,144,100,700,'white','right');
 ink(c,cfg.from,55,193,34,500,'#ffede5','left',-.02);ink(c,cfg.to,W-54,193,34,500,'#ffede5','right',-.02);
 c.save();c.setLineDash([5,12]);path(c,'M303 124 Q386 60 469 124','#ffe1c2',3);c.restore();
 const t=ok?e(76,108,f):.42+ease(-20,62,f)*.21;
 c.save();c.translate(303+166*t,124-128*t*(1-t));c.rotate(.6+t*.52);emblem(c,0,0,48,'white');c.restore();
 c.save();c.setLineDash([9,13]);path(c,'M0 243H772','#fff9',2);c.restore();
 if(ok){ink(c,'Embarque',53,303,30,500,'#ffefed','left');ink(c,'19h30',53,362,52,650,'white','left');ink(c,'Assento',717,303,30,500,'#ffefed','right');ink(c,'08A',717,362,52,650,'white','right')}
 else{ink(c,'19h30',53,331,52,700,'white','left');ink(c,'08h20  +1',717,331,52,700,'white','right');ink(c,'12 de março',53,394,34,500,'#ffede5','left');ink(c,'Direto',717,394,34,500,'#ffede5','right')}
 c.restore()
}
function mobile(f){
 const c=U,s=e(46,64,f),done=e(68,81,f),exit=e(110,130,f);
 c.fillStyle=grad(c,0,10,180,1800,'#ffebd8','#ffffff','#fff9f3');c.fillRect(0,0,900,1890);
 ink(c,'9:41',119,84,38,700);box(c,330,38,240,66,37,'#100f14');dot(c,529,71,15,'#212129');dot(c,526,67,5,'#474550');
 for(let i=0;i<4;i++)box(c,680+i*13,82-10-6*i,9,10+i*6,3,cfg.ink);
 box(c,747,54,61,29,8,'#655c57');box(c,751,58,53,21,5,'#ffeeda');box(c,754,61,47,15,4,cfg.ink);box(c,811,62,5,13,2,cfg.ink);
 emblem(c,103,195,66,cfg.base);ink(c,cfg.name,151,219,62,700,cfg.ink,'left');dot(c,790,197,40,'#252124');ink(c,'JS',790,209,31,600,'white');
 c.save();c.globalAlpha=1-s;c.translate(0,-135*s);
 ink(c,'Seu itinerário',63,364,73,700,cfg.ink,'left');ticket(c,425,false,f);
 ink(c,'Passageiro',64,1076,46,600,cfg.ink,'left');ink(c,'1 adulto',834,1076,42,500,'#665f5c','right');
 path(c,'M64 1138H836','#3b1a0e20',2);ink(c,'Tarifa',64,1234,46,600,cfg.ink,'left');ink(c,'Econômica',834,1234,42,500,'#665f5c','right');
 path(c,'M64 1294H836','#3b1a0e20',2);ink(c,'Total',64,1426,51,650,cfg.ink,'left');ink(c,cfg.price,834,1426,74,700,cfg.ink,'right');
 ink(c,'Taxas incluídas',450,1756,34,500,'#7c7471');c.restore();
 c.save();c.globalAlpha=done*(1-exit);c.translate(0,94*(1-done)+190*exit);
 ink(c,cfg.result,450,810,90,700);ink(c,'Seu cartão de embarque',450,890,45,500,'#726862');ticket(c,988,true,f);
 let xx=126;for(let i=0;i<81;i++){let bar=2+(i*17%7);box(c,xx,1514,bar,113,0,cfg.ink);xx+=bar+3}
 c.restore();
 box(c,300,1839,300,12,6,cfg.ink);
}
function frame(f){
 const c=C,p=cfg,fly=ease(109,139,f),scale=ease(0,119,f),leave=e(109,139,f),pan=e(161,207,f);
 const w=641+108*scale, h=2.1*w, x=524+27*sin(f*.031),y=1088-198*ease(22,116,f)-68*leave;
 const az=-.031+.042*ease(0,104,f),ay=-.135+.19*ease(0,99,f);
 c.fillStyle=grad(c,132,33,1040,1554,'#fdfbf9','#ffefe1','#efae83');c.fillRect(0,0,1080,1920);
 waves(c,-260,480-62*scale,1580,1330,6,1);
 c.save();c.globalAlpha=1-e(39,64,f);c.translate(0,-70*ease(29,69,f));
 const size=105;c.font='700 '+size+'px "Inter Display","Helvetica Neue",Arial,sans-serif';c.letterSpacing='-5px';
 let tx=(1080-c.measureText(p.title+p.accent).width)/2;
 let tw=ink(c,p.title,tx,227,size,700,p.ink,'left');ink(c,p.accent,tx+tw+2,227+16*(1-ease(-8,20,f)),size,700,p.base,'left');c.restore();
 if(f<139){
 shade(c,x+17,y+h*.52,426,75,.33);mobile(f);
 c.drawImage(volume({x,y,w,h,d:69,r:.153*w,b:12,ay,ax:.018,az,phone:1,art:U.canvas,tint:p.base}),0,0)}
 // The sweep goes above the device and below the same mobile confirmation.
 if(f>=109){
  let edge=mix(2290,-480,ease(109,139,f));c.save();c.translate(0,edge);c.beginPath();c.moveTo(-100,150);c.bezierCurveTo(320,220,666,-284,1200,-171);c.lineTo(1200,2800);c.lineTo(-100,2800);c.closePath();c.shadowColor='#83411a14';c.shadowBlur=40;c.fillStyle=grad(c,90,0,933,2290,'#fffefb','#fff8ef','#ffedde');c.fill();c.restore()
 }
 const contract=e(44,68,f),rise=e(51,81,f),pop=ease(111,141,f),round=e(111,132,f),yaw=ease(126,166,f)*PI;
 const uy=mix(1603,518,rise),sz=mix(157,166,contract)*w/900,
 ix=mix(x-(uy-945)*w/900*az-35*ay,535,pop)-249*pan,
 iy=mix(y+(uy-945)*w/900*1.01,907,pop)+22*pan,
 side=mix(sz,548,pop)-182*pan,fade=e(173,201,f);
 if(f<68){
 c.save();c.translate(ix,iy);c.rotate(az);const bw=mix(772*w/900,sz,contract);
 box(c,-bw*.5,-sz*.5,bw,sz,mix(29,sz/2,contract),grad(c,-bw*.3,-sz*.5,-bw*.2,sz*.5,p.sun,p.base,'#e83610'));c.clip();
 waves(c,-bw*.25,-sz*.62,bw*.8,sz*1.3,4);c.globalAlpha=1-e(43,55,f);ink(c,p.action,0,16,46,650,'white');c.globalAlpha=e(51,65,f);
 c.beginPath();c.arc(0,0,sz*.22,f*.27,f*.27+4.4);c.strokeStyle='white';c.lineWidth=8;c.stroke();c.restore()
 }else{
  shade(c,ix,iy+side*.61,side*.69,side*.099,.28*(1-fade)*pop);
  A.clearRect(0,0,800,800);
  if(yaw<PI/2){
   const q=e(68,83,f);A.lineWidth=55;A.lineCap='round';A.strokeStyle='white';A.beginPath();A.arc(400,400,163,18.36+.22*(f-68),18.36+.22*(f-68)+4.4*(1-q));A.stroke();
   A.save();A.globalAlpha=q;A.translate(400,400);A.scale(.7+.3*q,.7+.3*q);
   path(A,'M-165 2 L-46 124 L174 -121','white',68);A.restore()
  }else emblem(A,400,402,504,p.base)
  const tilt=sin(yaw);
  c.drawImage(volume({x:ix,y:iy,w:side,h:side,d:side*.139,r:side*mix(.499,.239,round),b:side*.046,ax:.075*tilt,ay:yaw,az:-.103*tilt,fade,art:A.canvas,tint:p.base}),0,0)
 }
 const named=ease(187,207,f),caption=ease(195,219,f);
 c.save();c.globalAlpha=named;ink(c,p.name,Math.max(434+42*(1-named),ix+.47*side+32),1005,251,700,'#160e10','left',-.068);
 c.globalAlpha=caption;ink(c,p.closing,540,1179+25*(1-caption),51,500,'#57473e');c.restore();
 return {f,x:ix,y:iy,side,yaw,fade,named}
}
