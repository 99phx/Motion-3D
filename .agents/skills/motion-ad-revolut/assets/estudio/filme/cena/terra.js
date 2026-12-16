import {T,V,d,PI,tau,spline,gauss,mix,soft,ease,lin,clamp,screen,lib,front,studio,geoVS,shader,uniform,textura,objeto,rng} from './base.js'
import {cidade,fachadas} from './atlas.js'
const polar=(lat,lon)=>V(Math.sin(lon*d)*Math.cos(lat*d),Math.sin(lat*d),Math.cos(lon*d)*Math.cos(lat*d))
const sp=polar(-23.55,-46.633),paris=polar(48.8566,2.3522),omega=sp.angleTo(paris)
const rota=a=>sp.clone().multiplyScalar(Math.sin((1-a)*omega)).addScaledVector(paris,Math.sin(a*omega)).normalize().addScaledVector(V(-.172,.079,-.04),Math.sin(a*PI)).normalize().multiplyScalar(1.004+.145*Math.sin(a*PI))
const strip=new T.BufferGeometry()
const coords=[],index=[]
for(let i=0;i<=360;i++){for(let s of [-1,1])coords.push(i/360,s,0);let j=i*2;if(i<360)index.push(j,j+1,j+2,j+2,j+1,j+3)}
strip.setAttribute('position',new T.Float32BufferAttribute(coords,3));strip.setIndex(index)
const vf=`
uniform vec3 a,b;
uniform float ang,progress,width,aspect,tail;
varying vec2 uvRoute;
vec3 pos(float t){
 vec3 p=normalize(a*sin(ang*(1.-t))+b*sin(ang*t));
 p=normalize(p+vec3(-.172,.079,-.04)*sin(t*3.14159265)); return p*(1.004+.145*sin(t*3.14159265));
}
void main(){
 float u=mix(tail,progress,position.x);
 vec4 P=projectionMatrix*modelViewMatrix*vec4(pos(u),1.);
 vec4 A=projectionMatrix*modelViewMatrix*vec4(pos(u+.001),1.);
 vec2 tangent=normalize((A.xy/A.w-P.xy/P.w)*vec2(aspect,1.));
 vec2 n=vec2(-tangent.y/aspect,tangent.x);
 P.xy+=position.y*n*width*P.w;
 gl_Position=P;uvRoute=vec2(u,position.y);
}`
const sf=lib+`
varying vec2 uvRoute;
uniform float progress,t;
void main(){
 float side=uvRoute.y,delta=progress-uvRoute.x;
 float inside=ga(side,.093);
 vec3 a=mix(vec3(.012,.102,.825),vec3(.96,.995,1.),inside);
 vec3 b=mix(a,vec3(.32,1.,.904),sm(.12,0.,delta)*.8);
 b+=ga(side,.081)*.39;
 gl_FragColor=vec4(b,(.75*ga(side,.315)+.93*inside+.095*ga(side,.83))*sm(.0,.025,progress));
}`
const land=front+studio+`
uniform float t,dist,escala;uniform vec3 a,leste,norte;uniform vec4 sombraAsa;
uniform sampler2D geo,atlas;
void main(){
 vec3 p=normalize(local),view=normalize(V),n=normalize(N);
 vec2 q=vec2(atan(p.x,p.z)/6.2831853+.5,asin(p.y)/3.14159265+.5);
 vec3 data=texture2D(geo,q).rgb;
 float terra=data.r;
 vec2 f=vec2(.00021,0.);
 float coast=length(vec2(texture2D(geo,q+f).r-texture2D(geo,q-f).r,texture2D(geo,q+f.yx).r-texture2D(geo,q-f.yx).r));
 float face=sat(dot(n,view)),rim=pow(1.-face,3.1),height=(data.g-.8078)*3.;
 vec3 sun=normalize(vec3(-.46+.13*cos(.87*t),.73,.67+.10*sin(t)));
 vec3 rimSun=normalize(vec3(.84,.19,.2));
 float day=sm(-.58,1.,dot(n,sun));
 vec3 refl=reflect(-view,n);
 float spec=pow(sat(dot(sun,refl)),30.);
 float sheen=pow(sat(dot(rimSun,refl)),24.);
 // Cerâmica clara sobre vidro azul. A rugosidade segue a banda de relevo real.
 float rough=clamp((data.g-.806)*2.,-.21,.15);
 float fresnel=pow(1.-face,2.45);
 vec3 water=mix(vec3(.035,.208,.58),vec3(.087,.592,.927),day);
 water+=vec3(.07,.125,.18)*spec+vec3(.026,.158,.186)*sheen;
 water+=vec3(.054,.131,.165)*ga(dot(n,normalize(vec3(-.63,.48,.7)))-.8,.17);
 water+=vec3(.08,.235,.28)*fresnel;
 vec3 soil=mix(vec3(.462,.656,.856),vec3(.948,.971,.997),day);
 soil+=vec3(.86,.81,.71)*rough;
 soil-=vec3(.29,.20,.133)*pow(1.-face,2.7);
 vec2 offset=vec2(-.00031,-.00048);
 float shadow=texture2D(geo,q+offset).r*.34+texture2D(geo,q+2.7*offset).r*.34+texture2D(geo,q+6.2*offset).r*.32;
 water*=1.-.27*shadow;
 vec3 col=mix(water,soil,terra);
 col+=coast*vec3(.077,.113,.119);
 float cities=pow(data.b,1.45);
 col=mix(col,vec3(.064,.322,.66),cities*.39);
 vec2 gr=abs(sin(vec2(24.,12.)*q*3.14159265));
 col+=vec3(.08,.158,.191)*sm(.017,.0,min(gr.x,gr.y))*(1.-terra)*.6;
 col+=vec3(.224,.228,.219)*sm(.32,.0,face);
 col=mix(col,vec3(.96,.99,1.),sm(.129,.018,face));
 // Toda a cartografia faz parte da superfície da esfera. No recuo, a cidade
 // conserva o seu tamanho, as ruas viram um traço e o litoral entra pelas bordas.
 float axial=dot(p,a);
 vec2 metres=vec2(dot(leste,p),dot(norte,p))/max(.001,axial)/escala;
 vec2 grid=metres/vec2(2400.,1760.);
 if(axial>.983){
   float fray=noise(metres/96.)*.08+noise(metres/33.)*.026;
   float edge=length(grid);
   float bounds=sm(.455,.286,edge+fray);
   vec3 district=texture2D(atlas,.5+grid).rgb;
   float stationDist=length(metres);
   float ellipse=length(metres*vec2(.82,1.));
   float road=abs(fract((ellipse+noise(metres/220.)*161.)/373.)-.5);
   float thin=1.-sm(.002,.017,fwidth(grid.x));
   float districtHalo=sm(4730.,820.,ellipse+fray*2040.)*sm(.48,.82,terra);
   float contour=fbm(metres*.0021);
   float relief=sm(.065,.008,abs(fract(contour*12.)-.5))*(1.-sm(.084,.34,fwidth(contour*12.)));
   vec3 suburb=mix(vec3(.691,.814,.93),vec3(.939,.972,.996),contour);
   suburb+=.082*relief+.02*noise(metres*.08);
   col=mix(col,suburb,districtHalo);
   col+=vec3(.045,.033,.027)*sm(.046,.006,road)*districtHalo*thin;
   col=mix(col,district,bounds);
   float r=sm(12.87,14.40,t);
   float arc=stationDist-36.-r*1556.;
   float moment=sm(12.87,13.17,t)*(1.-sm(13.64,14.39,t));
   col+=vec3(.175,.18,.19)*ga(arc+9.,6.+r*14.)*moment;
   col-=vec3(.49,.29,.045)*ga(arc,2.27+r*7.)*moment;
   col-=vec3(.13,.085,.014)*ga(arc-15.,12.+r*57.)*moment;
 }
 // A sombra suave segue a curva no solo. A distância aumenta no meio do arco.
 float dShadow=length(p-sombraAsa.xyz);
 col*=1.-vec3(.245,.197,.109)*sombraAsa.w*ga(dShadow,.091);
 gl_FragColor=vec4(col,1.);

}`
const motion=spline([
 // instante, longitude ao centro, latitude, inclinação, distância
 [12.,-46.633,-23.55,-32,1.0085],
 [12.83,-46.633,-23.55,-21,1.0087],
 [13.39,-46.633,-23.55,-6.,1.0105],
 [13.84,-46.633,-23.55,7,1.0129],
 [14.12,-46.633,-23.55,12,1.0225],
 [14.34,-46.633,-23.55,6,1.063],
 [14.55,-46.633,-23.55,-4,1.31],
 [14.95,-44.5,-22.,-15,2.20],
 [15.36,-38,-17,-24,3.58],
 [15.86,-30,-5,-27,4.31],
 [16.55,-26,7.2,-28,4.08],
 [17.13,-22,13,-29,3.80],
 [17.82,-16,19,-28,3.32],
 [18.36,-13.,25,-23,3.83],
 [18.9,-14.,20.,-15,4.32],
 [19.30,-19.,16.,-12,4.54],
 [19.68,-23.,13.,-15,4.38],
 [20.5,-25.,13.,-23,4.22]
])
export async function mundo(w,h){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,w/h,.004,24)
 const earth=new T.Group();scene.add(earth)
 const geo=await new T.TextureLoader().loadAsync(window.planetTex||'planeta.png')
 geo.wrapS=T.RepeatWrapping;geo.anisotropy=8
 const leste=V(sp.z,0,-sp.x).normalize(),norte=sp.clone().cross(leste).normalize()
 const blocos=[],atlas=cidade(blocos),escala=.0000109
 const u=uniform({t:0,leste,norte,escala,sombraAsa:new T.Vector4(),geo,dist:4,a:sp,b:paris,ang:omega,width:.030,tail:0,progress:0,aspect:w/h,atlas})
 screen(scene,lib+`
 uniform float t,aspect,dist;
 void main(){
 vec2 p=(coord-.5)*vec2(aspect,1.);
 float r=length(p);
 float dimension=.5/(.30573*sqrt(dist*dist-1.));
 float t0=t*.22;
 vec3 sky=mix(vec3(.737,.852,.988),vec3(.945,.983,1.),sm(-.62,.47,p.y-.26*p.x));
 sky=mix(sky,vec3(.383,.667,.976),sm(.25,1.16,length(p-vec2(.15,.35)))*.53);
 float a=atan(p.y,p.x)+.083*t;
 float r1=length(p-vec2(.035,-.055));
 sky-=vec3(.47,.42,.29)*ga(r1-dimension,.068)*.29;
 sky+=vec3(.14,.144,.14)*ga(r-dimension,.024);
 float dial=ga(r-dimension-.091,.00097)+.41*ga(r-dimension-.218,.00087);
 float tick=ga(fract(a*40.)-.5,.073)*sm(.012,.001,abs(r-dimension-.116));
 float dots=ga(length(fract((p+vec2(t*.004,.0))*42.)-.5),.048);
 sky-=vec3(.49,.33,.16)*(.20*dial+.37*tick+.22*dots)*sm(dimension,dimension+.15,r);
 vec2 axis=p*mat2(cos(t0),sin(t0),-sin(t0),cos(t0));
 float path=length(axis*vec2(.63,1.))-dimension-.062;
 sky-=vec3(.061,.038,.016)*ga(path,.00135);
 gl_FragColor=vec4(sky,1.);

 }`,u)
 const sphere=objeto(earth,new T.SphereGeometry(1,384,224),shader(geoVS,land,u))
 const bairros=objeto(earth,fachadas(blocos,sp,leste,norte,escala),shader(`
   varying vec3 N;attribute vec2 spec;varying vec2 roof;
   void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    N=normalize(mat3(modelMatrix)*normal);roof=spec;
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,lib+`
   varying vec3 N;varying vec2 roof;uniform float t;
   void main(){
    float glint=dot(N,normalize(vec3(-.63,.57,.66)));
    float glass=sm(.84,.92,roof.y);
    vec3 wall=mix(vec3(.59,.721,.865),vec3(.19,.503,.888),glass);
    vec3 surf=mix(wall,mix(vec3(.959,.984,1.),vec3(.502,.768,.973),glass),roof.x);
    gl_FragColor=vec4(surf*(.879+.198*glint)+vec3(.034)*glint,1.);
   }`,u))
 const flight=aviaoDePapel()
 scene.add(flight)
 const curve=objeto(earth,strip,shader(vf,sf,u,{transparent:true,blending:T.NormalBlending,depthWrite:false,side:T.DoubleSide}));curve.frustumCulled=false;curve.renderOrder=1
 const a=V(),b=V(),p=V()
 let points=uniform({orig:a,dest:b,tip:p,progress:0,t:0,aspect:w/h})
 const decal=textura((c,W,H)=>{
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='90px Inter';c.shadowBlur=0;c.shadowColor='transparent'
  c.fillText('São Paulo',W/2,H/4+4);c.fillText('Paris',W/2,H*.75+4)
 },640,300)
 points.names={value:decal}
 const fg=screen(scene,lib+`
 uniform float t,aspect,progress;
 uniform sampler2D names;
 uniform vec3 orig,dest,tip;
 vec2 delta(vec3 pt){return (coord-.5-pt.xy*.5)*vec2(aspect,1.);}
 vec4 marker(vec3 pt,float vis,float run,float dst){
  vec2 s=delta(pt);
  float r=length(s),k=mix(.71,1.11,vis);
  float breath=sm(12.91,13.21,t)*(1.-sm(13.55,14.45,t))*(1.-dst);
  r/=1.+.83*breath;
  float ring=ga(r-.025*run*k,.0011)*(1.-run);
  vec3 blue=vec3(.024,.263,.98);
  float aura=sm(.049,.01,r)*.42+ga(r-.013,.0021)*breath*.25;
  vec3 c=mix(blue,vec3(.995),sm(.012,.010,r))*1.0;
  c=mix(c,blue,sm(.0085,.0075,r));
  vec4 m=vec4(c,vis*(aura+sm(.014,.010,r)+ring));
  vec2 l=s-vec2(mix(-.151,-.087,dst),mix(-.003,.087,dst));

  float shadow=(.938-.29*sm(14.55,15.18,t))*ga(length(l*vec2(mix(.40,.68,dst),1.)),.047);m=mix(m,vec4(vec3(.876,.948,1.),shadow*vis),sm(0.,.12,shadow)*sm(.012,.027,r));
  vec2 uv=l/vec2(.303,.074)+.5;
  if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){
    float ty=uv.y*.5+.5-.50*dst;
    float txt=texture2D(names,vec2(uv.x,ty)).a;
    m=mix(m,vec4(vec3(.012,.057,.217),vis),sm(.06,.98,txt));
    m.a=max(m.a,txt*vis);
  }
  return m;
 }
 void main(){
 float v1=sm(12.88,13.29,t)*(1.-sm(19.76,20.28,t));
 float v2=sm(17.10,17.64,t)*(1.-sm(19.76,20.38,t));
 vec4 col=marker(orig,v1,fract((t-13.)*1.13),0.);
 vec4 b=marker(dest,v2,fract(t-.2),1.);
 if(b.a>col.a)col=b;
 float k=length(delta(tip));
 float a=.47*ga(k,.031)*sm(.0001,.065,progress)*(1.-sm(.953,1.,progress));
 if(a>col.a)col=vec4(mix(vec3(.005,.19,.92),vec3(.96,1.,1.),sm(.01,.005,k)),a);
 gl_FragColor=col;
 }`,points,5)
 fg.material.transparent=true
 return {scene,cam,setup(t){
  const [lon,lat,tilt,dist]=motion(t)
  const oblique=(49.-8.*soft(t,12.54,13.55))*(1.-ease(t,13.40,14.81))*d
  cam.position.set(0,-Math.sin(oblique)*(dist-1),1+Math.cos(oblique)*(dist-1))
  cam.lookAt(0,0,1);cam.updateMatrixWorld()
  earth.rotation.set(lat*d,-lon*d,tilt*d,'ZXY')
  earth.updateMatrixWorld()
  u.t.value=points.t.value=t;u.dist.value=dist
  const travel=soft(t,15.39,18.262)
  u.progress.value=points.progress.value=travel
  u.tail.value=0.;u.width.value=.033+.016*soft(t,18.1,19.77)
  curve.visible=travel>.00001
  a.copy(sp).multiplyScalar(1+.004*soft(t,13.90,15.25)).applyMatrix4(earth.matrixWorld).project(cam)
  b.copy(rota(1)).applyMatrix4(earth.matrixWorld).project(cam)
  p.copy(rota(travel)).applyMatrix4(earth.matrixWorld).project(cam)
  bairros.visible=t<15.92
  flight.visible=t>15.48&&t<18.32
  u.sombraAsa.value.w=0;
  if(flight.visible){
   const anchor=rota(travel).applyMatrix4(earth.matrixWorld)
   const a0=rota(travel-.002).applyMatrix4(earth.matrixWorld).project(cam)
   const b0=rota(travel+.002).applyMatrix4(earth.matrixWorld).project(cam)
   const yaw=Math.atan2(b0.y-a0.y,(b0.x-a0.x)*w/h)
   const length=(cam.position.z-anchor.z)*.062*soft(t,15.48,16.09)*(1-soft(t,17.80,18.32))
   const shadow=rota(Math.max(0,travel-.092)).normalize()
   u.sombraAsa.value.set(shadow.x+.037,shadow.y-.043,shadow.z,soft(t,15.48,16.09)*(1-soft(t,17.80,18.32)))
   flight.position.copy(anchor)
   flight.rotation.set(.26*Math.sin((travel*1.84-.24)*PI),-.112,yaw,'ZXY')
   flight.scale.setScalar(length)
  }
  return {a,b,p}
 }}
}

// Objeto compartilhado entre a viagem e o envio. A ponta é também o pivô.
export function aviaoDePapel(){
 const verts=[],colors=[],norms=[]
 function tri(p,q,r,color){
  const n=V(...q).sub(V(...p)).cross(V(...r).sub(V(...p))).normalize()
  if(n.z<0)n.negate()
  for(const point of [p,q,r]){
    verts.push(...point);colors.push(...color);norms.push(n.x,n.y,n.z)
  }
 }
 const nose=[0,0,.0],A=[-1.,.435,.09],B=[-.714,.038,.019],C=[-.876,0,-.085],D=[-.714,-.038,.019],E=[-1.,-.435,.09]
 // O vinco e o filete compartilham arestas para evitar cintilação entre lâminas.
 function aba(a,b,top,ink){
   const inside=a.map((v,i)=>v*.919+b[i]*.062)
   const end=b.map(v=>v*.978)
   tri(nose,a,inside,ink);tri(inside,a,b,ink)
   tri(inside,b,end,ink);tri(nose,inside,end,top)
 }
 aba(A,B,[.99,1.,1.],[.04,.274,.821])
 tri(nose,B,C,[.034,.105,.487])
 tri(nose,C,D,[.074,.398,.986])
 aba(E,D,[.435,.792,1.],[.049,.177,.648])
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.setAttribute('normal',new T.Float32BufferAttribute(norms,3))
 const mat=shader(`
  attribute vec3 color;
  varying vec3 pigment,normalWorld,V;
  void main(){
   normalWorld=normalize(mat3(modelMatrix)*normal);
   pigment=color;
   vec4 world=modelMatrix*vec4(position,1.);
   V=cameraPosition-world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
  }`,lib+studio+`
  varying vec3 pigment,normalWorld,V;
  void main(){
   vec3 n=normalize(normalWorld),v=normalize(V);
   vec3 gloss=reflection(reflect(-v,n),.045);
   vec3 ink=pigment*(.90+.145*dot(n,vec3(-.2,.65,.7)))+.115*gloss;
   gl_FragColor=vec4(ink,1.);
  }`,{}, {side:T.DoubleSide})
 return new T.Mesh(mesh,mat)
}
