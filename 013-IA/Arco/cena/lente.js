import {lights} from './emissao.js'
import * as T from './lib/three.module.min.js'
// Profundidade vem do Z-buffer do mesmo enquadramento. As distâncias são em unidades do cenário.
const passes=new WeakMap()
function prepare(){
 const w=Math.round(1080*window.size),h=Math.round(1920*window.size),target=new T.WebGLRenderTarget(w,h,{samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.SRGBColorSpace})
 target.texture.generateMipmaps=true
 const uniforms={bloom:{value:null},lit:{value:0},beauty:{value:target.texture},zbuf:{value:target.depthTexture},planes:{value:new T.Vector4()},range:{value:0},showZ:{value:0},ao:{value:0},optic:{value:new T.Vector4()},origin:{value:new T.Vector2()}}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 U;uniform sampler2D beauty,zbuf,bloom;uniform float lit;uniform vec4 planes,optic;uniform vec2 origin;uniform float range,showZ,ao;
 const vec2 px=vec2(1./1080.,1./1920.);
 float inverseZ(vec2 uv){return mix(1./planes.x,1./planes.y,texture2D(zbuf,uv).r);}
 void main(){
  float z1=inverseZ(U),ratio=planes.z*z1;
  if(showZ>.5){gl_FragColor=vec4(vec3(smoothstep(.035,1.24,ratio)),1.);return;}
  float coc=clamp((abs(1.-ratio)-optic.x)*planes.w,0.,range);
  if(ratio<.35)coc=0.;
  vec4 col=textureLod(beauty,U,0.);
  if(optic.w>.5&&col.a>.00001&&coc>.52){
    // Disco de confusão com rejeição de vizinhos que estão na frente do fundo.
    float lod=clamp(log2(max(coc*.33,1.)),0.,4.4);
    vec4 samples=col*.36;float weight=.36;
    vec2 stepDir=vec2(.9659258,.258819);
    for(int i=0;i<9;i++){
       vec2 coord=U+stepDir*px*(sqrt((float(i)+.55)/9.)*coc*.96);
       float sampleZ=inverseZ(coord);
       float w=1.-.978*smoothstep(.035,.16,(sampleZ-z1)*planes.z);
       samples+=textureLod(beauty,coord,lod)*w;weight+=w;
       stepDir=mat2(-.737369,.67549,-.67549,-.737369)*stepDir;
    }
    col=mix(col,samples/weight,smoothstep(.52,1.84,coc));
  }else if(col.a>.00001&&coc>.52){
    float lod=clamp(log2(max(coc*.45,1.)),0.,4.7);
    vec2 h=px*coc*.625;
    vec4 g=textureLod(beauty,U,lod);
    g+=textureLod(beauty,U+h*vec2(1.,.12),lod);
    g+=textureLod(beauty,U+h*vec2(-.61,.79),lod);
    g+=textureLod(beauty,U+h*vec2(-.88,-.51),lod);
    g+=textureLod(beauty,U+h*vec2(.33,-.91),lod);
    g+=textureLod(beauty,U+h*vec2(.39,.89),lod);
    col=mix(col,g/6.,smoothstep(.52,1.55,coc));
  }
  if(optic.y>.001){
    // Rastros ópticos nas laterais. O centro e o sujeito próximo ficam protegidos.
    vec2 p=U-origin;vec2 delta=p*vec2(1.,1.778);
    float speed=optic.y*smoothstep(.18,.83,length(delta));
    vec2 offset=(p+vec2(delta.y,-delta.x*.5625)*optic.z)*speed;
    if(speed>.001){
      vec4 trail=col*2.;float count=2.;
      for(int i=1;i<=5;i++){
       vec2 pt=U+offset*(float(i)*.20-.36);
       float wt=1.-smoothstep(.065,.24,abs(inverseZ(pt)-z1)*planes.z);
       trail+=textureLod(beauty,pt,clamp(coc*.25,0.,3.5))*wt;count+=wt;
      }
      col=trail/count;
    }
  }
  if(ao>0.&&col.a>.975&&ratio>.22&&coc<4.5){
    float shadow=0.;
    for(int k=0;k<6;k++){
     float a=float(k)*1.0472+.19;
     float gap=inverseZ(U+vec2(cos(a),sin(a))*px*(k%2==0?8.:17.))/max(z1,.00001)-1.;
     shadow+=smoothstep(.004,.042,gap)*(1.-smoothstep(.13,.6,gap));
    }
    col.rgb*=1.-ao*shadow/6.;
  }
  if(lit>.5){
    vec3 core=textureLod(bloom,U,1.3).rgb;
    vec3 nearGlow=textureLod(bloom,U,2.86).rgb;
    vec3 farGlow=textureLod(bloom,U,4.32).rgb;
    col.rgb+=core*.61+nearGlow*.76+farGlow*1.04;
  }
  if(col.a>.0001)col.rgb/=col.a;
  gl_FragColor=col;
  #include <colorspace_fragment>
  gl_FragColor.rgb*=col.a;
 }`})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return {scene,camera,uniforms,target}
}
export function shoot(rd,sc,cam,opts){
 if(!opts&&!window.profundo){rd.render(sc,cam);return}
 if(!opts)opts={focus:2133}
 if(!passes.has(rd))passes.set(rd,prepare())
 const {scene,camera,uniforms:u,target}=passes.get(rd)
 u.planes.value.set(cam.near,cam.far,opts.focus,opts.aperture??13)
 u.optic.value.set(opts.clear??.055,opts.speed??0,opts.roll??0,opts.clear===undefined?0:1)
 u.origin.value.set(opts.cx??.5,opts.cy??.5)
 u.range.value=opts.max??12;u.ao.value=opts.ao??.41
 u.showZ.value=window.profundo?1:0
 rd.setRenderTarget(target);rd.render(sc,cam)
 u.bloom.value=opts.emission&&!window.profundo?lights(rd,sc,cam,target.depthTexture):null
 u.lit.value=u.bloom.value?1:0
 rd.setRenderTarget(null);rd.render(scene,camera)
}
