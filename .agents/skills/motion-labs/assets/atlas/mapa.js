import {T,v,mesh,group,flat,mat,oval,ss,mix,D,rand,glow,txt,TAU} from './base.js'
import {trajetoria,mola,relogio} from './movimento.js'
import {briefing as b} from './direcao.js'
import {finish} from './materia.js'
import {bot} from './mascote.js'
// Um trecho topográfico inventado. A linha está apoiada na superfície e
// continua no mesmo espaço quando a câmera cruza a moldura do aparelho.
const g=(v,s)=>Math.exp(-v*v/(s*s))
const hill=(x,y)=>g(x-185,382)*g(y-1050,510)*202+g(x+470,352)*g(y-521,388)*188+
 g(x-569,278)*g(y-140,292)*118+g(x+65,285)*g(y+405,378)*163
function hash(x,y){
 let h=Math.imul(x,1376312589)^Math.imul(y,1013904223)
 h=Math.imul(h^h>>>16,0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=ss(0,1,x-a),v=ss(0,1,y-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
function H(x,y){
 const a=hill(x,y)
 let X=(x-200)*.0042,Y=(y+305)*.0042,h=0,w=52
 for(let j=0;j<5;j++){
  h+=w*(.42-Math.abs(noise(X,Y)*2-1))
  const t=1.51*X-1.33*Y;Y=1.33*X+1.51*Y+17.1;X=t+12.8;w*=.50
 }
 return 18+Math.max(0,31+Math.sin(.008*x-y*.003)*19+(a+h*1.32)*.92)
}
const track=relogio([[225,0,0],[250,.065,.003],[279,.186,.006],[313,.414,.0065],[342,.576,.0051],[380,.859,.008],[402,1,0],[481,1,0]])
const way=trajetoria([[-.03,-267,-265],[0,-248,-221],[.13,44,-140],[.20,204,23],[.28,151,208],[.36,-131,252],[.46,-204,405],[.54,-179,557],[.64,84,607],[.71,242,679],[.81,228,821],[.89,-23,943],[1,78,1124],[1.05,132,1184]])
// A trilha acompanha a altitude média do trecho. O relevo de alta frequência
// continua no solo, sem transmitir sua rugosidade ao movimento da câmera.
const alt=Array.from({length:351},(_,j)=>H(...way(j/350)))
const smooth=alt.map((h,j)=>{
 let z=0,w=0
 for(let k=-20;k<=20;k++){
   const a=Math.exp(-k*k/58)
   z+=a*alt[Math.max(0,Math.min(350,j+k))];w+=a
 }
 return z/w+23
})
function point(p){
 const [x,y]=way(p)
 const i=Math.min(349,Math.floor(p*350));return v(x,y,mix(smooth[i],smooth[i+1],p*350-i))
}
// É a projeção da ponta do percurso que conduz o olhar entre os planos.
const view=trajetoria([[235,1.01,-21,-7,3,320,1210],[260,1.21,-27,-13,0,377,1130],
 [282,1.98,-34,-34,7,602,1123],[304,2.31,-18,-50,-8,694,1033],
 [329,2.54,26,-53,-18,459,987],[346,2.36,21,-48,-13,372,997],
 [373,2.23,-20,-44,11,671,999],[393,1.96,-18,-48,3,553,1103],
 [412,2.16,2,-43,-6,522,1254],[435,2.63,22,-39,-7,542,1272],
 [466,2.9,33,-44,1,547,1279],[488,3.11,39,-47,6,544,1293]])
function mountain(root,uni){
 const geo=new T.PlaneGeometry(5100,6900,372,498)
 const P=geo.attributes.position
 for(let j=0;j<P.count;j++){let x=P.getX(j),y=P.getY(j)+495;P.setXYZ(j,x,y,H(x,y))}
 geo.computeVertexNormals()
 return mesh(root,geo,new T.ShaderMaterial({uniforms:uni,
  vertexShader:`varying vec3 Q,N,V;void main(){Q=position;N=normal;V=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-V,1.);}`,
  fragmentShader:`varying vec3 Q,N,V;uniform float grow,extent;uniform vec3 leader,goal;
   float ink(float n){float a=abs(fract(n+.5)-.5);float d=max(.012,fwidth(n));return (1.-smoothstep(.003,d*1.13,a))*(1.-smoothstep(.18,.54,d));}
   void main(){
    vec2 b=abs(Q.xy)-vec2(379.,314.)-extent;
    if(length(max(b,0.))+min(max(b.x,b.y),0.)>64.)discard;
    vec3 n=normalize(N);
    float h=Q.z-18.,z=clamp(h*.0048,0.,1.);
    float side=smoothstep(-.65,.96,dot(n,normalize(vec3(-.52,.82,.41))));
    vec3 valley=vec3(.002,.009,.064),ridge=vec3(.006,.070,.56);
    vec3 c=mix(valley,ridge,.1+.86*z)*(.31+1.07*side);
    c+=vec3(.012,.18,.65)*pow(side,4.)*(.16+z*.74);
    c=mix(c,vec3(.27,.69,1.),smoothstep(189.,258.,h)*.7*side);
    float water=1.-smoothstep(0.,4.,h);
    float grain=fract(sin(dot(floor(Q.xy*1.83),vec2(34.7,91.28)))*3763.1);
    c=mix(c,vec3(.001,.009,.029)+.006*grain,water);
    float edge=(.28*ink(h/10.)+.80*ink(h/50.))*(1.-water);
    c+=vec3(.29,.62,1.)*edge*(.29+.38*z);
    c+=vec3(.1,.2,.58)*(ink(Q.x/157.)+ink(Q.y/157.))*.08;
    float a=distance(Q.xy,leader.xy),f=length(Q.xy-goal.xy);
    c+=vec3(.01,.48,.37)*exp(-a/49.)*grow;
    c+=vec3(.5,.14,.007)*exp(-f/95.);
    c*=1.-.84*exp(-f/40.);
    float haze=smoothstep(940.,2680.,V.z);
    c=mix(c,vec3(.015,.073,.44),haze*grow);
    c+=.005*(grain-.48);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
}
function ribbon(parent){
 const points=Array.from({length:351},(_,j)=>point(j/350))
 const curve=new T.CatmullRomCurve3(points,false,'catmullrom')
 curve.arcLengthDivisions=1400
 const lengths=curve.getLengths(1400)
 const fraction=k=>lengths[Math.round(k*1400)]/lengths[1400]
 const lines=[[8.9,0x006291],[7.7,b.rota],[3.21,0xfaffff]].map(([size,col],i)=>{
  const o=mesh(parent,new T.TubeGeometry(curve,512,size,10,false),flat(col),0,0,[-4,1,6][i])
  return o.geometry
 })
 return {lines,fraction,curve}
}
function marker(parent){
 const pin=group(parent),shape=new T.Shape()
 shape.moveTo(0,0);shape.bezierCurveTo(-9,0,-86,80,-86,137)
 shape.bezierCurveTo(-86,249,86,249,86,137);shape.bezierCurveTo(86,80,9,0,0,0)
 const hole=new T.Path();hole.absarc(0,137,59,0,TAU,true);shape.holes.push(hole)
 const metal=finish(0xe34a08,0xffcc3e,.75,.054,.004);metal.transparent=false
 const geo=new T.ExtrudeGeometry(shape,{bevelEnabled:true,depth:30,bevelThickness:7,bevelSize:6,bevelSegments:6,curveSegments:28})
 geo.translate(0,0,-15);mesh(pin,geo,metal)
 const core=bot(pin,0,true);core.o.position.set(0,137,8);core.o.scale.setScalar(102)
 const ring=mesh(pin,new T.TorusGeometry(56,2.05,12,112),flat(0xfff2af),0,137,22)
 return {pin,core}
}
export function relevo(cell){
 const root=group(cell),goal=point(1),uni={extent:{value:0},grow:{value:0},leader:{value:point(0)},goal:{value:goal}}
 const map=mountain(root,uni),path=ribbon(root),peak=group(root)
 const pulse=mesh(root,new T.TorusGeometry(13,2.5,10,60),flat(0xc6fffe))
 oval(peak,17,17,17,mat(0xc3ffff,{emissive:0x059486,roughness:.17}))
 mesh(peak,new T.TorusGeometry(21,3.87,12,64),flat(b.rota))
 const {pin,core}=marker(root)
 const ripples=[0,1,2].map(j=>mesh(root,new T.TorusGeometry(1,.015,10,104),flat(j?0x41fff1:0xffc333,{transparent:true,opacity:0})))
 const stops=[.11,.31,.55,.74,.88].map(k=>{
   const a=group(root);a.position.copy(point(k));oval(a,12,12,12,flat(0xfdfaff));mesh(a,new T.TorusGeometry(17,3,8,42),flat(b.rota));return a
 })
 let focus=3000,tipOnLine=v()
 function place(f,fl,k){
   root.visible=f>226
   if(!root.visible)return
   const t=track(f),leader=point(t),open=ss(226,244,f)
   uni.extent.value=3200*ss(262,321,f)
   uni.grow.value=ss(243,284,f)
   uni.leader.value=leader
   root.position.set(0,-52,2);root.scale.set(1,1,.025+.975*ss(249,294,f))
   root.scale.x=root.scale.y=.001+.999*open
   peak.position.copy(leader);peak.scale.setScalar(1-ss(398,411,f));pulse.position.copy(leader)
   pulse.scale.setScalar(1.13+.52*Math.sin(.199*f))
   const segments=Math.floor(path.fraction(t)*512)
   path.lines.forEach(geo=>geo.setDrawRange(0,60*segments))
   tipOnLine=path.curve.getPointAt(segments/512)
   stops.forEach((a,j)=>a.scale.setScalar(Math.max(.001,mola((t-[.11,.31,.55,.74,.88][j])*117,.37,.17))))
   const [s,yaw,pitch,roll,x,y]=view(f)
   const center=leader.clone().multiply(root.scale).add(root.position)
   const Q=new T.Quaternion().setFromEuler(new T.Euler(pitch*D,yaw*D,-roll*D,'ZXY'))
   const destination=v((x-540)/s,(960-y)/s,-fl/s).sub(center.clone().applyQuaternion(Q))
   cell.position.lerp(destination,k);cell.quaternion.slerp(Q,k)
   pin.position.copy(goal);pin.position.z+=12+7*Math.sin((f-414)*.093)
   pin.quaternion.copy(cell.quaternion).invert()
   pin.rotateY(-.51+.71*ss(394,443,f)-.39*ss(445,495,f))
   pin.rotateZ(.12*Math.sin(.184*(f-401))*Math.exp(-Math.max(0,f-402)*.075))
   const a=Math.max(0,mola(f-398,.204,.125))
   pin.scale.set(a,a*(1+.19*(1-ss(398,412,f))),a)
   pin.visible=f>398
   core.wink(Math.max(0,f-387),ss(441,447,f)-ss(451,456,f))
   for(const [j,o]of ripples.entries()){
    const p=ss(400+5*j,450+7*j,f);o.visible=p>0&&p<1;o.position.copy(goal);o.position.z+=8
    o.scale.setScalar(18+225*p);o.material.opacity=.83*(1-p)**1.4
   }
   focus=-cell.localToWorld(center).z-ss(396,416,f)*44
 }
 function effects(c,cam,f){
   window.labsRota=null
   if(f<229)return
   const p=peak.getWorldPosition(v()).project(cam),x=(1+p.x)*540,y=(1-p.y)*960
   if(f>=240&&f<=401){
    const q=root.localToWorld(tipOnLine.clone()).project(cam)
    const erro=Math.hypot(x-(1+q.x)*540,y-(1-q.y)*960)
    window.labsRota={f,x,y,erro}
   }
   c.save();c.globalCompositeOperation='screen'
   glow(c,x,y,84,87,b.rota,(1-ss(405,430,f))*.48)
   if(f>400){
     for(let j=0;j<55;j++){
       const h=(f-400-10*rand(j+432))/(28+28*rand(j))
       if(h<0||h>1)continue
       const r=(165+340*rand(j*3+78))*Math.sqrt(h)
       let a=j*2.39;c.globalAlpha=Math.sin(h*Math.PI)*.80
       let u=x+r*Math.cos(a),w=y+r*.3*Math.sin(a)-4*h*(1-h)*(64+530*rand(j+97))
       c.fillStyle=j%3?'#95faff':'#ffd678';c.fillRect(u,w,5,6+j%8)
     }
   }
   c.restore()
   if(f<411)return
   c.save();c.textAlign='center'
   const K=ss(411,434,f)
   c.globalAlpha=K;c.shadowColor='#021246';c.shadowBlur=25
   txt(c,b.selo,540,297+54*(1-K),50,650,'#bdf7ff','center')
   const s=b.destino;c.font='800 146px Display';c.letterSpacing='-4.38px'
   const size=Math.min(146,146*920/c.measureText(s).width)
   c.font='800 '+size+'px Display';c.letterSpacing=(-.03*size)+'px'
   let dx=540-c.measureText(s).width*.5
   for(let j=0;j<s.length;j++){
     const u=f-418-j*1.35
     c.globalAlpha=ss(0,9,u)
     txt(c,s[j],dx+c.measureText(s.substring(0,j)).width,456+114*(1-mola(u,.255,.16)),size,800,'#ffffff')
   }
   c.restore()
 }
 return {place,effects,focus:()=>focus}
}
