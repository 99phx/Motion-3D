import {T,ctx,tex,rect,dot,logo,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,rand,img} from './base.js'
export const inscricao={x:653,y:919,quadro:950}
const percurso=spline([[846,1180,1375,-22],[872,1022,1257,-16],[894,801,1034,-10],[914,720,949,-3],[932,666,923,-2],[947,654,919,0],[950,653,919,0],[954,653,919,0],[960,655,923,0],[976,712,1003,5],[995,837,1131,13],[1026,1267,1340,22]])
function seta(c,x,y,r,k){
 c.save();c.translate(x,y);c.rotate(r*D);c.scale(k,k)
 c.lineWidth=8;c.lineJoin='round';c.strokeStyle='white';c.fillStyle='#030509'
 c.shadowColor='#02112f66';c.shadowBlur=15;c.shadowOffsetY=8
 let a=new Path2D('M 0 0 L 5 99 L 31 76 L 54 124 L 76 112 L 51 66 L 88 62 Z');c.stroke(a);c.shadowColor='transparent';c.fill(a);c.restore()
}
export async function youtube(){
 let c=ctx(1400,2940),map=tex(c,false)
 let [avatar,banner,...thumbs]=await Promise.all(['canal.jpg','banner.png','v0.jpg','v1.jpg','v2.jpg'].map(img))
 let channel=await(await fetch('arte/canal.json')).json()
 function line(pts,col,w=6){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.stroke()}
 function image(o,x,y,w,h,r=0){
  c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip()
  const s=Math.max(w/o.width,h/o.height);c.drawImage(o,x+(w-o.width*s)/2,y+(h-o.height*s)/2,o.width*s,o.height*s);c.restore()
 }
 function draw(f){
  c.save();c.scale(1.4,1.4);c.lineJoin='round';c.lineCap='round'
  c.fillStyle='#fff';c.fillRect(0,0,1000,2100)
  const ink='#101114',grey='#565961',shift=-635+ss(723,783,f)*626+ss(775,814,f)*9
  c.save();c.beginPath();c.rect(0,242,1000,1752);c.clip();c.translate(0,shift)
  image(banner,35,251,930,237,32);image(avatar,43,526,215,215,110)
  txt(c,channel.title,296,605,86,800,ink);txt(c,channel.handle,294,665,46,600,ink)
  txt(c,(channel.subscriberCount/1000).toFixed(1).replace('.',',')+' mil inscritos  •  '+channel.videoCount+' vídeos',294,718,39,400,grey,'left',-.024)
  txt(c,'Inteligência artificial e tecnologia',45,799,41,400,grey,'left',-.017)
  let {x,y,quadro}=inscricao,k=ss(quadro,quadro+9,f),press=ss(944,950,f)-ss(950,960,f)
  c.save();c.translate(500,y);c.scale(1-.041*press,1-.088*press)
  rect(c,-457,-61,914,122,63,ink)
  if(k){c.globalAlpha=k;rect(c,-457,-61,914,122,63,'#eaecef');c.globalAlpha=1}
  if(k<.5)txt(c,'Inscrever-se',0,17,49,600,'white','center',-.017)
  else{
   txt(c,'Inscrito',8,17,49,600,ink,'center',-.017)
   c.save();c.translate(-135,-3);c.rotate(.23*Math.sin((f-950)*.66)*(1-ss(959,989,f)))
   c.lineWidth=5;c.strokeStyle=ink;c.stroke(new Path2D('M-21 15 L-17 5 V-6 A17 17 0 0 1 17 -6 V5 L21 15Z M-5 22 Q0 29 5 22'));c.restore()
   line([[123,-6],[135,6],[147,-6]],ink,4)
  }
  c.restore()
  let tabs=['Início','Vídeos','Shorts','Playlists','Posts']
  ;[50,226,421,618,855].forEach((x,i)=>txt(c,tabs[i],x,1077,43,i===0?700:600,i===0?ink:grey))
  rect(c,0,1110,1000,2,0,'#d9dadd');rect(c,40,1104,136,9,4,ink)
  txt(c,'Vídeos',44,1216,62,800,ink)
  for(let i=0;i<3;i++){
   let y=1265+i*264,info=channel.videos[i]
   image(thumbs[i],43,y,413,233,21)
   rect(c,327,y+174,109,43,8,'#000c');txt(c,info.duration.slice(2,-1).replace('M',':').replace(/:(\d)$/,':0$1'),380,y+207,31,600,'#fff','center',0)
   let words=info.title.split(' '),t=''
   for(let j=0;j<3;j++){
    c.font='600 41px Texto';c.letterSpacing='-0.9px'
    while(words.length&&c.measureText((t+' '+words[0]).trim()).width<(j===2?395:444))t=(t+' '+words.shift()).trim()
    txt(c,t+(j===2&&words.length?'…':''),482,y+39+j*49,41,600,ink,'left',-.021);t=''
   }
   txt(c,channel.title,483,y+205,34,400,grey)
   for(let j=0;j<3;j++)dot(c,959,y+16+13*j,4,ink)
  }
  c.restore()
  rect(c,0,0,1000,244,0,'#fff');txt(c,'9:41',99,87,39,700,ink)
  rect(c,365,34,270,78,45,'#09090c');rect(c,835,58,60,30,8,ink)
  for(let i=0;i<4;i++)rect(c,749+16*i,77-i*7,11,11+i*7,2,ink)
  line([[94,158],[69,184],[94,210]],ink);line([[70,184],[130,184]],ink)
  rect(c,175,155,82,57,17,'#ff0033');c.fillStyle='#fff';c.fill(new Path2D('M207 169V199L233 184Z'))
  txt(c,'YouTube',264,205,56,800,ink,'left',-.06)
  c.lineWidth=6;c.strokeStyle=ink;c.beginPath();c.arc(834,173,22,0,TAU);c.stroke();line([[850,189],[869,208]],ink)
  for(let i=0;i<3;i++)dot(c,938,165+i*18,5,ink)
  rect(c,0,1940,1000,160,0,'#fffffff9');rect(c,0,1938,1000,2,0,'#ccc')
  for(let [x,s] of [[123,'Início'],[340,'Shorts'],[670,'Inscrições'],[868,'Você']])txt(c,s,x,2032,27,600,ink,'center')
  c.fillStyle=ink;c.fill(new Path2D('M98 1977L123 1957L148 1977V1996H130V1983H116V1996H98Z'))
  dot(c,501,1994,41,'#eee');line([[482,1994],[520,1994]],ink);line([[501,1975],[501,2013]],ink)
  dot(c,868,1976,23,'#194ffa');rect(c,638,1961,64,39,9,ink);rect(c,325,1957,30,41,14,ink)
  rect(c,296,2060,409,12,9,ink)
  if(f>860){
   const [px,py,rz]=percurso(f)
   if(f>=quadro&&f<quadro+25){
    let a=ss(950,975,f)
    c.strokeStyle='rgba(39,83,255,'+(1-a)+')';c.lineWidth=6*(1-.9*a);c.beginPath();c.arc(x,y,15+112*a,0,TAU);c.stroke()
   }
   seta(c,px,py,rz,1.04-press*.19)
  }
  c.restore();map.needsUpdate=true
 }
 return {draw,map}
}
