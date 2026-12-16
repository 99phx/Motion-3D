const {resolve}=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict'),fs=require('fs')
const url=f=>pathToFileURL(resolve(f)).href
;(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{
 const p=await b.newPage({viewport:{width:1400,height:974}})
 const err=[]
 p.on('pageerror',e=>{err.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 p.setDefaultTimeout(10000)
 const click=sel=>p.click(sel),screen=dest=>p.screenshot({path:'controle/checagem/'+dest+'.jpg',fullPage:true})
 const until=(fn,time=12000)=>p.waitForFunction(fn,null,{timeout:time})
 await p.goto(url('Revisar.html'))
 await until(()=>v.readyState>=4)
 assert.equal(await p.locator('nav button').count(),22)
 await p.evaluate(()=>{
   window.registro=[]
   let total=0
   function meter(){
    const q=v.getVideoPlaybackQuality()
    if(q.droppedVideoFrames!==total){total=q.droppedVideoFrames;registro.push({segundo:v.currentTime,count:total})}
    if(!v.ended) requestAnimationFrame(meter)
   }
   requestAnimationFrame(meter)
 })
 await click('#play')
 await until(()=>v.ended,50000)
 const metrics=await p.evaluate(()=>[v.currentTime,v.videoWidth,v.videoHeight,v.getVideoPlaybackQuality().totalVideoFrames,v.getVideoPlaybackQuality().droppedVideoFrames])
 const drops=await p.evaluate(()=>registro);console.log('Filme',metrics,drops);assert.deepEqual(metrics.slice(0,3),[33.5,1080,1920])
 await click('nav button:nth-child(3)')
 await p.selectOption('#speed','.25');await click('#play');await until(()=>f>=114);await click('#play')
 assert.equal(await p.evaluate(()=>v.playbackRate),.25)
 await p.keyboard.press('ArrowRight');await until(()=>!v.seeking)
 await p.selectOption('#speed','1');await click('nav button:nth-child(6)');await click('#loop')
 await until(()=>f>=422);await until(()=>f<363)
 await click('#loop');await p.evaluate(()=>v.pause())
 console.log('Lento e repetição ok')
 await p.goto(url('Revisar.html')+'#84');await until(()=>f===84&&!v.seeking&&v.readyState>=2)
 await screen('player')
 await click('#depth');await until(()=>document.querySelector('#map').naturalWidth===1080)
 await screen('mapa')
 for(let mode of ['depth','compareBtn']){
   await click('#'+mode)
   const total=await p.evaluate(async()=>{
    let done=0
    for(const n of frames){
     inspect(n)
     await Promise.all([...document.images].filter(img=>img.getAttribute('src')).map(img=>img.decode()))
     if(n!==f)throw Error('Quadro incorreto')
     done++
    }
    return done
   })
   console.log(mode,total);assert.equal(total,63)
 }
 await p.goto(url('Revisar.html')+'#c-434')
 await until(()=>f===434&&$('map').naturalWidth===720);await screen('comparador')
 await p.setViewportSize({width:390,height:844})
 await click('#movie');await until(()=>!v.seeking)
 await screen('mobile')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.goto(url('Acervo.html'));assert.equal(await p.locator('article').count(),68)
 await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
 await p.fill('#q','n8n');assert.equal(await p.locator('#marcas article:visible').count(),1)
 await p.locator('#marcas article:visible a').first().click()
 await until(()=>v.readyState>=2&&!v.seeking&&f>990)
 console.log('Acervo ok')
 await p.setViewportSize({width:1340,height:980})
 await p.goto(url('projeto/index.html'));await until(()=>window.pronto,70000)
 const total=await p.locator('nav button').count()
 for(let i=1;i<=total;i++)await click('nav button:nth-child('+i+')')
 await click('#depth');assert(await p.evaluate(()=>window.profundo))
 await click('#depth');assert(!await p.evaluate(()=>window.profundo))
 console.log('Estúdio',total,'atalhos, erros',err);assert(!err.length)
 fs.writeFileSync('controle/reproducao.json',JSON.stringify({motor:'Chromium '+b.version(),segundos:metrics[0],quadros_no_player:metrics[3],descartados_na_reproducao:metrics[4],registro:drops,velocidade_lenta:.25,teste_de_repeticao:true,amostras_z:63,pares_comparador:63,largura_movel:390,elementos_acervo:68,atalhos_estudio:total,erros:err},null,2))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
