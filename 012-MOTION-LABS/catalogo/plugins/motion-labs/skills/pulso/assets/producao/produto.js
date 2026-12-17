import {trecho as perfil} from './fluidez.mjs'
// Estudo de bancada. Substitua este módulo pela ação, materiais e composição do produto.
import {trajetoria,ease,mola} from './movimento.js'
import {distancia} from './qualidade.js'

export function montar(T,rd,{w,h,fps,quadros}){
 const cena=new T.Scene(),cam=new T.PerspectiveCamera(38,w/h,.04,100)
 const tau=Math.PI*2
 // Softboxes de larguras diferentes. A rotação do ambiente revela o corte no metal.
 const W=512,H=256,env=new Float32Array(W*H*4)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const u=i/W,v=j/H
   const faixa=(x,y,s,l)=>Math.exp(-(((u-x)/s)**2+((v-y)/l)**2))
   const fria=faixa(.23,.65,.055,.14)*5+faixa(.87,.48,.022,.24)*3
   const luz=faixa(.62,.73,.135,.078)*5+faixa(.5,.53,.018,.16)*2.7+faixa(.13,.6,.035,.2)*2
   env.set([.042+luz+fria*.46,.05+luz+fria*.72,.085+luz+fria,1],4*(j*W+i))
 }
 const estudio=new T.DataTexture(env,W,H,T.RGBAFormat,T.FloatType)
 estudio.mapping=T.EquirectangularReflectionMapping
 estudio.needsUpdate=true
 cena.environment=estudio
 const base=new T.Group(),dial=new T.Group()
 cena.add(base);base.add(dial)
 const material=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const tinta=material(0x101421,.57,.3),chanfro=material(0xe3ebff,1,.19)
 const aco=material(0x777e8d,.92,.26),grafite=material(0x242933,.67,.34)
 const neon=material(0x1254fa,.28,.2);neon.emissive.set(0x165aff)
 const branco=material(0xf3f6ff,.5,.22)
 const objeto=(p,g,m)=>{const o=new T.Mesh(g,m);p.add(o);return o}
 function torno(p,m,perfil){
   return objeto(p,new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),256),m)
 }
 // Perfil físico da borda, assento e folga da peça móvel.
 torno(base,grafite,[[1.39,-.3],[1.39,-.075],[1.402,-.03],[1.432,-.006],[1.47,0],[12,0]].reverse())
 torno(base,tinta,[[0,-.22],[1.42,-.22]].reverse())
 torno(base,chanfro,[[1.397,-.07],[1.4,-.03],[1.416,-.012],[1.429,-.008]].reverse())
 torno(base,neon,[[1.264,-.092],[1.32,-.028],[1.386,-.025]].reverse())
 torno(dial,tinta,[[1.28,-.225],[1.31,-.194],[1.315,.225],[1.302,.26],[1.27,.28],[0,.28]])
 torno(dial,chanfro,[[1.31,.218],[1.314,.239],[1.307,.251],[1.272,.288],[1.25,.292],[1.225,.292]])
 torno(dial,aco,[[1.23,.292],[1.18,.294],[.004,.294],[0,.294]])
 const mat=aco
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
   shader.fragmentShader='varying vec3 localP;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    float r=length(localP.xz);
    float s=1.-smoothstep(.8,3.,fwidth(r)*580.);
    float a=atan(localP.z,localP.x);
    roughnessFactor+=.05*sin(r*442.)*s+.046*cos(a*2.+.35);
    diffuseColor.rgb*=.92+.072*sin(r*442.)*s+.085*cos(2.*a+.35);
   `)
 }
 function marcas(p,n,inicio,arco,raio,y,geo,m){
   const inst=new T.InstancedMesh(geo,m,n),obj=new T.Object3D()
   for(let i=0;i<n;i++){
     const a=inicio+i*arco/(n-1)
     obj.position.set(raio*Math.sin(a),y,-raio*Math.cos(a));obj.rotation.y=-a
     obj.updateMatrix();inst.setMatrixAt(i,obj.matrix)
   }
   p.add(inst)
 }
 marcas(dial,300,0,tau*299/300,1.313,.087,new T.BoxGeometry(.012,.259,.012),aco)
 const escala=Array.from({length:81},(_,i)=>{
   const m=tinta.clone(),a=-2.3+4.6*i/80
   const risco=objeto(base,new T.BoxGeometry(.012,.004,.064),m)
   risco.rotation.y=-a;risco.position.set(1.58*Math.sin(a),.002,-1.58*Math.cos(a))
   m.emissive.set(0x216cff);return m
 })
 marcas(base,9,-2.3,4.6,1.604,.003,new T.BoxGeometry(.02,.004,.112),branco)
 const marca=objeto(dial,new T.CylinderGeometry(.049,.052,.005,64),tinta)
 marca.position.set(0,.295,-1.079)
 const led=objeto(dial,new T.CylinderGeometry(.037,.037,.008,64),neon)
 led.position.copy(marca.position)
 const reflejo=new T.PointLight(0x164eff,0,3.4,2)
 reflejo.position.set(.3,.61,1.4);cena.add(reflejo)
 const luz=new T.DirectionalLight(0xe7efff,1.18)
 luz.position.set(3,4,-2);cena.add(luz)
 // Os controles da spline conduzem o arco. O contato depende do tempo exato.
 const caminho=trajetoria([[0,-.63,.43,1.55,-.707,-.73,74],[.18,-.4,.51,2.21,-.66,-.8,67],
  [.36,-.1,.66,2.84,-.22,-.67,50],[.53,.44,.74,3.82,-.1,-.15,44],
  [.73,.63,.97,5.83,-.11,-.04,42],[1,.36,1.2,7.24,.12,.02,47]])
 const dur=quadros/fps
 function posicionar(seg){
   const u=seg/dur,[a,e,d,x,z,mm]=caminho(u)
   const pressao=mola((u-.36)*dur*60,.49,.3)-mola((u-.49)*dur*60,.32,.17)
   const sinal=ease(.37,.47,u)
   dial.position.y=-.139*pressao
   dial.rotation.y=.79-1.58*perfil('giro',u,0,.78).posicao-.08*mola((u-.36)*dur*60,.27,.16)
   neon.emissiveIntensity=.25+1.25*sinal
   escala.forEach((m,i)=>m.emissiveIntensity=1.75*sinal*ease(-.09,0,2.3-dial.rotation.y-4.6*i/80))
   reflejo.intensity=sinal*(.57+.8*pressao)
   cena.environmentRotation.y=.2+1.35*u
   const r=distancia(d,40,mm)*Math.max(1,1.52*h/w)
   cam.setFocalLength(mm)
   cam.position.set(x+r*Math.sin(a)*Math.cos(e),.22+r*Math.sin(e),z+r*Math.cos(a)*Math.cos(e))
   cam.lookAt(x,.22,z)
 }
 function desenhar(seg){
   posicionar(seg)
   rd.render(cena,cam)
 }
 // Escolha o detalhe condutor. Ao adaptar o plano, troque led pelo ponto de contato.
 function projetar(seg){
   posicionar(seg)
   cam.updateMatrixWorld()
   const v=led.getWorldPosition(new T.Vector3()).project(cam)
   if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>1)return []
   return [(v.x+1)*w/2,(1-v.y)*h/2]
 }
 function trecho(t){const u=t/dur;return u<.25?'macro':u<.6?'rapido':u>.87?'fecho':'leitura'}
 return {desenhar,trecho,projetar}
}
