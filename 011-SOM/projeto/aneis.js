import {T,mesh,group,ss,mix,TAU} from './base.js'
const royal=new T.Color(0x1a41ec),sky=new T.Color(0x19b1f9),ice=new T.Color(0x91deff)
const stops=['#123bf6','#116cf8','#10c3ff','#1387f6','#1b31fa','#1a41ec','#a2eaff','#2262ff'].map(x=>new T.Color(x))
export function hue(out,d,t){
  const p=(41.4+d*.079+t*.015+.33*Math.sin(.063*d-.044*t))%8,k=Math.floor(p)
  out.copy(stops[k]).lerp(stops[(k+1)%8],ss(0,1,p-k))
  return out
}
// Um perfil torneado por anel. O material distingue aço, cromo, vidro e luz
// e usa as normais da superfície para posicionar os reflexos do estúdio.
const vertex=`
varying vec3 P,N,V;varying vec2 U;
void main(){
 P=position;U=uv;N=normalMatrix*normal;
 V=-(modelViewMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*vec4(-V,1.);
}`
const frag=`
varying vec3 P,N,V;varying vec2 U;
uniform vec3 tint;uniform float style,t;
float hg(float d,float w){float x=d/w;return exp(-x*x);}
void main(){
 vec3 n=normalize(N),e=normalize(V),r=reflect(-e,n);
 float f=pow(1.-abs(dot(n,e)),3.);
 float a=atan(P.y,P.x),u=U.x*6.283185;
 float shine=pow(.5+.5*cos(a*3.+t*1.65),7.);
 float tabs=1.-smoothstep(.09,.2,abs(fract(U.x*40.)-.5));
 float panel=hg(r.y+.27*r.x-.44,.142)+.42*hg(r.x-.36*r.y+.73,.082);
 float rail=hg(r.z-.66,.059)+.48*hg(r.z+.42,.13);
 float key=max(0.,dot(n,normalize(vec3(-.21,.82,.51))));
 float sw=pow(.5+.5*cos(a*2.-t),7.);
 vec3 filterColor=mix(tint,vec3(.82,.94,1.),.075);
 vec3 base;
 if(style<.5){
   base=vec3(.001,.005,.024)+filterColor*(.027+.055*key+.31*f+.28*rail+.16*sw);
   base+=vec3(.22,.34,.58)*(.49*panel+.19*f+.2*rail);
   base+=vec3(.14,.26,.82)*pow(max(0.,n.z),24.)*.25;
   base*=.91+.09*step(.056,abs(fract(U.x*48.)-.5));
 }else if(style<1.5){
   base=filterColor*(.12+.31*key+.33*sw)+vec3(.32,.66,.94)*(.42*panel+.38*f+.45*rail);
 }else if(style<2.5){
   base=tint*(.44+.55*key+.34*sw+.21*shine)+filterColor*.2;
   base+=vec3(.48,.75,1.)*(.34*panel+.22*rail+.09*f);
 }else if(style<3.5){
   base=mix(tint,vec3(.72,.92,1.),.13+.46*shine+.16*key);
   base+=vec3(.24,.56,.81)*(.044+.35*panel+.11*sw);
 }else{
   base=filterColor*(.1+.91*tabs)+vec3(.21,.59,1.)*tabs*shine;
 }
 base=mix(base,vec3(.002,.012,.092),smoothstep(14.,73.,length(V)));
 gl_FragColor=vec4(base,1.);
 #include <colorspace_fragment>
}`
export function rim(sc,x,y,d,r,idx){
 const frame=group(sc,x,y,-d)
 const t={value:0},tint={value:royal.clone()}
 const profiles=[
   [r+.244,.272,0,-.182],[r+.286,.048,1,.097],[r+.083,.113,2,.066],
   [r+.047,.041,3,.176],[r-.055,.039,1,-.032],[r-.041,.026,4,-.21]
 ]
 for(let [rad,width,style,off]of profiles){
   let m=new T.ShaderMaterial({uniforms:{t,tint,style:{value:style}},vertexShader:vertex,fragmentShader:frag})
   mesh(frame,new T.TorusGeometry(rad,width,style===0?18:10,152),m,0,0,off)
 }
 mesh(frame,new T.RingGeometry(r-1.31,r+1.31,128),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{rad:{value:r},tint,t},
   vertexShader:vertex,fragmentShader:`
   varying vec3 P,V; uniform float rad,t;uniform vec3 tint;
   void main(){
     float a=abs(length(P.xy)-rad-.04);
     float dim=1.-smoothstep(14.,59.,length(V));
     float glint=.64+.31*pow(.5+.5*cos(atan(P.y,P.x)*3.+t*1.65),5.);
     float spread=.47*exp(-a*3.7)+.33*exp(-a*14.);
     gl_FragColor=vec4(tint+vec3(.002,.026,.071),glint*spread*dim);
   }`}),0,0,.231)
 return (z,time)=>{
    frame.visible=(d-z>-.2&&d-z<75)
    if(!frame.visible)return
    t.value=time*.039+idx*1.72
    frame.rotation.z=.37*Math.sin(idx*.94+time*.029)
    const k=ss(2,29,time)
    hue(tint.value,d,time)
    const flash=.51*Math.sin(.072*time+d*.093)+.49*Math.sin(.019*time+d*.12)
    tint.value.lerp(flash>0?ice:royal,Math.abs(flash)*.23)
    tint.value.lerp(royal,1-k)
 }
}
