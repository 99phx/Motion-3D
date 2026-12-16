import {T,V,d,PI,tau,mix,lin,clamp,soft,ease,gauss,spline,rng,uniform,shader,screen,lib,objeto} from './base.js'
// Paris. Estrutura treliçada, perfis, vãos, tabuleiros, antenas e cidade em unidades de metro.
const bvs=`
varying vec3 W,N,K,L,S;
void main(){
 vec4 p=instanceMatrix*vec4(position,1.);
 W=p.xyz;
 mat3 m=mat3(instanceMatrix);
 S=vec3(length(m[0]),length(m[1]),length(m[2]));
 N=normalize(m*(normal/(S*S)));
 K=instanceColor;
 L=position*S;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const bfs=lib+`
varying vec3 W,N,K,L,S;
uniform float t,kind;
uniform vec3 sun;
void main(){
 vec3 v=normalize(cameraPosition-W);
 vec3 n=normalize(N);
 float r=length(cameraPosition-W);
 vec3 view=-v;float warm=dot(view,sun);
 float diffuse=sat(dot(sun,n));
 vec3 gold=vec3(1.,.664,.393);
 vec3 mist=mix(vec3(.546,.666,.831),vec3(1.,.735,.573),sm(.48,1.,warm));
 vec3 env=mix(vec3(.20,.32,.55),vec3(.70,.82,.95),sat(n.y*.5+.45));
 vec3 col=K*(env*.76+gold*(diffuse*.94));
 float gl=pow(sat(dot(reflect(-v,n),sun)),16.);
 if(kind<.5){
  // Volumes de fachadas, ruas, jardins e quebra de luz entre os quarteirões.
  float ao=sat((L.y/S.y)+.5);
  col*=.48+.52*ao;
  col*=mix(.47,1.,sm(.04,1.,W.y/S.y));
  if(abs(n.y)<.2&&S.y>6.&&K.r>.23){
    vec2 local=vec2(abs(L.x)+abs(L.z),W.y)/vec2(4.,3.6);
    vec2 win=fract(local);
    float wn=sm(.265,.139,abs(win.x-.5))*sm(.33,.16,abs(win.y-.48));
    float wd=hash(floor(local)+floor(K.gb*32.));
    col*=1.-.34*wn;
    col+=gold*.57*wn*sm(.80,.88,wd)*sm(1300.,250.,r);
  }
  if(n.y>.7&&W.y>6.){
    col+=vec3(.14,.108,.098)*gl;
    col+=vec3(.21,.22,.24)*sm(.44,.48,max(abs(L.x/S.x),abs(L.z/S.z)));
  }
  if(abs(n.y)>.98 && W.y<1.){
    col+=vec3(.44,.33,.12)*sm(.004,.002,abs(fract((W.x+W.z*.14)/27.)-.5));
    col+=.07*gold*noise(W.xz*.11);
  }
  float stripe=sm(12.,2.,abs(W.x+.48*W.z))*.4*sm(0.,85.,W.z)*sm(560.,75.,W.z);
  col*=1.-stripe;
  if(W.y<.5){
    vec2 p=W.xz;
    float dx=max(0.,abs(p.x)-54.);
    float f=sat((p.y-6.)/278.);
    float dt=abs(p.x+62.*f);
    float width=64.*pow(1.-f,2.)+4.;
    float sh=sm(width+5.,width-6.,dt)*sm(-23.,20.,p.y)*sm(300.,245.,p.y);
    col*=1.-sh*.35*sm(.16,.84,noise(2.2*p));
    col*=.77+.27*sm(6.,66.,length(abs(p)-vec2(52.)));
  }
 }else if(kind<1.5){
   // Ferro dourado em contraluz. Reflexo guiado pelas faces dos perfis.
   float fres=pow(1.-sat(abs(dot(n,v))),3.);
   float edge=ga(dot(n,sun)-.06,.26)*.28;
   float back=pow(sat(dot(sun,-v)),4.);
   col=K*(vec3(.195,.179,.185)+env*.22+gold*(diffuse*.85+edge));
   col+=gold*(.23*fres+.92*gl+.19*back*pow(sat(dot(n,vec3(.63,.42,.32))),3.));
   col+=.024*hash(floor(W.xy*.72));
   col*=.7+.30*sm(-6.,97.,W.y);
 }else if(kind<2.5){
   float f=fbm(W.xz*vec2(.09,.57)+t*.75);
   vec3 nr=normalize(n+vec3(.011*(f-.5),0.,.13*(f-.5)));
   float u=sat(dot(reflect(-v,nr),sun));
   col=mix(vec3(.03,.155,.221),vec3(.329,.549,.71),sm(.06,.92,1.-v.y));
   col+=.9*gold*pow(u,26.)+.14*(f-.41);
 }else{
   col=K*(.91+.17*cos(W.x*.13+W.y*.07+t*2.));
 }
 float haze=1.-exp(-max(0.,r-316.)*(kind==1.?0.00018:0.00054));
 float floorHaze=.06*sm(230.,-42.,W.y);
 col=mix(col,mist,sat(haze+floorHaze));
 if(kind==0.||kind==2.)col+=vec3(.085,.071,.095)*sm(420.,1600.,r);
 col+=vec3(.94,.55,.24)*pow(sat(warm),49.)*.17;
 vec3 horizon=mix(vec3(.74,.797,.89),vec3(1.,.768,.6),sm(.5,.036,length(view-sun)));
 horizon+=vec3(.47,.34,.20)*ga(length(view-sun),.180)+vec3(.29,.39,.56)*ga(length(view-sun),.036);
 col=mix(col,horizon,sm(1290.,3380.,r)*sm(.29,.03,abs(view.y)));
 if(kind==1.)col=mix(col,vec3(.225,.207,.194),.082);
 gl_FragColor=vec4(col,1.);
}`
function lot(scene,u,kind,geometry){
 const m=[],o=new T.Object3D(),c=[],Y=V(0,1,0)
 function box(p,x,y,z,col,quat=null){
  o.position.copy(p);o.scale.set(x,y,z)
  if(quat)o.quaternion.copy(quat);else o.quaternion.identity()
  o.updateMatrix();m.push(o.matrix.clone());c.push(new T.Color(...col))
 }
 function beam(a,b,r,col,r2=r){
  const v=b.clone().sub(a)
  box(a.clone().lerp(b,.5),r,v.length()+.026,r2,col,new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
 }
 function flush(){
  let mat=shader(bvs,bfs,{...u,kind:{value:kind}})
  let item=new T.InstancedMesh(geometry||new T.BoxGeometry(),mat,m.length);item.frustumCulled=false
  m.forEach((q,i)=>{item.setMatrixAt(i,q);item.setColorAt(i,c[i])})
  scene.add(item)
 }
 return {box,beam,flush}
}
const iron=[.55,.404,.292],ochre=[.90,.703,.461],pale=[.95,.829,.668],deep=[.36,.272,.218],light=[1.63,1.23,.69]
function eiffel(tower,points){
 const {box,beam}=tower
 const legs=[[0,52.2,16.4],[9,48.1,16],[19,43.72,15.36],[30,39.1,14.7],[40,34.94,14.27],[50,31.4,13.56],[57,29.36,12.33],[65,26.64,12.32],[75,23.91,11.92],[86,21.17,11.43],[96.5,18.71,10.76],[108,16.43,10.27],[115.7,15.13,10.02],[126,13.62,9.24],[138.3,12.12,8.6],[150.5,10.93,7.97],[162.6,9.88,7.46],[174.9,8.90,6.93],[187.6,8.1,6.36],[201.6,7.31,5.92],[214.8,6.68,5.62],[227.4,6.1,5.07],[239.8,5.48,4.54],[252.4,4.9,4.02],[264.4,4.43,3.63],[276.3,3.91,3.29]]
 const sides=[[-1,-1],[-1,1],[1,1],[1,-1]]
 const leg=(i,sx,sz,k)=>{let [y,l,w]=legs[i],[a,b]=sides[k%4];return V(sx*l+a*w*.5,y,sz*l+b*w*.5)}
 const cross=(a,b,c,d,w,mat)=>{
  beam(a,d,w,mat);beam(b,c,w,mat)
 }
 for(let [sx,sz] of sides){
  box(V(52*sx,2.5,52*sz),18.8,5,18.8,iron)
  for(let i=0;i<legs.length-1;i++){
   let width=mix(1.31,.45,Math.pow(i/25,.64)),q=legs[i][0]<115?.87:.59
   for(let k=0;k<4;k++){
    let a=leg(i,sx,sz,k),b=leg(i,sx,sz,k+1),c=leg(i+1,sx,sz,k),d=leg(i+1,sx,sz,k+1)
    beam(a,c,width*1.34,k%2?iron:ochre)
    beam(a,b,q,ochre)
    let v=a.clone().lerp(c,.5),h=b.clone().lerp(d,.5)
    beam(v,h,q*.57,iron)
    cross(a,b,v,h,.31*q,pale)
    cross(v,h,c,d,.31*q,ochre)
    cross(a,b,c,d,width*.54,iron)
    if(a.x*sx>legs[i][1]&&a.z*sz>legs[i][1]){
      for(let j=0;j<4;j++){points.box(a.clone().lerp(c,.25*j),.67,.79,.67,light)}
    }
   }
  }
 }
 function face(j,p,y,w){return [V(p,y,w),V(w,y,-p),V(-p,y,-w),V(-w,y,p)][j]}
 for(let side=0;side<4;side++){
  let last
  for(let i=0;i<=46;i++){
   let x=(i/46-.5)*88,y=6.9+40.3*Math.sqrt(Math.max(0,1-(x/44)**2))
   let z=60-.412*y
   let a=face(side,x,y,z),b=face(side,x*.996,y+2.9,z-1.3)
   if(last){beam(last[0],a,1.48,ochre);beam(last[1],b,1.1,iron);beam(last[0],b,.46,pale);beam(last[1],a,.37,iron)}
   if(i%2===0&&Math.abs(x)<35){
     beam(b,face(side,x*.875,55,36),.56,iron)
     beam(b,face(side,x*.875+3.7,55,36),.31,ochre)
   }
   last=[a,b]
  }
  for(let i=12;i<legs.length-1;i++){
   const [y,z,w]=legs[i],[h,l,b]=legs[i+1],a=z-w/2,e=l-b/2,p=z+w/2,r=l+b/2
   const f=side
   const a0=face(f,-a,y,p),a1=face(f,a,y,p),b0=face(f,-e,h,r),b1=face(f,e,h,r)
   const wide= y<150?.99:.68
   beam(a0,a1,wide,iron)
   cross(a0,a1,b0,b1,wide*.92,ochre)
   if(i%2===0)beam(a0.clone().lerp(b0,.5),a1.clone().lerp(b1,.5),wide*.47,pale)
  }
 }
 function platform(y,size,thick){
  box(V(0,y,0),size,thick,size,deep)
  box(V(0,y+thick/2,0),size+1,.55,size+1,ochre)
  box(V(0,y-thick/2,0),size+.46,.56,size+.46,ochre)
  for(let j=0;j<4;j++){
    let n=Math.floor(size/1.8),z=size*.5+.08
    for(let i=0;i<n;i++){
     let x=size*(i/n-.5)
     beam(face(j,x,y-thick/2,z),face(j,x+size/n,y+thick/2,z),.29,pale)
     beam(face(j,x+size/n,y-thick/2,z),face(j,x,y+thick/2,z),.29,ochre)
     points.box(face(j,x,y+thick/2+.47,z),.73,.48,.73,light)
    }
    beam(face(j,-z,y+thick*.5+1.47,z),face(j,z,y+thick*.5+1.47,z),.33,ochre)
  }
 }
 platform(56,71,5);platform(59.9,68,1.6);platform(114.7,42.8,4.6);platform(119.8,38,2.)
 platform(275.6,18.9,3);platform(280,16.6,4)
 for(let side=0;side<4;side++){
   for(let q of [-1,1]){
    beam(face(side,5*q,282,5),face(side,2*q,300,2),1.42,iron)
    beam(face(side,5*q,282,5),face(side,-2*q,300,2),.56,ochre)
   }
 }
 for(let y of [282,287,292,297,301,305]){let s=(308-y)*.38+3.;box(V(0,y,0),s,.87,s,ochre)}
 beam(V(0,280,0),V(0,313,0),2.4,iron);beam(V(0,309,0),V(0,330,0),1.12,pale)
 points.box(V(0,330,0),1.6,1.6,1.6,[1.3,.67,.38])
}

// A malha cenográfica segue o eixo do jardim e do Sena.
function quarteiroes(town,water,gardens,points){
 const rand=rng(36157),{box,beam}=town,Y=V(0,1,0)
 const turn=a=>new T.Quaternion().setFromAxisAngle(Y,a)
 const pave=[.22,.28,.34],park=[.124,.322,.275],sand=[.64,.593,.515]
 box(V(0,-4,0),16000,5,16000,pave)
 box(V(0,-2,2000),9100,4,4360,pave)
 box(V(0,-2,-2500),9100,4,4300,pave)
 water.box(V(0,-1.62,-264),8400,1,172,[.13,.25,.43])
 for(let z of [-348,-182]){
   box(V(0,-.32,z),9000,2.2,6,sand)
   for(let x=-2300;x<2300;x+=22){
    points.box(V(x,2.2,z),1.22,1.12,1.22,[1.32,1.02,.68])
    if(rand()>.12)gardens.box(V(x,4.3,z+(z<-300?-6:6)),10+rand()*5,11,10,[.213,.337,.223])
   }
 }
 for(let x of [-1730,-975,-532,0,630,1275,1910]){
  let width=x?26:37
  box(V(x,6,-264),width,3.4,198,sand)
  for(let i=-2;i<=2;i++){
   box(V(x,1,-264+i*38),width+2,7,4,[.38,.41,.42])
   for(let j of [-1,1])points.box(V(x+j*width*.5,8,-264+i*38),1.33,1.79,1.32,light)
  }
  for(let j of [-1,1]){
   beam(V(x+j*width*.5,7.95,-358),V(x+j*width*.5,7.95,-170),.86,sand)
  }
 }
 function row(x,z,size,deep,floors,a){
  let y=floors*3.41,k=.71+rand()*.52
  let m=turn(a)
  box(V(x,y/2,z),size,y,deep,[.521*k,.54*k,.588*k],m)
  box(V(x,y+1.86,z),size*.96,4.18,deep*.97,[.227*k,.276*k,.366*k],m)
  if(rand()<.6)box(V(x,y+4.34,z),size*.88,1.68,deep*.62,[.202*k,.26*k,.328*k],m)
  if(rand()<.72)box(V(x+rand()*5,y+6.13,z),2.48,5.12,4.72,[.432,.384,.356],m)
 }
 for(let i=-24;i<=24;i++)for(let k=-23;k<=23;k++){
  let x=i*106+18*Math.sin(k*.5+i*.22),z=k*90+8*Math.cos(i*.51-k*.23)
  if(Math.abs(z+264)<132||Math.abs(x)<174&&z>-161&&z<1028||Math.abs(x)<125&&z< -338&&z>-680)continue
  if(rand()<.042)continue
  let dist=Math.hypot(x,z)
  const a=.042*Math.sin(x*.01)+.22*Math.sin(z*.0019)
  let H=Math.floor(3.1+rand()*5.1)
  if(dist>1630){row(x,z,87,64,H+(rand()<.07?5:1),a);continue}
  for(let side of [-1,1]){
   row(x+Math.sin(a)*side*26,z+Math.cos(a)*side*26,86,19,H+Math.floor(rand()*2),a)
   row(x+Math.cos(a)*side*33,z-Math.sin(a)*side*33,20,36,Math.floor(3.95+rand()*3),a)
   for(let q=0;q<4;q++){
    if(dist<845&&rand()<.88)gardens.box(V(x+side*49,5.38,z+q*17-30),8.8,11,11,[.142,.298,.221])
   }
  }
  if(Math.abs(i)%4===2||Math.abs(k)%6===1){
   for(let b=0;b<4;b++)points.box(V(x+48,2,z-34+b*17),1.,1.16,1.,[1.12,.87,.55])
  }
 }
 box(V(0,.27,416),300,.35,1120,sand)
 for(let i=0;i<6;i++){
  let z=165+144*i
  box(V(0,.482,z),137,.3,117,park)
  for(let side of [-1,1]){
   box(V(119*side,.44,z),56,.39,116,park)
   for(let j=0;j<8;j++){
    for(let k=0;k<3;k++)gardens.box(V((95+k*21)*side,6,z-54+j*15),15.,16*rand()+7,16,[.16,.33,.26])
    points.box(V(79*side,1.8,z-58+j*15),1.03,.82,1.25,light)
   }
  }
 }
 for(let i=0;i<580;i++){
  let a=rand()*tau,r=71+rand()*80
  if(Math.abs(Math.sin(a))<.22||Math.abs(Math.cos(a))<.21)continue
  gardens.box(V(Math.sin(a)*r,4.5,Math.cos(a)*r),8+rand()*7,8+rand()*10,9+rand()*8,[.14,.32,.21])
 }
 for(let i=0;i<255;i++){
  const x=rand()*5100-2480
  box(V(x,14,-1920-rand()*650),rand()*58+33,42+rand()**1.7*224,56,[.31,.36,.42])
 }
}
const vue=spline([
 // lente em metros · altura e azimute · alvo da câmera
 [18.90,5170,73,-51,255,0,-16],
 [19.44,3460,69,-48,225,0,-12],
 [19.93,1820,59,-41,181,0,-7],
 [20.44,764,37,-29,149,1.5,-3.8],
 [20.96,668,13,-16,155,10,-.35],
 [21.51,649,6,3,163,13,1.37],
 [22.23,615,1.3,18,164,6,.1],
 [22.86,472,-5,32,181,-21,-2],
 [23.26,331,-7,44,213,-29,-2.78]
])
export function chegada(w,h){
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(36,w/h,2,12000)
 const daylight=V(.34,.105,-1.).normalize()
 let u=uniform({t:0,sun:daylight,aspect:w/h,right:V(),up:V(),ray:V()})
 const tower=lot(scene,u,1),city=lot(scene,u,0),water=lot(scene,u,2),lights=lot(scene,u,3),trees=lot(scene,u,0,new T.IcosahedronGeometry(.5,0))
 eiffel(tower,lights);quarteiroes(city,water,trees,lights)
 for(let m of [tower,city,water,lights,trees])m.flush()
 screen(scene,lib+`
 uniform vec3 sun,right,up,ray;
 uniform float t,aspect;
 void main(){
  vec2 p=(coord-.5)*vec2(aspect,1.)*.64984;
  vec3 v=normalize(ray+right*p.x+up*p.y);
  float h=v.y;
  float sunDist=length(v-sun);
  vec3 horizon=mix(vec3(.74,.797,.89),vec3(1.,.768,.6),sm(.5,.036,sunDist));
  vec3 col=mix(horizon,vec3(.14,.365,.676),sm(-.088,.392,h));
  vec2 uv=v.xy/(abs(v.z)+.041);
  float vapor=fbm(uv*vec2(4.,23.)+vec2(.026*t,.008*t));
  col+=.14*(vapor-.42)*vec3(1.,.79,.91);
  col+=vec3(.47,.34,.20)*ga(sunDist,.180)+vec3(.29,.39,.56)*ga(sunDist,.036);
  col+=sm(.016,.012,sunDist);
  gl_FragColor=vec4(col,1.);
 }`,u)
 function setup(t){
   let [r,alt,bearing,aim,lateral,roll]=vue(t)
   u.t.value=t
   let pos=V(r*Math.cos(alt*d)*Math.sin(bearing*d),r*Math.sin(alt*d)+aim,r*Math.cos(alt*d)*Math.cos(bearing*d))
   cam.position.copy(pos);cam.lookAt(V(lateral,aim,-4));cam.rotateZ(roll*d);cam.updateMatrixWorld(true)
   u.right.value.setFromMatrixColumn(cam.matrixWorld,0)
   u.up.value.setFromMatrixColumn(cam.matrixWorld,1)
   u.ray.value.setFromMatrixColumn(cam.matrixWorld,2).negate()
 }
 return {scene,cam,setup}
}
