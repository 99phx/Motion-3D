const fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url')
const tag=process.argv[2]||'amostra',test=tag.startsWith('amostra')
if(!/^[a-zA-Z0-9_-]+$/.test(tag))throw Error('Nome inválido')
const chosen=[0,8,14,20,26,36,48,54,57,62,68,78,90,100,109,115,116,122,130,139,153,160,165,170,180,187,195,209,218,227]
;(async()=>{
 const b=await require('./browser.cjs')()
 try{
  fs.mkdirSync(tag);fs.mkdirSync(tag+'/frente');fs.mkdirSync(tag+'/lateral')
  const n=test?1:3
  await Promise.all(Array.from({length:n},async(_,id)=>{
   const p=await b.newPage(),errors=[]
   p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
   await p.goto(pathToFileURL(resolve('index.html')).href+'?render')
   await p.evaluate(()=>document.fonts.ready)
   const frames=test?chosen:Array.from({length:228},(_,i)=>i).filter(i=>i%n===id)
   for(let i=0;i<frames.length;i++){
    const f=frames[i]
    if(errors.length)throw Error(errors[0])
    let data=await p.evaluate(([f,quality])=>{exposure(f,quality);return ['film','mesa'].map(k=>document.getElementById(k).toDataURL('image/jpeg',.993).split(',')[1])},[f,!test||[54,109,115,116,165,218].includes(f)])
    for(let j=0;j<2;j++)fs.writeFileSync(tag+'/'+['frente','lateral'][j]+'/'+String(test?i:f).padStart(3,'0')+'.jpg',Buffer.from(data[j],'base64'),{flag:'wx'})
    if(!id&&i%8===0)console.log('F'+f)
   }
  }))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
