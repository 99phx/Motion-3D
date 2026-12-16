const {pathToFileURL}=require('node:url'), {resolve}=require('node:path'), check=require('node:assert/strict')
;(async()=>{
 const browser=await require('../editavel/browser.cjs')()
 try{
 const p=await browser.newPage({viewport:{width:1440,height:1024}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>{if(!r.url().endsWith('.mp4'))errors.push(r.url())})
 const open=path=>p.goto(pathToFileURL(resolve(path)).href)
 async function shot(name){
  await p.waitForFunction(()=>[...document.images].every(q=>q.complete&&q.naturalWidth>0),null,{timeout:5000})
  const width=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
  console.log(name,width);check(width[0]>=width[1]);await p.screenshot({path:'checagem/'+name+'.jpg',quality:87,fullPage:true})
 }
 await open('Comparar.html');await p.click('#play');await p.waitForFunction(()=>!run&&f===227,null,{timeout:9000});console.log('1x',await p.evaluate(()=>[a.currentTime,b.currentTime,b.getVideoPlaybackQuality().totalVideoFrames]))
 await p.click('[data-f="83"]');await shot('comparar')
 await p.click('#ref');await p.selectOption('#speed','.25');await p.click('#play');await p.waitForFunction(()=>run&&f>=114,null,{timeout:6500})
 console.log('0.25x',await p.evaluate(()=>[a.currentTime,b.currentTime,f,a.playbackRate,b.playbackRate]));await p.click('[data-f="115"]');await p.keyboard.press('ArrowRight');check.equal(await p.evaluate(()=>f),116)
 await p.click('[data-f="54"]');await p.setViewportSize({width:390,height:854});await shot('comparar-celular')
 await p.click('#old');await p.click('#loop');await p.selectOption('#speed','.5');await p.click('[data-f="204"]');await p.click('#play');await p.waitForFunction(()=>run&&f>=2&&f<100,null,{timeout:4500});console.log('0.5x loop ok')
 await p.setViewportSize({width:1440,height:900});await open('editavel/index.html')
 await p.locator('#scr').evaluate(el=>{el.value=196;el.dispatchEvent(new Event('input'))})
 await p.waitForFunction(()=>document.querySelector('output').textContent==='F196');await shot('editor')
 await open('../Estudo.html');await p.click('[data-tab="piloto"]');await p.waitForFunction(()=>document.querySelector('#pilot').readyState>0)
 console.log('vídeo do estudo',await p.evaluate(()=>{const v=document.querySelector('#pilot');return [v.currentSrc,v.duration,v.videoWidth]}))
 await p.click('[href="revisao03/Comparar.html"]');await p.click('[data-f="214"]');check.equal(await p.evaluate(()=>f),214)
 await p.click('[data-f="115"]');await p.selectOption('#speed','.25');await p.click('#play')
 await p.waitForFunction(()=>!run&&f===227,null,{timeout:12000})
 console.log('errors',errors);check.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
