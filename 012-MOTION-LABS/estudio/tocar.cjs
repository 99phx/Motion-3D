const fs=require('node:fs'),{pathToFileURL}=require('url'),{resolve}=require('path')
;(async()=>{
 const b=await require('../catalogo/plugins/motion-labs/skills/pulso/assets/atlas/browser.cjs')()
 try{
  const p=await b.newPage({viewport:{width:1060,height:930}})
  await p.goto(pathToFileURL(resolve('Guia.html')).href)
  await p.evaluate(()=>{document.body.innerHTML='<video style="width:480px" muted preload="auto" src="Atlas.mp4"></video>'})
  await p.waitForFunction(()=>document.querySelector('video').readyState===4)
  await p.waitForTimeout(450)
  const info=await p.evaluate(async()=>{
   const v=document.querySelector('video'),drops=[];let count=0
   function monitor(){
    const n=v.getVideoPlaybackQuality().droppedVideoFrames
    if(n!==count){drops.push([v.currentTime,n]);count=n}
    if(!v.ended)requestAnimationFrame(monitor)
   }
   requestAnimationFrame(monitor)
   const done=new Promise(resolve=>v.onended=resolve)
   await v.play();await done
   return {segundos:v.duration,velocidade:v.playbackRate,total:v.getVideoPlaybackQuality().totalVideoFrames,descartes:v.getVideoPlaybackQuality().droppedVideoFrames,instantes:drops}
  })
  fs.writeFileSync('provas/playback.json',JSON.stringify(info,null,2));console.log(info)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
