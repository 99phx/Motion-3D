const fs=require('node:fs'),{pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('assert')
;(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{
 const p=await b.newPage({viewport:{width:1300,height:912}})
 const err=[];p.on('pageerror',e=>err.push(e.message))
 await p.goto(pathToFileURL(resolve('Revisar.html')).href)
 await p.waitForFunction(()=>[v,fx,mu].every(a=>a.readyState>2))
 assert.equal(await p.locator('nav button').count(),19)
 await p.screenshot({path:'provas/painel.jpg'})
 await p.click('#play')
 await p.waitForFunction(()=>v.ended,null,{timeout:48000})
 const stats=await p.evaluate(()=>{const q=v.getVideoPlaybackQuality();return {duracao:v.duration,quadros:q.totalVideoFrames,descartados:q.droppedVideoFrames}})
 console.log(stats);assert(stats.duracao===33.5)
 await p.click('nav button:nth-child(7)')
 await p.waitForFunction(()=>!v.seeking&&pos===491)
 await p.click('#play')
 for(let m of ['fx','mus','off','mix']){
  await p.click('button[data-sound="'+m+'"]')
  await p.waitForFunction((m)=>mode===m&&!v.paused&&v.muted===(m!=='mix')&&fx.muted===(m!=='fx')&&mu.muted===(m!=='mus')&&!fx.paused&&!mu.paused,m)
  await p.waitForTimeout(480)
  if(m==='fx'||m==='mus'){
    let diff=await p.evaluate(m=>Math.abs($(m).currentTime-v.currentTime),m)
    stats[m+'Desvio']=diff;assert(diff<.025)
  }
 }
 await p.click('#play')
 await p.click('nav button:nth-child(3)')
 await p.click('#next');await p.waitForFunction(()=>pos===138&&!v.seeking)
 await p.click('#prev');await p.waitForFunction(()=>pos===137&&!v.seeking)
 await p.setViewportSize({width:390,height:844})
 await p.click('nav button:nth-child(6)');await p.waitForFunction(()=>!v.seeking&&pos===418)
 await p.screenshot({path:'provas/mobile.jpg',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.goto(pathToFileURL(resolve('projeto/index.html')).href)
 await p.waitForFunction(()=>window.pronto,null,{timeout:70000})
 await p.evaluate(()=>window.frame(435,1))
 assert(!err.length,err)
 stats.erros=err;stats.modos=['mix','fx','mus','off'];stats.largura=390
 fs.writeFileSync('controle/reproducao.json',JSON.stringify(stats,null,2))
 console.log('Player e estúdio',stats)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
