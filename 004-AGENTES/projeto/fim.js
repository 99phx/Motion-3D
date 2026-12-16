import {T,ctx,tex,rect,dot,glow,txt,grad,spline,clamp,ss,mix,D,TAU,W,H,mat,flat,sun,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
import {word} from './materia.js'
import {bounce} from './agentes.js'
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(45,16/9,.08,8000),fl=lens(cam,40),root=group(sc,0,0,-fl)
 let brand=word(root,'Labs')
 return (c,f)=>{
  let t=f-1410,k=bounce(t,.169,.079)
  c.fillStyle='#fff';c.fillRect(0,0,W,H)
  glow(c,951,767,529,58,'#8794a7',.16*ss(0,21,t))
  brand(Math.min(46,t),-2,[0,540+718*(1-k),-148*(1-k)-.85*t,16*(1-k),-22*(1-k),0])
  comp(c,rd,sc,cam)
 }
}
