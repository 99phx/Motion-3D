const fs=require('node:fs'), {spawn}=require('node:child_process'),{once}=require('node:events')
const {resolve,dirname}=require('path'),{pathToFileURL}=require('url')
const [,,arg,selection='0,29,43,76,107,143,163,167,178,203,239,260,285,312,345,385,403,416,443,469',mode='color']=process.argv
if(!arg)throw Error('Indique uma pasta nova de amostras ou um arquivo .mp4')
const out=resolve(arg),movie=/\.mp4$/i.test(out)
const z=mode==='z',n=mode==='quick'||z?0:1
const frames=movie?Array.from({length:480},(_,i)=>i):selection.split(',').map(Number)
if(!frames.every(f=>Number.isInteger(f)&&f>=0&&f<480))throw Error('Use quadros inteiros de 0 a 479')
if(fs.existsSync(out))throw Error('Destino já usado. Escolha outro nome.')
fs.mkdirSync(movie?dirname(out):out,{recursive:true})
;(async()=>{
 const browser=await require('./browser.cjs')()
 let encoder,done
 try{
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,640))})
  await p.goto(pathToFileURL(resolve(__dirname,'index.html')).href+'?render')
  if(errors.length)throw Error(errors[0])
  await p.waitForFunction(()=>window.pronto,null,{timeout:45000})
  if(movie){
    encoder=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','14','-an','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
    done=once(encoder,'close')
  }
  for(const f of frames){
   const bytes=Buffer.from(await p.evaluate(([f,n,z])=>{frame(f,n,z);return document.querySelector('canvas').toDataURL('image/jpeg',.982).split(',')[1]},[f,n,z]),'base64')
   if(errors.length)throw Error(errors[0])
   if(movie){if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain')}
   else fs.writeFileSync(resolve(out,String(f).padStart(4,'0')+'.jpg'),bytes,{flag:'wx'})
   if(movie&&f%120===119)console.log(f+1)
  }
  if(movie){encoder.stdin.end();if((await done)[0]!==0)throw Error('Falha no FFmpeg')}
  console.log(out,frames.length)
 }finally{if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
