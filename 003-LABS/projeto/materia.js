import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {SVGLoader} from './lib/SVGLoader.js'
import {fontScale,contours} from './arte/letras.js'
// Estúdio virtual. Placas de luz, camada de verniz e microtextura no espaço de cada superfície.
export function finish(c1,c2,str=.75,rough=.07,esc=1){
 return new T.ShaderMaterial({transparent:true,uniforms:{scale:{value:esc},a:{value:new T.Color(c1)},b:{value:new T.Color(c2)},strength:{value:str},rough:{value:rough},alpha:{value:1}},vertexShader:`
 varying vec3 n,e,p;varying vec2 coord;
 void main(){n=normalMatrix*normal;e=(modelViewMatrix*vec4(position,1.)).xyz;p=position;coord=uv;gl_Position=projectionMatrix*vec4(e,1.);}`,
 fragmentShader:`
 varying vec3 n,e,p;varying vec2 coord;
 uniform vec3 a,b;uniform float strength,rough,alpha,scale;
 float band(float x,float w){return exp(-pow(abs(x)/w,2.));}
 float hash(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 void main(){
  vec3 E=-normalize(e),N=normalize(n)*(gl_FrontFacing?1.:-1.),R=reflect(-E,N);
  float grain=hash(floor(1541.*scale*(p.xy+p.z*.37)))-.5;
  float l=dot(N,normalize(vec3(-.31,.72,.67)));
  float u=R.x+.42*R.y+.13*scale*p.x;
  float f=pow(1.-abs(dot(N,E)),3.);
  float t=.5+.28*sin(u*4.2+p.y*4.*scale)+.17*R.y;
  vec3 rgb=mix(a,b,t)*(.37+.82*max(l,0.)+.19*max(N.z,0.));
  float box1=.21*band(u-.45,.155)+.08*band(u+.27,.33);
  float box2=.93*band(u+.68,.052)+.48*band(R.y-.64,.09)+.45*band(u-.54,.05);
  rgb+=strength*(.48*f+box1+box2)*vec3(.84,.92,1.);
  rgb+=rough*grain*(rgb+.043);
  gl_FragColor=vec4(rgb,alpha);
  #include <colorspace_fragment>
 }`})
}
const spring=t=>t<0?0:1-Math.exp(-.159*t)*(Math.cos(.276*t)+.32*Math.sin(.276*t))
export function word(sc,name,blue=false){
 let root=group(sc),shapes=[],adv=0
 for(let ch of name){
  let [w,path]=contours[ch],p=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+path+'"/></svg>').paths[0]
  const geo=new T.ExtrudeGeometry(SVGLoader.createShapes(p),{depth:blue?210:260,bevelSize:19,bevelThickness:26,bevelSegments:6,curveSegments:17})
  geo.translate(-w/2,-721,-70);geo.scale(1/fontScale,1/fontScale,1/fontScale)
  let m=blue?finish(0x003195,0x115fef,.37,.084):finish(0x040817,0x24314d,.3,.13)
  let o=mesh(root,geo,m);shapes.push({o,x:adv+w*.5/fontScale});adv+=w/fontScale+.015
 }
 return function(f,start,poseArr){
  const [X,Y,Z,p,t,r]=poseArr
  root.position.set(X,540-Y,Z);root.rotation.set(t*D,p*D,r*D,'ZXY')
  shapes.forEach(({o,x},i)=>{
   let time=f-start-i*(blue?2.65:3.15),k=spring(time),out=ss(blue?139+i:55+i,blue?172+i:82+i,f)
   o.visible=time>0&&out<1;o.material.uniforms.alpha.value=ss(-1,11,time)*(1-ss(.19,1,out))
   let w=(blue?351:459)
   o.position.set((x-adv*.5)*w+(1-k)*w*.13,(k-1)*w*.58+out*w*.78,(-1+k)*w*.4)
   o.scale.setScalar(w*(.79+.21*k));o.rotation.set(.84*(1-k)+out*.44,(i%2?.43:-.33)*(1-k)+out*.17,.12*(1-k))
  })
 }
}
export function stream(scene,index){
 const g=new T.PlaneGeometry(1,1,175,5),P=g.attributes.position,M=index?finish(0xffb90b,0xffee49,.35,.031,.0012):finish(0x0032bf,0x429fff,.43,.04,.0012)
 M.side=T.DoubleSide;M.transparent=false
 let ribbon=mesh(scene,g,M);ribbon.frustumCulled=false
 return function(f){
   const s=(f-28)/146
   for(let i=0;i<P.count;i++){
    let k=i%176/175,t=Math.floor(i/176)/5-.5,u=(k-.5)*2.
    let x=(s-.5)*5670+u*1780
    let p=x*.0027-f*.052+.5
    let width=27+95*(1-ss(0,.55,s))+256*ss(.57,.98,s)
    let axis=Math.sin(p+1.4)*.86,span=(t+(index?-.5:.5))*width
    let y=-201-56*Math.sin(p)+span*Math.cos(axis)+ss(.64,.99,s)*(.3*x+488*Math.cos(p+.12))
    y+=ss(.36,.53,s)*-112
    let z=-310+163*Math.cos(p)+span*Math.sin(axis)+ss(.66,.94,s)*465
    P.setXYZ(i,x,y,z)
   }
   P.needsUpdate=true;g.computeVertexNormals()
 }
}
