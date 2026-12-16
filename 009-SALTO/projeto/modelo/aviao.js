// SPDX-License-Identifier: GPL-2.0-only
// A320 Family de FlightGear. Autores e licença em README.copyright.md e LICENSE.
// Adaptação para o filme. Pintura, vidros, cabine, luz e movimento do conjunto.
import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from '../base.js'
export async function jet(sc){
 const r=group(sc),fans=[],pulse=v(0,0,0)
 const [index,raw]=await Promise.all([fetch('modelo/jato.json').then(x=>x.json()),fetch('modelo/jato.bin').then(x=>x.arrayBuffer())])
 const maps={}
 for(let n of ['Static-Elements.png','Fuse-Main.png','engine-leap1a.png']){
   let i=new Image();i.src='modelo/'+n;await i.decode();maps[n]=tex(i);maps[n].anisotropy=8
 }
 let type=ctx(1600,460);txt(type,'Labs',800,412,520,800,'white','center',-.04)
 let mark=tex(type),portal
 function metal(key,mode){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{pulse:{value:pulse},labs:{value:mark},art:{value:maps[key]||maps['Static-Elements.png']},kind:{value:mode}},
  vertexShader:`
   varying vec3 P,N,E;varying vec2 V;
   void main(){P=position;N=normalize(normalMatrix*normal);E=(modelViewMatrix*vec4(position,1.)).xyz;V=uv;
   gl_Position=projectionMatrix*vec4(E,1.);}`,
  fragmentShader:`
  uniform sampler2D art,labs;uniform float kind;uniform vec3 pulse;
  varying vec3 P,N,E;varying vec2 V;
  float band(float x,float w){return exp(-pow(abs(x)/w,2.));}
  float grain(vec2 p){return fract(sin(dot(floor(p),vec2(13.1034,75.983)))*13758.43)-.5;}
  void main(){
    vec3 n=normalize(N),eye=-normalize(E);if(dot(n,eye)<0.)n=-n;
    vec3 R=reflect(-eye,n);
    float fres=pow(1.-max(0.,dot(n,eye)),3.);
    float diff=max(0.,dot(n,normalize(vec3(.42,.83,.36))));
    float spec=pow(max(0.,dot(R,normalize(vec3(.25,.77,.64)))),61.);
    vec3 col=texture2D(art,V).rgb;
    float lum=dot(col,vec3(.28,.53,.19));
    float fine=grain(P.xy*820.);
    vec3 enamel=vec3(.85,.88,.92),ink=vec3(.006,.038,.31);
    float satin=.12;
    if(kind==1.){
     float y=P.y;
     float wave=P.y+.9-.6*sin(P.x*.24+3.4)+.008*P.x;
     float seam=abs(fract((P.x+.45)*.34)-.5);
     col=enamel*(.989+.007*fine-.035*band(seam,.0013));
     if(P.x>-11.6&&P.x<13.27 && abs(P.z)>1.43){
       col*=1.-.09*band(abs(fract(P.x*1.5)-.5),.003);
       col+=.026*band(abs(fract(P.x*1.5+.005)-.5),.002);
     }
     float contour=wave-.18*sin(P.x*.34)+.09;
     col=mix(col,vec3(.018,.081,.42),1.-smoothstep(-.16,-.13,contour));
     col=mix(col,vec3(.048,.22,.91),band(contour+.05,.084));
     col=mix(col,vec3(1.,.72,.12),band(contour-.14,.024));
     if(P.x< -8. && P.y>1.85)col=mix(col,ink,smoothstep(1.85,2.27,P.y));
     vec2 st=vec2((P.x-8.82)/3.84+.5,(P.y-1.055)/.925+.5);
     if(max(abs(st.x-.5),abs(st.y-.5))<.499)col=mix(col,ink,texture2D(labs,st).a);
     if(P.x< -9. && y>2.25)col=mix(col,vec3(.015,.15,.87),smoothstep(2.25,7.85,y));
     if(y>2.1&& y<3.15&&P.x< -10.)col=mix(col,vec3(1.,.7,.034),band(y+P.x*.147-.8,.12));
     col*=1.-.23*band(y+1.4,1.)*band(P.x-3.,5.);
    }else if(kind==2.){col=vec3(.004,.011,.023)+vec3(.014,.04,.09)*smoothstep(-.5,.4,R.y);satin=.68;}
    else if(kind==3.){col=vec3(.75,.79,.85)*(.54+.46*sqrt(lum));}
    else if(kind==4.){col=vec3(.036,.085,.53)*(.24+.76*lum);satin=.23;}
    else if(kind==5.){col=vec3(.055,.082,.117)*(.35+1.4*lum);satin=.25;}
    else if(kind==6.){col=vec3(.31,.37,.46)*(.25+.85*lum);satin=.7;}
    else if(kind==7.){col=vec3(.016,.088,.59);}
    vec3 ambient=mix(vec3(.093,.136,.224),vec3(.34,.47,.68),n.y*.5+.5);
    vec3 rgb=col*(ambient+vec3(.83,.76,.63)*diff);
    rgb+=vec3(.85,.9,.99)*((.45*spec)+satin*(.31*band(R.y-.26,.07)+.24*band(R.y+.55,.21)+.15*band(R.y-.37,.33))+.22*fres);
    float joint=distance(P,vec3(2.72,-.7347272,7.4));
    float engine=distance(P,vec3(7.42,-2.33,5.64));
    float proximity=exp(-1.94*joint*joint);
    rgb+=vec3(.01,.68,.29)*pulse.x*proximity;
    rgb+=vec3(1.,.24,.025)*(pulse.y*2.05*exp(-joint*.77)+pulse.z*2.36*exp(-engine*.36));
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
 }`})
 }
 let cache={}
 for(let [name,key,offset,count]of index){
   const geom=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(raw,offset,count*8),8)
   for(let [name,size,i]of [['position',3,0],['normal',3,3],['uv',2,6]])geom.setAttribute(name,new T.InterleavedBufferAttribute(buf,size,i))
   let k=/^Fuselage$|^Door[LR]|Cargo\d|Rudder/.test(name)?1:name==='Windsheild'?2:/Sharklet/.test(name)?7:/Intake/.test(name)?6:/Fan|Inner|Exhaust/.test(name)?5:/EngineLEAP|Reverser/.test(name)?4:key==='Static-Elements.png'?0:3
   const shader=cache[key+k]??=metal(key,k)
   if(name.startsWith('Fan')){
     let origin=v(6.445,-2.33,name.endsWith('R')?5.63:-5.63),pivot=group(r,...origin.toArray());fans.push(pivot);mesh(pivot,geom,shader,...origin.multiplyScalar(-1).toArray())
   }else mesh(r,geom,shader).name=name
 }
 const glass=ctx(300,480);glass.fillStyle=grad(glass,0,0,144,515,'#081737','#304d6e','#163457','#071533','#122948');glass.fillRect(0,0,300,480)
 glow(glass,205,45,310,171,'#b9e4ff',.46);glow(glass,142,347,193,35,'#91c3ff',.17)
 const shade=flat(0xffffff,{map:tex(glass)}),ring=mat(0x9aa9bd,{roughness:.25,metalness:.33}),seal=mat(0x10151d),lining=mat(0xe4e7ec)
 for(let j=-30;j<=5;j++){
   let x=9.36+j*.652
   if(Math.abs(x-1.4)<.62||Math.abs(x+1.84)<.57)continue
   const win=group(r,x,.334,1.937)
   win.rotation.x=-.217
   slab(win,.349,.51,.024,.151,.006,lining)
   face(win,.329,.473,.149,ring,.0126)
   face(win,.299,.448,.142,seal,.014)
   let pane=face(win,.268,.416,.128,shade,.016)
   if(!j)portal=pane
 }
 return {r,portal,fans,pulse}
}
