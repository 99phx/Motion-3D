import {T,group,mesh,ss,TAU} from './base.js'
export const colors=['#1a41ec','#397dff','#285dec','#90cfff','#1a41ec','#407bff','#a2dcff']
export const party=['#1a41ec','#00c9f6','#ff6317','#9a42ff','#ffbc03','#ff2466','#11cc7e']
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
export function bot(root,i=0,intro=false){
 const o=group(root),body=group(o),type=[0,0,3,4,5,3,0][i]
 const u={accent:{value:intro&&i?1:0},decay:{value:-1},tone:{value:new T.Color(intro?party[i]:colors[i])},special:{value:i===0?0:i===1?.37:1},blink:{value:new T.Vector2()},size:{value:type?.84:1},mood:{value:0},drift:{value:0},surprise:{value:0},lit:{value:new T.Color(0x1a41ec)}}
 const shell=new T.ShaderMaterial({uniforms:u,vertexShader:`
 varying vec3 N,P,E;
 void main(){N=normalMatrix*normal;P=position*2.;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);}
 `,fragmentShader:`
 varying vec3 N,P,E;uniform vec3 tone;uniform float special,size,mood,drift,surprise;uniform float accent,decay;uniform vec3 lit;uniform vec2 blink;
 float strip(float a,float b,float softness){return 1.-smoothstep(b-softness,b+softness,abs(a));}
 float shine(vec3 R,vec3 axis,float p){return pow(max(dot(R,normalize(axis)),0.),p);}
 float line(vec2 p,float w){return 1.-smoothstep(w-fwidth(length(p)),w+fwidth(length(p)),length(p));}
 void main(){
  vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);
  float V=max(0.,dot(n,e)),rim=pow(1.-V,2.9),front=smoothstep(.22,.92,P.z);
  // O núcleo de obsidiana não tem transparência. A luz de recorte depende da normal.
  vec3 key=normalize(vec3(-.62,.87,.46));
  float l=clamp(dot(n,key)*.5+.5,0.,1.);
  vec3 rgb=vec3(.00105,.00125,.00235)+vec3(.003,.004,.0084)*l*l;
  vec3 blue=mix(tone,lit,.38);
  rgb+=vec3(.018,.023,.03)*pow(l,8.);
  rgb+=blue*(.057+.37*special)*pow(1.-V,3.9);
  rgb+=blue*(.94+.46*special)*shine(r,vec3(.26,-.69,-.93),10.);
  rgb+=blue*.195*shine(r,vec3(-.78,-.35,-.53),18.);
  rgb+=vec3(.005,.011,.023)*shine(r,vec3(1.,-.45,.01),10.);
  float s=r.y-.28*r.x+.04*drift;
  float panel=strip(s-.823,.111,.048)*strip(r.x+.37,.45,.05)*smoothstep(-.12,.34,r.z);
  rgb+=vec3(.73,.84,1.)*panel*(.048+.32*smoothstep(.68,.97,s));
  float bar=strip(r.x+.28*r.y-.857,.053,.033)*strip(r.y-.35,.34,.061)*smoothstep(-.32,.18,r.z);
  rgb+=mix(blue,vec3(.51,.74,1.),.54)*bar*.35;
  rgb+=vec3(.28,.37,.5)*shine(r,vec3(-.6,.92,-.08),72.);
  float rib=strip(r.z+.52,.081,.081)*smoothstep(.25,.92,-r.x+.54*r.y);
  rgb+=rib*vec3(.13,.19,.36);
  rgb+=blue*pow(1.-V,2.7)*(.12+.5*max(0.,n.x));
  rgb+=vec3(.67,.84,1.)*pow(1.-V,7.)*max(.04,.45+.47*n.y-.31*n.x);
  rgb+=vec3(.016,.076,.41)*pow(1.-V,3.5);
  rgb+=vec3(.013,.019,.035)*strip(r.y+.52-.22*r.x,.047,.052)*max(0.,-r.x);
  // Faixa de luz quase tangente e microgrão no esmalte, presos à superfície.
  float satin=fract(dot(fract(floor((P.xy+.325*P.z)*354.)*vec2(.2464,.19538)),vec2(81.92,93.71)))-.5;
  rgb*=1.+satin*.044;
  float edgeGlow=shine(r,vec3(-.92,.38,-.49),49.);
  rgb+=vec3(.23,.54,1.)*(.094*edgeGlow+.18*strip(r.z+.667,.019,.023)*max(0.,r.x*.7-r.y*.34));
  if(accent>.5){
    float beauty=pow(max(0.,n.y*.68-n.x*.49+n.z*.51),1.8);
    float visor=1.-smoothstep(.585,.842,length(P.xy/vec2(.99,.86)));
    vec3 enamel=tone*(.241+.71*beauty+.26*V);
    enamel+=tone*.44*shine(r,vec3(.4,-.37,-.8),4.);
    enamel+=vec3(.86,.95,1.)*(.42*panel+.2*bar+.41*pow(1.-V,4.));
    vec3 glass=vec3(.003,.004,.011)+tone*(.012+.09*beauty)+.46*rgb;
    rgb=mix(enamel,glass,visor*smoothstep(.06,.45,P.z));
    rgb+=tone*.29*exp(-abs(length(P.xy/vec2(.99,.86))-.676)*31.);
  }
  if(P.z>.29){
   vec2 uv=P.xy/size-vec2(.035*drift,.033*surprise);
   vec2 q=vec2(abs(uv.x)-.286,uv.y-.029);
   float k=uv.x>0.?blink.y:blink.x;
   float arch=mood*(1.-k);
   float w=mix(.096,.04,k);float h=(.134+.039*surprise)*(1.-k)*(1.-arch);
   q.y-=mix(0.,.064-3.*q.x*q.x,arch);
   q.y-=k*(.028-q.x*q.x*2.7);
   q.y-=clamp(q.y,-h,h);q.x-=clamp(q.x,-.124*max(k,arch),.124*max(k,arch));
   float dist=length(q)-w;
   rgb+=vec3(.21,.56,1.)*.16*exp(-max(0.,dist)*49.);
   rgb+=vec3(.21,.48,1.)*.019*exp(-max(0.,dist)*11.);
   float aa=max(fwidth(dist),.0014);
   rgb=mix(rgb,vec3(1.,1.,1.),1.-smoothstep(-aa,aa,dist));
   vec2 m=vec2(uv.x,uv.y+.278);
   m.y-=.052-3.1*(.13*.13-min(m.x*m.x,.13*.13));
   m.x-=clamp(m.x,-.13,.13);
   float smile=line(m,.022+.006*mood);
   float oh=line(vec2(uv.x,(uv.y+.298)*.88),.061);
   rgb+=mix(smile,oh,surprise)*vec3(.8,.91,1.);
   for(int j=0;j<2;j++)rgb+=vec3(.06,.24,.92)*line(vec2(abs(uv.x)-.39-.056*float(j),uv.y+.2),.017);
  }
  if(decay>-.5){
    vec2 id=floor(P.xy*10.+.5);
    float seed=mod(17.*id.x+31.*id.y+7.*id.x*id.y+14000.,83.)/83.;
    float x=.68*(1.-min(length(id)*.1,1.))+.31*seed;
    float diff=x-decay;
    if(diff<0.)discard;
    float edge=1.-smoothstep(0.,.146,diff);
    rgb+=vec3(.035,.74,1.)*edge+vec3(.73,.92,1.)*edge*edge;
  }
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`})
 mesh(body,volume(type),shell)
 // As expressões e os impulsos compartilham o mesmo relógio. A pose é determinística.
 const kick=t=>t<0?0:Math.exp(-.109*t)*Math.sin(.375*t)*(1-Math.exp(-.34*t))
 function wink(f,w=0,environment=null){
   const u0=f+i*11.9,t=(u0+32)%83,cycle=(u0+6)%61
   const event=(start,peak,hold,end)=>ss(start,peak,cycle)-ss(hold,end,cycle)
   const b=(ss(4,7,t)-ss(7.3,11,t))*(1-w)
   let smile=event(27,32,40,46)
   let jump=event(8,12,17,21)
   if(!i){
     smile=ss(52,61,f)-ss(70,78,f)+ss(99,105,f)-ss(112,119,f)
     jump=ss(7,16,f)-ss(24,29,f)+ss(121,126,f)-ss(131,140,f)
   }
   u.blink.value.set(b,Math.max(w,b))
   u.mood.value=smile*(1-w)
   u.surprise.value=jump
   if(environment)u.lit.value.copy(environment)
   const impulse=kick(cycle-8)+.85*kick(cycle-28)-.41*kick(cycle-41)
   const nod=kick(t-5)+.88*impulse
   const free=i?1:1-(ss(16,23,f)-ss(33,39,f))
   const sway=Math.sin(u0*.135+.53)+.37*Math.sin(u0*.268)
   const bob=.026*Math.sin(u0*.187)+.019*Math.sin(u0*.098+.45)
   const z=free*(.066*nod+.035*w+.012*Math.cos(u0*.18))
   u.drift.value=.6*sway+.26*nod
   body.position.set(.015*free*sway,free*(bob+.081*impulse+.034*w-.019*b),.017*free*Math.sin(.115*u0))
   body.rotation.set(free*(.069*Math.sin(.179*u0)+.128*nod-.083*jump),free*(.11*sway+.124*nod),free*(.088*Math.sin(.151*u0+.25)+.15*impulse+.089*w))
   body.scale.set(1-z*.52,1+z,1-.4*z)
 }
 return {o,body,wink,decay:u.decay}
}
