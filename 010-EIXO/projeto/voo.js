import {fromFlight} from './subida.js'
import {climb,nevoa,centelha} from './ceu.js'
import {T,ctx,tex,rect,dot,logo,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
// Câmera no referencial do avião. O eixo longitudinal da fuselagem é X.
const rail=spline([
 [450,6,-18,53,8,27,3,-37],[469,5,-15,46,17,29,0,-29],[489,4,-11,34,28,24,-5,-19],
 [506,6,-6,29,38,19,-6,-14],[523,5,-3,25,44,12,-8,-17],
 [543,3,-2,21,56,6,-3,-15],[556,3,-1.4,18,55,1,3,-5],[572,2.9,-1.02,16.4,52,-4,6,7],
 [590,3.32,-.12,15.38,42,-12,-1,18],[610,4.65,.53,12.1,29,-5,-5,11],[630,6,.39,6.82,17,5,1,-6],
 [650,7.09,.16,3.98,12,5,3,-9],[663,7.12,.15,3.14,7,2,2,-5],
 [675,7.13,.15,2.37,3,-2,1,0],[686,7.14,.15,1.978,.4,0,0,0],[693,7.14,.15,1.851,0,0,0,0],[702,7.14,.15,1.79,0,0,0,0]
])
import {acao} from './choque.js'
import {jet} from './modelo/aviao.js'
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,.006,300),fl=lens(cam,11)
 sc.add(new T.HemisphereLight(0xe3f6ff,0x8faff3,1.95));sun(sc,0xfff3d7,2.07,2,6,4);sun(sc,0xcde1ff,2.8,-5,3,-6)
 let {r,portal,fans,pulse}=await jet(sc),colisao=acao(r,cam,pulse),vidro=portal.material
 let clouds=await Promise.all(Array.from({length:6},(_,i)=>img('nuvem'+i+'.png')))
 let view=ctx(W,H),texin=tex(view,false),cabin
 let inner=new T.ShaderMaterial({uniforms:{im:{value:texin},sky:{value:vidro.map},k:{value:0}},vertexShader:`varying vec2 glassUV;void main(){glassUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D im,sky;uniform float k;varying vec2 glassUV;void main(){
   vec2 uv=gl_FragCoord.xy/vec2(1080.,1920.);
   vec3 rgb=texture2D(im,uv).rgb;
   vec3 reflected=texture2D(sky,glassUV).rgb;
   float glint=pow(max(0.,1.-abs(glassUV.x+glassUV.y*.38-k*1.8)/.31),2.);
   gl_FragColor=vec4(mix(reflected,rgb,k)+vec3(.28,.52,.96)*glint*k*(1.-k)*.45,1.);
   #include <colorspace_fragment>
 }`})
 if(!new URLSearchParams(location.search).has('fora'))cabin=await (await import('./cabine.js')).build(rd)
 // Céu profundo, camada de névoa e sete distâncias de nuvem em paralaxe.
 const sky=ctx(W,H),atmos=sky.createLinearGradient(0,0,0,H)
 for(let [t,color] of [[0,'#051b86'],[.21,'#103edf'],[.45,'#237af0'],[.63,'#8ccaff'],[.79,'#ddf3ff'],[1,'#6baff2']])atmos.addColorStop(t,color)
 sky.fillStyle=atmos;sky.fillRect(0,0,W,H)
 function backdrop(c,f,roll){
   c.drawImage(sky.canvas,0,0)
   const dx=f-462,flight=.37*dx+.0019*dx*dx
   const sx=849-.93*dx,sy=286+.93*dx
   c.save()
   c.translate(W/2,H/2);c.rotate(-D*(roll*.46+1));c.translate(-W/2,-H/2)
   glow(c,sx,sy,1205,873,'#aaddff',.46);glow(c,sx,sy,357,357,'#c6e9ff',.5)
   glow(c,sx,sy,135,135,'#fffeed',.86);glow(c,sx,sy,59,59,'#fffdf0')
   dot(c,sx,sy,17,'#fffffe')
   // As camadas distantes recebem menos contraste através da névoa.
   for(let l=0;l<7;l++){
     let dist=[259,188,127,88,64,47,31][l],w=fl*127/dist,space=w*(.56+.038*l)
     let run=flight*fl/dist*1.46
     for(let j=-6;j<=12;j++){
       let i=(j+11)*11+l*193,xx=space*(j+rand(i)*.18)-run-377
       if(xx>1600||xx+w<-535)continue
       let y=[1149,1191,1256,1324,1435,1673,1946][l]
       let yy=y+91*(rand(i+13)-.5)+57*Math.sin(dx*.022+i)*l*.18-w*(.231+.09*rand(i+11))
       c.globalAlpha=.43+l*.084;c.drawImage(clouds[i%6],xx,yy,w,w*.5)
     }
   }
   for(let j=0;j<12;j++){
     const w=510+640*rand(j+451),x=557*j-1217-flight*(j%2===0?10:6.5)
     let y=[-261,103,-62,346,111,-245,458,211,-144,284,386,-23][j]
     if(x>1450||x+w< -370)continue
     c.globalAlpha=.69+.17*rand(j+32)
     c.drawImage(clouds[j%6],x,y-.066*dx,w,w*.5)
   }
   c.restore()
 }
 return function(c,f,pre=false){
   // Ao atravessar o vidro, a mesma câmera de cabine assume o sensor inteiro.
   if(f>=691&&cabin){cabin(c,f);return}
   let [x,y,z,yaw,pitch,bank,roll]=rail(f)
   r.visible=f>391
   r.position.set(0,0,0)
   const reveal=ss(421,472,f)
   z+=41*(1-reveal)
   backdrop(c,f,roll)
   portal.material=vidro;colisao.poseWing(f)
   if(f>665&&cabin){
    cabin(view,f)
    inner.uniforms.k.value=ss(665,684,f)
    texin.needsUpdate=true;portal.material=inner
   }
   fans.forEach(q=>q.rotation.x=f*.598);r.rotation.x=-bank*D
   let link=ss(539,651,f)
   x+=2.22*link;y+=.184*link;z+=.141*link
   let at=v(x,y,0).applyQuaternion(r.quaternion)
   let pos=v(z*Math.sin(yaw*D),z*Math.sin(pitch*D),z*Math.cos(yaw*D))
   const dt=f-colisao.hit
   // O centro da objetiva acompanha a junção, depois a nacela e a janela.
   const close=ss(504,539,f)*(1-ss(549,583,f))
   const axis=colisao.joint.clone().add(v(1.08,-1.12,.02)).applyQuaternion(r.quaternion)
   const impulse=dt>0?Math.sin(dt*.78)*Math.exp(-dt*.117):0
   cam.position.copy(at).add(pos)
   cam.position.lerp(axis.clone().add(v(8.19,2.43,5.49)),close*.94)
   // A cabine ocupa o quadro inteiro quando a objetiva chega ao vidro.
   const center=portal.getWorldPosition(v())
   const aim=at.lerp(axis,.94*close).lerp(center,ss(639,684,f))
   const normal=v(0,0,1).applyQuaternion(portal.getWorldQuaternion(new T.Quaternion()))
   const follow=ss(664,689,f)
   cam.position.lerp(center.clone().addScaledVector(normal,mix(.447,.069,ss(666,696,f))),follow)
   cam.up.set(0,1,0)
   cam.lookAt(aim);cam.rotateZ((roll+3.6*impulse)*D)

   if(f<468)r.position.copy(v(-95*(1-reveal),4.9*(1-reveal),0).applyQuaternion(cam.quaternion))
   const focusCandle=colisao.update(f,pre)
   const windowDepth=-portal.getWorldPosition(v()).applyMatrix4(cam.matrixWorldInverse).z
   let focus=mix(focusCandle,z*.9,ss(471,495,f))
   if(f<462)focus=z*.85
   focus=mix(focus,focusCandle,ss(506,541,f))
   focus=mix(focus,Math.max(.1,-r.localToWorld(v(7.44,-2.33,5.64)).applyMatrix4(cam.matrixWorldInverse).z),ss(543,557,f))
   focus=mix(focus,Math.max(.05,windowDepth),ss(563,597,f))
   const cloudFrame=f+20*ss(390,468,f)
   const front=cloudFrame<505&&!pre&&!window.profundo
   if(front)colisao.path.visible=false
   const options={focus,aperture:(7+4.8*close)*(1-ss(659,684,f)),max:10,clear:.097,ao:.44}
   comp(c,rd,sc,cam,front?{...options,focus:mix(z*.85,focus,ss(462,481,f))}:options)
   if(window.profundo)return
   climb(c,clouds,cloudFrame)
   if(front){
     // A vela está entre a lente e o banco de nuvens que cobre o avião.
     r.visible=false;colisao.path.visible=true
     comp(c,rd,sc,cam,options)
     r.visible=true
   }
   if(!pre&&f<584){
     const u=fromFlight(f),tip=colisao.path.getWorldPosition(v()).project(cam)
     nevoa(c,clouds,u)
     centelha(c,(tip.x+1)*W*.5,(1-tip.y)*H*.5,u)
   }
   c.save();c.globalCompositeOperation='screen'
   glow(c,758,265,661,680,'#ddecff',.11*ss(462,477,f)*(1-ss(544,616,f)));c.restore()
 }
}
