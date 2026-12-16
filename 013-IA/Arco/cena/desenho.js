import {T,vec,grp,plane,mesh,lathe,ring,arcBrand,box,pen,paint,spot,paper,face,lettering,pi,rad,tau,mix,ease,mola,pulso,trajetoria,stage} from './estudio.js'
const z0=-4
const vtx=`
 varying vec3 P;varying vec2 U;
 void main(){P=(modelMatrix*vec4(position,1.)).xyz;U=uv;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`
function folha(g){
 let sh=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{progress:stage.scan,opacity:{value:1},click:{value:-1},level:{value:0}},vertexShader:vtx,fragmentShader:`
 varying vec3 P;varying vec2 U;
 uniform float progress,opacity,click,level;
 void main(){
  vec2 xy=P.xy;
  float r=length(xy*vec2(.187,.110));
  float d=length(fract(xy/.33+.5)-.5)*.33;
  float dotty=1.-smoothstep(.010,.012+fwidth(d),d);
  vec3 color=mix(vec3(.98,.983,.985),vec3(.81,.855,.94),smoothstep(.34,1.47,r));
  color+=.054*cos(2.1*U.x+2.8*U.y);
  color=mix(color,vec3(.23,.37,.72),dotty*.54);
  float rr=length(xy-vec2(1.68,-4.91));
  float band=1.-smoothstep(.01,.58,abs(rr-click));
  float v=P.y+P.x*.18-progress;
  color=mix(color,vec3(.20,.85,1.),band*.35);
  color=mix(color,vec3(.08,.28,1.),(1.-smoothstep(.01,.6,abs(v)))*.60*level);
  color+=.58*vec3(.63,.92,1.)*level*(1.-smoothstep(.0,.16,abs(v)));
  gl_FragColor=vec4(color,opacity*(1.-smoothstep(.02,.99,abs(v))*.18*level));
  #include <colorspace_fragment>
 }`})
 let page=plane(g,47,47,sh,0,0,0);page.renderOrder=-14;return sh.uniforms
}
export function logotipo(c,x,y,w,color){
 c.save();c.translate(x,y);c.scale(w,w);c.lineWidth=.17;c.strokeStyle=color;c.lineCap='round'
 for(let r of [.49,.225]){
  c.beginPath();c.moveTo(-r,.30);c.lineTo(-r,.09);c.arc(0,.09,r,pi,tau);c.lineTo(r,.30);c.stroke()
 }
 c.restore()
}
function familiar(g){
 let c=paper(1700,222)
 logotipo(c,86,117,128,'#1941f3')
 lettering(c,'arco',145,192,107,'#09173a',800,-.013,'left')
 c.fillStyle='#dce5ff';c.beginPath();c.roundRect(524,60,109,92,30);c.fill()
 lettering(c,'IA',59,579,110,'#1942ef',700,-.04)
 function arrow(x,s,v){
  c.save();c.translate(x,103);c.scale(s,1);c.lineWidth=10;c.lineJoin='round';c.lineCap='round';c.strokeStyle=v;c.beginPath()
  c.moveTo(-13,-36);c.lineTo(-43,-5);c.lineTo(-14,23);c.moveTo(-43,-5);c.bezierCurveTo(4,-6,44,-10,44,44);c.stroke();c.restore()
 }
 arrow(1424,1,'#102044');arrow(1632,-1,'#9da7bf')
 let o=face(g,c,6.92,0,5.10,.022);o.renderOrder=-2;return o
}
function button(g){
 const root=grp(g,0,-4.91,.107)
 let col=pen('#1541f8',.08,.38),base=pen('#061eaa',.26,.28)
 let w=4.56,h=1.175,r=h/2-.05
 function oval(m,z,s){
  let tr=new T.Shape()
  tr.moveTo(-w/2+h/2,-r);tr.lineTo(w/2-h/2,-r);tr.absarc(w/2-h/2,0,r,-pi/2,pi/2)
  tr.lineTo(-w/2+h/2,r);tr.absarc(-w/2+h/2,0,r,pi/2,pi*1.5)
  let o=mesh(root,new T.ExtrudeGeometry(tr,{steps:1,depth:.045,bevelEnabled:true,bevelSize:.050,bevelThickness:.045,curveSegments:36,bevelSegments:8}),m,0,0,z);o.scale.set(s,s,1)
 }
 oval(base,-.036,.993);oval(col,.016,1)
 let c=paper(1300,330)
 lettering(c,'Gerar em 3D',131,525,170,'#ffffff',650,-.028)
 c.beginPath();c.arc(1129,165,121,0,tau);c.fillStyle='white';c.fill()
 c.strokeStyle='#1439f5';c.lineWidth=17;c.lineCap='round';c.lineJoin='round';c.beginPath()
 c.moveTo(1129,212);c.lineTo(1129,113);c.moveTo(1079,160);c.lineTo(1129,109);c.lineTo(1179,160);c.stroke()
 let text=face(root,c,4.56,0,0,.111);text.renderOrder=1
 let dark=spot(g,6.75,1.99,0,-5.081,.02,'#1536b0',.43),short=spot(g,5.55,1.42,0,-4.992,.027,'#001140',.54)
 const aim=vec(1.68,0,.111)
 return f=>{
  let k=ease(64,85,f),bump=.5*(mola(f-62,.20,.131)-k)
  root.scale.setScalar((.80+.2*k+.24*bump)*(1-ease(146,165,f))+.0001)
  root.position.z=.107-.084*pulso(f,130,134,141)+.019*pulso(f,141,146,156)
  root.position.y=-4.91-4*(1-k)-3.92*ease(148,167,f)
  root.visible=f<170&&f>60
  dark.position.y=root.position.y-.167;short.position.y=root.position.y-.089;dark.material.opacity=.43*k*(1-ease(149,164,f));short.material.opacity=.52*k*(1-ease(149,164,f))
  col.uniforms.pulse.value=1.2*pulso(f,130,136,153)
  col.uniforms.A.value.set('#1541f8').lerp(new T.Color('#049eff'),pulso(f,130,135,156))
  col.uniforms.B.value.copy(col.uniforms.A.value)
  return aim.clone().multiplyScalar(root.scale.x).add(root.position)
 }
}
function caneta(g){
 let tip=grp(g)
 let ceramic=pen('#f6f7fa',.08,.23),m=pen('#cccdd5',.91,.13),dark=pen('#10162e',.25,.3),cobalt=pen('#143af5',.15,.24),c2=pen('#171dc7',.3,.16),matte=pen('#e8edf6',.46,.34,0,.14)
 mesh(tip,new T.SphereGeometry(.039,32,20),dark,0,0,.039)
 lathe(tip,m,[[.018,.016],[.042,.033],[.056,.087],[.058,.142],[.059,.15],[.093,.165],[.098,.211],[.085,.223]])
 lathe(tip,c2,[[.051,.103],[.076,.112],[.126,.249],[.157,.318],[.16,.35],[.13,.381]])
 lathe(tip,ceramic,[[.09,.208],[.114,.209],[.166,.316],[.241,.515],[.28,.656],[.296,.747],[.30,.83],[.299,1.1],[.26,1.142]])
 ring(tip,dark,.297,.007,.817)
 lathe(tip,m,[[.288,.944],[.301,.964],[.309,.986],[.309,1.28],[.303,1.314],[.28,1.316]])
 ring(tip,c2,.308,.011,1.038)
 for(let i=0;i<4;i++)ring(tip,matte,.306,.007,1.166+i*.034)
 lathe(tip,cobalt,[[.26,1.266],[.308,1.278],[.319,1.318],[.319,2.52],[.309,2.539],[.302,2.558]])
 for(let i=0;i<23;i++)ring(tip,c2,.318,.005,1.354+i*.044)
 lathe(tip,m,[[.304,2.49],[.319,2.505],[.319,2.562],[.309,2.572]])
 lathe(tip,ceramic,[[.276,2.531],[.318,2.556],[.318,8.4],[.315,8.431],[.308,8.46],[.30,8.481],[.285,8.501],[.247,8.53],[.192,8.54],[0,8.54]])
 box(tip,matte,.144,.028,.65,.014,0,-.314,3.27)
 ring(tip,cobalt,.317,.017,8.232)
 let cast=[]
 for(let i=0;i<8;i++){
  let w=.18+.235*i
  let m=spot(g,w,w*1.4,0,0,.031+i*.0003,'#051442',.45)
  m.renderOrder=0;cast.push(m)
 }
 return (f,p)=>{
  let angle=vec(.56+.08*Math.sin(f*.063)+.13*ease(80,114,f),.78+.12*Math.sin(f*.044),.72+.22*Math.sin(f*.041))
  angle.normalize()
  tip.position.copy(p);tip.quaternion.setFromUnitVectors(vec(0,0,1),angle)
  tip.visible=f<=165
  cast.forEach((o,i)=>{
   let a=i*.21
   o.position.x=p.x+(angle.x+.22)*a+.12*p.z;o.position.y=p.y+(angle.y-.42)*a-.12*p.z
   let s=1+Math.min(2,p.z)*.65
   o.scale.x=s;o.scale.y=1.4*s
   o.material.opacity=(i===0?.82:.27/(1+.16*i))*Math.exp(-3*p.z)*(1-ease(141,158,f))
  })
 }
}
const headPt=(q,r=2.993)=>vec(Math.sin(q)*r,.35+Math.cos(q)*r,.022)
const earPt=(q,s=1,x=0,rx=1.16,h=1.542)=>{
 let dx=x+rx*Math.sin(q),dy=Math.cos(q)*h
 return vec((2.27+dx*.981+dy*.192)*s,-1.85+dy*.981-dx*.192,.022)
}
const angle=f=>mix(-1.666,1.58,Math.max(0,Math.min(1,(f+5)/62)))
const cupAngle=f=>mix(.217,.217+tau,Math.max(0,Math.min(1,(f-61)/34)))
function tinta(g){
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms:{scan:stage.scan,f:{value:0}},vertexShader:`
  attribute float stamp;attribute vec3 ink;varying vec3 P,I;varying float q;
  void main(){
   P=position;I=ink;q=stamp;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,fragmentShader:`
  uniform float scan,f;varying vec3 P,I;varying float q;
  void main(){
   if(q>f||P.y+.18*P.x<scan-.014)discard;
   gl_FragColor=vec4(I,1.);
   #include <colorspace_fragment>
  }`})
 const a=[],k=[],h=[],i=[]
 const color='#103ee7',light='#6589eb',pale='#98adf1'
 function path(fn,start,end,r,ink=color,n=120,b=.45){
  let c=new T.Color(ink)
  for(let j=0;j<=n;j++){
   let u=j/n,q=fn(u),l=fn(u-.001),m=fn(u+.001),v=m.sub(l).normalize()
   const off=.009*b*(Math.sin(51*u+j*.017)+Math.cos(34*u)),w=r*(1+.096*Math.sin(17*u)+.066*b*Math.cos(56*u))
   const x=a.length/3
   for(let s of [-1,1]){
    a.push(q.x-v.y*(s*w+off),q.y+v.x*(s*w+off),.025)
    k.push(c.r,c.g,c.b);h.push(mix(start,end,u))
   }
   if(j)i.push(x-2,x-1,x,x,x-1,x+1)
  }
 }
 function stroke(x,y,u,v,start,end,r,ink=color){path(q=>vec(mix(x,u,q),mix(y,v,q)),start,end,r,ink,22,.42)}
 path(q=>headPt(mix(-1.666,1.58,q)),-5,57,.042,color,301)
 path(q=>headPt(mix(-1.59,1.54,q),2.652),3,61,.032,color)
 path(q=>headPt(mix(-1.1,1.1,q),2.446),19,61,.029,color)
 path(q=>headPt(mix(-1.34,1.32,q),2.735),15,60,.011,light)
 path(q=>headPt(mix(-1.76,1.64,q),3.083),4,61,.012,light,134,1.95)
 for(let s of [-1,1]){
  let start=s===1?61:31
  for(let r of [2.76,2.94])stroke(s*r,.42,s*(r-.06),-.52,start-3,start+3,.026)
  for(let y of [.31,.47,-.30])stroke(s*2.61,y,s*3.03,y,start-1,start+5,.023)
  path(q=>earPt(.217+q*tau,s),start,start+(s===1?34:31),.044)
  path(q=>earPt(.217+q*tau,s,.085,1.195,1.601),start+5,start+34,.012,light,121,1.5)
  path(q=>earPt(q*tau,s,-.658,.505,1.534),start+4,start+31,.022)
  path(q=>earPt(q*tau,s,-.764,.24,1.09),start+9,start+34,.019,light)
  path(q=>earPt(q*tau,s,.865,.312,1.14),start+9,start+37,.026)
  for(let j=0;j<9;j++){
   let y=-.455-j*.105
   path(q=>earPt(0,s,-.82+.36*q,0,y+.2*q),start+17+j*.74,start+20+j*.74,.010,light,12)
  }
  for(let j=0;j<4;j++)path(q=>earPt(0,s,.81+.13*q,0,.43-j*.115),start+22+j,start+23+j,.018)
  stroke(s*3.10,.74,s*3.10,-2.56,start+12,start+29,.006,pale)
 }
 stroke(-3.67,-3.505,3.64,-3.505,69,94,.008,pale)
 stroke(.015,3.83,.015,2.02,28,36,.007,pale)
 stroke(-1.38,3.57,1.92,3.57,25,37,.006,pale)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 geo.setAttribute('ink',new T.Float32BufferAttribute(k,3))
 geo.setAttribute('stamp',new T.Float32BufferAttribute(h,1))
 geo.setIndex(i);mat.side=T.DoubleSide
 mesh(g,geo,mat).renderOrder=-3
 return f=>mat.uniforms.f.value=f
}
export function draw(sc,cam){
 let g=grp(sc,0,0,z0),fol=folha(g),top=familiar(g),pen=caneta(g),btn=button(g),ink=tinta(g)
 const track=trajetoria([
   [0,4.4,-.19,-.35,-.22,1],[13,5.35,-.10,-.32,-.19,.97],[28,8.78,.08,-.16,-.10,.64],
   [43,17.9,.135,-.026,.123,.155],[65,24.3,.042,-.056,.065,.0],[91,24.35,-.025,-.02,-.023,0],
   [110,22,-.08,-.15,-.098,0],[128,15.8,-.122,-.22,-.124,0],[135,15.1,-.107,-.165,-.091,0],
   [147,20.5,-.053,-.078,-.058,0],[166,24,0,0,0,0],[194,24,0,0,0,0]])
 const penAir=trajetoria([[95,2.84,-.39,.03],[97,3.02,-.401,.10],[102,2.67,-.631,.91],[109,2.296,-1.51,1.64],[117,1.87,-3.42,1.71],[128,1.90,-4.856,.52],[130,1.68,-4.91,.218]])
 return (f,eye)=>{
  g.visible=f<211
  if(!g.visible)return
  fol.opacity.value=1-ease(164,205,f);fol.click.value=mix(-1.52,12,ease(127,169,f));fol.level.value=pulso(f,129,144,204)
  top.material.opacity=1-ease(142,162,f);ink(f)
  let target=btn(f),tip=headPt(angle(f))
  if(f>=57&&f<61)tip.lerp(earPt(.217),ease(57,61,f))
  if(f>=61)tip=earPt(cupAngle(f))
  if(f>95)tip.lerp(vec(...penAir(f)),ease(95,98,f))
  if(f>127&&f<130)tip.lerp(target,ease(127,130,f)*.14)
  if(f>=130)tip=target.clone()
  if(f>137)tip.add(vec(.017,.022,.023).multiplyScalar((f-137)**2))
  pen(f,tip)
  let [d,h,v,z,k]=track(f)
  let center=tip.clone().multiplyScalar(k).add(vec(.19*k,.073*k-3.37*pulso(f,98,132,167),0))
  center.z=z0+Math.max(0,center.z)
  h+=(.011*Math.sin(f*.034));v+=.007*Math.sin(f*.047)
  const cp=center.clone().add(vec(h*d,v*d,d))
  cam.position.copy(cp);cam.lookAt(center);cam.rotateZ(z)
  let q=ease(145,181,f)
  cam.position.lerp(vec(0,0,eye),q);cam.quaternion.slerp(new T.Quaternion(),q);cam.updateMatrixWorld()
  window.lastTouch={f,point:tip.toArray(),button:target.toArray(),gap:+tip.distanceTo(target).toFixed(6)}
  return d*Math.sqrt(1+h*h+v*v)
 }
}
