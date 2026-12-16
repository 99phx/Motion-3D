const fs=require('node:fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
const {resolve,dirname}=require('node:path'),{pathToFileURL}=require('node:url')
const [,,arg,selection='0,24,80,130,161,188,228,266,302,354,406,437,462,492,541,594,638,698,751,802,850,899',count='1',scale='1']=process.argv
if(!arg)throw Error('Indique um arquivo MP4 ou uma pasta de destino nova')
const out=resolve(arg),movie=/\.mp4$/i.test(out),z=count==='z',samples=z?1:+count
let frames=movie&&selection==='all'?Array.from({length:900},(_,i)=>i):selection.split(',').flatMap(part=>{if(!part.includes(':'))return [+part];let [a,b,d=1]=part.split(':').map(Number);return Array.from({length:Math.floor((b-a)/d)+1},(_,j)=>a+j*d)})
if(!frames.every(f=>Number.isInteger(f)&&f>=0&&f<900))throw Error('Use quadros inteiros de 0 a 899')
if(fs.existsSync(out))throw Error('Destino já usado. Escolha outro nome.')
fs.mkdirSync(movie?dirname(out):out,{recursive:true})
;(async()=>{
 const browser=await require('./browser.cjs')()
 let encoder,done
 try{
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,3200));errors.push(m.text().slice(0,200))}})
  await p.goto(pathToFileURL(resolve(__dirname,'index.html')).href+'?render&size='+Number(scale))
  if(errors.length)throw Error(errors[0])
  await p.waitForFunction(()=>window.pronto,null,{timeout:18000})
  if(movie){
   encoder=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','14','-an','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
   done=once(encoder,'close')
  }
  let t=Date.now(),n=0,checks=[]
  for(const f of frames){
   const bytes=Buffer.from(await p.evaluate(([f,s,z])=>{frame(f,s,z);return document.querySelector('canvas').toDataURL('image/jpeg',.986).split(',')[1]},[f,samples,z]),'base64')
   if(errors.length)throw Error(errors[0])
   if(movie&&f>=119&&f<=451){const data=await p.evaluate(()=>window.monitor); if(data)checks.push(data)}
   if(movie){if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain')}
   else fs.writeFileSync(resolve(out,String(f).padStart(4,'0')+'.jpg'),bytes,{flag:'wx'})
   if(++n%60===0)console.log('F'+f,n,((Date.now()-t)*.001).toFixed(2),'s')
  }
  if(movie){encoder.stdin.end();if((await done)[0]!==0)throw Error('Falha no FFmpeg')}
  if(movie&&checks.length)fs.writeFileSync(out+'.json',JSON.stringify(checks,null,2))
  console.log(out,frames.length,'frames',((Date.now()-t)*.001).toFixed(2),'s')
 }finally{if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
