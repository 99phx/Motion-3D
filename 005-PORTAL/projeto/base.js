import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
export {T}
export {spline} from './curva.js'
export const W=1920,H=1080,D=Math.PI/180,TAU=2*Math.PI,clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,f)=>{let t=clamp((f-a)/(b-a));return t*t*(3-2*t)},rand=i=>{let a=Math.sin(1.445+i*1367.153)*43281.717;return a-Math.floor(a)}
export const v=(...p)=>new T.Vector3(...p)
export function ctx(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
export function grad(c,x,y,a,b,...colors){let g=c.createLinearGradient(x,y,a,b);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
export function rect(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
export function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
export function glow(c,x,y,w,h,col,a=1){c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
export function txt(c,t,x,y,z,w=600,color='#fff',align='left',ls=-.04,fam=w===800||w===650?'Display':'Texto'){c.font=w+' '+z+'px '+fam;c.letterSpacing=ls*z+'px';c.textAlign=align;c.fillStyle=color;c.fillText(t,x,y)}
export function logo(c,x,y,size,color='#fff'){
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.transform(1,0,-.24,1,12,0)
 for(let i=0;i<3;i++)rect(c,5+32*i,62-30*i,25,36+i*30,8,color)
 c.restore()
}
export function tex(c,mips=true){let q=new T.CanvasTexture(c.canvas||c);q.colorSpace=T.SRGBColorSpace;q.generateMipmaps=mips;q.minFilter=mips?T.LinearMipmapLinearFilter:T.LinearFilter;q.anisotropy=mips?4:1;return q}
export function mesh(root,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);root.add(o);o.position.set(x,y,z);return o}
export function group(r,x=0,y=0,z=0){let o=new T.Group();r.add(o);o.position.set(x,y,z);return o}
export const mat=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.58,...opt}),flat=(color,opt={})=>new T.MeshBasicMaterial({color,...opt})
export function box(r,w,h,d,b,m,...p){return mesh(r,b?new RoundedBoxGeometry(w,h,d,3,b):new T.BoxGeometry(w,h,d),m,...p)}
const sphere=new T.SphereGeometry(1,40,26)
export function oval(r,sx,sy,sz,m,...p){let o=mesh(r,sphere,m,...p);o.scale.set(sx,sy,sz);return o}
export function tube(r,points,radius,m,n=32){let c=new T.CatmullRomCurve3(points.map(p=>v(...p)));return mesh(r,new T.TubeGeometry(c,n,radius,14),m)}
export function sun(r,color,str,...p){let o=new T.DirectionalLight(color,str);o.position.set(...p);r.add(o);return o}
export function rounded(w,h,r){
 let x=w/2,y=h/2,s=new T.Shape();s.moveTo(x-r,y);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,Math.PI*1.5,TAU);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);return s
}
export function slab(r,w,h,d,b,e,m,x=0,y=0,z=0){
 let a=new T.ExtrudeGeometry(rounded(w-e*2,h-e*2,b-e),{depth:d-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:4,curveSegments:10})
 a.translate(0,0,e-d/2);return mesh(r,a,m,x,y,z)
}
export function face(r,w,h,b,m,z=0){
 let a=new T.ShapeGeometry(rounded(w,h,b),12),p=a.attributes.position
 for(let i=0;i<p.count;i++)a.attributes.uv.setXY(i,.5+p.getX(i)/w,.5+p.getY(i)/h)
 return mesh(r,a,m,0,0,z)
}
export function phone(r,texture){
 let o=group(r),steel=mat(0x767e8d,{metalness:.38,roughness:.26}),black=mat(0x101215)
 slab(o,1.05,2.153,.121,.158,.017,steel,0,0,-.07)
 slab(o,1.042,2.146,.032,.154,.009,black,0,0,-.018)
 face(o,1,2.1,.135,flat(0xffffff,{map:texture}),.0001)
 for(let [i,y] of [[1,.22],[-1,.43],[-1,.22]])box(o,.018,.16,.029,.007,steel,.526*i,y,-.065)
 return o
}
export function lens(cam,mm){cam.aspect=16/9;cam.fov=2*Math.atan(36*9/32/mm)/D;cam.updateProjectionMatrix();return mm*W/36}
export function pose(o,[x,y,w,p,t,r],fl,base=1){
 const z=fl*base/w;o.position.set((x-960)*z/fl,(540-y)*z/fl,-z);o.rotation.set(t*D,p*D,-r*D,'ZXY')
}
import {shoot} from './lente.js'
export function comp(c,renderer,scene,camera,opts){if(window.medirRender&&location.search.includes('render'))return window.medirRender(scene,camera);shoot(renderer,scene,camera,opts);c.drawImage(renderer.domElement,0,0,W,H)}
export const img=async path=>{let o=new Image();o.src='arte/'+path;await o.decode();return o}
