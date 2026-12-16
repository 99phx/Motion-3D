import * as T from './lib/three.module.min.js'
// Profundidade vem do Z-buffer do mesmo enquadramento. As distâncias são em unidades do cenário.
const passes=new WeakMap()
function prepare(){
 const w=1920,h=1080,target=new T.WebGLRenderTarget(w,h,{samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.SRGBColorSpace})
 target.texture.generateMipmaps=true
 const uniforms={beauty:{value:target.texture},zbuf:{value:target.depthTexture},planes:{value:new T.Vector4()},range:{value:0},showZ:{value:0},ao:{value:0}}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 U;uniform sampler2D beauty,zbuf;uniform vec4 planes;uniform float range,showZ,ao;
 const vec2 px=vec2(1./1920.,1./1080.);
 float inverseZ(vec2 uv){return mix(1./planes.x,1./planes.y,texture2D(zbuf,uv).r);}
 void main(){
  float z1=inverseZ(U),ratio=planes.z*z1;
  if(showZ>.5){gl_FragColor=vec4(vec3(smoothstep(.035,1.24,ratio)),1.);return;}
  float coc=clamp((abs(1.-ratio)-.055)*planes.w,0.,range);
  vec4 col=textureLod(beauty,U,0.);
  if(col.a>.00001&&coc>.52){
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
  if(ao>0.&&col.a>.975&&ratio>.22&&coc<4.5){
    float shadow=0.;
    for(int k=0;k<6;k++){
     float a=float(k)*1.0472+.19;
     float gap=inverseZ(U+vec2(cos(a),sin(a))*px*(k%2==0?8.:17.))/max(z1,.00001)-1.;
     shadow+=smoothstep(.004,.042,gap)*(1.-smoothstep(.13,.6,gap));
    }
    col.rgb*=1.-ao*shadow/6.;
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
 u.range.value=opts.max??12;u.ao.value=opts.ao??.41
 u.showZ.value=window.profundo?1:0
 rd.setRenderTarget(target);rd.render(sc,cam);rd.setRenderTarget(null);rd.render(scene,camera)
}
