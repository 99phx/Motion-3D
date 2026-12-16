const fs=require('node:fs'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const base=resolve(__dirname,'..'),path=(s)=>resolve(base,s),prova=(s)=>path('provas/'+s)
const file=s=>pathToFileURL(path(s)).href
async function teste(){
 const browser=await require('../../catalogo/plugins/motion-labs/skills/pulso/assets/atlas/browser.cjs')()
 try {
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[]
 p.on('pageerror',error=>errors.push(String(error)))
 p.on('requestfailed',r=>{if(!r.url().endsWith('.mp4')&&!r.url().startsWith('blob:'))errors.push(r.url())})
 if(process.argv[2]&&process.argv[2]!=='painel'){
  await p.goto(file('controle/tela.html'))
  await p.evaluate(src=>{document.querySelector('video').src=src},pathToFileURL(resolve(process.argv[2])).href)
  await p.waitForFunction(()=>document.querySelector('video').readyState===4)
  const dados=[]
  for(const rate of [1,0.5]){
   await p.evaluate(rate=>{const v=document.querySelector('video');if(v.currentTime>0)v.currentTime=0;v.playbackRate=rate},rate)
   await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.readyState===4})
   await p.waitForTimeout(400)
   const info=await p.evaluate(async()=>{
    const v=document.querySelector('video'),q=()=>v.getVideoPlaybackQuality(),inicio=q(),descartes=[];let n=inicio.droppedVideoFrames
    function monitor(){
     if(q().droppedVideoFrames!==n){n=q().droppedVideoFrames;descartes.push([v.currentTime,n-inicio.droppedVideoFrames])}
     if(!v.ended)requestAnimationFrame(monitor)
    }
    const done=new Promise((r,j)=>{v.onended=r;v.onerror=()=>j(new Error('Falha no vídeo'))})
    requestAnimationFrame(monitor)
    const t0=performance.now()
    await v.play();await done
    return {segundos:v.duration,velocidade:v.playbackRate,tempoReal:(performance.now()-t0)/1000,largura:v.videoWidth,altura:v.videoHeight,
        totalInicial:inicio.totalVideoFrames,totalFinal:q().totalVideoFrames,descartados:q().droppedVideoFrames-inicio.droppedVideoFrames,descartes}
   })
   console.log(info);dados.push(info)
   fs.writeFileSync(prova(process.argv[2].includes('Foley')?'reproducao-foley.json':'reproducao.json'),JSON.stringify(dados,null,2))
  }
  return
 }
 await p.setViewportSize({width:1320,height:900})
 await p.goto(file('Comparar.html'))
 await p.waitForFunction(()=>videos.every(v=>v.readyState>=2&&!v.seeking))
 const links=await p.locator('a').evaluateAll(list=>list.map(a=>a.href))
 for(const link of links)assert.ok(fs.existsSync(require('url').fileURLToPath(link)),link)
 let log=[]
 const wait=()=>p.waitForFunction(()=>videos.every((v,i)=>!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime*60-start[i]-cur)<.6))
 for(const alt of [1,2,3]){
  await p.click('#refs button[data-ref="'+alt+'"]')
  for(const b of await p.locator('#chapters button').all()){
   await b.click()
   await wait()
   const q=await p.evaluate(()=>({ref,section,start,key,span,frames:videos.map(v=>Math.round(60*v.duration))}))
   for(const i of [0,1])assert.ok(q.start[i]>=0&&q.start[i]+q.span<q.frames[i])
   await p.click('#key');await wait()
   const a=()=>p.evaluate(()=>videos.map(v=>Math.floor(v.currentTime*60+.001)))
   const f=await a();assert.deepEqual(f,q.start.map(n=>n+q.key))
   assert.deepEqual(f,await p.evaluate(()=>ref===3?[material.ancoras[section],material.ancoras[section]]:[material.cenas[section].f[0],material.cenas[section].f[ref]]))
   await p.click('#next');await wait();assert.deepEqual(await a(),f.map(n=>n+1))
   await p.keyboard.press('ArrowLeft');await wait();assert.deepEqual(await a(),f)
   log.push({...q,f})
   if(alt===3&&q.section===2)await p.screenshot({path:prova('painel-correcao.jpg'),type:'jpeg',quality:91,fullPage:true});
   if(alt===1&&q.section===1) await p.screenshot({path:prova('painel.jpg'),type:'jpeg',quality:91,fullPage:true})
  }
 }
 for(const [rate,i] of [[1,0],[.5,2]]){
  await p.click('#vel button[data-speed="'+(rate===1?'1':'.5')+'"]')
  await p.locator('#chapters button').nth(i).click()
  await wait(); await p.click('#toggle')
  await p.waitForFunction(()=>playing&&videos.every(v=>!v.paused)&&cur>4)
  assert.ok(await p.evaluate(rate=>videos.every(v=>v.playbackRate===rate),rate))
  await p.waitForFunction(()=>!playing&&cur===span)
  await wait()
 }
 await p.setViewportSize({width:390,height:844})
 await p.click('#refs button[data-ref="1"]');await p.locator('#chapters button').nth(2).click();await p.click('#key');await wait()
 await p.screenshot({path:prova('painel-cel.jpg'),type:'jpeg',quality:88,fullPage:true})
 for(const w of [320,360,375,390,420,640,761,815,900,980,1140,1440]){
  await p.setViewportSize({width:w,height:820})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w)
 }
 assert.equal(await p.innerText('#erro'),'')
 assert.deepEqual(errors,[])
 fs.writeFileSync(prova('painel.json'),JSON.stringify({trechos:log,links,errors},null,2))
 console.log('OK',log.length,'pares a 60 q/s, navegação, links, controles, 1x, 0.5x e larguras 320—1440.')
 } finally {await browser.close()}
}
teste().catch(e=>{console.error(e);process.exitCode=1})
