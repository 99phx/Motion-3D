import {coat,greenCandle} from './esmalte.js'
import {edges} from './ceu.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
import {bounce} from './agentes.js'
// Os objetos que nascem na tela continuam no mesmo espaço do gráfico.
const rail=spline([[258,340,1022,1,-54,-9,5],[286,235,1039,1.68,-56,-17,3],[312,311,1015,2.88,-56,-24,-12],[334,395,936,3.43,-46,-31,-25],[345,447,881,3.65,-48,-30,-24],[359,505,893,4.07,-54,-28,-19],[376,573,912,4.39,-57,-22,-14],[389,642,862,3.6,-59,-19,-13],[406,698,847,3.9,-48,-39,-16],[430,793,871,4.76,-29,-45,-28],[448,848,799,4.35,-21,-40,-24],[470,885,758,4.13,-2,-21,-4],[484,909,599,4.13,15,-12,10],[497,916,335,3.66,22,-6,6],[511,917,-28,3.03,17,1,-5],[524,918,-506,2.92,5,2,-4],[542,920,-1197,2.58,0,0,1],[551,920,-1493,2.04,0,0,1]])
const rows=[1160,1118,1036,1080,1056,1102,1035,995,1014,951,906,966,1012,1035,980,900,854,896,868,940,952,870,806,841,812,875,911,850,871,808]
function candle(i,f){
 let time=f-231-i*7.4,open=rows[i],close=rows[i+1],k=Math.max(0,bounce(time,.366,.133))
 let x=72+i*29.2
 if(i===29){
  close=808-61*k-41*bounce(f-465,.3,.14)-ss(464,504,f)*421-ss(491,562,f)*2240
  close+=9*Math.sin(f*.4)*(1-ss(460,480,f))
 }else close=mix(open,close,k)+6*Math.sin(.39*f+i)*Math.sin(Math.PI*ss(6,31,time))
 let wick=mix(13+rand(i)*23,9.8,i===29?ss(481,529,f):0)
 return {x,open,close,top:Math.min(open,close)-wick,bot:Math.max(open,close)+11+rand(i+100)*22,up:open>close,k,time}
}
export async function chart(rd,cell){
 const cloud=await Promise.all([0,1,2,3,4,5].map(i=>img('nuvem'+i+'.png')))
 const green=finish(0x007955,0x16ff87,.43,.049,.049),red=finish(0xb81341,0xff5842,.46,.05,.041),hero=greenCandle()
 coat(green);coat(red)
 const rise=spline([[465,665,663],[480,619,552],[493,513,535],[504,453,675],[517,472,932],[529,545,1234],[542,541,1330],[554,487,1209]])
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
  float skyY=gl_FragCoord.y/1920.;
  float k=clamp((f-459.)/45.,0.,1.);
  float sweep=smoothstep(.03,.98,1.76*k-.73*(1.-skyY)+.055*sin(gl_FragCoord.x*.006+1.9*skyY)*k*(1.-k));
  gl_FragColor=vec4(ink+vec3(.0,.022,.19)*sin(3.14159*sweep),alpha*(1.-sweep));
 }`})
 const floor=mesh(cell,new T.PlaneGeometry(1,1),gridMat,0,22,.6)
 gridMat.vertexShader=gridMat.vertexShader.replace('P=position;', 'P=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),1.);')
 floor.renderOrder=-9
 let bars=Array.from({length:30},(_,i)=>{
   let body=box(cell,17.3,34,15,1.52,green),wick=box(cell,2.05,1,2.05,0,green)
   let a=ctx(128,240);glow(a,64,120,62,119,'#ffffff')
   let halo=mesh(cell,new T.PlaneGeometry(52,1),flat(0x04ffa2,{map:tex(a),transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));halo.renderOrder=2
   return {body,wick,halo}
 })
 let head,focusAt
 function place(f,fl,u,k,c){
  let [x,y,s,p,t,r]=rail(f)
  // Os dois espaços compartilham a seção, as normais e a projeção
  // do corpo no instante em que o gráfico passa para a câmera do voo.
  const seat=ss(511,540,f),scale=.93*44.9/17.3,d=f-540
  s=mix(s,fl/(fl/scale+8.7),seat);p*=1-seat;t*=1-seat;r*=1-seat
  if(k>0){
   cell.rotation.set(mix(u[4],t,k)*D,mix(u[3],p,k)*D,-mix(u[5],r,k)*D,'ZXY')
   let end=v(0,0,-fl/s).sub(v(x-500,1050-y,0).applyQuaternion(cell.quaternion))
   cell.position.lerp(end,k)
  }
  if(f>=470){
   let active=candle(29,f),head=v(active.x-500,1050-active.close,mix(12,8.7,seat)).applyQuaternion(cell.quaternion).add(cell.position)
   // O último plano da lente de 11 mm tem a mesma seção da vela aérea.
   const k=ss(470,504,f)
   let [xTip,yTip]=rise(f)
   xTip=mix(xTip,540-.14*d*d,seat);yTip=mix(yTip,1310-.35*d*d,seat)
   cell.position.x+=((540-xTip)*head.z/fl-head.x)*k
   cell.position.y+=((yTip-960)*head.z/fl-head.y)*k
  }
  const extend=ss(276,372,f)
  floor.scale.set(963+5720*extend*extend,640+6500*extend*extend,1)
  floor.visible=f<505;gridMat.uniforms.f.value=f;gridMat.uniforms.alpha.value=ss(226,242,f)
  for(let i=0;i<30;i++){
   let {x,open,close,bot,top,up,time,k}=candle(i,f),{body,wick,halo}=bars[i]
   body.visible=wick.visible=halo.visible=time>0
   if(!body.visible)continue
   const w=clamp(k,0,1.16),h=Math.max(3,Math.abs(close-open))
   const lift=11.47-8.73*ss(458,496,462+d*234/196)
   const height=(lift+.009*d*d)*44.9/scale
   const shorten=i===29?ss(500,531,f)*Math.max(0,h-height):0
   const mid=1050-(open+close-shorten)/2
   body.position.set(x-500,mid,8.7);body.scale.set(w,(h-shorten)/34,w)
   const lower=mix(bot,open,i===29?seat:0)-shorten
   wick.position.set(x-500,1050-(lower+top)/2,7+1.7*seat);wick.scale.set(w*(1-.125*seat),(lower-top)*w,w*(1+.1*seat))
   body.material=wick.material=i===29?hero:up?green:red
   halo.position.set(x-500,mid,2.3);halo.scale.set(w,Math.min(h*1.3+22,280),1)
   halo.material.color.set(up?0x03ff9b:0xff2859);halo.material.opacity=.19*ss(0,5,time)*(1-ss(470,505,f))
  }
  const cursor=clamp((f-231)/7.4,0,29),ix=Math.floor(cursor)
  head=candle(ix,f)
  const prev=candle(Math.max(0,ix-1),f),follow=ix===29?ss(0,5,head.time):ss(0,.78,cursor-ix)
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
  edges(c,cloud,f)
 }
 return {place,effects,focus:()=>-cell.localToWorld(focusAt).z}
}
