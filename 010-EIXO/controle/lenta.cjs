const {pathToFileURL}=require('url'),{resolve}=require('path'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{
  const page=await b.newPage({viewport:{width:1440,height:974}})
  await page.goto(pathToFileURL(resolve('Revisar.html')).href)
  await page.waitForFunction(()=>v.readyState===4)
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('nav img')].map(img=>img.decode()))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  })
  await page.selectOption('#speed','.5')
  await page.evaluate(()=>{
   window.events=[];window.last=-1;window.presented=0
   function position(t,m){
     const i=Math.round(m.mediaTime*60)
     if(last>=0&&i-last>1)events.push({de:last,ate:i,apresentados:m.presentedFrames-presented})
     last=i;presented=m.presentedFrames
     if(i<574)v.requestVideoFrameCallback(position)
   }
   v.requestVideoFrameCallback(position)
  })
  await page.click('#play')
  await page.waitForFunction(()=>f>=575)
  await page.click('#play')
  const res=await page.evaluate(()=>({ate:f,velocidade:v.playbackRate,descartados:v.getVideoPlaybackQuality().droppedVideoFrames,intervalos_sem_callback:events}))
  assert(res.ate>=575&&res.velocidade===.5)
  console.log(res)
  fs.writeFileSync('controle/lenta.json',JSON.stringify(res,null,2))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
