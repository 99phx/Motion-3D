const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),{once}=require('node:events'),{spawn}=require('node:child_process')
const [name,frames,w='960',ms='2',n='1']=process.argv.slice(2)
if (!name || !/^[a-zA-Z0-9_-]+$/.test(name) || !frames || !/^\d+(?::\d+|(,\d+)*)$/.test(frames) || frames.split(/[,:]/).some(x=>Number(x)> (frames.includes(':')?1440:1439)) || (frames.includes(':') && +frames.split(':')[0]>=+frames.split(':')[1]) || !Number.isInteger(+w/32) || +w<160 || +w>7680) throw Error('Use node src/render.cjs teste 0:60 960 2 1')
fs.mkdirSync('render',{recursive:true})
fs.mkdirSync('provas',{recursive:true})
const root=path.resolve('filme/cena')
;(async()=>{
const b=await chromium.launch({...(process.env.MOTION_BROWSER==='chromium'?{}:{channel:'chrome'}),headless:true,args:[...(process.platform==='darwin'?['--use-angle=metal','--use-gl=angle']:[]),'--enable-gpu','--no-first-run','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
try{
const p=await b.newPage({viewport:{width:1120,height:720}});let err=false
p.on('pageerror',e=>{console.log(e.message);err=true})
p.on('console',e=>{if(['warning','error'].includes(e.type()))console.log(e.text().slice(0,880));if(e.type()==='error')err=true})
await p.route('**/*',async r=>{
 let u=new URL(r.request().url());if(u.hostname!=='filme.local')return r.abort()
 let f=path.join(root,decodeURIComponent(u.pathname).slice(1))
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.fulfill({status:404,body:'ausente'})
 return r.fulfill({path:f})
})
await p.goto('https://filme.local/index.html?w='+w+'&ms='+ms+'&prof='+(process.env.R_DEPTH||0))
let ok=await p.evaluate(()=>window.preparar)
console.log(await p.evaluate(()=>window.gpu))
if(!ok||err)throw Error('Inicialização falhou')
let qs,enc,done,write,render=frames.includes(':')
if(render){
 const [a,b]=frames.split(':').map(Number);qs=Array.from({length:b-a},(_,j)=>j+a)
 const args=['-v','error','-n','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','pipe:0','-an','-filter_threads','3','-vf','scale=in_range=jpeg:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709','-threads','5','-c:v','libx264','-crf','13','-preset','fast','-g','60','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-movflags','+faststart+write_colr','render/'+name+'.mp4']
 enc=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']});done=once(enc,'exit')
}else qs=frames.split(',').map(Number)
let t=Date.now()
for(let q of qs){
 const fast=(q>58&&q<154)||(q>214&&q<302)||(q>317&&q<489)||(q>704&&q<862)||(q>867&&q<971)||(q>=1090&&q<1200)
 const push=q>=1200&&q<=1245,final=q>=1326&&q<1362
 const shutter=push?.90:final?.59:fast?.74:.55
 const macro=(q>457&&q<504)||(q>=820&&q<848)||(q>=400&&q<=420)
 const sub=final?16:macro?15:push?12:(fast?Math.max(7,+n):Math.max(1,+n))
 const jpeg=await p.evaluate(([q,sub,shutter])=>{window.render(q/60,sub,shutter);return document.querySelector('canvas').toDataURL('image/jpeg',.985).split(',')[1]},[q,sub,shutter])
 if(err||!jpeg)throw Error('Falha no quadro '+q)
 const b=Buffer.from(jpeg,'base64')
 if(render){if(!enc.stdin.write(b))await once(enc.stdin,'drain');if(q%90===0)console.log(q,'em',((Date.now()-t)/1000).toFixed(1)+'s')}
 else fs.writeFileSync('provas/'+name+'-'+String(q).padStart(4,'0')+'.jpg',b)
}
if(render){enc.stdin.end();if((await done)[0])throw Error('encoder')}
console.log('pronto',qs.length,((Date.now()-t)/1000).toFixed(1))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
