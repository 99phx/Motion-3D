import {charge,tones} from './relevo.js'
import {T,ctx,tex,glow,grad,spline,ss,mix,D,TAU,W,H,mat,flat,sun,group,comp,lens,rand,box,v,mesh} from './base.js'
import {bot} from './agentes.js'
import {sign,symbols,claude} from './acervo.js'

const floor=-1.68,axis=4.31
const rail=spline([[924,-38,.21,12,-8],[941,-28,-1.62,10,2],[958,-19,-1.4,12,4],[975,-11,0,11,-6],[994,1,1.1,7.6,-9],[1010,8,-1.35,3.46,-6],[1027,18,-.22,2.46,8],[1042,26,1.29,2.37,11],[1057,37,1,2.8,2],[1077,50,-1.63,3.43,-12],[1094,61,-.9,2.9,-9],[1110,73,1.03,2.07,8],[1128,89,.46,1.94,11],[1144,111,-.26,2.64,-5]])
const end=rail(1139)[0],gateZ=end+10.39

// As fachadas recebem a luz do vão central. As colunas recuadas
// são separadas por uma camada de neblina calculada pela distância.
function buildings(sc){
 const geo=new T.BoxGeometry(1,1,1)
 const m=new T.ShaderMaterial({vertexShader:`
 varying vec3 P,N;varying float seed;
 void main(){
   seed=instanceMatrix[3].z;
   vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
   P=w.xyz;N=normal;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 varying vec3 P,N;varying float seed;
 float hash(vec2 p){return fract(sin(dot(p,vec2(89.21,18.15)))*44567.12);}
 void main(){
   vec3 delta=P-cameraPosition;
   float d=length(delta),up=smoothstep(-1.7,23.,P.y);
   float side=abs(N.x);
   vec2 uv=vec2(mix(P.x,P.z,side)*1.72+seed,P.y*1.47);
   vec2 grid=fract(uv)-.5;
   float rnd=hash(floor(uv)+vec2(0.,seed));
   float window=(1.-smoothstep(.39,.48,abs(grid.x)))*(1.-smoothstep(.18,.32,abs(grid.y)));
   float mullion=smoothstep(.42,.49,abs(grid.x));
   float coffer=abs(fract((mix(P.x,P.z,side)+seed)*.39)-.5);
   float edge=1.-smoothstep(.007,.018,coffer);
   float row=smoothstep(.31,.39,hash(vec2(seed,123.)));
   float band=1.-smoothstep(.02,.075,abs(fract(P.y*.236+.22)-.5));
   float room=step(.807,rnd)*pow(rnd,12.);
   vec3 col=mix(vec3(.0012,.003,.021),vec3(.004,.022,.108),up)*(1.+1.3*side);
   col*=1.-.46*mullion-.36*band;
   col+=vec3(.006,.031,.17)*edge*(.18+.82*up);
   col+=vec3(.022,.19,.61)*row*edge*pow(max(0.,sin(seed*.75+P.y*.22)),2.);
   col+=vec3(.001,.008,.046)*exp(-coffer*10.)*row;
   col+=vec3(.009,.049,.27)*pow(abs(dot(normalize(delta),N)),4.)*(.22+up);
   col+=window*mix(vec3(.005,.022,.097),vec3(.21,.59,1.),rnd)*(.038+.54*room);
   col+=band*vec3(.005,.018,.114)*up;
   col+=vec3(.008,.042,.41)*exp(-abs(P.y-1.62)*.71)*side;
   if(N.y>.5)col=vec3(.008,.048,.24);
   float haze=1.-exp(-.00063*d*d);
   vec3 hazeCol=mix(vec3(.004,.022,.25),vec3(.007,.079,.69),smoothstep(9.,51.,d));
   gl_FragColor=vec4(mix(col,hazeCol,haze*.86),1.);
   #include <colorspace_fragment>
 }`})
 const items=[]
 for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<23;i++){
   const k=493*s+11*i+283*j,z=7.7-i*6.27+rand(k)*1.72
   let width=3.7+rand(k+7)*3.12,depth=4.15+rand(k+111)*2.08
   let x=s*(9.27+width/2+j*6.55+rand(k+4)*2.95)
   let h=4.68+rand(k+6)**1.4*(12+11*j)+7*j
   items.push([x,h*.5+floor,z,width,h,depth])
   if(i%2===0)items.push([x,h+floor+.72,z,width*.79,1.44,depth*.81])
 }
 const towers=new T.InstancedMesh(geo,m,items.length)
 items.forEach(([x,y,z,w,h,d],i)=>towers.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
 sc.add(towers)
}

// Reflexão planar da própria cena. A câmera é espelhada no piso,
// com aspereza e ranhuras aplicadas apenas à imagem refletida.
function mirror(sc,cam){
 const screen=new T.WebGLRenderTarget(768,432,{colorSpace:T.SRGBColorSpace})
 const lens=cam.clone(),u={image:{value:screen.texture},phase:{value:0}}
 const m=new T.ShaderMaterial({uniforms:u,vertexShader:`
 varying vec3 P;varying vec4 proj;
 void main(){P=(modelMatrix*vec4(position,1.)).xyz;proj=projectionMatrix*viewMatrix*vec4(P,1.);gl_Position=proj;}`,fragmentShader:`
 uniform sampler2D image;uniform float phase;
 varying vec3 P;varying vec4 proj;
 float hash(vec2 p){return fract(sin(dot(p,vec2(89.21,18.15)))*44129.12);}
 void main(){
   vec2 st=proj.xy/proj.w*vec2(.5,-.5)+.5;
   float x=abs(P.x),d=length(cameraPosition-P);
   float grain=hash(floor(P.xz*vec2(49.,153.)))-.5;
   float seam=smoothstep(.494,.499,abs(fract(P.z*.25)-.5));
   float h=hash(floor(P.xz*vec2(1.2,81.)))-.5;
   st.y+=.005*h+.005*grain;
   vec3 reflected=texture2D(image,st).rgb*.32;
   for(int j=1;j<=3;j++){
     vec2 k=vec2(.00039,.006)*float(j);
     reflected+=(texture2D(image,st+k).rgb+texture2D(image,st-k).rgb)*(.155-.021*float(j));
   }
   float fres=pow(1.-abs(normalize(cameraPosition-P).y),3.);
   vec3 col=vec3(.001,.004,.019)+reflected*vec3(.34,.37,.52)*(.57+.46*fres);
   col+=vec3(.001,.012,.088)*exp(-abs(x-5.35)*.97);
   col*=1.-seam*.46+grain*.16;
   float guide=exp(-abs(x-3.65)*41.)+.38*exp(-abs(x-3.86)*90.);
   float pulse=pow(max(0.,cos(P.z*.41-phase+sign(P.x))),21.);
   col+=vec3(.07,.38,1.)*(guide*(.16+pulse*.84)+.048*exp(-abs(x-3.65)*1.95));
   col=mix(col,vec3(.002,.021,.26),1.-exp(-.00057*d*d));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`})
 const ground=mesh(sc,new T.PlaneGeometry(28,145),m,0,floor,-58)
 ground.rotation.x=-Math.PI/2
 return (rd,f)=>{
   u.phase.value=f*.194
   if(window.medirRender||window.profundo)return
   cam.updateMatrixWorld()
   const front=cam.getWorldDirection(v());front.y*=-1
   lens.position.copy(cam.position);lens.position.y=2*floor-lens.position.y
   lens.up.set(0,1,0).applyQuaternion(cam.quaternion);lens.up.x*=-1;lens.up.z*=-1
   lens.lookAt(lens.position.clone().add(front))
   ground.visible=false
   rd.setRenderTarget(screen);rd.render(sc,lens);rd.setRenderTarget(null)
   ground.visible=true
 }
}
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.07,315)
 lens(cam,18)
 const icons=await symbols()
 sc.fog=new T.FogExp2(0x0c3295,.028)
 sc.add(new T.HemisphereLight(0xb0d4ff,0x0b1c50,1.43))
 sun(sc,0xe4f4ff,2.85,-3,5,3);sun(sc,0x215fff,4.15,4,2,-5)
 const sky=ctx(32,768)
 sky.fillStyle=grad(sky,0,0,0,768,'#030c38','#0b238a','#1a41ec','#2163f1','#0e339a')
 sky.fillRect(0,0,32,768)
 sc.background=tex(sky)
 const fade=ctx(256,256)
 for(const [r,opacity] of [[128,.2],[82,.34],[48,.51],[18,.83]])glow(fade,128,128,r,r,'#ffffff',opacity)
 const haloMap=tex(fade)
 function light(parent,color,x,y,z,r,a){
  let sp=new T.Sprite(new T.SpriteMaterial({color,map:haloMap,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending}))
  parent.add(sp);sp.position.set(x,y,z);sp.scale.set(r,r,1);return sp
 }
 buildings(sc)
 const reflect=mirror(sc,cam)
 const dark=mat(0x07132b,{roughness:.26,metalness:.56}),steel=mat(0x456797,{roughness:.28,metalness:.64}),blue=flat(0x1a41ec),ice=flat(0x72c8ff),wire=flat(0x2574ed)
 const forms=[],stations=[],clearance={value:0}
 const liftMap=ctx(128,256)
 liftMap.fillStyle=grad(liftMap,0,0,0,256,'#0b55ff00','#0d61ff12','#0f71ff47','#60cdffb2')
 liftMap.fillRect(0,0,128,256)
 const beam=flat(0xffffff,{map:tex(liftMap),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.54})
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   let x=s*(8.04+j*.54)
   box(sc,.11,.28,119,0,dark,x,-.74-j*.33,-52)
   box(sc,.083,.037,118,0,j?ice:blue,x-s*.05,-.66-j*.33,-52)
  }
  for(let i=0;i<9;i++){
   const k=2*i+(s>0?1:0),x=s*(5.86+.62*Math.sin(i*1.68+s)),z=-11.75-i*9.24-(s>0?3.7:0),y=3.23+1.22*Math.cos(i*1.51+s*.95)+(i%2?.53:-.53)
   const stand=group(sc,x,floor,z)
   for(let j=0;j<3;j++){
    mesh(stand,new T.CylinderGeometry(1.71-j*.15,1.74-j*.15,.28,48),j===1?steel:dark,0,.14+.28*j,0)
   }
   const hoop=mesh(stand,new T.TorusGeometry(1.43,.04,7,56),wire,0,.85,0)
   hoop.rotation.x=Math.PI/2
   const open=mesh(stand,new T.TorusGeometry(1.26,.036,6,44,Math.PI*1.48),ice,0,.89,0)
   open.rotation.x=Math.PI/2
   const stream=mesh(stand,new T.CylinderGeometry(1.05,1.31,1,60,1,true),beam,0,.89,0)
   stream.scale.y=(y-.55)
   stream.position.y+=stream.scale.y*.5
   const rig=group(sc,x,y,z),b=sign(rig,icons[k],k)
   b.scale.setScalar(k===0?3.5:3.05)
   // A emissão lateral diminui para dar precedência ao Claude no cruzamento.
   b.traverse(a=>{
    if(!a.isMesh||!a.material.isShaderMaterial)return
    const m=a.material.clone()
    m.uniforms=a.material.uniforms;m.uniforms.clearance=clearance
    m.fragmentShader='uniform float clearance;\n'+m.fragmentShader.replace('#include <colorspace_fragment>',`
     float zone=smoothstep(11.,28.,1./max(.001,gl_FragCoord.w));
     gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.002,.014,.115),zone*.71);
     gl_FragColor.rgb*=1.-.37*clearance*(1.-.91*progress);
     #include <colorspace_fragment>
    `)
    a.material=m
   })
   rig.rotation.y=-s*.31
   const aura=light(rig,0x1a62ff,0,0,-.68,7.2,.68)
   const lamp=light(stand,0x2c94ff,0,.93,0,4.5,.76);lamp.scale.y=1.6
   forms.push({k,b,y,rig,open,aura,lamp})
   // Fluxo de pacotes entre o processador e o símbolo.
   for(let t=0;t<4;t++){
     let a=mesh(stand,new T.BoxGeometry(.063,.127,.063),t===0?ice:wire)
     stations.push({a,t,k,y})
   }
  }
 }
 const jobs=Array.from({length:9},(_,i)=>{
   const r=group(sc),b=bot(r,i%6+1)
   b.o.scale.setScalar(1.51)
   const tail=light(r,0x276cff,0,0,-.68,3.2,.83)
   return {r,b,tail}
 })
 const logo=await claude(sc);logo.scale.setScalar(7.36)
 // O vidro do mascote recebe névoa calculada pela distância real.
 // A cópia local mantém os olhos animados pelos mesmos parâmetros.
 for(const node of jobs.map(a=>a.r)){
   node.traverse(a=>{
    let m=a.material
    if(!a.isMesh||!m?.isShaderMaterial||m.fog||!m.fragmentShader.includes('#include <colorspace_fragment>'))return
    a.material=m.clone();a.material.uniforms=m.uniforms
    a.material.fragmentShader=m.fragmentShader.replace('#include <colorspace_fragment>',`
     float streetDepth=1./max(.001,gl_FragCoord.w);
     float mistDensity=1.-exp(-.00105*pow(max(0.,streetDepth-10.),2.));
     gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.002,.023,.215),mistDensity);
     #include <colorspace_fragment>
    `)
   })
 }
 const aura=light(sc,0x339eff,0,4,-63.25,15,.69)
 const schedule=[998,1005,1016,1023,1034,1041,1046,1053,1060,1065,1077,1080,1088,1094,1100,1107,1111,1116]
 const blueHalo=new T.Color(0x1a61ff),sparkTint=new T.Color(0xff5a21)
 const gate=group(sc,0,axis,-gateZ)
 for(const [j,radius] of [510,400,320,244,193,151].entries()){
  const a=group(gate,0,0,10.39-960*5.52/radius)
  mesh(a,new T.TorusGeometry(5.69,.254,14,112),dark)
  mesh(a,new T.TorusGeometry(5.52,j===0?.119:.09,12,112),j%2?wire:ice,0,0,.207)
  mesh(a,new T.TorusGeometry(5.83,.037,7,112),blue,0,0,.247)
  for(let i=0;i<24;i++){
    let l=light(a,0x1464ff,5.51*Math.cos(i*TAU/24),5.51*Math.sin(i*TAU/24),.3,3.12,.63)
    l.material.fog=false
  }
 }
 mesh(gate,new T.CircleGeometry(7.1,90),flat(0x030c38,{fog:false}),0,0,-28)
 const vignette=ctx(W,H),shade=vignette.createRadialGradient(960,510,314,960,540,1130)
 shade.addColorStop(0,'#020b2400');shade.addColorStop(1,'#00061f9b')
 vignette.fillStyle=shade;vignette.fillRect(0,0,W,H)
 return (c,f)=>{
  let [z,x,y,roll]=rail(f)
  if(f>=1140)z=end+.97*(f-1139)
  const enter=ss(1110,1139,f)
  x*=1-enter;y=mix(y,axis,enter)
  cam.position.set(x,y,-z);cam.lookAt(.6*Math.sin(f*.114)*(1-enter),mix(2.29+2.12*(1-ss(992,1022,f)),axis,ss(1103,1139,f)),-z-15);cam.rotateZ(roll*D)
  for(const {b,k,rig,open,aura,lamp} of forms){
    const depth=-rig.position.z-z
    rig.visible=depth>1
    b.rotation.z=.12*Math.sin(k+f*.072)
    b.rotation.y=.33*Math.sin(k*2.04+f*.079);b.rotation.x=-.22+.11*Math.cos(f*.076+k)
    b.position.y=.29*Math.cos(.087*f+k*2)
    open.rotation.z=k*1.5+f*.124
    const fill=charge(b,f,schedule[k]-(k===10?20:16),schedule[k],roll*D)
    const ink=b.children[0].material.uniforms.accent.value
    let shine=Math.sin(Math.PI*fill)
    aura.material.color.copy(blueHalo).lerp(ink,Math.min(1,1.7*fill))
    lamp.material.color.copy(aura.material.color)
    aura.scale.setScalar(6.5+2.6*shine)
    const active=ss(1,8,depth)*(1-ss(13,27,depth))
    aura.material.opacity=.26+.39*active+.51*shine
    lamp.material.opacity=.31+.49*active+.19*shine
  }
  for(const {a,k,t,y} of stations){
    const p=((f-980)*.034+t*.25+k*.1)%1,angle=TAU*p+k
    a.position.set(.82*Math.sin(angle),.9+p*(y-.83),.82*Math.cos(angle))
    a.scale.y=1+2*Math.sin(p*Math.PI)
  }
  clearance.value=ss(1050,1064,f)*(1-ss(1071,1081,f))
  logo.position.set(0,4.12+10*ss(1070,1090,f),-62)
  logo.rotation.set(-.22+.09*Math.cos(.07*f),.55*Math.sin((f-1055)*.09),-.036*(f-1056))
  const mainP=charge(logo,f,1048,1076,roll*D,true)
  const surge=Math.sin(mainP*Math.PI)
  aura.position.y=logo.position.y
  aura.material.color.copy(blueHalo).lerp(sparkTint,ss(0,.48,mainP))
  aura.scale.setScalar(13+4.2*surge);aura.material.opacity=(.46+.48*surge)*ss(1024,1056,f)
  const companion=new T.Color(0x1a41ec).lerp(sparkTint,.45*surge)
  for(let [i,o] of jobs.entries()){
   const t=f-990,s=i%2?1:-1
   o.r.position.set(s*(2.45+1.11*Math.sin(f*.095+2.431*i)),1.44+.72*Math.sin(f*.116+i*1.4)+(i>=7?2.14*ss(1102,1127,f):0),-12.21-i*8.36-t*.158)
   o.r.rotation.z=.256*Math.cos(f*.087+i)
   o.r.rotation.y=-s*.224+.11*Math.sin(f*.09)
   o.r.visible=o.r.position.z+z<-.6
   o.b.wink(f,0,companion)
  }
  reflect(rd,f)
  const hero=ss(1048,1065,f)*(1-ss(1077,1090,f))
  const depth=mix(mix(10.5+11*(1-ss(960,998,f)),13.4,enter),Math.max(8.45,62-z),hero)
  comp(c,rd,sc,cam,{focus:depth,aperture:11.6+hero*3.1,max:11,ao:.46,clear:.103})
  if(!window.profundo)c.drawImage(vignette.canvas,0,0)

 }
}
