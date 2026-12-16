import {T,group,mesh,ss,TAU} from './base.js'
export const colors=['#1a41ec','#397dff','#285dec','#90cfff','#1a41ec','#407bff','#a2dcff']
const forms=new Map()
// Superfície contínua com perfil inflado. O mesmo vidro cobre as expressões.
function volume(type){
 if(forms.has(type))return forms.get(type)
 const g=new T.SphereGeometry(.5,96,64),p=g.attributes.position
 if(type){
  for(let i=0;i<p.count;i++){
   let x=p.getX(i)*2,y=p.getY(i)*2,z=p.getZ(i)*2
   let a=Math.atan2(x,y),r=Math.sqrt(x*x+y*y)
   let edge=type===3?1+.184*Math.cos(a*3)*r**2+.035*Math.cos(6*a)*r**4:1+.246*Math.cos(a*type)*r**2+.011*Math.cos(2*type*a)*r**4
   p.setXYZ(i,x*edge*.498,y*edge*.498-(type===3?.047:0),z*.421)
  }
  g.computeVertexNormals()
 }
 forms.set(type,g);return g
}
export function bot(root,i=0){
 const o=group(root),body=group(o),type=[0,0,3,4,5,3,0][i]
 const u={tone:{value:new T.Color(colors[i])},special:{value:i===0?0:i===1?.37:1},blink:{value:new T.Vector2()},size:{value:type?.84:1},mood:{value:0}}
 const shell=new T.ShaderMaterial({uniforms:u,vertexShader:`
 varying vec3 N,P,E;
 void main(){N=normalMatrix*normal;P=position*2.;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);}
 `,fragmentShader:`
 varying vec3 N,P,E;uniform vec3 tone;uniform float special,size,mood;uniform vec2 blink;
 float strip(float a,float b,float softness){return 1.-smoothstep(b-softness,b+softness,abs(a));}
 float shine(vec3 R,vec3 axis,float p){return pow(max(dot(R,normalize(axis)),0.),p);}
 float line(vec2 p,float w){return 1.-smoothstep(w-fwidth(length(p)),w+fwidth(length(p)),length(p));}
 void main(){
  vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);
  float V=max(0.,dot(n,e)),rim=pow(1.-V,2.9),front=smoothstep(.22,.92,P.z);
  vec3 key=normalize(vec3(-.72,.84,.63));
  float l=clamp(dot(n,key)*.55+.45,0.,1.);
  vec3 ink=vec3(.0011,.0025,.0105);
  float core=smoothstep(.22,.84,P.z);
  vec3 coat=mix(tone*.41,tone*1.26,l*l);
  vec3 rgb=mix(coat,ink,.76+.24*core);
  rgb+=tone*pow(1.-front,1.3)*(.045+.48*special)*(.46+.44*l);
  rgb+=vec3(.016,.028,.083)*pow(l,4.);
  rgb+=tone*shine(r,vec3(-.65,-.95,.08),12.)*.48;
  rgb+=vec3(.19,.41,1.)*shine(r,vec3(1.,-.35,-.42),5.)*.28;
  rgb+=tone*.14*(1.-smoothstep(.0,.21,abs(r.y+.6-.2*r.x)));
  float z=r.y-.24*r.x;
  float panel=strip(z-.61,.175,.029)*strip(r.x+.46,.45,.033)*smoothstep(-.41,.34,r.z);
  rgb+=vec3(.72,.86,1.)*panel*(.06+.38*smoothstep(.46,.8,z));
  float bar=strip(r.x+.22*r.y-.68,.095,.038)*strip(r.y-.43,.38,.047)*smoothstep(-.67,.36,r.z);
  rgb+=vec3(.25,.46,1.)*bar*.21;
  rgb+=shine(r,vec3(-.6,.92,.3),34.)*vec3(.18,.27,.44);
  rgb+=pow(1.-V,1.8)*vec3(.009,.054,.279)+rim*vec3(.13,.33,.92);
  rgb+=vec3(.63,.85,1.)*pow(1.-V,6.)*max(0.,.34+.66*n.y);
  rgb+=tone*pow(1.-V,1.6)*(.16+.12*(1.-n.y));
  if(P.z>.29){
   vec2 uv=P.xy/size;
   vec2 q=vec2(abs(uv.x)-.286,uv.y-.029);
   float k=uv.x>0.?blink.y:blink.x;
   float arch=mood*(1.-k);
   float w=mix(.092,.043,k);float h=.136*(1.-k)*(1.-arch);
   q.y-=mix(0.,.064-3.*q.x*q.x,arch);
   q.y-=k*(.028-q.x*q.x*2.7);
   q.y-=clamp(q.y,-h,h);q.x-=clamp(q.x,-.124*max(k,arch),.124*max(k,arch));
   float dist=length(q)-w;
   rgb+=vec3(.21,.56,1.)*.27*exp(-max(0.,dist)*35.);
   rgb+=vec3(.21,.48,1.)*.07*exp(-max(0.,dist)*7.);
   float aa=max(fwidth(dist),.0014);
   rgb=mix(rgb,vec3(1.,1.,1.),1.-smoothstep(-aa,aa,dist));
   vec2 m=vec2(uv.x,uv.y+.278);
   m.y-=.052-3.1*(.13*.13-min(m.x*m.x,.13*.13));
   m.x-=clamp(m.x,-.13,.13);
   rgb+=line(m,.021)*vec3(.49,.78,1.);
   for(int j=0;j<2;j++)rgb+=vec3(.06,.24,.92)*line(vec2(abs(uv.x)-.39-.056*float(j),uv.y+.2),.017);
  }
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`})
 mesh(body,volume(type),shell)
 function wink(f,w=0){
   let t=(f+i*19+43)%97,b=ss(5,8,t)-ss(8,12,t)
   u.blink.value.set(b*(1-w),Math.max(w,b*(1-w)))
   u.mood.value=.92*(ss(54,62,f)-ss(74,83,f))*(1-w)
 }
 return {o,body,wink}
}
