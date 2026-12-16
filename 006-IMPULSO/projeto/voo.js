import {T,ctx,tex,rect,dot,logo,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
// Câmera no referencial do avião. O eixo longitudinal da fuselagem é X.
const rail=spline([
 [450,13,7,45,12,8,9,-14],[469,12,5,38,20,26,-4,-15],[497,9,1,26,31,28,-5,-10],
 [524,4,0,20,47,22,-6,-7],[548,2.2,-1,15.4,57,14,-3,-4],[570,1,-.85,13.9,54,1,2,3],
 [590,3,.13,13.8,35,-8,-5,5],[610,4.6,.46,11.5,24,-4,-3,3],[630,6,.39,6.1,17,5,1,-3],
 [650,7.09,.16,3.81,12,5,3,-4],[663,7.12,.15,3.04,7,2,2,-2],
 [675,7.13,.15,2.37,3,-2,1,0],[686,7.14,.15,1.978,.4,0,0,0],[693,7.14,.15,1.851,0,0,0,0],[702,7.14,.15,1.79,0,0,0,0]
])
import {acao} from './choque.js'
import {jet} from './modelo/aviao.js'
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,.006,300),fl=lens(cam,11)
 sc.add(new T.HemisphereLight(0xe3f6ff,0x8faff3,1.95));sun(sc,0xfff3d7,2.07,2,6,4);sun(sc,0xcde1ff,2.8,-5,3,-6)
 let {r,portal,fans,pulse}=await jet(sc),colisao=acao(r,cam,pulse),vidro=portal.material
 let clouds=await Promise.all(Array.from({length:6},(_,i)=>img('nuvem'+i+'.png')))
 let view=ctx(1920,1080),texin=tex(view,false),cabin
 let inner=new T.ShaderMaterial({uniforms:{im:{value:texin},k:{value:0}},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D im;uniform float k;void main(){
   vec2 uv=gl_FragCoord.xy/vec2(1920.,1080.);
   vec3 rgb=texture2D(im,uv).rgb;
   gl_FragColor=vec4(mix(vec3(.004,.03,.107),rgb,k),1.);
   #include <colorspace_fragment>
 }`})
 if(!new URLSearchParams(location.search).has('fora'))cabin=await (await import('./cabine.js')).build(rd)
 const sky=ctx(W,H);sky.fillStyle=grad(sky,0,0,0,1080,'#0e33af','#1764eb','#72bfff','#d2edff');sky.fillRect(0,0,W,H)
 glow(sky,1570,150,1100,825,'#e8f3ff',.28);glow(sky,1580,152,318,318,'#fdfeff',.35);glow(sky,1580,152,95,95,'#fffefa',.88);dot(sky,1580,152,14,'#ffffff')
 return function(c,f){
   let [x,y,z,yaw,pitch,bank,roll]=rail(f),a=ss(478,677,f)
   c.drawImage(sky.canvas,0,0)
   const fly=(f-462)*.26+(f-462)**2*.0013
   c.save();c.translate(960,540);c.rotate(-D*(roll*.68+2));c.translate(-960,-540)
   for(let l=0;l<6;l++){
    let dist=220-l*34,w=fl*164/dist,space=w*.57
    for(let j=-3;j<=8;j++){
     let i=(j+11)*7+l,xx=space*(j+rand(i)*.29)-(fly*fl/dist)*2.4-300,yy=594+51*l-63*rand(i+3)-w*.21+130*Math.sin((f-490)*.02)*l*.13
     if(xx>2360||xx+w<-390)continue
     c.globalAlpha=.5+l*.097;c.drawImage(clouds[i%6],xx,yy,w,w*.5)
    }
   }
   c.globalAlpha=1
   for(let i=0;i<11;i++){
    let w=650+475*rand(i+631),xx=420*i-976-fly*11,yy=-296+rand(i+20)*454
    if(i%4===1||i%5===2)c.drawImage(clouds[(i+2)%6],xx,yy,w,w*.5)
   }
   c.restore()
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
   const close=ss(501,541,f)*(1-ss(551,586,f))
   const axis=colisao.joint.clone().add(v(.48,-.57,0)).applyQuaternion(r.quaternion)
   const impulse=dt>0?Math.sin(dt*.78)*Math.exp(-dt*.117):0
   cam.position.copy(at).add(pos)
   cam.position.lerp(axis.clone().add(v(9.51,1.64,5.35)),close*.81)
   cam.up.set(0,1,0)
   cam.lookAt(at.lerp(axis,.75*close));cam.rotateZ((roll+4.7*impulse)*D)
   const focusCandle=colisao.update(f)
   const windowDepth=-portal.getWorldPosition(v()).applyMatrix4(cam.matrixWorldInverse).z
   let focus=mix(focusCandle,z*.9,ss(471,495,f))
   focus=mix(focus,focusCandle,ss(506,541,f))
   focus=mix(focus,Math.max(.1,-r.localToWorld(v(7.44,-2.33,5.64)).applyMatrix4(cam.matrixWorldInverse).z),ss(543,557,f))
   focus=mix(focus,Math.max(.05,windowDepth),ss(563,597,f))
   comp(c,rd,sc,cam,{focus,aperture:10*(1-ss(659,684,f)),max:9})
  if(window.profundo)return
   for(let j=0;j<3;j++){
    let k=clamp((f-462)/[47,64,37][j]),w=2320+2280*k
    if(k<1){
      c.save();c.globalAlpha=ss(462,475,f)
      c.drawImage(clouds[j+2],[-1320,960,-1270][j]-k*[2620,-2690,3250][j],[32,234,-855][j]+k*[977,899,-1074][j],w,w/2);c.restore()
    }
   }
   c.save();c.globalCompositeOperation='screen'
   glow(c,1530,80,712,712,'#ffe9ca',.18*(1-ss(567,642,f)));c.restore()
 }
}
