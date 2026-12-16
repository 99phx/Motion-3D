import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
const travel=spline([[268,443,1020,1.28,7,-2,4],[288,546,962,2.44,4,-5,1],[302,568,971,3.07,1,-10,-2],[317,654,982,3.76,-7,-19,-3],[337,768,939,4.35,-16,-35,-4],[355,818,907,4.56,-22,-45,-5],[374,837,878,4.82,-25,-45,-3],[391,848,837,5.12,-18,-44,0],[410,830,680,4.77,-5,-31,3],[425,824,464,3.8,7,-20,6],[437,810,142,3.19,15,-10,7],[450,794,-384,3.12,7,0,2],[468,766,-1018,2.78,-3,4,-5]])
const rows=[1080,1056,1102,1052,999,1014,970,951,915,933,993,989,1012,1077,1033,998,1008,949,927,960,945,992,1043,1024,970,950,986,1012,1008,952,981]
function candle(i,f){
 let x=42+34*i-(f-180)*.86,open=rows[i],close=rows[i+1],k=ss(195+(i-24)*18,195+(i-24)*18+20,f)
 if(i>=24&&i!==29){close=mix(open,close,k)+Math.sin(.32*f+i)*7*Math.sin(Math.PI*k)}
 if(i===29){open=952;close=952-ss(283,305,f)*10-ss(303,338,f)*49-ss(330,391,f)*72-ss(379,433,f)*305-ss(417,474,f)*1110+(9*Math.sin(.29*f)+5*Math.cos(.51*f))*(1-ss(383,401,f))}
 let wick=(i===29?20+5*Math.sin(f*.18):8+rand(i)*28)
 return {x,open,close,top:Math.min(open,close)-wick,bot:Math.max(open,close)+10+rand(i+100)*25,up:open>close}
}
export async function chart(rd,cell){
 const cloud=await Promise.all([0,1,2].map(i=>img('nuvem'+i+'.png')))
 const green=finish(0x006b48,0x00bf84,.31,.106,.035),red=finish(0xb7163b,0xff4457,.27,.101,.035),hero=finish(0x008942,0x0bea7e,.27,.095,.028)
 for(let m of [green,red,hero])m.transparent=false
 const shadow=ctx(192,320)
 shadow.shadowBlur=24;shadow.shadowColor='#000d';rect(shadow,51,50,90,214,14,'#0006')
 const shM=flat(0x1c2946,{map:tex(shadow),transparent:true,opacity:.25,depthWrite:false})
 let bars=Array.from({length:30},(_,i)=>[box(cell,20,34,14,1.55,green),box(cell,2.6,1,2.6,0,green),mesh(cell,new T.PlaneGeometry(43,1),shM)])
 const gridMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:300},alpha:{value:1}},vertexShader:`
 varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 P;uniform float alpha,f;
 void main(){
  vec2 g=vec2(P.x+500.+f*.86,338.-P.y);
  vec2 stepG=vec2(102.,92.);
  vec2 edge=abs(mod(g,stepG)-vec2(.7,1.));
  float paper=fract(sin(dot(floor(P.xy*7.),vec2(13.11,32.41)))*13758.32);
  float noise=(paper-.5)*.019;
  float pattern=1.-smoothstep(.64,1.2,min(edge.x*1.4,edge.y));
  float fade=smoothstep(346.,414.,f);
  vec3 color=mix(vec3(.959,.968,.98),vec3(.58,.76,.88),fade);
  color-=pattern*vec3(.072,.053,.044);
  gl_FragColor=vec4(color+noise,alpha);
 }`})
 let floor=mesh(cell,new T.PlaneGeometry(4200,4200),gridMat,0,0,.05);floor.renderOrder=-5
 let point
 function place(f,fl,u,k,c){
  const [x,y,s,p,t,r]=travel(f)
  if(k>0){
   cell.rotation.set(mix(u[4],t,k)*D,mix(u[3],p,k)*D,-mix(u[5],r,k)*D,'ZXY')
   let end=v(0,0,-fl/s).sub(v(x-500,1050-y,0).applyQuaternion(cell.quaternion))
   cell.position.lerp(end,k)
  }
  let reveal=ss(378,428,f)
  c.save();c.globalAlpha=reveal;c.fillStyle=grad(c,0,0,0,1080,'#134fba','#267ee3','#83d0ff');c.fillRect(0,0,W,H);c.restore()
  floor.visible=f>=303&&f<425;gridMat.uniforms.f.value=f;gridMat.uniforms.alpha.value=1-ss(373,425,f)
  shM.opacity=.205*(1-reveal)
  for(let i=0;i<30;i++){
   let {x,open,close,bot,top,up}=candle(i,f),[body,wick,shadow]=bars[i]
   let amount=ss(24,57,x)*(1-ss(942,973,x))*(i<25?1:ss(193+(i-24)*18,205+(i-24)*18,f))
   if(i===29)amount=ss(279,293,f)
   body.visible=wick.visible=shadow.visible=amount>.001
   if(!body.visible)continue
   let h=Math.max(4,Math.abs(close-open)),mid=1050-(open+close)/2
   body.position.set(x-500,mid,8.15);body.scale.set(amount,h*amount/34,amount)
   wick.position.set(x-500,1050-(bot+top)/2,7);wick.scale.set(amount,(bot-top)*amount,amount)
   body.material=wick.material=i===29?hero:up?green:red
   shadow.position.set(x-496,mid-4,.58);shadow.scale.set(amount,(h+6)*1.49*amount,1)
  }
  point=candle(29,f)
 }
 function effects(c,cam,f){
  if(f<355)return
  let head=cell.localToWorld(v(point.x-500,1050-point.close,12)).project(cam)
  let X=(1+head.x)*960,Y=(1-head.y)*540,charge=ss(365,407,f)
  glow(c,X,Y,195,240,'#00d978',charge*.32)
 c.save();c.globalCompositeOperation='lighter'
 glow(c,X,Y,215,152,'#0aff94',charge*.73);glow(c,X,Y,445,13,'#b6fff1',charge*.67)
 for(let i=0;i<279;i++){
  let b=364+rand(i+742)*83,dt=f-b,T=19+rand(i*11)*29;if(dt<=0||dt>T)continue
  let speed=rand(i*2+8),vx=(rand(i+61)-.5)*47,vy=(rand(i*1.7)-.58)*30+(b-366)*.22
  let sx=X+vx*dt,sy=Y+vy*dt+dt*dt*.43,r=1+speed*5
  c.globalAlpha=(1-dt/T)*ss(364,381,b)
  glow(c,sx,sy,7*r,7*r,i%3?'#02fa87':'#ff962e',.6)
  c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-vx*.69,sy-(vy+.8*dt)*1.1)
  c.strokeStyle=i%3?'#baffdd':'#ffc254';c.lineWidth=r;c.lineCap='round';c.stroke()
 }
 c.restore()
 if(f>404){
  for(let i=0;i<7;i++){
   let k=ss(406+i*6,464+i*4,f),w=800+1040*k
   c.globalAlpha=k;c.drawImage(cloud[i%3],(i%2?1750:80)-w/2+((i%2)?1:-1)*140*k,100+rand(i+20)*800+(k-.5)*1025-w/2,w,w/2)
  }
  c.globalAlpha=1
  let k=ss(436,462,f),w=1280+1830*k
  c.drawImage(cloud[0],960-w/2,(-953+715*k)-w*.025,w,w*.5)
  c.fillStyle='rgba(239,248,255,'+ss(449,462,f)+')';c.fillRect(0,0,W,H)
 }
 }
 return {place,effects}
}
