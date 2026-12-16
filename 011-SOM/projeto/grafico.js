import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
import {bounce} from './agentes.js'
// Os objetos que nascem na tela continuam no mesmo espaço do gráfico.
const rail=spline([[258,340,1022,1,-54,-9,5],[286,235,1039,1.72,-49,-17,2],[312,311,1015,2.67,-52,-22,-9],[334,395,936,3.18,-48,-25,-15],[345,447,881,3.43,-49,-26,-17],[359,505,893,3.79,-52,-26,-18],[376,573,912,3.83,-53,-26,-18],[389,642,862,3.68,-51,-27,-17],[406,698,847,3.72,-44,-32,-18],[430,793,871,4.07,-31,-39,-22],[448,848,799,4.21,-21,-37,-19],[470,885,758,4.13,-2,-21,-4],[484,909,599,4.13,15,-12,10],[497,916,335,3.66,22,-6,6],[511,917,-28,3.03,17,1,-5],[524,918,-506,2.92,5,2,-4],[542,920,-1197,2.58,0,0,1],[551,920,-1493,2.04,0,0,1]])
const rows=[1160,1118,1036,1075,1035,995,1014,928,975,993,917,864,904,875,806,833,899,850,871,808]
const interval=(451-231)/19
function candle(i,f){
 let time=f-231-i*interval,open=rows[i],close=rows[i+1],k=Math.max(0,bounce(time,.265,.104))
 let x=72+i*(29.2*29/19)
 if(i===19){
  close=808-61*k-41*bounce(f-459,.3,.14)-ss(458,504,f)*421-ss(491,562,f)*2240
  close+=9*Math.sin(f*.4)*(1-ss(460,480,f))
 }else close=mix(open,close,k)+6*Math.sin(.39*f+i)*Math.sin(Math.PI*ss(6,31,time))
 let wick=13+rand(i)*23
 return {x,open,close,top:Math.min(open,close)-wick,bot:Math.max(open,close)+11+rand(i+100)*22,up:open>close,k,time}
}
export async function chart(rd,cell){
 const cloud=await Promise.all([0,1,2].map(i=>img('nuvem'+i+'.png')))
 const green=finish(0x007955,0x16ff87,.43,.049,.049),red=finish(0xb81341,0xff5842,.46,.05,.041),hero=finish(0x008249,0x11ff82,.51,.047,.04)
 for(let m of [green,red,hero]){
  m.transparent=false
  m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(rgb,alpha);',`
    float bevel=smoothstep(7.2,8.35,abs(p.x))*smoothstep(5.9,6.9,abs(p.z));
    float polish=exp(-pow(abs(R.x+R.y*.21-.36)*13.,2.));
    vec3 led=mix(a,b,.79);
    rgb=rgb*(.81+.18*max(0.,N.y))+.158*led+.12*polish*led;
    rgb+=bevel*(vec3(.18,.22,.22)+.38*led);
    gl_FragColor=vec4(rgb,alpha);
  `)
 }
 const gridMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:300},alpha:{value:1}},vertexShader:`
 varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 P;uniform float alpha,f;
 void main(){
  // A malha e as coordenadas são as mesmas do primeiro ao último candle.
  vec2 uv=P.xy;
  vec2 g=uv+vec2(500.,338.);
  vec2 cell=abs(mod(g+36.,72.)-36.);
  vec2 aa=max(vec2(.001),fwidth(g));
  vec2 band=1.-smoothstep(vec2(.04),aa*.69+.24,cell);
  float grid=max(band.x,band.y);
  float d=length(uv-vec2(clamp((f-225.)*3.8-436.,-436.,425.),96.+48.*sin(.043*f)));
  float trace=exp(-d/180.);
  float dotgrid=1.-smoothstep(.18,1.29,length(cell));
  float wave=exp(-abs(length(uv-vec2(-387.,-128.))-(f-225.)*24.)*.038);
  float grain=fract(sin(dot(floor(uv*2.5),vec2(57.97,81.457)))*18147.34);
  vec3 ink=vec3(.0007,.0012,.0028)+vec3(.001,.002,.0036)*trace;
  ink+=vec3(.0027,.0056,.0091)*grid*(.46+.93*trace);
  ink+=vec3(.009,.022,.045)*dotgrid*(.57+trace);
  ink+=vec3(.002,.017,.037)*wave*(.56+dotgrid);
  ink+=grain*.0005;
  gl_FragColor=vec4(ink,alpha);
 }`})
 const floor=mesh(cell,new T.PlaneGeometry(1,1),gridMat,0,22,.6)
 gridMat.vertexShader=gridMat.vertexShader.replace('P=position;', 'P=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),1.);')
 floor.renderOrder=-9
 let bars=Array.from({length:20},(_,i)=>{
   let body=box(cell,17.3,34,15,1.52,green),wick=box(cell,2.05,1,2.05,0,green)
   let a=ctx(128,240);glow(a,64,120,62,119,'#ffffff')
   let halo=mesh(cell,new T.PlaneGeometry(52,1),flat(0x04ffa2,{map:tex(a),transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));halo.renderOrder=2
   return {body,wick,halo}
 })
 let head,focusAt
 function place(f,fl,u,k,c){
  let [x,y,s,p,t,r]=rail(f)
  if(k>0){
   cell.rotation.set(mix(u[4],t,k)*D,mix(u[3],p,k)*D,-mix(u[5],r,k)*D,'ZXY')
   let end=v(0,0,-fl/s).sub(v(x-500,1050-y,0).applyQuaternion(cell.quaternion))
   cell.position.lerp(end,k)
  }
  if(f>=470){
   let active=candle(19,f),head=v(active.x-500,1050-active.close,12).applyQuaternion(cell.quaternion).add(cell.position)
   let k=ss(470,532,f),tr=ss(474,540,f)
   cell.position.x-=head.x*k;cell.position.y+=((mix(688,1450,tr)-960)*head.z/fl-head.y)*k
  }
  let reveal=ss(461,509,f)
  c.save();c.globalAlpha=reveal;c.fillStyle=grad(c,0,0,0,H,'#1654bd','#277bdc','#9fdaff');c.fillRect(0,0,W,H);c.restore()
  const extend=ss(276,372,f)
  floor.scale.set(963+5720*extend*extend,640+6500*extend*extend,1)
  floor.visible=f<511;gridMat.uniforms.f.value=f;gridMat.uniforms.alpha.value=ss(226,242,f)*(1-reveal)
  for(let i=0;i<20;i++){
   let {x,open,close,bot,top,up,time,k}=candle(i,f),{body,wick,halo}=bars[i]
   body.visible=wick.visible=halo.visible=time>0
   if(!body.visible)continue
   const w=clamp(k,0,1.16),h=Math.max(3,Math.abs(close-open)),collapse=i===19?ss(508,538,f):0, shorten=collapse*(h-63),mid=1050-(open+close-shorten)/2
   body.position.set(x-500,mid,8.7);body.scale.set(w,(h-shorten)/34,w)
   wick.position.set(x-500,1050-(bot+top-shorten)/2,7);wick.scale.set(w,(bot-top-shorten)*w,w)
   body.material=wick.material=i===19?hero:up?green:red
   halo.position.set(x-500,mid,2.3);halo.scale.set(w,Math.min(h*1.3+22,280),1)
   halo.material.color.set(up?0x03ff9b:0xff2859);halo.material.opacity=.19*ss(0,5,time)*(1-ss(470,505,f))
  }
  const cursor=clamp((f-231)/interval,0,19),ix=Math.floor(cursor)
  head=candle(ix,f)
  const prev=candle(Math.max(0,ix-1),f),follow=ix===19?ss(0,5,head.time):ss(0,.78,cursor-ix)
  focusAt=v(mix(prev.x,head.x,follow)-500,1050-mix(prev.close,head.close,follow),14)
 }
 function effects(c,cam,f){
  if(f<232)return
  const p=cell.localToWorld(v(head.x-500,1050-head.close,12)).project(cam)
  let X=(1+p.x)*540,Y=(1-p.y)*960,charge=ss(443,473,f)

  c.save();c.globalCompositeOperation='lighter'
  const kick=1-ss(479,526,f)
  glow(c,X,Y,61,48,head.up?'#00fb79':'#ff3c72',(.16+.23*charge)*kick)
  glow(c,X,Y,193,3.5,'#c9ffe6',.72*charge*kick);glow(c,X,Y,6,42,'#a8eeff',.26*charge*kick)
  for(let i=0;i<263;i++){
   let b=450+rand(i+742)*76,dt=f-b,T=16+rand(i*11)*26;if(dt<=0||dt>T)continue
   let z=rand(i+8),vx=(rand(i+61)-.5)*57,vy=(rand(i*1.7)-.52)*38+(b-457)*.26
   let sx=X+vx*dt,sy=Y+vy*dt+dt*dt*.4,r=.65+z*3.3
   c.globalAlpha=(1-dt/T)*ss(450,469,b)*(1-ss(510,538,f))
   glow(c,sx,sy,3*r,3*r,i%3?'#02fa87':'#ff962e',.36)
   c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-vx*.77,sy-(vy+.8*dt)*1.2)
   c.strokeStyle=i%3?'#baffdd':'#ffd569';c.lineWidth=r;c.lineCap='round';c.stroke()
  }
  c.restore()
  if(f>482){
   for(let i=0;i<7;i++){
    let k=ss(480+i*6,541+i*5,f),w=730+983*k
    c.globalAlpha=k;c.drawImage(cloud[i%3],(i%2?1020:56)-w/2+((i%2)?1:-1)*140*k,184+rand(i+20)*1281+(k-.5)*1338-w/2,w,w/2)
   }
   c.globalAlpha=1
   let k=ss(512,540,f),w=1280+1830*k
   c.drawImage(cloud[0],540-w/2,(-1140+949*k)-w*.025,w,w*.5)
   c.fillStyle='rgba(232,242,255,'+ss(527,540,f)+')';c.fillRect(0,0,W,H)
   if(f>522){c.save();c.globalAlpha=ss(522,540,f)
    rect(c,X-21,Y,42,161,3,grad(c,X-21,Y,X+21,Y,'#005641','#0bd581','#0ff092','#029063'))
    rect(c,X-16,Y,3,156,1,'#a8ffdd');rect(c,X+10,Y,9,156,1,'#027f53');rect(c,X-18,Y,36,4,1,'#9bffe1')
    rect(c,X-2,Y-24,4,24,1,'#06c184');c.restore()}
  }
 }
 return {place,effects,focus:()=>-cell.localToWorld(focusAt).z}
}
