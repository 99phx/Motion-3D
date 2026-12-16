import {T,stage,grp,plane,spot,paint,vec,pi,rad,mix,ease,pulso,trajetoria} from './estudio.js'
import {conclusion} from './desfecho.js'
import {editColors} from './cor.js'
import {draw} from './desenho.js'
import {shoot} from './lente.js'
import {buildFone} from './fone.js'
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,9/16,.16,120)
 const bgMat=new T.ShaderMaterial({uniforms:{t:{value:0},a:{value:0},b:{value:0},c:{value:0}},depthWrite:false,depthTest:false,vertexShader:`
  varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:`
  uniform float t,a,b,c;
  varying vec2 U;
  float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){
    vec2 uv=U-.5;
    float l=length(uv*vec2(.70,1.6)-vec2(-.08,.08+.047*sin(t*.022)));
    vec3 base=mix(vec3(1.,1.,.99),vec3(.78,.84,.98),smoothstep(.02,1.,l));
    vec3 soft=mix(vec3(.95,.97,1.),vec3(.44,.60,.92),smoothstep(.07,.92,l));
    soft=mix(soft,mix(vec3(.99,.962,.86),vec3(.98,.60,.38),smoothstep(.07,.92,l)),b);
    base=mix(base,soft,a);
    base+=.028*cos(7.2*(uv.y+uv.x*.5*cos(t*.027)+.1*sin(t*.022)));
    float u=.5+.5*sin(t*.023+uv.y*6.+uv.x*4.);
    float rr=length((uv-vec2(.07*sin(t*.022),.052))*vec2(1.,1.58));
    vec3 blue=mix(vec3(.004,.009,.178),vec3(.012,.108,.97),(1.-smoothstep(.10,.91,rr)));
    blue+=vec3(.025,.038,.107)*u*(1.-smoothstep(.0,.89,rr));
    float flood=1.-smoothstep(-.34,.34,rr+(.34-1.843*c));
    base=mix(base,blue,flood);
    base+=mix(.014,.002,c)*(hash(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(base,1.);
    #include <colorspace_fragment>
  }`})
 let backdrop=plane(sc,2,2,bgMat);backdrop.frustumCulled=false;backdrop.renderOrder=-15
 let rig=grp(sc),phone=buildFone(rig),shadow=spot(sc,7.58,1.27,0,-3.8,-2.71,'#091958',.34)
 let papel=draw(sc,cam),paleta=editColors(sc,cam,phone),fim=conclusion(sc,cam,phone,rig)
 let pose=trajetoria([
 [0,0,0,0,0,0,24],[135,0,0,0,0,0,24],[172,0,0,0,0,0,24.3],[189,0,0,0,0,0,24.1],[204,0,1,8,14,-2,23.04],
 [233,.14,1.32,22,-6,-8,27.3],[257,-3.05,1.3,13,-33,12,15],[275,-4.32,.85,10,-48,17,10.2],
 [291,-1.84,.84,-8,-69,17,14],[321,.41,.96,-19,-33,-11,26.15],[356,.31,.77,-13,-26,-9,25.6],[382,.15,.64,-9,-20,-6,25.3],
 [418,.01,.44,-14,-27,5,25.1],[441,-1.56,1.4,-14,-58,7,16.2],[459,-.57,2.68,-10,-84,-3,11.65],
 [488,.99,2.59,-11,-115,-11,12.36],[505,.88,1.08,16,-142,-9,19.8],[527,.28,.15,24,-202,14,29.8],[556,0,0,14,-211,9,43.9],
 [581,0,.11,-7,-222,-12,46.9],[612,0,.1,-19,-289,-14,44.7],[645,.29,.02,-11,-330,7,26.3],[666,0,-.03,-5,-352,3,23.3],[682,0,0,0,-360,0,24.8],[700,0,0,0,-360,0,25.6],[739,0,0,0,-360,0,29.3],[815,0,0,0,-360,0,28.8],[899,0,0,0,-360,0,27.9]])
 return f=>{
  let u=bgMat.uniforms;u.t.value=f;u.a.value=ease(144,222,f);u.b.value=ease(439,509,f)*(1-ease(606,695,f));u.c.value=ease(689,758,f)
  let [x,y,rx,ry,rz,d]=pose(f),lift=ease(171,226,f)
  rig.position.set(x,y,mix(-3.86,0,lift));rig.scale.z=.018+.982*lift
  phone.root.rotation.set(rx*rad,ry*rad,rz*rad,'ZXY');phone.arrange(f);rig.visible=f>138&&f<702
  stage.scan.value=mix(-4.54,6,ease(139,209,f));stage.tint.value=mix(-1.12,-.20,ease(434,437,f))+.72*ease(437,444,f)+8.08*ease(438,505,f);stage.tint.value-=11*ease(658,696,f)
  stage.contact.value=pulso(f,437,443,456)
  phone.root.updateWorldMatrix(true,false);stage.mtx.value.copy(phone.root.matrixWorld).invert()
  shadow.position.set(x*.3,-3.75,-2.71);shadow.material.opacity=.29*ease(180,230,f)*(1-ease(490,544,f))*(1-.85*pulso(f,410,475,518))
  cam.position.set(0,0,d+rig.position.z);cam.rotation.set(0,0,0);cam.updateMatrixWorld()
  let paperD=papel(f,d+rig.position.z)||d;d=mix(paperD,d,ease(145,181,f))
  paleta(f);fim(f)
  if(f%1===0&&f>=119&&f<=451){
   const mark=phone.horns[1].detail.localToWorld(vec(0,0,.731))
   let m=mark.project(cam)
   window.monitor={f,cap:[540+540*m.x,960-960*m.y],...(f<=151?{tip:window.lastTouch}:{}),...(f>=307?{chip:window.lastChip}:{})}
  }else if(f%1===0)window.monitor=null
  shoot(rd,sc,cam,{focus:d-1.1*lift-2*pulso(f,233,274,318)-2*pulso(f,413,465,512),ao:.67,aperture:14+12*(1-ease(8,62,f)),clear:.064,max:12})
 }
}
