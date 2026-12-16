import {T,ctx,tex,rect,dot,glow,txt,grad,clamp,ss,mix,D,TAU,mat,flat,group,slab,face,pose,comp,lens,phone,rand,box,v,img,mesh,oval,tube} from './base.js'
export const brands=['claude','chatgpt','gemini','lovable','minimax','deepseek','perplexity','n8n','cursor','kling','higgsfield','runway','mistral','codex','copilot-microsoft','qwen','notion','make']
import {outline,enamel} from './relevo.js'
let all
export async function symbols(){
 if(!all)all=Promise.all(brands.map(async(n,i)=>{
  const raw=await (await fetch('arte/marcas/'+n+'.svg')).text()
  let node=new DOMParser().parseFromString(raw.replace('<svg data-v-', '<svg xmlns="http://www.w3.org/2000/svg" data-v-'),'image/svg+xml').documentElement
  node.setAttribute('width','512');node.setAttribute('height','512');node.removeAttribute('style')
  if(n==='higgsfield')node.querySelector('rect')?.remove()
  if(n==='codex')node.querySelector('path')?.remove()
  let pic=new Image(),g=ctx(400,400)
  pic.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(node))
  await pic.decode().catch(()=>{throw Error(n)})
  let pre=ctx(480,480),u=480/Math.max(pic.width,pic.height)
  pre.drawImage(pic,0,0,pic.width*u,pic.height*u)
  if(n==='notion'){
   const g=pre.getImageData(0,0,480,480)
   for(let k=0;k<g.data.length;k+=4)if(g.data[k]>155)g.data[k+3]=0
   pre.putImageData(g,0,0)
  }
  let image=pre.getImageData(0,0,480,480),p=image.data,x1=480,x2=0,y1=480,y2=0,s=0,l=0
  for(let k=0;k<p.length;k+=4)if(p[k+3]>100){
   let x=(k/4)%480,y=Math.floor(k/1920)
   x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)
   l+=p[k]+p[k+1]+p[k+2];s++
  }
  if(!s)throw Error('Vetor vazio '+n)
  let w=x2-x1+1,h=y2-y1+1,sc=350/Math.max(w,h)
  g.drawImage(pre.canvas,x1,y1,w,h,200-w*sc/2,200-h*sc/2,w*sc,h*sc)
  const bitmap=tex(g);bitmap.name=n;bitmap.solid=outline(g.canvas)
  return bitmap
 }))
 return all
}
export function sign(root,map,i=0){
 const o=group(root)
 const solid=mesh(o,map.solid,enamel(map));solid.userData.marca=map.name
 return o
}
export async function claude(root){
 const icon=(await symbols())[0],o=mesh(root,icon.solid,enamel(icon))
 o.userData.marca=icon.name
 return o
}
export async function thumbmaps(){
 let q=[]
 for(let i=0;i<50;i+=5){
  let maps=await Promise.all(Array.from({length:5},async(_,j)=>{
    let k=i+j,pic=await img(k<3?'v'+k+'.jpg':'thumbs/t'+k+'.jpg')
    let c=ctx(640,360),scale=Math.max(640/pic.width,360/pic.height)
    c.drawImage(pic,(640-pic.width*scale)/2,(360-pic.height*scale)/2,pic.width*scale,pic.height*scale)
    const map=tex(c);map.name='LABS '+k;return map
  }));q.push(...maps)
 }
 return q
}
