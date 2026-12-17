const fs=require('node:fs'),{spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const {resolve,dirname}=require('node:path'),{pathToFileURL}=require('node:url')
const [,,arg,selection,mode='color']=process.argv
const livre=fs.existsSync(resolve(__dirname,'config.js'))
const out=resolve(arg||'.'),movie=/\.mp4$/i.test(out),z=mode==='z',alta=mode==='color'
function escolher(total){
 if(movie){
  if(!selection||selection==='tudo')return [0,total-1]
  if(!/^\d+:\d+$/.test(selection))throw Error('MP4 usa início:fim inclusivo ou tudo')
  const [a,b]=selection.split(':').map(Number)
  if(a>b||b>=total)throw Error('Intervalo de vídeo inválido')
  return [a,b]
 }
 const f=selection?selection.split(',').map(v=>v.trim()?Number(v):NaN):
   livre?[...new Set([0,.21,.43,.55,.68,.84,1].map(v=>Math.round(v*(total-1))))]:
   [0,29,43,76,107,143,163,167,178,203,239,260,285,312,345,385,403,416,443,469]
 if(!f.every(x=>Number.isInteger(x)&&x>=0&&x<total))throw Error('Quadro fora da cena')
 return [...new Set(f)]
}
async function main(){
 if(!arg||!(livre?['color','quick']:['color','quick','z']).includes(mode))throw Error('Indique um MP4 ou pasta de poses e um modo válido')
 const cfg=livre?(await import('./config.js')).default:{largura:1080,altura:1920,fps:'60',quadros:480}
 const {largura,altura,fps,quadros}=cfg
 if(![largura,altura,quadros].every(v=>Number.isSafeInteger(v)&&v>0)||largura%2||altura%2||!/^\d+(\/\d+)?$/.test(fps))throw Error('Revise o formato da cena')
 const conferir=arg==='--verificar',medir=arg==='--trajetoria'
 if(medir&&(!livre||!selection?.toLowerCase().endsWith('.csv')))throw Error('No modo livre, use --trajetoria arquivo.csv')
 if(medir&&fs.existsSync(selection))throw Error('CSV já existe. Use um caminho novo.')
 const sel=medir?[]:escolher(quadros),n=movie?sel[1]-sel[0]+1:sel.length
 if(movie||conferir){
  const encoders=spawnSync('ffmpeg',['-loglevel','error','-encoders'],{encoding:'utf8'})
  if(encoders.status!==0||!encoders.stdout.includes('libx264 '))throw Error('FFmpeg com libx264 ausente. Confira o PATH.')
 }
 if(!conferir&&fs.existsSync(out))throw Error('Destino já usado. Escolha outro nome.')
 const browser=await require('./browser.cjs')()
 let encoder,done
 try{
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))})
  await p.goto(pathToFileURL(resolve(__dirname,'index.html')).href+'?render')
  if(errors.length)throw Error(errors[0])
  await p.waitForFunction(()=>window.pronto,null,{timeout:45000})
  const msaa=await p.evaluate(()=>window.msaa)
  if(medir){
   const linhas=await p.evaluate(n=>{
    if(typeof window.trajetoria!=='function')throw Error('Implemente projetar(segundos) em produto.js')
    const csv=['quadro,ponta_x,ponta_y,alvo_x,alvo_y']
    for(let i=0;i<n;i++){
     const xy=window.trajetoria(i)
     if(!Array.isArray(xy)||![0,2,4].includes(xy.length)||!xy.every(Number.isFinite))throw Error('Coordenadas inválidas em F'+i)
     csv.push([i,...xy.map(v=>v.toFixed(5)),...Array(4-xy.length).fill('')].join(','))
    }
    return csv.join('\n')+'\n'
   },quadros)
   if(errors.length)throw Error(errors[0])
   fs.mkdirSync(dirname(resolve(selection)),{recursive:true})
   fs.writeFileSync(resolve(selection),linhas,{flag:'wx'})
   console.log('Ponto projetado •',quadros,'quadros',resolve(selection))
   return
  }
  if(alta&&!(msaa>=4))throw Error('MSAA 4× indisponível. Confira WebGL 2 e o driver. Nenhum modo rápido foi ativado.')
  console.log(alta?'Cor alta':z?'Profundidade Atlas':'Diagnóstico rápido',largura,altura,fps,'fps • MSAA',msaa)
  if(conferir){
   const total=await p.evaluate(()=>window.frame(0,true,false))
   if(errors.length)throw Error(errors[0])
   console.log('Playwright, WebGL 2 e FFmpeg com libx264 disponíveis. F0 em memória • amostras',total)
   return
  }
  fs.mkdirSync(movie?dirname(out):out,{recursive:true})
  if(movie){
   encoder=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate',String(fps),'-c:v','png','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','13','-an','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
   done=once(encoder,'close')
   done.catch(()=>{})
   encoder.stdin.on('error',e=>errors.push(e.message))
  }
  const counts={}
  for(let k=0;k<n;k++){
   const f=movie?sel[0]+k:sel[k]
   const [data,total]=await p.evaluate(([i,h,depth,w,a])=>{
    const total=window.frame(i,h,depth),c=document.querySelector('canvas')
    if(c.width!==w||c.height!==a)throw Error('Canvas fora do formato escolhido')
    return [c.toDataURL('image/png').split(',')[1],total]
   },[f,alta,z,largura,altura])
   if(errors.length)throw Error(errors[0])
   const bytes=Buffer.from(data,'base64')
   counts[total]=(counts[total]||0)+1
   if(movie){if(encoder.exitCode!==null)throw Error('FFmpeg terminou antes do último quadro')
    if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain')}
   else fs.writeFileSync(resolve(out,String(f).padStart(4,'0')+'.png'),bytes,{flag:'wx'})
   if(movie&&k%60===59)console.log(k+1,'/',n)
  }
  if(movie){encoder.stdin.end();if((await done)[0]!==0)throw Error('Falha no FFmpeg')}
  console.log(out,n,'quadros • amostras por quadro e frequência',counts)
 }finally{if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
