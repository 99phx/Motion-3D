import {T} from './base.js'
// Monitor curvo. A grade de fósforo e a varredura se movem no UV do painel.
export function monitor(map,i){
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{screenMap:{value:map},time:{value:0},tint:{value:new T.Color(0x1a41ec)},channel:{value:i},level:{value:1}},vertexShader:`
 varying vec2 U;varying vec3 V;
 void main(){U=uv;V=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-V,1.);}`,
 fragmentShader:`
 varying vec2 U;varying vec3 V;uniform sampler2D screenMap;uniform float time,channel,level;uniform vec3 tint;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 void main(){
  vec2 r=2.*U-1.;vec2 b=abs(r)-vec2(.932,.917);
  float border=length(max(b,vec2(0.)))+min(max(b.x,b.y),0.)-.065;
  if(border>0.)discard;
  float shift=fract(.078*channel+time*.0113);
  float flick=exp(-pow(abs(U.y-shift)*34.,2.));
  vec2 uv=U+(r*dot(r,r))*.015;
  uv.x+=.0024*flick*sin(time*.5);
  float strength=1.-smoothstep(.004,.011,fwidth(U.y));
  vec3 im=texture2D(screenMap,uv).rgb;
  im.b=mix(im.b,texture2D(screenMap,uv-vec2(.004,0.)).b,.57*strength);
  float y=dot(im,vec3(.25,.60,.15));
  vec3 base=mix(vec3(.001,.002,.014),vec3(.37,.67,1.),pow(y,.82));
  vec3 rgb=mix(base,im,.26);
  float raster=.82+.18*sin(6.28318*U.y*105.);
  float fine=.94+.06*cos(6.28318*U.x*186.);
  rgb*=mix(.84,raster*fine,strength);
  rgb+=vec3(.005,.023,.12)*(.11+flick*.54+hash(floor(U*vec2(550.,325.))+floor(time*.5))*.34);
  float edge=1.-smoothstep(.57,1.46,dot(r,r));
  float fog=1.-smoothstep(12.,39.,length(V));
  rgb*=level*(.21+.79*edge)*(.13+.87*fog);
  rgb+=tint*(.048*pow(abs(r.y),5.)+.016*pow(abs(r.x),4.));
  rgb+=vec3(.01,.034,.12)*exp(-pow(abs(border+.014)*108.,2.));
  rgb+=vec3(.022,.051,.12)*(.22+.5*flick)*(1.-smoothstep(.05,.095,abs(U.x+U.y*.18-.24)));
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`})
 return m
}
