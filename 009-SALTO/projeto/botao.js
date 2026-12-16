import {stream} from './pulso.js'
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {finish} from './materia.js'
import {seta,percurso} from './canal.js'
export function botao3d(device){
 const outer=group(device,0,.142,0),r=group(outer),c=ctx(1828,244),map=tex(c,false)
 const dark=finish(0x08101d,0x304267,.55,.055);dark.transparent=false
 slab(r,.919,.128,.044,.063,.009,dark,0,0,-.0218)
 const cityView=ctx(W,H),frame=tex(cityView,false)
 const u={label:{value:map},avenue:{value:frame},reveal:{value:0},approach:{value:0},travel:{value:0}}
 // A própria face do botão vira uma janela. O recorte é a projeção da malha,
 // com a mesma distância nas quatro laterais e sem geometria circular adicional.
 const skin=new T.ShaderMaterial({uniforms:u,vertexShader:`
 varying vec2 localUV;
 void main(){localUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 localUV;uniform sampler2D label,avenue;
 uniform float reveal,approach,travel;
 void main(){
   vec3 base=texture2D(label,localUV).rgb;
   vec2 p=(localUV-.5)*vec2(.908,.118);
   float margin=.058-length(vec2(max(abs(p.x)-.395,0.),p.y));
   vec2 at=gl_FragCoord.xy/vec2(1080.,1920.);
   vec2 lens=at+(at-.5)*(.046*(1.-approach));
   lens.y+=.087*(1.-smoothstep(.24,.914,approach));
   vec3 city=texture2D(avenue,clamp(lens,0.,1.)).rgb;
   float shine=smoothstep(.0,.47,reveal)*(1.-smoothstep(.75,1.,approach));
   float glass=exp(-max(0.,margin)*91.);
   vec3 col=mix(base,city,reveal);
   float chrome=1.-smoothstep(.0004,.00175,abs(margin-.0035));
   float contour=1.-smoothstep(.0002,.00084,abs(margin-.0095));
   vec3 rail=vec3(.034,.35,1.)+vec3(.38,.46,.81)*(.5+.5*sin(p.x*14.-travel*5.7));
   col+=shine*(rail*(.31*glass+.34*contour)+vec3(.42,.88,1.)*chrome);
   col+=vec3(.018,.15,.81)*sin(3.14159*reveal)*.31;
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`})
 const layer=face(r,.908,.118,.057,skin,.001)
 const arrow=ctx(248,310);seta(arrow,26,20,0,2.13)
 const ptr=face(device,.124,.155,.004,flat(0xffffff,{map:tex(arrow),transparent:true,depthWrite:false}),.041)
 ptr.geometry.translate(.049,-.0675,0);ptr.renderOrder=16
 // Células em relevo surgem sobre o chanfro e acompanham a pressão.
 const photon=ctx(96,96)
 glow(photon,48,48,48,48,'#195cff',.45)
 glow(photon,48,48,27,27,'#5ae5ff',.75)
 rect(photon,40,40,16,16,1,'#ffffff')
 const sparks=new T.InstancedMesh(new T.PlaneGeometry(1,1),flat(0xffffff,{map:tex(photon),depthWrite:false,transparent:true,blending:T.AdditiveBlending}),123)
 sparks.frustumCulled=false;sparks.renderOrder=4;r.add(sparks)
 const run=new T.Object3D()
 function update(real){
  let f=real+23*ss(874,921,real)
  const lift=ss(824,894,real),press=ss(941,950,f)-ss(950,958,f),k=ss(950,959,f),b=Math.sin((f-950)*.34)*Math.exp(-Math.max(0,f-950)*.114)*ss(949,953,f)
  outer.position.z=.003+lift*.048-.029*press+.018*b
  const opening=ss(958,977,real),enter=ss(965,1011,real)
  outer.rotation.x=(-.12*lift+.06*press)*(1-enter)
  u.reveal.value=opening;u.approach.value=enter;u.travel.value=enter
  if(window.janelaLabs&&opening>0){
   cityView.drawImage(window.janelaLabs,0,0);frame.needsUpdate=true
  }
  r.scale.set(1-.05*press+.06*b,(1-.08*press+.05*b)*(1+1.80*ss(980,1005,real)),1)
  c.save();c.scale(2,2);c.fillStyle=grad(c,0,0,0,122,'#32394a','#10131c','#050810');c.fillRect(0,0,914,122)
  c.globalAlpha=k;c.fillStyle=grad(c,0,0,914,0,'#0d2c7b','#245bff','#1a41ec');c.fillRect(0,0,914,122)
  c.globalAlpha=1;stream(c,real)
  const wave=ss(829,898,real),after=ss(925,959,real),rp=wave===1,ts=rp?after:wave
  sparks.visible=ts>0&&ts<1
  if(sparks.visible){
   for(let j=0;j<123;j++){
    const a=rand(329+j),x=rand(j+1394)-.5
    const d=rp?(Math.abs(x-.158)-ts*.95):(x+.64-ts*1.29)
    const z=ss(-.02,.095,-d)*(1-ss(.11,.29,-d))
    let size=(.023+.058*a)*z
    run.position.set(x*.84,(j%2?-1:1)*(.035+.013*a+.039*z),.004+.034*a*z)
    run.rotation.z=.51*a+ts*1.41
    run.scale.set(size,size,1);run.updateMatrix();sparks.setMatrixAt(j,run.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true
  }
  c.globalAlpha=1-ss(950,953,f);txt(c,'Inscrever-se',457,79,53,600,'#fff','center',-.027)
  c.globalAlpha=ss(953,957,f);txt(c,'Inscrito',478,79,52,600,'#fff','center',-.027);c.strokeStyle='white';c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D('M321 60 L334 74 L360 45'))
  c.globalAlpha=.26*lift;const gl=1800*ss(824,929,real)-450;let g=grad(c,gl-98,0,gl+47,0,'#ffffff00','#ffffff','#ffffff00');c.fillStyle=g;c.fillRect(0,0,914,122)
  c.restore();map.needsUpdate=true
  let [x,y,rz]=percurso(f);ptr.visible=f>861&&f<973
  ptr.position.set((x-500)/1000,(1050-y)/1000,outer.position.z+.017)
  ptr.rotation.z=-D*rz;ptr.scale.setScalar((1-.19*press)*(1-ss(959,973,f)))
 }
 function depth(c,cam){
   if(!window.profundo||!window.janelaLabs||!u.reveal.value)return
   // O contorno projetado do botão delimita a vista de profundidade da rua.
   const outline=layer.geometry.attributes.position
   c.save();c.beginPath()
   for(let n=0;n<outline.count;n++){
     let p=layer.localToWorld(v().fromBufferAttribute(outline,n)).project(cam)
     let x=(1+p.x)*540,y=(1-p.y)*960
     n?c.lineTo(x,y):c.moveTo(x,y)
   }
   c.closePath();c.clip()
   const w=1+.046*(1-u.approach.value),dy=.087*(1-ss(.24,.914,u.approach.value))
   c.globalAlpha=u.reveal.value
   c.drawImage(window.janelaLabs,540*(1-1/w),960*(1-1/w)+H*dy/w,W/w,H/w)
   c.restore()
 }
 return {update,depth}
}
