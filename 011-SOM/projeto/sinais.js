import {T,TAU,mesh,flat,v,rand,ss} from './base.js'
// Fibras instaladas entre as fachadas. Fagulhas percorrem curvas em
// profundidades diferentes e antecipam os veios concêntricos do túnel.
export function links(sc){
 const lanes=[],clock={value:0}
 const trajectory=(i,t)=>{
   const dir=i%2?-1:1
   const x=dir*(4.71+2.52*Math.sin(i+t*8.1)+.61*Math.cos(i*2+t*21))
   return v(x,10.2+.66*i+2.3*Math.cos(t*20+i),14-t*113)
 }
 for(let i=0;i<6;i++){
  const path=new T.CatmullRomCurve3(Array.from({length:52},(_,j)=>trajectory(i,j/51)))
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock,k:{value:i}},
   vertexShader:`varying vec2 U;varying vec3 E;void main(){
    U=uv;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);
   }`,
   fragmentShader:`varying vec2 U;varying vec3 E;uniform float clock,k;
   void main(){
     float p=fract(4.*U.x-.012*clock-k*.28);
     float ping=pow(p,27.);
     float mask=(1.-smoothstep(14.,39.,length(E)))*smoothstep(.0,.17,U.x)*(1.-smoothstep(.84,1.,U.x));
     float hair=.75+.25*sin(U.y*12.56);
     gl_FragColor=vec4(mix(vec3(.1,.19,.62),vec3(.49,.8,1.),ping),mask*hair*(.27+.7*ping));
   }`})
  const link=mesh(sc,new T.TubeGeometry(path,176,.0175,5),mat)
  lanes.push(link)
 }
 const base=new T.BoxGeometry(.031,.031,.13)
 const shell=flat(0x78d5ff,{depthWrite:false,transparent:true,opacity:.66,blending:T.AdditiveBlending})
 const flow=new T.InstancedMesh(base,shell,330);sc.add(flow);flow.frustumCulled=false
 const step=new T.Object3D()
 return function(f,z){
  clock.value=f
  let arriving=1-ss(1116,1137,f)
  flow.visible=!!arriving
  if(!flow.visible)return
  for(let i=0;i<330;i++){
    const u=(rand(i)+f*.00159)%1,dx=rand(i+423),up=i%2
    const d=u*102-z
    const a=ss(1.65,5.1,d)*(1-ss(20.,33.,d))*arriving*(.52+.79*rand(i+777))
    step.position.set((i%3===1?1:-1)*(.46+8.1*dx),-.71+10.6*rand(3*i+97)+.51*Math.cos(f*.018+35*dx),-102*u)
    step.rotation.set(.49*Math.sin(.038*f+i),0,i+.031*f)
    step.scale.set(a,a,.6*a)
    step.updateMatrix();flow.setMatrixAt(i,step.matrix)
  }
  flow.instanceMatrix.needsUpdate=true
 }
}
