import {liquido,pressionar} from './vidro.js'
import {T,V,d,PI,tau,spline,soft,ease,gauss,uniform,geoVS,front,lib,studio,plano3d,objeto,shader} from './base.js'
import {ui} from './interface.js'
import {beat} from './produto.js'

const caminho=spline([
 // tempo · distância na lente · x · y · rotação · foco na tela
 [5.,11.,6.4,-4.4,-86,-21,-26,201,437],
 [5.39,9.2,5.2,-2.5,-71,-7,-21,201,437],
 [5.92,8.20,2.23,.18,-38,3,-7,201,437],
 [6.38,8.66,1.83,.01,-24,2,-4,201,437],
 [6.96,8.37,1.67,-.01,-19,4,-3,201,437],
 [7.38,8.03,1.24,.0,-14,5,-3,201,437],
 [7.96,5.82,.11,0,-8,6,-3,201,365],
 [8.54,3.48,-.11,0,9,5,2,201,323],
 [9.08,3.15,-.08,0,13,4,2,201,318],
 [9.52,3.38,.04,0,-1,2,0,201,329],
 [10.11,3.19,.09,.04,-13,1,-4,201,327],
 [10.51,3.15,.04,.03,-8,-1,-3,201,328],
 [11.09,8.78,-.11,.03,11,1,3,201,437],
 [11.48,7.72,.01,.05,8,1,1.5,201,412],
 [11.83,4.46,.02,.01,-7,0,-3,222,416],
 [12.24,2.15,.0,.0,-5,1,-1,248.5,407],
 [12.5,1.82,0,0,0,0,0,248.5,407],
 [12.93,1.41,0,0,0,0,0,248.5,407],
 [13.4,.53,0,0,0,0,0,248.5,407],
 [14.,.39,0,0,0,0,0,248.5,407]
])
const aluminio=front+studio+`
uniform float tom;
void main(){
 vec3 r=reflect(-normalize(V),normalize(N));
 vec3 c=reflection(r,.078);float brushed=(noise(local.xy*vec2(69.,1333.))-.5)*.05;
 float hi=pow(1.-abs(dot(normalize(V),normalize(N))),3.);
 vec3 a=vec3(.110,.147,.19)+.60*c+.088*hi+brushed;
 if(tom<.5)a=vec3(.028,.03,.043)+c*.095;
 if(tom>1.5)a*=.54;
 gl_FragColor=vec4(a,1.);
}`
const tela=front+`
uniform sampler2D panel,live,mapaUI;
${liquido}
uniform float reduceMap; uniform vec4 square; uniform vec2 crop;
uniform float t;
void main(){
 vec3 r=reflect(-normalize(V),normalize(N));
 vec2 p=local.xy/vec2(2.,4.348)+.5;
 float q=rect(local.xy,vec2(1.,2.174),.277);
 if(q>0.)discard;
 vec3 l;
 vec2 point=toScreen(p);
 vec2 bend=refractTouch(point,l);
 vec4 c0=texture2D(panel,clamp(onPanel(bend),.0001,.9999));
 vec3 c=c0.rgb;
 if(reduceMap>.001){
    vec2 xy=(p-square.xy)*vec2(2.,4.348);
    vec2 bounds=square.zw*.5;
    float mask=sm(.004,-.002,rect(xy,bounds,min(.28,min(bounds.x,bounds.y)*.38)));
    vec2 co=xy/vec2(crop.x,crop.x*.5625)+.5;
    vec2 outside=max(abs(co-.5)-.499,0.);
    float border=dot(outside,vec2(1.));
    vec3 w=texture2D(live,clamp(co,.002,.998)).rgb;
    // Completar as margens do globo com a luz da atmosfera.
    float dEdge=abs(co.y-.5);
    vec3 sky=mix(vec3(.551,.769,.976),vec3(.895,.951,.997),sm(-.65,.64,co.y-.5));
    sky=mix(sky,vec3(.092,.339,.741),sm(.45,1.42,dEdge));
    sky*=1.-.38*sm(.262,.48,xy.y/square.w);
    w=mix(w,sky,sm(.465,.582,dEdge));
    vec4 hud=texture2D(mapaUI,vec2(.5)+xy/square.zw);
    w=mix(w,hud.rgb,hud.a);
    c=mix(c,w,mask*reduceMap);
 }
 c+=l;

 float fres=ga(r.x-.48*r.y+.42,.14);
 float lin=sm(.32,.99,r.y-r.x);
 c+=vec3(.75,.88,1.)*(.054*fres+.036*lin+.13*ga(q+.002,.003))*(1.-sm(11.7,12.4,t));
 gl_FragColor=vec4(c,1.);
}`
const chegada=front+beat+`
uniform sampler2D artwork;
uniform float t;
void main(){
 vec2 p=vUv;
 if(rect((p-.5)*vec2(340.,216.),vec2(170.,108.),14.)>0.)discard;
 vec2 cell=floor(p*vec2(72.,45.));
 float dt=t-joinAt(cell);if(dt<0.)discard;
 vec3 c=texture2D(artwork,p).rgb;
 c+=vec3(.39,.89,1.)*ga(dt,.07)*(.88+.35*hash(cell));gl_FragColor=vec4(c,1.);
}`
const pixvs=lib+beat+`
 uniform mat4 src,dst;
 uniform float t,size;
 attribute vec2 cell;
 varying vec4 pigment;
 void main(){
  vec2 p=(cell+.5)/vec2(72.,45.);
  float a=exitAt(cell),b=joinAt(cell);
  float k=clamp((t-a)/(b-a),0.,1.);
  float u=k*k*(3.-2.*k);float d=sin(k*3.14159265);
  vec3 A=(src*vec4((p.y-.5)*2.16,(.5-p.x)*3.422,.035,1.)).xyz;
  vec3 B=(dst*vec4((p.x-.5)*1.69154,(p.y-.5)*1.07463,0.,1.)).xyz;
  vec3 J=vec3(hash(cell),hash(cell.yx+17.),hash(cell+40.));
  float az=6.2831853*(p.y*.873+.17*p.x-.56*k);
  float wave=sin(az+1.71*k)+.31*cos(k*3.4+p.y*10.);
  float curl=sin(3.14159265*u);
  vec2 folded=vec2(cos(az),sin(az))*(.55+.64*J.z);
  float tail=ga(u-.48,.306);
  vec3 P=mix(A,B,u)+d*(J-.5)*vec3(.152,.116,.152)*(1.+.58*tail);
  P.y+=d*(.33*wave+.18*cos(k*5.-.8))*(1.-.41*u);
  P.yz+=.363*folded*curl;
  P.x+=.303*curl*folded.y;
  P.y=mix(P.y,B.y,d*.285); P.x+=.14*d*sin(p.y*5.+k*2.6);
  P.z+=d*(.32+.285*sin(p.x*4.+k*7.)+.27*tail);
  vec4 eye=viewMatrix*vec4(P,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=size*(.741+.814*J.y)*(.971-.31*u)*(1.+.129*tail)*7.3/(-eye.z);
  if(k<=0.||k>=1.)gl_Position=vec4(-2.,-2.,2.,1.);
  vec3 c=mix(vec3(.14,.69,1.),vec3(.31,.48,1.),p.x);
  c=mix(c,vec3(1.,.48,.37),sm(.44,.99,p.x+p.y*.2));
  float glint=ga(k-.31-.30*p.y,.072);
  pigment=vec4(mix(c,vec3(.88,.986,1.),pow(J.x,4.)+.38*glint),(.55+.395*J.x)*(.82+.106*wave+.203*glint));
 }`
const pixfs=`varying vec4 pigment;
void main(){
 vec2 uv=abs(gl_PointCoord-.5);float q=max(uv.x,uv.y);
 float block=1.-smoothstep(.10,.139,q); if(q>.38)discard;
 float glow=exp(-dot(uv,uv)*23.);
 gl_FragColor=vec4(pigment.rgb+.22*block,pigment.a*(.915*block+.119*glow));
}`

export async function fazerTelefone(svg,prod,w,h){
 const view=await ui(svg),phone=new T.Group();prod.scene.add(phone)
 const alum=k=>shader(geoVS,aluminio,uniform({tom:k}))
 const metal=alum(1),graphite=alum(0),black=alum(2)
 objeto(phone,plano3d(2.154,4.517,.352,.222,.040),metal,0,0,-.130)
 objeto(phone,plano3d(2.113,4.477,.329,.086,.022),graphite,0,0,-.048)
 objeto(phone,plano3d(2.125,4.49,.342,.011,.004),black,0,0,-.064)
 for(let [s,y,r] of [[-1,1.36,.216],[-1,.76,.38],[-1,.25,.38],[1,.45,.62],[1,-1.18,.48]]){
   objeto(phone,plano3d(.046,r,.022,.113,.009),metal,s*1.079,y,-.136)
 }
 const u=uniform({onda:new T.Vector4(0,0,-1,0),lamina:new T.Vector4(0,0,1,0),aviso:null,reduceMap:0,mapaUI:null,crop:new T.Vector2(1,0),square:new T.Vector4(.5,.5,2,4.348),live:null,panel:view.texture,t:0,artwork:view.front,src:prod.cards[0].matrixWorld,dst:new T.Matrix4(),size:h/43})
 const panel=objeto(phone,new T.PlaneGeometry(2,4.348),shader(geoVS,tela,u),0,0,.001)
 const arrival=objeto(phone,new T.PlaneGeometry(340*2/402,216*4.348/874),shader(geoVS,chegada,u),0,(437-322)*4.348/874,.0023)
 const cells=[]
 for(let j=0;j<45;j++)for(let i=0;i<72;i++){
   if(Math.hypot(Math.max(0,Math.abs(i-35.5)-32.8),Math.max(0,Math.abs(j-22)-19.4))<=3.45)cells.push(i,j)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(cells.length*1.5),3))
 geo.setAttribute('cell',new T.Float32BufferAttribute(cells,2))
 const flakes=new T.Points(geo,shader(pixvs,pixfs,u,{transparent:true,depthWrite:true,blending:T.AdditiveBlending}))
 prod.scene.add(flakes);flakes.frustumCulled=false
 function setup(t){
  u.onda.value.set(248.5,407,t-12.225,.56);u.reduceMap.value=0;phone.visible=t>5.19;flakes.visible=t>5.98&&t<7.99
  if(!phone.visible)return
  const [dist,x,y,ry,rx,rz,px,py]=caminho(t)
  u.t.value=t
  phone.rotation.set(rx*d,ry*d,rz*d,'YXZ')
  phone.position.copy(V((px-201)/201,(437-py)*4.348/874,0).applyQuaternion(phone.quaternion)).multiplyScalar(-1).add(V(x,y,prod.cam.position.z-dist))
  phone.updateMatrixWorld(true);u.dst.value.copy(arrival.matrixWorld)
  arrival.visible=t<7.96
  if(!setup.init||t>8.35||((setup.init<2)!==(t<7.96))){view.draw(t);setup.init=t>=7.96?2:1}
  return panel
 }
 function lente(t){
   const k=view.icon(t),sx=(x,y)=>V((x-201)/201,(437-y)*4.348/874,.001).applyMatrix4(phone.matrixWorld).project(prod.cam)
   const a=sx(k.x,k.y),b=sx(k.x+k.r,k.y)
   return new T.Vector3(.5+.5*a.x,.5+.5*a.y,Math.abs(b.x-a.x)*w/h*.5)
 }
 return {setup,phone,view,lente,flakes,panel,arrival,uniforms:u}
}
