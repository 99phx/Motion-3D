import {T,PI,tau,soft,ease,mix,clamp,lin,gauss,rng} from './base.js'
export function salto(t,a,b,k=.086){
 const p=lin(t,a,b),z=1-p,c=1.56*(k/.086)**.5
 return 1+z*z*(c-z*(1+c))
}
const dir='#2484ff',gelo='#f5f9ff',gray='#a7b2c9',night='#081027',mint='#5FFDD1'
function util(c,labs){
 const box=(x,y,w,h,r,fill)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}}
 const circ=(x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}}
 const path=(items,cl='#fff',w=2)=>{c.lineCap=c.lineJoin='round';c.strokeStyle=cl;c.lineWidth=w;c.stroke(new Path2D(items))}
 const type=(s,x,y,size,col='#fff',align='center',track=-.038)=>{
   c.font=size+'px Inter';c.textAlign=align;c.letterSpacing=(size*track)+'px';c.fillStyle=col;c.fillText(s,x,y);c.letterSpacing='0px'
 }
 const grad=(x,y,a,b,...cs)=>{let g=c.createLinearGradient(x,y,a,b);cs.forEach((col,i)=>g.addColorStop(i/(cs.length-1),col));return g}
 const glow=(x,y,size,col,alpha=1)=>{let g=c.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=alpha;box(x-size,y-size,2*size,2*size,0,g);c.restore()}
 const start=(x,y,s=1,v=s,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,v)}
 const end=()=>c.restore()
 const clip=(x,y,w,h,r)=>{box(x,y,w,h,r);c.clip()}
 const tap=(t,t0,x,y,col='#fff')=>{
   let q=lin(t,t0-.13,t0+.21)
   if(q>0&&q<1){
    c.save();c.globalAlpha=Math.sin(q*PI)**1.2;glow(x,y,47,col,.41)
    circ(x,y,7+32*q);c.strokeStyle=col;c.lineWidth=2.5*(1.-q)+.62;c.stroke();circ(x,y,8*(1-q),col+'94');end()
   }
 }
 function avatar(x,y,r,letter='L'){
  if(letter==='L'&&labs){
    c.save()
    circ(x,y,r+1.4,grad(x-r,y-r,x+r,y+r,'#a7f6ff','#73aef6','#37587e'))
    circ(x,y,r);c.clip();c.drawImage(labs,x-r,y-r,2*r,2*r)
    end();return
  }
  circ(x,y,r,grad(x-r,y-r,x+r,y+r,'#ffce9e','#ff704d','#df285b'));type(letter,x,y+r*.38,r*1.02)
 }
 function header(dark=false){
   const col=dark?'#111628':'white'
   type('5G',279,38,11,col)
   for(let j=0;j<4;j++)box(299+j*4.6,35-j*2.7,3.3,4+j*2.7,1.2,col)
   path('M321 31q7 -6 14 0 M323 34q5 -4 10 0 M326 37q2 -2 4 0',col,2.2)
   box(342,27,24,12,3);c.lineWidth=1;c.strokeStyle=col;c.stroke();box(344,29,19,8,2,col);box(367,30,1.9,6,1,col)
   box(139,13,124,36,22,'#000');circ(244,31,6.7,'#0a0e18');circ(244,31,4,'#131f35');circ(246,30,1.6,'#222e49')
   box(134,860,134,5,4,col)
 }
 return {box,circ,type,path,avatar,glow,grad,start,end,clip,header,tap}
}
const symbols=[
 'M-12 11L11 -12M-9 -12H11V8',
 'M12 -11L-11 12M9 12H-11V-8',
 'M-14 12h3v-14q0 -7 9 -7h16M6 -15l7 6 -7 6 M-11 0q1 9 9 9h16M6 3l7 6 -7 6',
 'M-13 -13h10v10h-10z M3 -13h10v10H3z M-13 3h10v10h-10z M3 3h4v5h6 M3 10v3h4 M13 3v2 M13 11v2'
]
export function novoPainel(){let canvas=document.createElement('canvas');canvas.width=1206;canvas.height=2622
 const c=canvas.getContext('2d',{alpha:false});const texture=new T.CanvasTexture(canvas);texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 return {canvas,c,texture}
}
export function telas(view,guest){
 const c=view.c,z=util(c,view.ic.labs),g=guest.c,p=util(g)
 const art=view.ic
 const ui=document.createElement('canvas');ui.width=804;ui.height=1748
 let ui2=ui.getContext('2d');ui2.scale(2,2)
 let v=util(ui2)
 v.box(19,74,364,56,29,'#f8fbff')
 ui2.save();v.clip(29,80,42,42,12);ui2.drawImage(view.ic.maps,29,80,42,42);ui2.restore()
 v.type('Paris',81,109,19,night,'left');v.path('M344 96l12 12M344 108l12 -12',night,2.2)
 v.box(0,700,402,192,32,'#f5faff')
 v.box(174,712,54,5,4,'#92a1bb')
 v.type('São Paulo',33,773,23,night,'left')
 v.path('M153 765h47l-8 -8M200 765l-8 8','#1677ed',3)
 v.type('Paris',220,773,23,night,'left')
 v.circ(343,762,25,'#175ffb')
 v.path('M334 770v-10q0 -3 3 -3h15l-6 -6m6 6l-6 7','white',2.5)
 v.box(134,860,134,5,4,night);v.box(139,13,124,36,24,'#000');v.type('9:41',57,39,15)
 for(let j=0;j<4;j++)v.box(299+4.6*j,35-j*2.7,3.2,4+j*2.7,1.2,'#fff')
 v.path('M321 31q7 -6 14 0 M323 34q5 -4 10 0 M326 37q2 -2 4 0','#fff',2.2)
 v.box(343,28,22,10,3,'#fff')
 const mapaUI=new T.CanvasTexture(ui)
 function menu(t){
  const {grad,box,circ,type,avatar,glow,path,start,end,clip,tap}=z
  box(0,0,402,874,0,grad(0,0,403,670,'#1f41a1','#0b1943','#080c1b','#090e1c'))
  glow(410,38,386,'#1177ff',.59)
  avatar(41,93,19,'A')
  box(72,74,249,39,22,'#ecfaff1e')
  circ(93,92,6.4);c.strokeStyle=gray;c.lineWidth=1.6;c.stroke();path('M98 97l5 5',gray,1.7)
  type('Buscar',113,99,15,'#c1d1e9','left')
  circ(359,93,20,'#ffffff23')
  path('M352 93h14M359 86v14',gelo,2)
  type('Pagamentos',24,185,36,'#fff','left',-.047)
  let select=gauss(t,14.624,.096)
  for(let i=0;i<4;i++){
   let k=salto(t,13.964+i*.037,14.485+i*.037,.055),b=1-(0)
   let x=59+i*94
   start(x,261+42*(1-k),(.51+.49*k)*b)
   c.globalAlpha=clamp(k*3)
   
   circ(0,0,31,'#adccff35')
   path(symbols[i],'#f3f7ff',2.69)
   type(['Enviar','Solicitar','Dividir','QR Code'][i],0,60,15,'#fff','center',-.03)
   end()
  }
  type('Recentes',24,393,20,gelo,'left')
  let labels=['Labs','Bia','Caio','Dani'];let colors=['#f55339','#8251ff','#1aada4','#347aff']
  for(let j=0;j<4;j++){
    let x=62+j*92
    circ(x,449,27,grad(x-16,417,x+21,479,colors[j],'#ffba7938'))
    if(!j){glow(x,449,77,'#478eff',.42*select);avatar(x,449,30*(1-.12*select))}else type(labels[j][0],x,458,23)
    type(labels[j],x,501,14.4,'#d4dcf3')
  }
  box(20,550,362,128,22,'#ffffff0c')
  for(let i=0;i<2;i++){
   let y=582+64*i
   path(i?'M40 641h19v14H40z M40 645h19':'M39 578l11 -6 11 6z M41 582v8 M47 582v8 M53 582v8 M59 582v8 M38 595h23',gelo,1.7)
   type(i?'Link de pagamento':'Transferência bancária',79,y+5,16,'#fff','left')
   path('M350 '+(y-5)+'l5 5 -5 5',gray,1.8)
  }
  box(77,615,271,.5,0,'#ffffff29')
  box(23,753,356,74,40,'#192641')
  for(let i=0;i<4;i++){
    let col=i===2?'#fff':'#96abc8',x=68+i*89
    start(x,779,.86)
    path(['M-11 -2L0 -12 11 -2V11H3V1h-6v10h-8z','M-12 9l8 -13 6 4 10 -11 M5 -11h7v7','M-13 -4h24l-6 -6 M13 4h-24l6 6','M-12 -8h24v17h-24z M-12 -2h24'][i],col,2.4)
    end();type(['Início','Investir','Pagamentos','Cartões'][i],x,811,10.65,col)
  }
  tap(t,14.624,79.65,445.58,'#a8edff')
 }
 function conversa(t){
   const {grad,box,circ,path,type,avatar,start,end,glow,tap,clip}=z
   let rise=ease(t,14.646,15.114)
   let pay=ease(t,15.495,15.995)
   let done=soft(t,18.40,19.097)
   if(t<15.114)menu(t)
   if(t<=14.646)return
   // A ficha abre a partir da pessoa escolhida. O avatar atravessa a emenda.
   const X=mix(62,201,rise),Y=mix(449,218,rise)-97*pay+28*done,R=mix(30,52,rise)-28*pay+8*done
   const r=27+760*rise
   c.save()
   if(rise<1){c.beginPath();c.arc(62,449,r,0,tau);c.clip()}
   box(0,0,402,874,0,grad(0,23,160,764,'#163370','#0a1830','#080e1d','#060913'))
   glow(37,60,330,'#2178ff',.29+done*.28)
   glow(350,440,258,'#2359de',.118)
   const top=soft(t,14.711,15.02)
   start(35,94+20*(1-top),top)
   circ(0,0,21,'#e5efff18');path('M4 -8l-8 8 8 8','#fff',2.2);end()
   const press=gauss(t,15.495,.081)
   const h=soft(t,14.874,15.145)
   if(pay<1){
    c.save()
    let k=h*(1-.055*gauss(t,14.95,.05))
    start(201,410+35*(1-h)+338*pay,k)
    const left=1-.11*press
    const gap=85*(1-pay)
    start(-gap,0,left)
    glow(0,0,117,'#427bff',.32+.3*press)
    const ww=80+93*pay
    box(-ww,-32,ww*2,64,32,grad(0,-32,20,32,'#fbfdff','#d1e7ff'))
    c.save();c.globalAlpha=soft(pay,.0,.975);box(-ww,-32,ww*2,64,32,'#24334d');end()
    start(-42-65*pay,0,1-pay);c.translate(42,0)
    path('M-49 6l13 -13M-48 -7h12v12','#051941',2.35)
    end();type('Enviar',16-32*pay,6.3,20+2*pay,pay>.58?'#8ba0c0':'#08152c');end()
    if(pay<.9){
     start(85+199*pay,0,1-pay)
     box(-79,-32,158,64,32,'#ffffff22')
     path('M-44 -6l-13 13M-45 7h-12v-12','#eef8ff',2.35)
     type('Solicitar',12,6.3,19);end()
    }
    end();end()
    tap(t,15.495,116,410,'#117aff')
   }
   let at=soft(t,14.76,15.04)
   start(X,Y+R+44-17*pay,at*(1-.30*pay));type('Labs',0,0,35);end()
   // Quatro filas, sem duplicar o valor quando ele passa ao espaço 3D.
   if(t>15.57){
    const open=ease(t,15.57,16.09),out=ease(t,18.302,18.957)
    if(t<16.676){
     let zero=open*(1-soft(t,16.53,16.67))
     start(201-29*soft(t,16.53,16.67),274,zero)
     type('€0',0,28,87,'#a9c1ed');end()
    }
    if(out<1){
     const key=soft(t,16.50,16.73),ready=soft(t,17.39,17.635)
     const fields=['1','2','3','4','5','6','7','8','9',',','0','']
     start(201,354+76*(1-open)+213*out,open*(1-out))
     box(-49,-17,98,34,18,'#a8caff20');type('EUR',-7,5.8,16,'#e3efff')
     path('M18 -2l5 5 5 -5','#c9e3ff',1.9)
     end()
     for(let i=0;i<12;i++){
       let j=Math.floor(i/3),dx=201+(i%3-1)*120
       let k=ease(t,15.66+.039*j,16.085+.041*j)
       let tapAt=i===1?16.57:i===10?(t<17.22?17.00:17.41):0
       let heat=tapAt?gauss(t,tapAt+.024,.11):0
       let dy=438+j*69+115*(1-k)+484*out
       let grow=1-.146*heat+.036*gauss(t,tapAt+.146,.075)
       start(dx,dy,grow*k)
       box(-53,-29,106,58,21,'#ffffff0C')
       if(heat>.0004){
        glow(0,0,87,'#329cff',heat*.58)
        c.save();c.globalAlpha=heat;box(-53,-29,106,58,21,'#cee8ff');end()
       }
       if(i<11)type(fields[i],0,10,29,heat>.59?'#08285f':'#fff')
       else path('M-14 0l8 -9h16q3 0 3 3v12q0 3 -3 3h-16Z M-1 -4l8 8 M-1 4l8 -8','#fff',2.12)
       end()
       if(tapAt)tap(t,tapAt,dx,dy,'#70d4ff')
     }
     const click=gauss(t,18.273,.090)
     const scale=1-.079*click+.017*gauss(t,18.392,.07)
     if(pay>=1){start(201,748+225*out,scale)
     glow(0,0,149,'#3578ff',.12+.119*ready+.23*click)
     box(-173,-34,346,68,34,'#24334d')
     c.save();c.globalAlpha=key
     box(-173,-34,346,68,34,grad(-130,-29,91,38,'#c3e2ff','#ffffff','#f1f8ff'))
     end()
     type('Enviar',-16,7,22,key>.52?'#071636':'#8ba0c0')
     // O mesmo bico dobrado da rota.
     if(t<18.278)path('M27 0L49 -10L43 10L38 4L49 -10L34 2L27 0',key>.52?'#0e419c':'#879aba',1.85)
     end()
     tap(t,18.273,241,748,'#117aff')}
    }
   }
   if(t>18.93){
     const a=salto(t,18.94,19.394,.036)
     start(201,565+27*(1-done),a)
     glow(0,0,109,'#0efabc',.24)
     circ(0,0,48,grad(12,-45,-10,46,'#aafff5','#42edbb'))
     c.save();clip(-27,-19,56*ease(t,19.041,19.281),46,1)
     path('M-18 -1l12 12 24 -24','#043b39',6.35);end();end()
     const lab=soft(t,19.115,19.462)
     if(lab>0){start(201,658+18*(1-lab),lab);type('Enviado',0,0,31);end()}
   }
   end()
   avatar(X,Y,R*(1-.114*gauss(t,14.624,.074)))
 }

 function abrir(t){
   const {clip,start,end,box,glow,tap}=z
   const shrink=ease(t,12.79,13.486),pop=gauss(t,13.695,.072)
   view.homeFrame(pop)
   let full=soft(t,13.741,14.115),a=Math.min(1,full)
   if(t<13.84)tap(t,13.69,153.5,410,'#c3faff')
   if(t>13.741){
    // Continuidade de forma entre o ícone e a janela. O símbolo mantém a proporção.
    c.save()
    const x=mix(153.5,201,a),y=mix(412,437,a),ww=mix(64,402,a),hh=mix(ww,mix(64,874,a),soft(a,.1,.87)),sc=ww/402
    c.translate(x,y);clip(-ww/2,-hh/2,ww,hh,mix(15.8,56,a))
    c.scale(sc,sc);c.translate(-201,-437)
    conversa(t)
    if(a<.84){
      c.save()
      c.globalAlpha=1-soft(a,.472,.839);box(0,0,402,874,0,'#fff')
      let side=mix(64,122,soft(a,0,.59))/sc
      c.globalAlpha*=1-soft(a,.275,.562);c.globalCompositeOperation='multiply'
      c.drawImage(art.revolut,201-side/2,437-side/2,side,side)
      end()
    }
    end()
   }
   view.status()
   view.texture.needsUpdate=true
   return shrink
 }
 function recebe(t){
  let {box,grad,glow,circ,type,path,start,end,header,avatar,clip}=p
  g.setTransform(3,0,0,3,0,0)
  // Fundo de vidro do aparelho de destino. Os reflexos atravessam o visor em camadas independentes.
  box(0,0,402,874,0,grad(40,15,380,853,'#051337','#0643b4','#102092','#060726'))
  glow(371,305,369,'#0981ff',.68)
  glow(0,499,294,'#0b47e6',.67)
  const film=soft(t,18.84,21.70)
  function slab(x,y,w,h,angle,a,b,c,trim){
    start(x,y,w/h,1,angle)
    const k=g.createRadialGradient(0,0,h*.145,0,0,h)
    k.addColorStop(0,a);k.addColorStop(.727,b);k.addColorStop(.939,c);k.addColorStop(.982,trim);k.addColorStop(.994,c);k.addColorStop(1,b)
    circ(0,0,h,k);end()
  }
  slab(-205+14*film,112,391,615,-.64,'#031248','#092f90','#1577d9','#78dbff')
  slab(568-film*42,477,427,683,.656,'#051140','#052b87','#0a72f0','#73e6ff')
  slab(403-9*film,1009+13*film,647,421,-.442,'#031038','#082462','#189db9','#73ffe5')
  slab(-75-5*film,1088,576,420,.845,'#020926','#041a5f','#0c56b6','#66cbef')
  glow(413,690,205,'#08d1ec',.28)
  const dark=soft(t,18.40,19.43)*(1-soft(t,20.34,20.71))
  glow(162,470,239,'#03123a',.64*dark)
  let ff='-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif'
  g.textAlign='center'
  g.font='520 20px '+ff
  g.letterSpacing='-.52px';g.fillStyle='#f7fbffe8';g.fillText('Quarta-feira, 16 de dezembro',201,103)
  start(201,217,.99,1.13)
  g.font='670 120px '+ff;g.letterSpacing='-7px'
  g.fillStyle=grad(-42,-105,114,12,'#ecf9ffc7','#b6e3ffb9','#ffffffd6')
  g.fillText('9:41',-3,0);g.strokeStyle='#fff9';g.lineWidth=.67;g.strokeText('9:41',-3,0);end()
  g.letterSpacing='0px'
  for(let side of [1,-1]){
    const x=201+side*131
    start(x,785,1)
    circ(0,0,26,grad(0,-26,5,26,'#eef7ff42','#07184475'));g.lineWidth=.76;g.strokeStyle='#e9fbff6b';g.stroke()
    if(side<0){
     path('M-6 -9H6 M-6 -6H6L3 -1V10H-3V-1Z M0 1V3','#fff',1.9)
    }else{
     g.fillStyle='white';g.fill(new Path2D('M-11 -6H-5L-3 -9H3L5 -6H11Q12 -6 12 -4V7Q12 9 10 9H-10Q-12 9 -12 7V-5Z'))
     circ(0,1,5.8,'#376299');circ(0,1,4.37,'white');circ(0,1,3.14,'#29559c')
    }
    end()
  }
  
  header()
  guest.texture.needsUpdate=true
 }
 return {abrir,recebe,mapaUI}
}
