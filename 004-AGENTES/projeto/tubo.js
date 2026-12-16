import {T,ctx,tex,glow,clamp,ss,mix,spline,TAU,D,W,H,flat,mat,sun,group,comp,lens,rand,v,mesh} from './base.js'
import {bot} from './agentes.js'
import {sign,symbols,claude,thumbmaps} from './acervo.js'
import {monitor} from './monitores.js'
const X=d=>1.71*Math.sin(d*.064)*ss(8,29,d),Y=d=>1.02*Math.sin(d*.091+.85)*ss(7,28,d)
const arc=(a,r,d)=>[X(d)+r*Math.sin(a),Y(d)-r*Math.cos(a),-d]
function shell(root,A,Z,span,length,r,m){
 const g=new T.PlaneGeometry(1,1,38,15),{position:p,uv}=g.attributes
 for(let i=0;i<p.count;i++){
   const u=uv.getX(i)-.5,w=uv.getY(i)-.5,d=Z+length*w
   p.setXYZ(i,...arc(A+u*span+w*.096,r-.49*w+.19*Math.sin(w*Math.PI*2),d))
 }
 g.computeVertexNormals();g.computeBoundingSphere()
 return mesh(root,g,m)
}
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,16/9,.12,180);lens(cam,18)
 const [maps,icons]=await Promise.all([thumbmaps(),symbols()])
 sc.fog=new T.FogExp2(0x020d3f,.030)
 sc.add(new T.HemisphereLight(0x88aaff,0x01104c,1.57));sun(sc,0xbecbff,2.42,-5,5,1);sun(sc,0x2c6fff,2.8,5,1,5)
 const pal=[0x195aff,0x9bdfff,0x1a41ec,0x458bff,0xf3f9ff]
 const neons=pal.map(color=>flat(color,{side:T.DoubleSide}))
 const order=maps.map((_,i)=>i);[order[42],order[49]]=[49,42]
 const surfaces=[]
 for(let k=0;k<10;k++){
  let z=15+8.7*k
  for(let j=0;j<5;j++){
   const i=order[5*k+j],a=TAU*j/5+.177*k+.2*Math.sin(k*.93)
   const m=monitor(maps[i],i)
   const screen=shell(sc,a,z,1.146,7.19,6.68,m)
   screen.userData.marca=maps[i].name;surfaces.push({m,z,k,j})
  }
 }
 // Frisos e silhuetas dos anéis são geometria 3D. A faixa de emissão
 // também segue o eixo do tubo e respeita a profundidade dos agentes.
 const steel=mat(0x061449,{metalness:.48,roughness:.28}),silver=mat(0x3066aa,{metalness:.4,roughness:.24})
 const rings=[]
 function ring(d,r,idx){
  const frame=group(sc,X(d),Y(d),-d)
  for(let [rad,w,m,shift] of [[r+.14,.204,steel,-.17],[r+.18,.036,silver,.014],[r+.02,.103,neons[0],.038],[r,.037,neons[1],.137],[r-.124,.024,neons[2],-.16]]){
    mesh(frame,new T.TorusGeometry(rad,w,9,128),m,0,0,shift)
  }
  let g=new T.RingGeometry(r-1.22,r+1.22,120)
  let h=mesh(frame,g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{rad:{value:r}},vertexShader:`
    varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
    varying vec3 P;uniform float rad;
    void main(){float a=abs(length(P.xy)-rad);
    gl_FragColor=vec4(.025,.18,1.,.58*exp(-a*4.2)+.26*exp(-a*14.));}
  `}),0,0,.238)
  rings.push({d,frame})
 }
 ring(10.55,5.55,0);ring(13.1,5.42,1);ring(16.39,5.41,2)
 for(let i=1;i<17;i++)ring(10.55+8.7*i,5.73+.24*Math.sin(i*1.9),i)
 const lines=[]
 for(let k=0;k<164;k++){
  const r=3.7+1.91*rand(313+k),a=k*2.399
  let geo=new T.CylinderGeometry(.002,.014,.27+rand(k)*2.26,4)
  let o=mesh(sc,geo,neons[k%5]);o.rotation.x=D*90
  lines.push({o,r,a})
 }
 const signs=[]
 for(let k=0;k<18;k++){
  let z=13+k*4.75,a=(k%2?1:-1)*Math.PI/2+.56*Math.sin(k*1.7+.23),o=group(sc,...arc(a,3.17,z))
  const b=k===0?await claude(o):sign(o,icons[k],k)
  b.scale.setScalar(k===0?2.29:1.43);o.rotation.y=(k%2?-1:1)*.45
  signs.push({o,b,k,z})
 }
 let scout=bot(sc,1),spark=bot(sc,4)
 const rail=spline([[1127,-8,0],[1140,0,0],[1166,12,-26],[1196,21,-4],[1227,29,34],[1261,40,-8],[1298,51,-32],[1331,61.5,7],[1362,73.7,33],[1385,85.7,9],[1409,109,-22],[1435,142,-51]])
 const bg=ctx(W,H);bg.fillStyle='#020720';bg.fillRect(0,0,W,H)
 glow(bg,960,540,960,720,'#124bff',.51)
 const vignette=ctx(W,H)
 const shade=vignette.createRadialGradient(960,540,370,960,540,1135)
 shade.addColorStop(0,"#00061900");shade.addColorStop(1,"#00051abc")
 vignette.fillStyle=shade;vignette.fillRect(0,0,W,H)
 const drift=spline([[1140,18,-1,0],[1152,7.3,-.4,-.3],[1172,4.36,1.24,.49],[1198,3.47,-.46,.53],[1221,4.73,-1.43,-.17],[1247,3.64,.55,-.55],[1266,5.63,1.01,.45],[1284,8.35,.02,.07],[1302,25,-.42,.12],[1340,64,0,0]])
 return (c,f)=>{
   const [raw,roll]=rail(f),t=f-1140,entry=ss(1140,1160,f),z=mix(.97*(f-1139),raw,ss(1140,1156,f))
   cam.position.set(X(z)+.32*Math.sin(t*.073)*entry,Y(z)-.24*Math.cos(t*.083)*entry,-z)
   cam.lookAt(X(z+15)*entry,Y(z+15)*entry,-z-15);cam.rotateZ(D*roll)
   c.drawImage(bg.canvas,0,0)
   for(let {m,z:d,k,j} of surfaces){
     let brightness=(.265+.83*ss(1227,1296,f))*(1-ss(13,32,d-z))*(.29+.71*ss(2,10,d-z))
     m.uniforms.level.value=brightness*entry*(.57+.27*Math.sin(k*4.34+j*1.26+t*.051))
     m.uniforms.time.value=t
   }
   for(let {o,r,a} of lines){
     const d=z+((a*59-t*.214+180)%42)
     o.position.set(...arc(a,r,d));o.visible=t>3
     o.rotation.z=-.05
   }
   for(let {o,b,k,z:d} of signs){
     b.rotation.z=roll*D*.42+.17*Math.sin(t*.081+k);b.rotation.y=.24*Math.sin(k+t*.067)
     b.scale.setScalar((k===0?2.35:1.51)*ss(0,13,t)*(1-ss(10,26,d-z)))
     if(!k)b.rotation.z+=.026*t
     o.visible=d-z>1.1&&d-z<26
   }
   let [dist,x,y]=drift(f),d=z+dist
   scout.o.scale.setScalar(1.81*ss(1,14,t));scout.o.visible=t>1&&f<1320
   scout.o.position.set(X(d)+x,Y(d)+y,-d)
   scout.o.rotation.set(-.12*Math.cos(.094*t),-.38*Math.cos(.072*t),roll*D-.36*Math.sin(.072*t))
   scout.wink(t,Math.exp(-(((t-59)/4.1)**2)))
   let e=z+17-12*ss(1271,1319,f)+31*ss(1337,1360,f)
   spark.o.visible=f>1271&&f<1364;spark.o.scale.setScalar(1.14*ss(1271,1301,f))
   spark.o.position.set(X(e)+1.32*Math.cos(.076*t),Y(e)+.65*Math.sin(t*.13),-e)
   spark.o.rotation.set(.13,.27*Math.cos(.126*t),roll*D+.37*Math.sin(.081*t))
   spark.wink(t)
   let focal=mix(11.4,Math.max(2.6,dist-.74),ss(1140,1157,f))
   focal=mix(focal,9,ss(1262,1287,f));focal=mix(focal,e-z-.42,ss(1301,1322,f)*(1-ss(1339,1359,f)))
   comp(c,rd,sc,cam,{focus:focal,aperture:mix(13,8,ss(1253,1281,f)),max:13,ao:.48})
   if(window.profundo)return
   c.drawImage(vignette.canvas,0,0)
   let g=v(X(z+35),Y(z+35),-z-35).project(cam),x0=960+g.x*960,y0=540-g.y*540
   c.globalCompositeOperation='screen'
   let bloom=ss(1356,1406,f)
   glow(c,x0,y0,271+bloom*880,255+bloom*800,'#1a41ec',.18+.64*bloom)
   glow(c,x0,y0,32+1224*bloom,32+915*bloom,'#d9f7ff',.16+.69*bloom)
   if(f>1359)glow(c,x0,y0,125+2478*bloom**3,122+2265*bloom**3,'#ffffff',ss(1369,1397,f))
   c.globalCompositeOperation='source-over'
   if(f>1381){c.fillStyle='rgba(255,255,255,'+ss(1381,1409,f)+')';c.fillRect(0,0,W,H)}
 }
}
