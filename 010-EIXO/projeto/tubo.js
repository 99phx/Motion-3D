import {rail,axis,end} from './percurso.js'
import {rim,hue} from './aneis.js'
import {charge} from './relevo.js'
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
export async function tubeSet(world,cam){
 const sc=group(world,0,axis,-end);sc.name="interior"
 const [maps,icons]=await Promise.all([thumbmaps(),symbols()])
 // Carenagem opaca e contínua. Os prédios saem pela borda da lente enquanto
 // a abertura real do primeiro anel já mostra o interior curvo do túnel.
 const sleeve=new T.PlaneGeometry(1,1,92,158)
 const pos=sleeve.attributes.position,uv=sleeve.attributes.uv
 for(let i=0;i<pos.count;i++){
   const d=10.55+uv.getY(i)*144
   pos.setXYZ(i,...arc(uv.getX(i)*TAU,7.11,d))
 }
 sleeve.computeVertexNormals()
 mesh(sc,sleeve,flat(0x020921,{side:T.DoubleSide,fog:false}))
 const cap=mesh(sc,new T.CircleGeometry(7.11,80),flat(0x041343,{fog:false}),X(154),Y(154),-154)
 const entrance=mesh(sc,new T.RingGeometry(5.54,7.22,144),mat(0x12308a,{metalness:.31,roughness:.33,side:T.DoubleSide}),X(10.55),Y(10.55),-10.55)
 // O perfil externo orienta o olhar desde o fundo da avenida.
 const arcTime={value:0}
 entrance.material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tick:arcTime},
   vertexShader:`
   varying vec3 P,V;
   void main(){P=position;V=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-V,1.);}`,
   fragmentShader:`
   varying vec3 P,V;uniform float tick;
   void main(){
    float r=length(P.xy),a=atan(P.y,P.x),u=tick*.041;
    float lit=.5+.5*cos(2.*a+u);
    float detail=smoothstep(.43,.49,abs(fract(18.*a/3.14159)-.5));
    float bright=.62+.31*lit+.18*detail;
    float filament=exp(-abs(r-6.79)*22.)+.43*exp(-abs(r-6.15)*31.);
    vec3 rgb=vec3(.001,.009,.058)+vec3(.002,.033,.26)*lit*.34;
    rgb+=vec3(.003,.12,.79)*(.59*exp(-abs(r-6.68)*2.61)+.16*detail);
    rgb+=vec3(.27,.71,1.)*filament*bright;
    rgb=mix(rgb,vec3(.002,.037,.28),smoothstep(41.,116.,length(V)));
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`})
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
 const rings=[],localColor=new T.Color()
 function ring(d,r,idx){rings.push(rim(sc,X(d),Y(d),d,r,idx))}
 ring(10.55,5.55,0);ring(13.1,5.42,1);ring(16.39,5.41,2)
 for(let i=1;i<17;i++)ring(10.55+8.7*i,5.73+.24*Math.sin(i*1.9),i)
 const lines=[]
 for(let k=0;k<188;k++){
  const r=2.92+2.51*rand(313+k),a=k*2.399
  let geo=new T.CylinderGeometry(.002,.017,.23+rand(k)*2.43,4)
  let o=mesh(sc,geo,neons[k%5]);o.rotation.x=D*90
  lines.push({o,r,a})
 }
 const signs=[]
 for(let k=0;k<18;k++){
  let z=13+k*4.75,a=(k%2?1:-1)*Math.PI/2+1.14*Math.sin(k*1.7+.23),o=group(sc,...arc(a,2.92,z))
  const b=k===0?await claude(o):sign(o,icons[k],k)
  b.scale.setScalar(k===0?2.29:1.43);o.rotation.y=(k%2?-1:1)*.45
  signs.push({o,b,k,z})
 }
 let scout=bot(sc,1),spark=bot(sc,4)
 const vignette=ctx(W,H)
 const shade=vignette.createRadialGradient(540,960,356,540,960,1135)
 shade.addColorStop(0,"#00061900");shade.addColorStop(1,"#00051abc")
 vignette.fillStyle=shade;vignette.fillRect(0,0,W,H)
 const drift=spline([[1140,18,-1,0],[1152,7.3,-.4,-.3],[1172,4.36,.87,1.26],[1198,3.22,-.3,.51],[1221,4.73,-.86,-1.01],[1247,3.53,.55,-.64],[1266,5.63,.97,.59],[1284,8.35,.02,.07],[1302,25,-.42,.12],[1340,64,0,0]])
 const projected=(z,d)=>v(X(z+d),axis+Y(z+d),-end-z-d).project(cam)
 function update(f,z,roll){
   const t=f-1140,entry=ss(1118,1158,f)
   const open=ss(1110,1142,f)
   const cx=mix(rail(f)[1],X(z)+.32*Math.sin(t*.073)*entry,open)
   const cy=mix(rail(f)[2],axis+Y(z)-.24*Math.cos(t*.083)*entry,open)
   const tx=mix(.6*Math.sin(f*.114),X(z+15)*entry,open)
   const ty=mix(3.38+1.16*(1-ss(992,1022,f))+.82*ss(1048,1070,f),axis+Y(z+15)*entry,ss(1103,1142,f))
   // A câmera preserva os 18 mm na passagem. A abertura adicional nas bordas
   // permite mostrar a altura das fachadas e os emissores do piso.
   cam.zoom=.84-.087*ss(1002,1031,f)+.145*ss(1043,1067,f)-.102*ss(1069,1091,f)+.034*ss(1116,1144,f)
   cam.updateProjectionMatrix()
   cam.position.set(cx,cy,-z-end);cam.lookAt(tx,ty,-z-end-15);cam.rotateZ(D*roll);cam.updateMatrixWorld()
   arcTime.value=t
   for(const illuminate of rings)illuminate(z,t)
   hue(localColor,z+8,t)
   neons[0].color.copy(localColor)
   neons[3].color.copy(localColor).lerp(neons[1].color,.36)
   for(let {m,z:d,k,j} of surfaces){
     let brightness=(.33+.92*ss(1227,1296,f))*(1-ss(13,32,d-z))*(.29+.71*ss(2,10,d-z))
     m.uniforms.level.value=brightness*(.47+.53*entry)*(.57+.27*Math.sin(k*4.34+j*1.26+t*.051))
     m.uniforms.time.value=t;m.uniforms.tint.value.copy(localColor)
   }
   for(let {o,r,a} of lines){
     const d=z+((a*59-t*.462+230)%42)
     o.position.set(...arc(a,r,d));o.visible=t>-1
     o.rotation.z=-.05
   }
   for(let {o,b,k,z:d} of signs){
     b.rotation.z=roll*D*.42+.17*Math.sin(t*.081+k);b.rotation.y=.24*Math.sin(k+t*.067)
     b.scale.setScalar((k===0?2.35:1.51)*ss(-7,10,t)*(1-ss(10,26,d-z)))
     if(!k)b.rotation.z+=.026*t
     charge(b,z,d-15,d-7.7,roll*D);o.visible=d-z>1.1&&d-z<26
   }
   let [dist,x,y]=drift(f),d=z+dist
   scout.o.scale.setScalar(1.81*ss(1,14,t));scout.o.visible=t>1&&f<1320
   scout.o.position.set(X(d)+x,Y(d)+y,-d)
   scout.o.rotation.set(-.12*Math.cos(.094*t),-.31*Math.cos(.072*t)-.086*x,roll*D-.36*Math.sin(.072*t))
   scout.wink(t,Math.exp(-(((t-59)/4.1)**2)),localColor)
   let e=z+17-12*ss(1271,1319,f)+31*ss(1337,1360,f)
   spark.o.visible=f>1271&&f<1364;spark.o.scale.setScalar(1.14*ss(1271,1301,f))
   spark.o.position.set(X(e)+1.28*Math.cos(.076*t)-.93*ss(1284,1303,f)*(1-ss(1305,1318,f)),Y(e)+.65*Math.sin(t*.13),-e)
   spark.o.rotation.set(.13,.27*Math.cos(.126*t),roll*D+.37*Math.sin(.081*t))
   spark.wink(t,0,localColor)
   let focal=mix(Math.max(7,10.55-z),Math.max(2.6,dist-.74),ss(1140,1157,f))
   focal=mix(focal,9,ss(1262,1287,f));focal=mix(focal,e-z-.42,ss(1301,1322,f)*(1-ss(1339,1359,f)))
   const speed=.014+.029*ss(1262,1290,f)+.047*ss(1339,1389,f)+.034*(1-ss(1141,1163,f))
   const focusV=projected(z,19)
   return {focus:focal,aperture:mix(12.2,8.1,ss(1253,1281,f)),max:12,ao:.44,clear:.114,speed,
     roll:(rail(f+1)[1]-rail(f-1)[1])*.077,cx:.5+.5*focusV.x,cy:.5+.5*focusV.y}
 }
 function finish(c,f){
   const z=rail(f)[0]-end
   if(window.profundo)return
   c.drawImage(vignette.canvas,0,0)
   let g=projected(z,35),x0=540+g.x*540,y0=960-g.y*960
   c.globalCompositeOperation='screen'
   // A luz continua no reflexo da esfera até sair fisicamente de campo.
   const bloom=ss(1356,1406,f)
   glow(c,x0,y0,271+bloom*752,255+bloom*763,'#'+localColor.getHexString(),.15+.31*bloom)
   glow(c,x0,y0,32+745*bloom,32+793*bloom,'#619aff',.16+.24*bloom)
   c.globalCompositeOperation='source-over'
 }
 return {update,finish}
}
