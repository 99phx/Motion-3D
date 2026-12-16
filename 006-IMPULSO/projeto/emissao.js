import * as T from './lib/three.module.min.js'
// Passe seletivo de emissão. Reaproveita as transformações e o recorte real
// dos logotipos em carga. O Z da imagem principal oculta partes atrás do agente.
const layers=new WeakMap()
function setup(){
 const rt=new T.WebGLRenderTarget(768,432,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
 rt.texture.generateMipmaps=true
 const stage=new T.Scene()
 return {rt,stage,models:new WeakMap()}
}
export function lights(rd,sc,cam,depth){
 if(!layers.has(rd))layers.set(rd,setup())
 const {rt,stage,models}=layers.get(rd)
 let burning=[]
 sc.traverseVisible(o=>{
   if(!o.isMesh||!o.userData.marca)return
   const u=o.material.uniforms
   if(!u?.emitMask||u.progress.value<=0||u.progress.value>=1)return
   const d=-o.getWorldPosition(new T.Vector3()).applyMatrix4(cam.matrixWorldInverse).z
   if(d<0||d>31)return
   if(!models.has(o)){
     const copy=new T.Mesh(o.geometry,o.material)
     copy.matrixAutoUpdate=false
     models.set(o,copy)
   }
   let copy=models.get(o)
   copy.matrix.copy(o.matrixWorld);copy.matrixWorldNeedsUpdate=true;stage.add(copy)
   u.emitMask.value=1;u.eyeDepth.value=depth;burning.push(u)
 })
 if(!burning.length)return null
 rd.setRenderTarget(rt);rd.render(stage,cam)
 stage.clear()
 for(let u of burning){u.emitMask.value=0;u.eyeDepth.value=null}
 return rt.texture
}
