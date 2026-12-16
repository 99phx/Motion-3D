// Partículas de vapor e fogo em espaço 3D. A textura é avaliada na superfície
// de cada volume, com a luz do núcleo diminuindo à medida que esfria.
import {T,mesh,group,rand,v,TAU,ss,clamp,flat,box,mix} from './base.js'
export function vapor(root,joint,hit){
  const geo=new T.SphereGeometry(1,30,20)
  const base=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{phase:{value:0},heat:{value:0},salt:{value:0}},
    vertexShader:`
    varying vec3 P,N,eye;
    void main(){
      P=position;N=normalMatrix*normal;eye=-(modelViewMatrix*vec4(P,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec3 P,N,eye;
    uniform float heat,salt,phase;
    float h(vec3 x){
      x=fract(x*vec3(.1031,.103,.0973));x+=dot(x,x.yzx+33.33);
      return fract((x.x+x.y)*x.z);
    }
    float noise(vec3 p){
      vec3 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;
      return mix(mix(mix(h(k),h(k+x),f.x),mix(h(k+y),h(k+x+y),f.x),f.y),
        mix(mix(h(k+z),h(k+x+z),f.x),mix(h(k+y+z),h(k+x+y+z),f.x),f.y),f.z);
    }
    void main(){
      vec3 n=normalize(N);
      vec3 p=4.2*P+vec3(phase+salt,-phase,salt);
      float a=noise(p)*.56+noise(p*2.32)*.26+noise(p*4.97)*.13+noise(p*10.34)*.05;
      float V=max(0.,dot(n,normalize(eye)));
      float e=heat+1.32*(a-.54)+.28*V;
      float fade=smoothstep(.42,1.21,V*1.03+1.7*(a-.39));
      if(fade<.002)discard;
      float light=.44+.38*n.y+.16*n.x+.17*n.z;
      vec3 col=vec3(.09,.117,.166)*(.08+.96*light)*(.34+.85*a);
      col=mix(col,vec3(.64,.043,.004),smoothstep(.18,.52,e));
      col=mix(col,vec3(1.,.36,.009),smoothstep(.5,.8,e));
      col=mix(col,vec3(1.,.948,.66),smoothstep(.69,1.03,e));
      gl_FragColor=vec4(col,fade*.92);
      #include <colorspace_fragment>
    }`})
  let puffs=Array.from({length:106},(_,i)=>{
    let m=base.clone(),o=mesh(root,geo,m),wing=i<21,trail=i>=64
    const z=rand(12+i)*2-1,a=i*2.4
    const dir=v(Math.sqrt(1-z*z)*Math.cos(a),Math.sqrt(1-z*z)*Math.sin(a),z)
    m.uniforms.salt.value=rand(894+i)*46
    return {o,dir,m,wing,trail,delay:trail?(i-64)*1.12+552:hit+(wing?0:8)+(wing?2.65:4.75)*rand(i*3),s:.4+.57*rand(i+748),id:i}
  })
  let flecks=Array.from({length:102},(_,i)=>{
    let o=box(root,.026,.026,.4,0,flat(i%4?0xffad12:0xff4011))
    const dir=v(rand(i+28)*2-1,rand(i+955)*2-1,rand(i+136)*2-1).normalize().multiplyScalar(.13+.47*rand(i*9))
    return {o,dir,wing:i<52,delay:hit+(i<52?0:8)+rand(i+23)*(i<52?4:8),life:14+24*rand(i+581)}
  })
  const engine=v(7.42,-2.33,5.64)
  // Um punhado de faíscas carrega o olhar da asa à nacela.
  const forward=Array.from({length:13},(_,i)=>{
    const o=box(root,.025,.025,.42,0,flat(i%2?0xffc552:0xff6509))
    const bend=v(.66*rand(i+7)-.33,-.56*rand(i),.91*rand(i+333)-.46)
    return {o,bend,delay:1.6*rand(i+155),travel:8+2.1*rand(i+753)}
  })
  return function update(f){
    for(let {o,bend,delay,travel} of forward){
      let u=(f-hit-delay)/travel
      o.visible=u>0&&u<1
      if(!o.visible)continue
      o.position.copy(joint).lerp(engine,u).addScaledVector(bend,4*u*(1-u))
      const dir=engine.clone().sub(joint).addScaledVector(bend,4-8*u)
      o.quaternion.setFromUnitVectors(v(0,0,1),dir.normalize())
      o.scale.setScalar(Math.sin(Math.PI*u))
    }
    for(let {o,dir,m,wing,trail,delay,s,id} of puffs){
      let dt=f-delay
      let life=wing?19:trail?58:32
      o.visible=dt>0&&dt<life&&f<636
      if(!o.visible)continue
      let k=dt/life,run=1-(1-k)**3
      let radius=(wing?.53:trail?1.14:1.45)
      let scale=radius*s*ss(0,.21,k)*(1-ss(.67,1,k))
      o.position.copy(wing?joint:engine).addScaledVector(dir,radius*(.84+s*.51)*run)
      o.position.x+=trail?-.284*dt:-.094*dt;o.position.y+=.019*dt
      if(trail)o.position.z+=.96
      o.scale.set(scale*(trail?1.64:1.32),scale*(.69+.25*s),scale*.95)
      m.uniforms.phase.value=dt*.024
      m.uniforms.heat.value=(trail?.45:1.05)-1.17*k-.31*rand(id*.16)
    }
    for(let {o,dir,wing,delay,life} of flecks){
      let t=f-delay;o.visible=t>=0&&t<life
      if(!o.visible)continue
      o.position.copy(wing?joint:engine).addScaledVector(dir,t)
      o.position.x-=.065*t;o.position.y-=.0022*t*t
      let q=dir.clone().add(v(-.065,-.0044*t,0))
      o.quaternion.setFromUnitVectors(v(0,0,1),q.normalize())
      o.scale.setScalar((1-t/life)*1.9)
    }
  }
}
