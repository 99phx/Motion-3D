import {guia} from './cursor.js'
import {optica,foco} from './lente.js'
import {T,V,logoData,uniform,screen,lib,soft,ease,gauss,spline} from './base.js'
import {fazerTelefone} from './iphone.js'
import {pagar} from './pagamento.js'
import {mundo} from './terra.js'
import {produto} from './produto.js'
const el=s=>document.getElementById(s),canvas=el('frame'),url=new URLSearchParams(location.search)
const w=+(url.get('w')||1280),h=w*9/16,N=1440,F=60
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false})
renderer.setSize(w,h,false);renderer.autoClear=false
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
window.gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'WebGL 2'
const target=(s=1,samples=0)=>new T.WebGLRenderTarget(w*s,h*s,{samples,minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat})
const base=target(1,+(url.get('ms')||2)),world=target(1,+(url.get('ms')||2)),accum=target(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
gl.disable(gl.DITHER)
if(renderer.extensions.has('EXT_color_buffer_float'))accum.texture.type=T.HalfFloatType
for(const r of [base,world]){
 r.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 r.depthTexture.format=T.DepthFormat
 r.resolveDepthBuffer=true
}
const processar=optica(w,h,target,draw,ortho,world)
const center=V()
let modo=Number(url.get('prof')||0)
const copy=new T.Scene();screen(copy,'uniform sampler2D image;void main(){gl_FragColor=texture2D(image,coord);}',uniform({image:accum.texture}))

const copiaFundo=new T.Scene()
screen(copiaFundo,'uniform sampler2D plate;void main(){gl_FragColor=texture2D(plate,coord);}',uniform({plate:base.texture}))
function draw(dest,scene,cam,clear=true){
 renderer.setRenderTarget(dest);if(clear)renderer.clear();renderer.render(scene,cam)
}
async function prepare(){
 await document.fonts.load('24px Inter')
 const svg=await logoData()
 const prod=produto(svg,w,h),phone=await fazerTelefone(svg,prod,w,h),orb=await mundo(w,h),pag=pagar(prod,phone,w,h)
 const mouse=guia(prod.scene,phone)
 // Lente esférica no formato 36 mm. O dolly mantém fixo o ponto de toque.
 const camera=prod.cam
 camera.filmGauge=36
 const f0=camera.getFocalLength()
 function detalhe(sec){
   const pulse=(a,b,c,d)=>ease(sec,a,b)*(1-ease(sec,c,d))
   const strength=pulse(5.162,5.698,5.871,6.822)+pulse(7.082,7.657,7.786,7.981)+pulse(13.072,13.61,13.73,14.215)+pulse(14.182,14.568,14.655,15.18)+pulse(15.849,16.54,16.64,17.697)
   if(strength<.0001)return
   const f=f0+(12-f0)*Math.min(strength,1)
   const pos=sec<6.9?[201,322]:sec<8?[249,412]:sec<14?[154,412]:sec<15.5?[62,449]:[201,438+207*soft(sec,16.655,16.99)]
   const spot=V((pos[0]-201)/201,(437-pos[1])*4.348/874,.001).applyMatrix4(phone.phone.matrixWorld)
   const dz=camera.position.z-spot.z
   camera.position.z-=dz*(1-f/f0)
   camera.setFocalLength(f);camera.updateMatrixWorld()
 }
 const tempo=spline([[0,0],[.69,1.09],[1.41,2.29],[2.13,3.24],[2.81,4.47],[3.47,5.535],[3.865,6.10],[5.064,7.98],[6.644,10.48],[7.225,11.475],[7.81,12.306],[8.51,13.47],[9.42,15.36],[10.5,16.68],[11.74,18.32],[12.824,19.06],[13.59,19.6],[15,20.]])
 function render(t,sub=1,shutter=.54,mode=modo){
  if(mode)sub=1
  for(let k=0;k<sub;k++){
   const a=Math.max(0,t+((k+.5)/sub-.5)*shutter/F),z=tempo(a)[0]
   let src,portal=0
   pag.clean();mouse.clean();camera.setFocalLength(f0)
   if(z>12.49&&a<13.53){orb.setup(z);draw(world,orb.scene,orb.cam)}

   if(z<=13.45){
    const shot=prod.setup(z);prod.fundoVivo(a);phone.setup(z);detalhe(a);mouse.update(a,z)
    if(z>12.50){portal=soft(z,12.5,12.8);center.copy(phone.lente(z))}
    draw(base,shot.scene,shot.cam);src=base
   }else if(a<11.912)src=world
   else{
    if(a<22.375){
      pag.run(a,world.texture);detalhe(a);mouse.update(a,z);draw(base,prod.scene,prod.cam)
      if(a>16.55){
       if(a>18.30)draw(world,copiaFundo,ortho)
       draw(base,pag.overlay,prod.cam,false)
      }
    }
    if(a>21.84){
      mouse.clean()
      const shot=prod.pack(a);prod.fundoVivo(a);phone.phone.visible=false;phone.flakes.visible=false;pag.clean()
      renderer.setRenderTarget(base)
      draw(base,shot.scene,shot.cam,a>=22.375)
    }
    src=base
   }
   const cam=src===base?prod.cam:orb.cam,focus=foco(a,z,prod,phone,orb,pag)
   window.focusInfo={time:a,retime:z,focal:cam.getFocalLength(),...focus}
   processar({src,cam,t:a,z,portal,centro:center,focus,mode},sub>1?accum:null,1/sub,k===0)
  }
  if(sub>1)draw(null,copy,ortho)
 }
 window.render=render
 window.frameDepth=async q=>{
    render(q/60,1,0,2)
    const rawdata=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rawdata)
    const gray=new Uint8Array(w*h*2)
    for(let y=0;y<h;y++){
      let offset=(h-1-y)*w*4,i=y*w*2
      for(let x=0;x<w;x++,offset+=4){gray[i++]=rawdata[offset+1];gray[i++]=rawdata[offset]}
    }
    const gz=new Blob([gray]).stream().pipeThrough(new CompressionStream('deflate'))
    const val=new Uint8Array(await new Response(gz).arrayBuffer())
    let str=''
    for(let j=0;j<val.length;j+=32768)str+=String.fromCharCode(...val.subarray(j,j+32768))
    return {raw:btoa(str),data:window.focusInfo}
 }
 let start=0,offset=0,running=false,f=0,id
 const update=k=>{f=Math.max(0,Math.min(N-1,Math.round(k)));render(f/F);el('timeline').value=f;el('counter').textContent=(f/F).toFixed(2)+' s'}
 const animate=now=>{if(!running)return;update(offset+(now-start)*F/1000);if(f>=N-1)toggle();else id=requestAnimationFrame(animate)}
 function toggle(){
  running=!running;el('play').textContent=running?'Pausar':'Reproduzir'
  if(running){offset=f===N-1?0:f;start=performance.now();id=requestAnimationFrame(animate)}else cancelAnimationFrame(id)
 }
 el('depth').onclick=()=>{modo=modo===1?0:1;el('depth').textContent=modo?'Ver filme':'Mapa Z';update(f)}
 el('play').onclick=canvas.onclick=toggle
 el('timeline').oninput=()=>{if(running)toggle();update(+el('timeline').value)}
 onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}else if(e.key.startsWith('Arrow')){e.preventDefault();if(running)toggle();update(f+(e.key==='ArrowLeft'?-1:1))}}
 update(0);return true
}
window.preparar=prepare()
