import {criarAviso,pressionar,avisoPos} from './vidro.js'
import {T,V,d,PI,tau,spline,gauss,lin,soft,ease,mix,clamp,uniform,geoVS,front,lib,studio,shader,objeto,rng} from './base.js'
import {aviaoDePapel} from './terra.js'
import {letras} from './formas.js'
import {SVGLoader} from './lib/SVGLoader.js'
import {novoPainel,telas,salto} from './telas.js'
// Tempo, distância, deslocamento lateral, vertical, giro y, x, z e ponto de atenção em coordenadas de tela.
const moveA=spline([
 [11.70,1.54,0,0,0,0,0,201,437],
 [11.91,1.54,0,0,0,0,0,201,437],
 [12.15,1.85,.01,.01,2,1,-2,201,437],
 [12.49,4.93,.17,0,12,-2,-6,201,437],
 [12.81,8.31,.13,.01,18,4,-7,201,437],
 [13.03,8.45,.01,-.02,11,3,-4,201,437],
 [13.32,6.58,-.1,0,0,1,1.8,208,419],
 [13.56,3.45,-.07,0,-9,2,3,199,419],
 [13.79,2.78,0,.012,-7,3,1,189,412],
 [14.16,4.44,.07,-.052,9,1,-2,198,350],
 [14.39,3.74,.08,.01,9,-5,-2,168,396],
 [14.62,2.63,.09,.01,11,-3,-3,97,439],
 [14.83,3.71,.08,0,8,3,-1,139,358],
 [15.16,4.05,.03,.01,3,4,.9,208,334],
 [15.5,3.04,.07,.012,-7,4,2,135,367],
 [15.77,4.64,.026,.02,-4,3,1,181,332],
 [16.12,6.01,.03,0,6,1,-1,204,431],
 [16.55,3.72,.057,.035,9,2,-2.5,204,363],
 [16.88,4.37,.03,.02,4,-2,-.5,201,455],
 [17.17,4.45,-.03,-.005,-3,-2,1.3,201,464],
 [17.45,4.43,-.057,-.012,-8,-3,2,202,467],
 [17.91,5.36,-.051,.026,-5,2,1.2,201,501],
 [18.27,5.22,-.04,.042,-4,3,-.42,201,511],
 [18.48,5.55,-.25,.031,1,2,-2.5,201,421],
 [18.80,7.28,-1.50,.01,18,1,-5,201,435],
 [19.14,7.81,-1.085,0,23,-2,-6,201,434],
 [19.55,8.10,-1.89,.02,14,2,-6.5,201,445],
 [20.06,8.23,-3.86,.24,-8,12,-8,201,466],
 [20.54,9.53,-7.2,.76,-23,14,-14,201,464],
 [21.45,10.7,-10.5,.85,-32,10,-18,201,431]
])
const moveB=spline([
 [17.57,10.,8.96,-.646,-63,19,21,201,437],
 [18.21,8.64,7.6,-.42,-46,4,14,201,437],
 [18.62,8.03,3.56,-.15,-33,-3,10,201,428],
 [18.97,7.97,1.31,-.04,-19,-3,6,201,442],
 [19.12,7.73,1.047,-.016,-16,-1,6,201,448],
 [19.52,8.23,1.91,.017,-18,-4,6,201,458],
 [19.95,6.18,.53,.051,-10,3,2.8,201,472],
 [20.20,4.15,.023,.028,-3,7,1.2,201,521],
 [20.61,3.11,-.04,.013,6,3,-1.5,201,616],
 [21.03,2.61,-.006,.0,4,-2,-1,201,643],
 [21.47,2.56,.028,.012,-3,-3,.3,201,646],
 [21.99,3.29,.058,.02,-10,3,3,201,637],
 [22.62,5.77,.28,.08,5,13,14,201,561]
])
function pose(group,path,t,cam,impact=0) {
 const [D,x,y,Y,X,Z,cx,cy]=path(t)
 group.rotation.set(d*(X-4*impact),d*(Y+6.2*impact),d*(Z-.69*impact),'YXZ')
 group.position.copy(V((cx-201)/201,(437-cy)*4.348/874,.001).applyQuaternion(group.quaternion)).multiplyScalar(-1).add(V(x,y,cam.position.z-D-.31*impact))
 group.updateMatrixWorld(true)
}
const ponto=(p,x,y,z=.015)=>V((x-201)/201,(437-y)*4.348/874,z).applyMatrix4(p.matrixWorld)
const curva=(a,b,k)=>{
  let h=Math.sin(k*PI)
  const p=a.clone().lerp(b,k)
  p.y+=.234*h-.095*Math.sin(k*tau);p.z+=1.68*h;return p
}
// A tipografia é uma única malha, desde a tecla até o interior da notificação.
function fluxo(scene,width,height,stamp){
 const slot=stamp.userData.slot
 const s=new T.Group();scene.add(s)
 const u=uniform({t:0,run:0,st:V(),en:V(),head:V(),aspect:width/height,liquid:0,tint:0})
 const loader=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg">'+letras.map(l=>'<path d="'+l+'"/>').join('')+'</svg>')
 const model=new T.Group();s.add(model)
 const letters=[],bounds=new T.Box3(),two=new T.Box3(),three=new T.Box3()
 for(let i=0;i<4;i++){
   const g=new T.ExtrudeGeometry(SVGLoader.createShapes(loader.paths[i]),{depth:206,bevelSize:22,bevelThickness:23,bevelSegments:6,curveSegments:18})
   g.computeBoundingBox();bounds.union(g.boundingBox);if(i<2)two.union(g.boundingBox);if(i<3)three.union(g.boundingBox)
   const m=objeto(model,g,shader(geoVS,front+studio+`
   uniform float run,t,liquid,tint;
   void main(){
    vec3 v=normalize(V),n=normalize(N),r=reflect(-v,n);
    float facing=abs(dot(n,v));
    vec3 sky=reflection(r,.027);
    vec3 metal=mix(vec3(.008,.028,.096)+.43*sky,vec3(.72,.90,.96),pow(1.-facing,5.));
    float a=dot(W,vec3(-.78,.315,.5))+(run-.48)*7.;
    vec3 c=mix(vec3(1.),vec3(.021,.113,.45)+vec3(.025,.108,.418)*sm(-.8,.8,a)+.041*sky,tint);
    c+=ga(a,.125)*vec3(.099,.158,.192)*liquid;
    c+=ga(a+.178,.133)*vec3(.09,.04,.17)*liquid;
    c=mix(metal+.16*ga(a,.1),c,sm(.37,.87,facing));
    gl_FragColor=vec4(mix(vec3(1.),c,liquid),1.);
   }`,u))
   letters.push(m)
 }
 const center=bounds.getCenter(V()),full=bounds.getSize(V()),gap=center.x-two.getCenter(V()).x,gap3=center.x-three.getCenter(V()).x
 const each=letters.map(m=>m.geometry.boundingBox.getCenter(V()).sub(center))
 letters.forEach((m,i)=>m.geometry.translate(-center.x-each[i].x,-center.y-each[i].y,-center.z-each[i].z))
 const trace=new T.BufferGeometry(),arr=[],indices=[]
 for(let i=0;i<=200;i++){
   arr.push(i/200,-1,0,i/200,1,0)
   let j=i*2;if(i<200)indices.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 trace.setAttribute('position',new T.Float32BufferAttribute(arr,3));trace.setIndex(indices)
 const mat=shader(`
  uniform vec3 st,en;uniform float run,aspect;
  varying vec2 track;
  vec3 path3(float k){
    vec3 p=mix(st,en,k);
    p.y+=.234*sin(k*3.141593)-.095*sin(k*6.283185);p.z+=1.68*sin(k*3.141593);
    return p;
  }
  void main(){
    float v=mix(max(.0,run-.61),run,position.x);
    vec4 a=projectionMatrix*viewMatrix*vec4(path3(v),1.),b=projectionMatrix*viewMatrix*vec4(path3(v+.002),1.);
    vec2 tangent=normalize((b.xy/b.w-a.xy/a.w)*vec2(aspect,1.));
    float side=position.y;
    a.xy+=side*vec2(-tangent.y/aspect,tangent.x)*.094*a.w;
    a.z+=.0005*a.w;
    gl_Position=a;track=vec2(position.x,side);
  }`,lib+`
  uniform float run;
  varying vec2 track;
  void main(){
    float p=track.x,b=track.y;
    float u=b+.22*sin((p-run)*6.+.24);
    vec3 hue=mix(vec3(.028,.244,.945),vec3(.304,.851,.994),p);
    float shine=ga(u,.041)+.37*ga(u,.129)+.59*ga(b-.21*sin((p-run)*6.),.034)+.145*ga(u,.47);
    gl_FragColor=vec4(mix(hue,vec3(.99),ga(u,.012)),shine*sm(.0,.26,p)*sm(.69,.41,p)*sm(.0,.24,run)*sm(.95,.71,run));
  }`,u,{depthWrite:false,side:T.DoubleSide,transparent:true})
 const ribbon=objeto(s,trace,mat);ribbon.frustumCulled=false
 const plane=aviaoDePapel();s.add(plane)
 // Uma única lâmina. Durante o voo refrata o espaço entre os aparelhos,
 // depois se acomoda exatamente no canto e no plano da tela de destino.
 const lensU=uniform({bg:null,stamp,ex:new T.Vector2(),res:new T.Vector2(width,height),radius:.2,reveal:0,air:0,reception:0,clock:0})
 const carrier=objeto(s,new T.PlaneGeometry(2,2),shader(geoVS,front+studio+`
  uniform sampler2D bg,stamp;
  uniform vec2 ex,res;
  uniform float air,reveal,radius,reception,clock;
  void main(){
   vec2 v=(2.*vUv-1.)*(ex+.114);
   // Uma ondulação percorre apenas a borda, sem refratar os algarismos.
   float wave=ga(clock-18.692,.155)+.61*ga(clock-20.12,.119);
   v.y+=.050*wave*sin(6.6*v.x-14.6*clock)*sm(.11,.22,abs(v.y));
   float sd=rect(v,ex,radius);
   float shadow=rect(v+vec2(.0,.039),ex,radius);
   float aa=max(fwidth(sd)*.80,.00073);
   if(sd>aa){
     discard;
   }
   vec2 d=sign(v)*max(vec2(0.),abs(v)-ex+radius);
   vec2 edge=d/(length(d)+.000001);
   float thick=mix(.046,.082,air);
   float h=clamp(1.+sd/thick,0.,1.);
   float curve=1.-sqrt(max(0.,1.-h*h));
   vec3 norm=normalize(vec3(edge*h,sqrt(max(.001,1.-h*h))));
   vec3 normal=normalize(mat3(axis,cross(normalize(N),axis),normalize(N))*norm);
   vec3 ray=reflect(-normalize(V),normal);
   vec3 sky=reflection(ray,.051);
   vec2 uv=gl_FragCoord.xy/res;
   vec2 shift=(v*.032+edge*(.013+.126*curve+.013*h))/max(fwidth(v),vec2(.0001))/res;
   vec2 lens=uv-shift;
   vec3 blurred=vec3(0.);
   for(int i=0;i<22;i++){
      float r=float(i)+.5, a=r*2.39996;
      vec2 delta=sqrt(r/22.)*vec2(cos(a),sin(a))*mix(16.,24.,air)*(1.-.64*h)*res.y/1080.;
      blurred+=texture2D(bg,clamp(lens+delta/res,.0002,.9998)).rgb/22.;
   }
   vec3 pr=vec3(texture2D(bg,lens-.079*shift).r,texture2D(bg,lens).g,texture2D(bg,lens+.079*shift).b);
   vec3 film=mix(blurred,pr,.037+curve*.57);
   vec2 p=v/ex;
   vec3 onScreen=vec3(.097,.151,.192)+film*(.58-.27*sm(.31,.81,dot(film,vec3(.23,.62,.15))));
   vec3 inAir=vec3(.021,.132,.521)+film*vec3(.08,.206,.32);
   inAir+=vec3(.038,.188,.22)*sm(.14,1.,p.y*.66+p.x*.52);
   inAir-=vec3(.0,.067,.217)*sm(.25,-.83,p.y-.46*p.x);
   vec3 color=mix(onScreen,inAir,air);
   color+=air*vec3(.064,.087,.143)*ga(p.x-p.y*.39+1.6-3.7*sm(18.71,19.876,clock),.205);
   float spec=pow(abs(dot(edge,normalize(vec2(-.44+.105*sin(clock*5.),.81)))),5.);
   color+=vec3(.4,.64,.85)*(.094+.15*air)*ga(abs(p.y)-1.,.214);
   float strip=ga(sd+.005,max(aa,.0035));
   color+=strip*(.10+.335*spec+.11*air)+.089*ga(sd+.012,.008)*spec;
   color+=sky*(.24+.45*air)*curve+vec3(.06,.13,.25)*h*h;
   color+=vec3(.47,.53,.82)*air*ga(sd+.026,.012)*sm(-.15,.88,-edge.x*edge.y);
   color-=vec3(.061,.067,.073)*ga(sd+.031,.015)*spec;
   vec2 textUV=.5+.5*p;
   vec4 ink=texture2D(stamp,textUV);
   // Manter livre o espaço dos algarismos até o encaixe na frase.
   float dist=abs(p.x);
   float gate=sm(.51,.84,reception);
   if(p.y<.01&&p.x>-.673&&reception<.9998){
    float part=sm(.655,.943,reception);
    vec2 t1=textUV;
    t1.x+=sign(-p.x)*.085*(1.-part);
    ink=texture2D(stamp,t1);
    gate=sm(.762,.958,reception+.044*dist);
   }
   color=mix(color,ink.rgb,ink.a*gate);
   gl_FragColor=vec4(color,reveal*sm(aa,-aa,sd));
  }`,lensU,{transparent:true,depthWrite:true,side:T.FrontSide}))
 carrier.renderOrder=2

 const north=new T.Quaternion()
 function update(t,pa,pb){
   s.visible=t>16.568&&t<22.375
   if(!s.visible)return
   const lift=soft(t,18.32,18.93),relax=ease(t,19.68,20.212)
   const free=lift*(1-relax)
   const k=soft(t,18.48,20.08)
   const [cx,cy,scale,reveal]=avisoPos(t)
   // O destino é o espaço medido com a mesma fonte do restante da frase.
   const dock=ease(t,20.045,20.606)
   const a=ponto(pa,201,274+96*lift)
   const b=ponto(pb,cx+slot[0]*scale*dock,cy+slot[1]*scale*dock,.014)
   const pos=curva(a,b,k)
   pos.z+=.421*free
   const typed=salto(t,16.568,16.824,.057),second=salto(t,17.00,17.24,.053),third=salto(t,17.41,17.648,.045)
   for(let i=0;i<4;i++){
     const m=letters[i],e=each[i]
     const q=i===3?third:i===2?second:typed
     m.visible=q>.045
     m.position.set(e.x+gap*(1-second)+gap3*(second-third),e.y+177*(1-q),e.z)
     m.scale.set(q,q,Math.max(.012,free))
   }
   const pinch=1-.036*gauss(t,18.295,.064)
   const w=mix((1.073+.267*lift-.305*relax)*pinch,slot[2]*scale/201,dock)
   model.scale.setScalar(w/full.x);model.scale.y*=-1
   model.position.copy(pos)
   model.quaternion.copy(pa.quaternion).slerp(north,lift).slerp(pb.quaternion,relax)
   model.rotateY(.36*Math.sin(k*tau));model.rotateZ(-.073*Math.sin(k*tau))
   model.rotateX(.18*Math.sin(2.*PI*k))
   u.t.value=t;u.run.value=k;u.liquid.value=free
   u.tint.value=.05*free
   const swell=ease(t,18.328,18.846)
   const onboard=soft(t,19.928,20.592)
   const ext=.18*swell+.742+.033*gauss(t,18.86,.093)
   const halfW=mix(ext,188*scale/201,reveal)
   const halfH=mix(.255+.123*swell+.029*gauss(t,18.62,.086),40*scale/201,reveal)
   carrier.visible=swell>.0001
   carrier.position.copy(pos).lerp(ponto(pb,cx,cy,.010),ease(t,20.11,20.32))
   carrier.quaternion.copy(model.quaternion)
   carrier.translateZ(-.071*free-.003*(1.-onboard))
   carrier.scale.set(halfW+.114,halfH+.114,1.)
   lensU.ex.value.set(halfW,halfH)
   lensU.radius.value=Math.min(halfH*.976,halfW*.965,mix(.384,.148,reveal))
   lensU.reveal.value=soft(swell,.0,.35)
   lensU.air.value=1-onboard
   lensU.reception.value=reveal;lensU.clock.value=t
   u.st.value.copy(a);u.en.value.copy(b);u.head.value.copy(pos)
   ribbon.visible=k>.015&&k<.96
   // O avião se dobra a partir do botão e toma a dianteira do valor.
   plane.visible=t>18.278&&t<20.036
   if(plane.visible){
     const start=ponto(pa,249,738+221*ease(t,18.302,18.957),.024)
     const lead=soft(t,18.282,18.936),fly=soft(t,18.459,19.988)
     const f=curva(a,b,fly)
     f.x+=1.051*lead*(1-soft(t,19.56,19.996))
     f.y-=.686*(1-soft(t,19.57,19.962))
     f.z+=.26
     plane.position.copy(start.lerp(f,lead))
     plane.position.y-=.135*Math.sin(lead*PI)
     plane.scale.setScalar((.108+.316*lead)*(1-ease(t,19.564,19.92)))
     plane.rotation.set(.55*Math.sin(lead*PI)+.7*Math.sin(fly*tau),-.35*Math.sin(fly*PI),.59+.7*Math.sin(lead*PI)-.95*fly,'ZXY')
   }
 }
 s.visible=false;return {update,group:s,model,lensU}
}
export function pagar(prod,phone,w,h){
 const guest=novoPainel(),B=phone.phone.clone(),A=phone.phone
 prod.scene.add(B)
 let glass=B.children[A.children.indexOf(phone.panel)]
 glass.material=phone.panel.material.clone()
 glass.material.uniforms.panel.value=guest.texture
 glass.material.uniforms.reduceMap.value=0;glass.material.uniforms.aviso.value=criarAviso(phone.view.ic.revolut)
 B.children[A.children.indexOf(phone.arrival)].visible=false
 B.visible=false
 const overlay=new T.Scene(),canvas=telas(phone.view,guest),cash=fluxo(overlay,w,h,glass.material.uniforms.aviso.value);phone.uniforms.mapaUI.value=canvas.mapaUI;
 const clean=()=>{B.visible=false;cash.group.visible=false}
 const u=phone.uniforms
 function run(t,world){
   prod.espera(t);phone.setup.init=0;phone.arrival.visible=false;phone.flakes.visible=false
   A.visible=t<20.87;B.visible=t>18.06
   u.t.value=16;u.live.value=world;pressionar(u,t,true);pressionar(glass.material.uniforms,t,false)
   u.reduceMap.value=0;glass.material.uniforms.t.value=17.
   if(A.visible){
     let minimize=canvas.abrir(t)
     u.live.value=world
     const channel=1-soft(t,13.212,13.446)
     u.reduceMap.value=channel
     u.square.value.set(mix(.5,248.5/402,minimize),mix(.5,1-412/874,minimize),mix(2,64/201,minimize),mix(4.348,64/201,minimize))
     u.crop.value.x=(1.54*2*Math.tan(17*d)*w/h+1.393*ease(t,12.052,12.75))*(1-.83*minimize)
     pose(A,moveA,t,prod.cam,.35*gauss(t,18.296,.092)-.21*gauss(t,18.47,.104))
   }
   if(B.visible){
    pose(B,moveB,t,prod.cam,.53*gauss(t,20.11,.117)-.305*gauss(t,20.31,.136))
    canvas.recebe(t)
   }
   cash.lensU.bg.value=world;cash.update(t,A,B)
 }
 return {run,clean,overlay,alvo:cash.model,segundo:B}
}
