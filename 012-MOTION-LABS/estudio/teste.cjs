const fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'), {resolve}=require('path')
;(async()=>{
 const b=await require('../catalogo/plugins/motion-labs/skills/pulso/assets/atlas/browser.cjs')()
 try{
 const p=await b.newPage({viewport:{width:1440,height:932}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 await p.goto(pathToFileURL(resolve('Guia.html')).href)
 const wait=async i=>p.waitForFunction(i=>[a,b].every(v=>v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-i/60)<.017),i,{timeout:4500})
 await wait(410);await p.screenshot({path:'provas/desktop.jpg'})
 await p.click('[data-f="0"]');await wait(0)
 const measure=()=>p.evaluate(()=>[a,b].map(v=>{const q=v.getVideoPlaybackQuality();return [q.totalVideoFrames,q.droppedVideoFrames]}))
 const before=await measure()
 await p.click('#play');await p.waitForFunction(()=>playing&&f<200);await p.waitForFunction(()=>!playing&&f===479)
 const quality=(await measure()).map((v,i)=>v.map((y,j)=>y-before[i][j]))
 console.log('1x',quality)
 for(const n of ['009','010','011']){
  await p.click('[data-key="'+n+'"]')
  for(const i of [0,29,84,163,435,500]){await p.click('[data-f="'+i+'"]');await wait(i)}
 }
 await p.setViewportSize({width:390,height:844});await p.click('[data-key="010"]');await p.click('[data-f="84"]');await wait(84)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:'provas/telefone.jpg',fullPage:true})
 await p.click('#rate');await p.click('#play');await p.waitForFunction(()=>f>=145);await p.click('#play')
 const rate=await p.evaluate(()=>a.playbackRate);assert.equal(rate,.5)
 await p.click('[data-key="atlas"]');await p.click('[data-f="403"]');await wait(403);await p.click('#prev');await wait(402);await p.click('#next');await wait(403)
 console.log('painel',errors);assert.equal(errors.length,0)
 await p.setViewportSize({width:1280,height:912})
 await p.evaluate(()=>{document.body.innerHTML='<video id="piloto" muted controls preload="auto" src="Atlas.mp4" style="width:440px"></video>'})
 await p.waitForFunction(()=>document.querySelector('video')?.readyState>2)
 await p.evaluate(()=>{let v=document.querySelector('video');v.muted=true;return v.play()})
 await p.waitForFunction(()=>document.querySelector('video').ended)
 const mov=await p.evaluate(()=>{let v=document.querySelector('video'),q=v.getVideoPlaybackQuality();return {duracao:v.duration,quadros:q.totalVideoFrames,descartes:q.droppedVideoFrames}})
 console.log('Atlas',mov)
 fs.writeFileSync('provas/reproducao.json',JSON.stringify({mov,duas_telas:quality,passagens:18,meia_velocidade:rate,celular:390,erros:errors},null,2))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
