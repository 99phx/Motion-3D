import {T,W,H,D,TAU,ss,mix,clamp,v,rand,rect,dot,glow,txt,grad} from './base.js'
const motes=[]
const hash=(i,j)=>((i*17+j*31+i*j*7+14000)%83)/83
for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
 let r=Math.hypot(i,j)
 if(r>10)continue
 let k=motes.length,seed=hash(i,j),start=167+18*(.68*(1-r*.1)+seed*.31)
 let end=187+(1-r*.1)*10+seed*6
 const x=500+i*22,y=944-j*22
 motes.push({i,j,k,r,x,y,seed,start,end})
}
function trace(c,x,y,r,a,b,col,w){
 c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
export function ignition(c,f){
 const ink='#edf7ff',active=ss(175,204,f),lock=ss(188,204,f)*(1-ss(209,223,f))
 const release=ss(220,233,f),wait=ss(166,203,f)
 c.save()
 c.translate(500,942);c.scale(1-.53*release,1-.53*release);c.translate(-500,-942)
 c.globalAlpha=1-release
 const x=500,y=944,rad=271+20*(1-wait)+release*340
 glow(c,x,y,502,570,'#063cec',.32)
 glow(c,x,y,346,332,'#00bcff',.21*active+.44*lock)
 for(let k=0;k<88;k++){
  let a=k*TAU/88+f*.014,st=Math.cos(a*3-.016*f),r=rad+13
  let s=k%11===0?16:6
  c.strokeStyle=st>.91?'#9aeaff':'#296bfc87';c.lineWidth=2.6
  c.beginPath();c.moveTo(x+r*Math.cos(a),y+r*Math.sin(a));c.lineTo(x+(r+s)*Math.cos(a),y+(r+s)*Math.sin(a));c.stroke()
 }
 trace(c,x,y,rad,-Math.PI*.5,Math.PI*1.5,'#193469',4)
 if(wait>0)trace(c,x,y,rad,-Math.PI*.5,-Math.PI*.5+TAU*wait,'#54dfff',6)
 for(let i=0;i<3;i++){
   let a=f*.068+i*2.094
   trace(c,x,y,rad+44,a,a+.67+wait*.34,'#348cffaf',3)
 }
 if(lock>0){
   let a=ss(196,222,f)
   c.save();c.globalAlpha*=(1-a)*lock
   trace(c,x,y,rad+135*a,0,TAU,'#6df4ff',7-5*a)
   c.restore()
 }
 for(let b of motes){
   let {i,j,k,x,y,seed,r,end}=b,dt=f-end
   if(dt<0)continue
   const u=ss(0,2.8,dt),blink=ss(203,206,f)-ss(207,210,f)
   const eye=Math.abs(Math.abs(i)-3)<=.6&&Math.abs(j-1)<=Math.round(1.5*(1-blink))
   const smile=(Math.abs(i)<=1&&j===-4)||(Math.abs(i)===2&&j===-3)
   let light=eye||smile
   let size=(18+lock*2.27)*u
   let y0=y+7*(1-u)
   c.save()
   if(light||lock>.04&&seed>.68||dt<5){
    c.shadowColor=light?'#ffffff':'#00ceff';c.shadowBlur=light?14:13*lock+6*(1-u)
   }
   let face=r<7.3?'#062361':r<8.1?'#118cfa':'#00bcf4'
   let col=light?'white':dt<2?'#dbfaff':dt<6?'#43edff':face
   rect(c,x-size/2,y0-size/2,size,size,2.2,col)
   if(!light){
    c.globalAlpha*=(.11+seed*.1)*lock
    rect(c,x-size/2,y0-size/2,size,size,2.2,'#a5fcff')
   }
   c.restore()
 }
 if(f<232&&f>163){
    let t=ss(201,205,f)
    c.save();c.globalAlpha*=(1-t)*ss(179,189,f)
    txt(c,'Ativando agente',500,1403,58,650,ink,'center')
    c.restore()
    c.save();c.globalAlpha*=t*(1-ss(219,230,f))
    txt(c,'Agente ativo',500,1403,58,650,ink,'center')
    c.restore()
 }
 c.restore()
 // O pulso de confirmação sai do sorriso e encontra a primeira cotação.
 if(f>219&&f<242){
   let u=ss(219,241,f)
   c.save()
   c.globalCompositeOperation='screen'
   for(let j=0;j<12;j++){
    let t=clamp(u-.021*j),x=500-427*t,y=944+216*t-116*Math.sin(t*Math.PI)
    let a=(1-j/12)*Math.sin(u*Math.PI)
    c.globalAlpha=a;glow(c,x,y,67,66,'#1a53ff',.7);dot(c,x,y,11-j*.73,j?'#04bcff':'#ffffff')
   }
   c.restore()
 }
}
export function particles(c,cam,cast,cell,f){
 if(f<156||f>224)return
 const point=(o,x,y,z)=>{const p=o.localToWorld(v(x,y,z)).project(cam);return [(1+p.x)*540,(1-p.y)*960]}
 const [xc,yc]=point(cell,0,106,9),lock=ss(190,204,f)*(1-ss(209,222,f))
 c.save()
 const age=f-163,flash=ss(0,2.6,age)-ss(2.6,13,age)
 if(age>0&&age<31){
   c.save();c.globalCompositeOperation='screen'
   const ring=1-(1-age/31)**2.9
   const h=(1-ring)**.71
   glow(c,xc,yc,455,358,'#0753ff',.42*flash)
   glow(c,xc,yc,243,226,'#9cefff',.42*flash)
   glow(c,xc,yc,500,6+8*flash,'#63fafc',.87*flash)
   c.globalAlpha=h
   for(let i=0;i<4;i++){
     const rr=78+346*ring-21*i
     c.beginPath()
     c.ellipse(xc,yc,rr*.88,rr,.08,0,TAU)
     c.lineWidth=i===0?5.4:1.8;c.strokeStyle=i===0?'#baffff':'#216bff';c.stroke()
   }
   c.restore()
   for(let j=0;j<88;j++){
     let a=j*2.39,life=clamp((age-2-rand(j+49)*3)/(9+rand(71+j)*17))
     if(life===0||life===1)continue
     let k=1-(1-life)**2,d=136+(154+215*rand(j+701))*k,w=4+rand(j+23)*9
     c.save();c.translate(xc+Math.cos(a)*d,yc+Math.sin(a)*d+life**2*57)
     c.rotate(a);c.globalAlpha=Math.sin(Math.PI*life)**.7
     c.fillStyle=j%3?'#0f63fc':'#8afaff'
     c.fillRect(0,-w*.5,w+(1-k)*49,w)
     c.restore()
   }
 }
 for(let m of motes){
  let {start,end,i,j,k,x,y,seed,r}=m
  if(f<=start-1||f>=end+1)continue
  let t=clamp((f-start)/(end-start)),g=ss(0,1,t),arc=Math.sin(Math.PI*t)
  const [ax,ay]=point(cast.agent.body,i*.05,j*.05,.491*Math.sqrt(Math.max(0,1-r*r*.01)))
  const [bx,by]=point(cell,x-500,1050-y,4)
  const drift=(rand(k+71)-.5)*arc
  const angle=Math.atan2(-j,i)+.31*Math.cos(11*seed)+.69*g
  const pop=Math.sin(Math.PI*(t**.704))*(76+187*rand(k*3+71))
  const X=mix(ax,bx,g)+drift*77+Math.cos(angle)*pop+arc*(33-31*seed)
  const Y=mix(ay,by,g)+Math.sin(angle)*pop+drift*88-arc*(1-g)*53
  let d=(10+10*rand(k*151))*(1+arc*.46)
  const a=ss(start-1,start+1,f)*(1-ss(end-1.8,end+1,f))
  c.save();c.globalAlpha=a
  c.translate(X,Y);c.rotate(arc*(seed-.5)*4.6-.07)
  let col=seed>.84?'#b7fbff':seed>.47?'#0ae0ff':'#1363ff'
  c.shadowColor=seed>.42?'#009dff':'#142aff';c.shadowBlur=11+arc*11
  rect(c,-d*.5,-d*.5,d,d,1.5,col)
  c.shadowBlur=0
  rect(c,-d*.45,-d*.45,d*.8,1.5,.5,'#c4faff')
  c.restore()
 }
 c.globalCompositeOperation='screen'
 glow(c,xc,yc,219,208,'#00b3ff',.31*lock)
 glow(c,xc,yc,231,5,'#8cecff',.45*Math.exp(-(((f-204)/3.4)**2)))
 c.restore()
}
