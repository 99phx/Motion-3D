import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {ease,mola,pulso,trajetoria} from './movimento.js'
export {T,ease,mola,pulso,trajetoria}
export const pi=Math.PI,tau=2*pi,rad=pi/180, mix=(a,b,x)=>a+(b-a)*x, sm=x=>ease(0,1,x)
export const vec=(...c)=>new T.Vector3(...c)
export const grp=(parent,...p)=>{let o=new T.Group();parent.add(o);if(p.length)o.position.set(...p);return o}
export const mesh=(parent,geo,mat,...p)=>{let o=new T.Mesh(geo,mat);parent.add(o);if(p.length)o.position.set(...p);return o}
export const box=(g,mat,w,h,d,r,...p)=>mesh(g,new RoundedBoxGeometry(w,h,d,5,r),mat,...p)
export function lathe(g,mat,pr,z=0,n=128){
 let geo=new T.LatheGeometry(pr.map(([r,h])=>new T.Vector2(r,h)),n)
 geo.rotateX(pi/2)
 return mesh(g,geo,mat,0,0,z)
}
export const ring=(g,mat,r,s,z,n=100)=>mesh(g,new T.TorusGeometry(r,s,12,n),mat,0,0,z)
export function line(g,mat,points,r,s=64){
 let cu=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
 return mesh(g,new T.TubeGeometry(cu,s,r,8,false),mat)
}
export const plane=(parent,w,h,mat,...p)=>mesh(parent,new T.PlaneGeometry(w,h),mat,...p)
export function paper(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
export function map(ctx){
 const t=new T.CanvasTexture(ctx.canvas)
 t.anisotropy=4
 t.colorSpace=T.SRGBColorSpace
 return t
}
export function face(g,c,w,x,y,z){
 const m=new T.MeshBasicMaterial({map:map(c),transparent:true,depthWrite:false,side:T.FrontSide})
 return plane(g,w,w*c.canvas.height/c.canvas.width,m,x,y,z)
}
export function spot(g,w,h,x,y,z,col='#081840',pow=1){
 const c=paper(256,256),r=c.createRadialGradient(128,128,0,128,128,128)
 r.addColorStop(0,col+'ff');r.addColorStop(.28,col+'a0');r.addColorStop(.56,col+'3f');r.addColorStop(.81,col+'0b');r.addColorStop(1,col+'00')
 c.fillStyle=r;c.fillRect(0,0,256,256)
 let s=face(g,c,w,x,y,z)
 s.scale.y=h/w;s.material.opacity=pow
 return s
}
export function lettering(ctx,label,size,x,y,color,weight=650,spacing=-.04,align='center'){
 ctx.font=weight+' '+size+'px '+([650,800].includes(weight)?'Display':'Texto')
 ctx.letterSpacing=spacing*size+'px'
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(label,x,y)
}
export const VS=`
 varying vec3 P,N,L;varying vec2 U;
 void main(){
  U=uv;L=position;P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
export const stage={scan:{value:11},tint:{value:-2},mtx:{value:new T.Matrix4()},contact:{value:0},offset:{value:0}}
const lights=`
 varying vec3 P,N,L;varying vec2 U;
 uniform float metal,rough,kind,scan,tint,pulse,noise,head,contact,offset;
 uniform mat4 mtx;
 uniform vec3 A,B;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float lamp(vec3 r,vec3 dir,vec2 wh,float s){
   vec3 n=normalize(dir),tx=normalize(cross(vec3(0.,1.,0.),n)),ty=cross(n,tx);
   vec2 k=abs(vec2(dot(r,tx),dot(r,ty)))-wh;
   return (1.-smoothstep(-s,s,max(k.x,k.y)))*smoothstep(.04,.48,dot(r,n));
 }
 float stripe(float x,float width){
   float g=abs(fract(x-.5)-.5);
   return 1.-smoothstep(width*.35,width*1.2,g/(fwidth(x)+.0001));
 }
 void main(){
   vec3 p=(mtx*vec4(P,1.)).xyz;
   float delta=scan-(p.y+.18*p.x-.09*p.z);
   if(head>.5&&delta<0.)discard;
   vec3 v=normalize(cameraPosition-P);
   vec3 n=normalize(N);
   if(!gl_FrontFacing)n=-n;
   vec3 r=reflect(-v,n);
   float ca=max(.0,dot(n,v)),fres=pow(1.-ca,3.7);
   float t=tint-length((p-vec3(3.145,-1.996,0.))*vec3(1.,.75,.90));
   float hue=smoothstep(-.20,.18,t);
   vec3 base=mix(A,B,hue);
   vec2 uv=U;
   float gra=hash(floor(uv*vec2(8192.,4096.)))-.5;
   float weave=0.;
   if(kind==1.){
     vec2 cell=uv*vec2(386.,91.);cell.x+=.45*sin(cell.y*3.14159);
     float fade=1.-smoothstep(.32,1.16,length(fwidth(cell)));
     weave=fade*(.45-length(fract(cell)-.5));
     base*=max(.32,1.+weave*1.2+gra*.28);
   }
   if(kind==2.){
     vec2 grid=L.xy*25.;grid.x+=.5*mod(floor(grid.y),2.);
     float d=length(fract(grid+.5)-.5);
     base*=.26+.74*smoothstep(.20,.34,d);
     base*=.8+.2*cos(length(L.xy)*41.);
   }
   if(kind==3.){
     float h=length(L.xy);
     base*=1.-(.15+.30*(.5+.5*sin(h*280.)))*smoothstep(.5,.56,h);
   }
   if(kind==4.){
     vec2 g=vec2(uv.x*92.,uv.y*8.);
     base*=.7+.3*cos(6.2832*g.x);
   }
   vec3 dir=normalize(vec3(-.72,1.,.67));
   float l=max(0.,dot(dir,n)*.86+.17),side=max(0.,dot(normalize(vec3(.76,.23,.57)),n)),rim=max(0.,dot(normalize(vec3(-.38,.88,-1.25)),n));
   vec3 c=base*(vec3(.24,.285,.39)+.12*n.y+vec3(.92,.90,.91)*l+vec3(.33,.38,.5)*side+vec3(1.,1.06,1.3)*rim);
   float s=.013+rough*.40;
   vec3 sky=mix(vec3(.035,.05,.09),vec3(.7,.77,.93),smoothstep(-.76,.96,r.y));
   sky*=.60+.40*smoothstep(.07,.07+s*2.,abs(r.y+.08));
   sky+=vec3(.61,.69,.86)*(1.-smoothstep(-1.,-.72,r.y));
   vec3 glint=vec3(.97,.98,1.)*lamp(r,vec3(-.75,1.,.74),vec2(.68,.115),s)*2.7;
   glint+=vec3(.89,.94,1.)*lamp(r,vec3(.92,.21,-.32),vec2(.066,.84),s)*1.77;
   glint+=vec3(.79,.91,1.)*lamp(r,vec3(-.72,.14,-.58),vec2(.22,.76),s)*1.65;
   glint+=vec3(1.,.92,.75)*lamp(r,vec3(1.,-.46,1.),vec2(.6,.049),s)*.32;
   glint+=vec3(1.)*lamp(r,vec3(.38,.98,-.79),vec2(.88,.25),s)*1.62;
   glint+=vec3(1.)*pow(max(0.,dot(r,dir)),15.+128.*(1.-rough))*1.8;
   vec3 spec=(sky*.51+glint)*(.042+.45*fres)*(1.-rough*.67);
   c=mix(c+spec,base*(sky+glint*.88+.15*c)+fres*.23,metal);
   if(kind==1.){
    c+=sqrt(base)*pow(1.-ca,2.3)*(.21+.45*l+.18*gra);
    c*=.86+.14*n.y+.05*gra;
   }
   if(kind==4.)c*=.80+.21*cos(uv.x*92.*6.2832);
   if(kind==3.)c+=vec3(.13,.17,.22)*pow(1.-abs(dot(normalize(L.xy),normalize(vec2(-.96,.23)))),8.)*(.38+.35*sin(length(L.xy)*341.));
   c*=1.+gra*noise;
   if(head>.5){
    float rimC=1.-smoothstep(.0,.18,abs(t));
    c+=vec3(.98,.39,.095)*rimC*.86;
    c+=vec3(1.,.27,.015)*contact*exp(-max(0.,length(p-vec3(3.145,-1.996,0.))-.45)*2.3);
    if(delta<1.20){
     float grid=max(stripe(uv.x*32.,1.12),stripe(uv.y*12.,1.));
     vec3 wire=mix(vec3(.025,.081,.97),vec3(.30,1.48,2.),grid);
     wire+=vec3(.58,.85,1.6)*(1.-smoothstep(-.05,.24,delta));
     c=mix(wire,c,smoothstep(.18,1.14,delta));
    }
   }
   c+=pulse*base;
   c=c/(1.+max(c-.80,vec3(.0))*.32);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`
export function paint(a,b=a,metal=0,rough=.42,kind=0,head=1,noise=.065){
 return new T.ShaderMaterial({uniforms:{...stage,A:{value:new T.Color(a)},B:{value:new T.Color(b)},noise:{value:noise},kind:{value:kind},pulse:{value:0},metal:{value:metal},rough:{value:rough},head:{value:head}},vertexShader:VS,fragmentShader:lights,side:T.DoubleSide})
}
export function pen(a,metal=0,rough=.42,kind=0,noise=.065){return paint(a,a,metal,rough,kind,0,noise)}
export function arcBrand(g,m,k=1,th=.09){
 let a=grp(g)
 for(const r of [.49,.225]){
  let path=[]
  for(let j=0;j<=48;j++)path.push([-Math.cos(j*pi/48)*r,Math.sin(j*pi/48)*r-.09,0])
  path.unshift([-r,-.30,0]);path.push([r,-.30,0])
  line(a,m,path,th,72)
  for(let s of [-1,1])mesh(a,new T.SphereGeometry(th,24,12),m,s*r,-.30,0)
 }
 a.scale.setScalar(k);return a
}
