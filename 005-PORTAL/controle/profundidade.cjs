const fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{
  let p=await b.newPage(),err=[]
  p.on('pageerror',e=>{console.log(e);err.push(e)})
  await p.goto(pathToFileURL(resolve('projeto/index.html')).href+'?render')
  await p.waitForFunction(()=>window.pronto,null,{timeout:90000})
  const path='controle/foco/'
  fs.mkdirSync(path,{recursive:true})
  for(const f of [43, 65, 98, 165, 205, 255, 335, 432, 605, 625, 706, 754, 836, 930, 956, 966, 975, 1002, 1045, 1061, 1069, 1073, 1139, 1198, 1280, 1325]){
   const u=await p.evaluate(f=>{
    window.profundo=true
    window.frame(f);return document.querySelector('#filme').toDataURL('image/png').split(',')[1]
   },f)
   fs.writeFileSync(path+f+'.png',Buffer.from(u,'base64'))
  }
  if(err.length)throw err[0]
  console.log('Mapas de diagnóstico',fs.readdirSync(path).length)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
