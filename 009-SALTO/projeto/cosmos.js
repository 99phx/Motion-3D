import {T,mesh,group,v,ss,rand,mix,TAU,clamp,flat} from './base.js'
// Domo muito além dos satélites. A nuvem de gás é amostrada sobre o
// raio da câmera para responder à rotação sem deslizar sobre o planeta.
export function galaxy(sc){
 const seconds={value:0},turn={value:0},night={value:0}
 const sky=new T.ShaderMaterial({uniforms:{seconds,turn,night},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float seconds,turn,night;
 float seed(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1193,.1137,.1093));q+=dot(q,q.yzx+34.679);return fract(q.x*q.z+q.y*q.x);}
 float noise(vec2 p){
   vec2 ip=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(seed(ip),seed(ip+vec2(1.,0.)),u.x),mix(seed(ip+vec2(0.,1.)),seed(ip+1.),u.x),u.y);
 }
 float fbm(vec2 p){
   float sum=0.,amp=.56;
   for(int i=0;i<6;i++){
    sum+=amp*noise(p);p=mat2(1.574,1.42,-1.42,1.574)*p+vec2(45.,73.);
    amp*=.483;
   }
   return sum;
 }
 float stars(vec2 p,float limit){
   vec2 q=fract(p)-.5,id=floor(p);
   float star=seed(id);
   q+=(vec2(seed(id+1.),seed(id-2.))-.5)*.7;
   float light=smoothstep(limit,1.,star)*(.78+.22*sin(star*4871.+seconds*1.73));
   return light*(exp(-dot(q,q)*1509.)+.066*exp(-dot(q,q)*114.));
 }
 void main(){
   vec3 d=normalize(dir);
   vec2 uv=d.xy/(.32-d.z)*2.39;
   vec2 p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*uv+vec2(-seconds*.017,.019*seconds);
   vec2 q=p*2.6;
   float h=fbm(q+6.71);
   float m=fbm(q*1.43+vec2(-h*4.1,h*1.88));
   float r=fbm(q*2.1-m*2.64+vec2(3.,9.));
   float cloud=pow(max(0.,.5*m+.3*r+.36*h-.16),2.81);
   float band=exp(-pow(abs(p.y*.84-p.x*.68+.21*h+.16*r-.28)*2.38,2.));
   vec3 rgb=vec3(.00087,.0015,.0071)+vec3(.00055,.002,.022)*h;
   vec3 gas=mix(vec3(.073,.019,.6),vec3(.006,.129,.76),smoothstep(.18,.65,h));
   gas=mix(gas,vec3(.048,.39,.91),smoothstep(.53,.92,m));
   rgb+=gas*cloud*(.148+1.76*band);
   rgb+=vec3(.01,.035,.46)*exp(-dot(uv,uv)*6.8);
   rgb+=vec3(.009,.13,.43)*exp(-dot(uv+vec2(.39,-.32),uv+vec2(.39,-.32))*41.);
   float far=stars(p*81.,.969)+.34*stars(p*170.+13.,.86);
   rgb+=far*mix(vec3(.56,.8,1.),vec3(.93,.81,1.),m);
   rgb*=1.-.82*night;
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
 }`})
 const dome=mesh(sc,new T.SphereGeometry(175,44,30),sky)
 dome.renderOrder=-99
 // A poeira próxima e as estrelas distantes têm paralaxes distintas.
 const pts=new T.BufferGeometry(),positions=[],rnd=[]
 for(let i=0;i<1760;i++){
   positions.push(29*(rand(i+499)-.5),34*(rand(i+6367)-.5),-35+38*rand(i+7848))
   rnd.push(rand(i+888))
 }
 pts.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 pts.setAttribute('seed',new T.Float32BufferAttribute(rnd,1))
 const starlight=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{seconds,night},
 vertexShader:`attribute float seed;varying float light,tint;
 uniform float seconds,night;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   light=(.48+.5*sin(1.4*seconds+seed*888.))*(.29+seed*.71)*smoothstep(2.6,7.,-p.z)*(1.-.7*night);
   tint=seed;
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp((124.+335.*pow(seed,6.))/max(1.,-p.z),3.,51.);
 }`,
 fragmentShader:`varying float light,tint;
 void main(){
   vec2 q=gl_PointCoord-.5;
   float a=exp(-dot(q,q)*114.)+.29*exp(-dot(q,q)*20.);
   float pin=exp(-abs(q.x)*81.-abs(q.y)*6.)+exp(-abs(q.y)*114.-abs(q.x)*5.);
   vec3 tint0=tint>.91?vec3(.98,.89,.7):vec3(.53,.85,1.);
   gl_FragColor=vec4(tint0,light*(a+.61*pin));
 }`})
 const stars=new T.Points(pts,starlight);sc.add(stars)
 return function(f,cam){
   const time=(f-1560)/60
   night.value=ss(1762,1870,f)*.8
   seconds.value=time
   turn.value=-.09+.16*Math.cos(time*.48)+.28*ss(1610,1730,f)
   dome.position.copy(cam.position)
   stars.rotation.z=.093*time;stars.position.set(time*.54,-.29*time,0)
 }
}

// Anéis cheios, linhas de gelo e campos de fragmentos têm sua própria
// velocidade angular. A esfera tapa a metade posterior pelo teste de Z.
export function orbit(root){
 const disk=group(root),t={value:0},charge={value:0}
 const shell=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{t,charge},
 vertexShader:`varying vec3 P;varying vec3 E;
 void main(){P=position;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);}`,
 fragmentShader:`varying vec3 P,E;uniform float t,charge;
 float hash(float p){return fract(sin(p)*43758.3);}
 float wave(float x,float b){return exp(-x*x/(b*b));}
 void main(){
   float r=length(P.xy),a=atan(P.y,P.x),x=r-1.28;
   float s=a+t*(1.+.38/r);
   float grit=hash(floor(x*231.)),stripe=pow(.5+.5*sin(x*458.+2.*sin(31.*x)),2.);
   float mask=smoothstep(.0,.083,x)*(1.-smoothstep(.82,1.03,x));
   float belt=mask*(.13+.63*grit+.24*stripe)*(.47+.5*pow(abs(cos(s*.5)),4.));
   belt*=.16+.83*smoothstep(.004,.053,abs(x-.64));
   float wire=wave(x-.043,.0051)+.72*wave(x-.719,.011)+wave(x-.799,.0022)+1.34*wave(x-.113,.009)+wave(x-.57,.004);
   float haze=wave(x-.12,.19)*.51+wave(x-.733,.06)*.55;
   float flare=pow(max(0.,cos(s*2.+.42*t)),37.);
   vec3 col=mix(vec3(.008,.078,.93),vec3(.18,.55,1.),.5+.5*sin(x*14.-t*.84));
   col=col*(.73+1.28*flare+.76*belt)+vec3(.57,.78,1.)*(1.6*wire+charge);
   float shadow=.41+.59*smoothstep(-1.,.53,cos(a-1.12));
   gl_FragColor=vec4(col*shadow,clamp(.2*haze+wire+belt*(.74+flare)+charge*.3,0.,1.));
   #include <colorspace_fragment>
 }`})
 const plate=mesh(disk,new T.RingGeometry(1.14,2.48,260,1),shell)
 const rock=new T.IcosahedronGeometry(1,0)
 const dust=new T.InstancedMesh(rock,new T.MeshStandardMaterial({roughness:.31,metalness:.58,color:0xffffff}),1380)
 dust.frustumCulled=false;disk.add(dust)
 const c=new T.Color(),pal=[0xc8e6ff,0x276bff,0x76e5ff,0x1336ff,0x8c99ff]
 const tmp=new T.Object3D()
 const chips=Array.from({length:dust.count},(_,k)=>{
   dust.setColorAt(k,c.set(pal[k%5]))
   return {r:1.30+1.1*rand(k),a:TAU*rand(k+4751),size:.002+.017*rand(k+10000)**4,z:(rand(k+891)-.5)*.133}
 })
 return {disk,move(f){
   t.value=(f-1600)*.021;charge.value=ss(1726,1750,f)-ss(1750,1772,f)
   const tilt=.63+.23*Math.cos(.021*(f-1620))-.94*ss(1710,1787,f)
   disk.rotation.set(1.075+.14*Math.sin((f-1648)*.029)+1.204*ss(1764,1798,f),0,tilt,'ZXY')
   for(let i=0;i<chips.length;i++){
     let {r,a,size,z}=chips[i],phi=a-t.value*2.32/Math.pow(r,1.5)
     tmp.position.set(r*Math.cos(phi),r*Math.sin(phi),z)
     tmp.rotation.set(phi,a*3.7,t.value+i*5.23)
     tmp.scale.set(size*.96,size*1.41,size*.72)
     tmp.updateMatrix();dust.setMatrixAt(i,tmp.matrix)
   }
   dust.instanceMatrix.needsUpdate=true
 }}
}
