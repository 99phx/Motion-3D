import {T,group,mesh,ctx,tex,grad,glow,rand,clamp,ss,v,mix,TAU,D,W,H} from './base.js'
import {SVGLoader} from './lib/SVGLoader.js'
import {fontScale,contours} from './arte/letras.js'
// Mesmo contorno para o esmalte e a grade de destino das partículas.
// As quatro letras têm profundidade real, incluindo os vazios de a e b.
export function signature(sc,fl){
 const pane=group(sc),rail=group(pane),clock={value:0}
 const ratio=339/fontScale,sw=10.5
 const glyphs=[...'Labs'].map((ch,i)=>({ch,advance:contours[ch][0]*ratio+(i<3?8:0),path:contours[ch][1]}))
 const width=glyphs.reduce((a,b)=>a+b.advance,0)
 const glass=new T.ShaderMaterial({uniforms:{clock},
 vertexShader:`varying vec3 P,N,E;
 void main(){
   P=position;N=normalMatrix*normal;E=-(modelViewMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*vec4(-E,1.);
 }`,
 fragmentShader:`varying vec3 P,N,E;uniform float clock;
 void main(){
  vec2 cells=floor(P.xy/10.5);
  float seed=mod(17.*cells.x+31.*cells.y+7.*cells.x*cells.y+49000.,83.)/83.;
  float arrive=1813.+(cells.x+.5)*.698+25.7+seed*8.-cells.y*.32;
  float delta=clock-arrive;
  if(delta<0.)discard;
  vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);
  float key=clamp(dot(n,normalize(vec3(-.42,.51,.75))),0.,1.);
  float fres=pow(1.-abs(dot(n,e)),2.1);
  float grain=fract(sin(dot(floor(P.xy*1.8+P.z*.15),vec2(15.273,112.3)))*12941.97);
  float h=smoothstep(-126.,133.,P.y);
  float face=smoothstep(17.8,21.7,P.z);
  vec3 edge=mix(vec3(.002,.015,.117),vec3(.018,.22,.89),.18+.76*key);
  edge+=vec3(.19,.61,1.)*pow(max(0.,r.y*.7-r.x*.48+.22),18.)*.66;
  edge+=vec3(.09,.51,.97)*exp(-abs(P.z-6.)*1.21);
  vec3 frost=mix(vec3(.4,.66,.94),vec3(1.,.997,1.),pow(h,.76));
  vec3 enamel=frost*(.68+.45*key+.011*grain);
  float stripe=P.x+P.y*.28-(-593.+1326.*smoothstep(1886.,1968.,clock));
  float glint=exp(-pow(abs(stripe)/57.,2.));
  float rim=exp(-abs(P.z-20.1)*.94);
  edge+=vec3(.12,.36,.84)*(.43+glint)*exp(-abs(P.z+7.)*.58);
  vec3 rgb=mix(edge,enamel,face)+vec3(.41,.76,.99)*rim*(.53+.28*r.x)+vec3(.19,.58,.87)*(.68*glint+.29*fres);
  vec2 g=abs(fract(P.xy/10.5)-.5);
  float border=1.-smoothstep(.37,.48,max(g.x,g.y));
  float burn=1.-smoothstep(1.,18.,delta);
  vec3 pulse=mix(vec3(.018,.061,.91),vec3(.058,.9,1.),seed);
  rgb=mix(rgb,pulse*(.18+.84*border)+vec3(.97,1.,1.)*border*pow(seed,3.)*.94,burn);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`})
 let at=-width/2,points=[]
 const sample=ctx(16,16)
 for(const {ch,path,advance} of glyphs){
   const shape=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+path+'"/></svg>').paths[0]
   const g=new T.ExtrudeGeometry(SVGLoader.createShapes(shape),{depth:335,bevelSize:19,bevelThickness:24,bevelSegments:6,curveSegments:18})
   g.scale(ratio,ratio,ratio);g.translate(at,-121,-37)
   mesh(rail,g,glass)
   const path2=new Path2D(path)
   for(let i=Math.floor(at/sw)-1;i<Math.ceil((at+advance)/sw);i++)for(let j=-13;j<=12;j++){
      let x=(i+.5)*sw,y=(j+.5)*sw
      if(!sample.isPointInPath(path2,(x-at)/ratio,(y+121)/ratio))continue
      let seed=(17*i+31*j+7*i*j+49000)%83/83
      let finish=1813+(i+.5)*.698+25.7+seed*8-j*.32
      const k=points.length
      points.push({x,y,i,j,seed,finish,start:1779+rand(k+941)*17,spin:rand(k+651),size:rand(k+301)})
   }
   at+=advance
 }
 const cube=new T.BoxGeometry(1,1,1)
 const light=new T.MeshBasicMaterial({color:0xffffff})
 const chips=new T.InstancedMesh(cube,light,points.length)
 const helper=new T.Object3D(),q=new T.Color()
 chips.frustumCulled=false;pane.add(chips)
 const glowMap=ctx(100,100)
 glow(glowMap,50,50,50,50,'#1a53ff',.31)
 glow(glowMap,50,50,26,26,'#61dfff',.66)
 const haze=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(glowMap),blending:T.AdditiveBlending,transparent:true,depthWrite:false}),points.length)
 haze.frustumCulled=false;haze.renderOrder=4;pane.add(haze)
 const endX=x=>Math.cos(.049*x)
 let surge=0
 function update(f,dist,trail){
   pane.visible=f>1778
   if(!pane.visible)return
   rail.visible=f>1807
   const t=f-1873,settle=1-ss(1795,1884,f),wave=Math.sin(t*.111)*Math.exp(-Math.max(t,0)*.049)
   clock.value=f
   pane.scale.setScalar(.956/270)
   pane.position.set(0,(960-1135-89*settle+3.8*Math.sin(f*.047))/270,dist-fl/270)
   rail.rotation.set(.18*settle+.083+.051*Math.sin(t*.039+.29)+.018*wave,-.221*settle+.079*Math.sin(t*.029-.61),-.089*settle+.005*Math.cos(t*.038))
   rail.scale.setScalar(1-.19*settle+.042*wave*ss(1855,1880,f))
   rail.updateMatrix()
   chips.visible=haze.visible=f<1884
   if(f>=1884)return
   let n=0,totalHot=0
   for(let [k,o] of points.entries()){
     const {x,y,i,j,seed,finish,start,spin,size}=o
     if(f<start||f>finish+8)continue
     const life=clamp((f-start)/(finish-start)),step=1-(1-life)**2.3,a=spin*TAU,step2=ss(.0,1,life)
     const arc=Math.sin(Math.PI*life)
     const tail=1-ss(finish-1,finish+8,f)
     const [px,py]=trail(start)
     const z0=1203+107*seed
     const aim=v(x,y,24).applyMatrix4(rail.matrix)
     const ax=(px-540)*(1-z0/fl),ay=(960-py)*(1-z0/fl)-pane.position.y*270
     const X=mix(ax,aim.x,step)+arc*(Math.cos(a)*(.29+size)*418+(1-step)*117)
     const Y=mix(ay,aim.y,step2)+arc*(Math.sin(a)*(.2+seed)*385+146*endX(i+j)*Math.sin(life*5.67))
     const Z=mix(z0,aim.z,step2)+arc*(183-483*seed)
     const hot=ss(finish-9,finish-1,f)
     totalHot+=hot*tail
     const scale=mix(1.26+size**2*6.16,9.96,step2)*ss(0,.15,life)*tail
     helper.position.set(X,Y,Z)
     helper.rotation.set((2*seed+life*4.1)*(1-step2),a*(1-step),(-.84+spin*5.)*arc)
     helper.scale.set(scale,scale,.78*scale)
     helper.updateMatrix();chips.setMatrixAt(n,helper.matrix)
     q.set(seed>.87?0xcfffff:seed>.57?0x3fddff:seed>.23?0x136eff:0x2044ff)
     if(life<.53&&size>.72)q.set(0xffb231).lerp(new T.Color(0x49bdff),life/.53)
     q.lerp(new T.Color(0xffffff),hot*.61)
     chips.setColorAt(n,q)
     helper.rotation.set(0,0,0);helper.position.z+=scale*.91
     helper.scale.setScalar(scale*(3.1+2.58*hot))
     helper.updateMatrix();haze.setMatrixAt(n,helper.matrix)
     n++
   }
   chips.count=haze.count=n
   if(n){
    chips.instanceMatrix.needsUpdate=true;chips.instanceColor.needsUpdate=true;haze.instanceMatrix.needsUpdate=true
   }
   surge=clamp(totalHot/67)
 }
 update.fx=(c,f,cam)=>{
   if(f<1785)return
   c.save();c.globalCompositeOperation='screen'
   if(f<1883){
      const x=540+(f-1843)*15.06,y=1125+71*Math.sin(f*.22)
      const amount=ss(1804,1821,f)*(1-ss(1867,1881,f))*surge
      glow(c,x,1141,398,506,'#0a42fd',amount*.46)
      glow(c,x,y,184,120,'#1e9ffe',amount*.41)
      glow(c,x,y,359,4,'#6ffbff',amount*.51)
      glow(c,x,y,47,47,'#e2feff',amount*.56)
   }
   const late=ss(1897,1950,f)
   const glint=Math.sin(Math.PI*late)**4
   if(glint>0){
      const x=341+312*late
      glow(c,x,1035,118,104,'#5eacff',glint*.52)
      glow(c,x,1035,156,3.5,'#92d6ff',glint*.48)
   }
   c.restore()
 }
 return update
}
