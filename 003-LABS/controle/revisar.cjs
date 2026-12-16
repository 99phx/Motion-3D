const {pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('assert/strict')
;(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{
 let p=await b.newPage({viewport:{width:1440,height:1000}}),err=[]
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(pathToFileURL(resolve('Revisar.html')).href)
 await p.waitForFunction(()=>v.readyState>=2)
 await p.click('#play')
 await p.waitForFunction(()=>v.ended,null,{timeout:24500})
 const q=await p.evaluate(()=>[v.currentTime,v.getVideoPlaybackQuality().totalVideoFrames,v.videoWidth,v.videoHeight,v.getVideoPlaybackQuality().droppedVideoFrames])
 console.log('Player 1x',q);assert.equal(q[0],17);assert.equal(q[2],1920)
 await p.click('nav button:nth-child(9)');await p.selectOption('#speed','.25');await p.click('#play')
 await p.waitForFunction(()=>f>=948);await p.click('#play');console.log('Em câmera lenta',await p.evaluate(()=>[v.currentTime,v.playbackRate]))
 await p.click('nav button:last-child');await p.keyboard.press('ArrowLeft');assert.equal(await p.evaluate(()=>f),949)
 await p.click('nav button:nth-child(4)');await p.waitForFunction(()=>!v.seeking)
 await p.screenshot({path:'controle/checagem/leitor.jpg',fullPage:true})
 await p.setViewportSize({width:390,height:850});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('mobile ok')
 await p.goto(pathToFileURL(resolve('projeto/index.html')).href)
 await p.waitForFunction(()=>window.pronto)
 for(let n of [1,2,4,5,6,7,8,9,10])await p.click('nav button:nth-child('+n+')')
 console.log('Cena',await p.locator('output').innerText(),'erros',err);assert.equal(err.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
