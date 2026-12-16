const assert=require('node:assert/strict'),{pathToFileURL}=require('url'),{resolve}=require('path')
;(async()=>{const b=await require('../prova/browser.cjs')();try{
 const p=await b.newPage({viewport:{width:1440,height:990}});let err=[]
 p.on('pageerror',e=>err.push(e.message));p.on('response',r=>{if(r.status()>=400)err.push(r.url())})
 await p.goto(pathToFileURL(resolve('Estudo.html')).href)
 const hit=s=>p.locator(s).first().click({timeout:3500}),input=async i=>{await p.fill('#num',String(i));await p.locator('#num').press('Enter')}
 const frame=async()=>Number(await p.inputValue('#num'))
 assert.equal(await p.locator('#rail button').count(),18)
 await input(210);await p.waitForTimeout(180);assert.equal(await frame(),210);await p.screenshot({path:'dados/estudo.jpg',quality:87})
 await input(323);assert((await p.innerText('#off')).includes('corte'));await p.keyboard.press('ArrowRight');assert.equal(await frame(),324)
 await hit('#loop');await input(448);await hit('#play');await p.waitForTimeout(650);console.log('loop',await frame());assert((await frame())<451);await hit('#play');await hit('#loop')
 await hit('[data-tab=guia]');await hit('#cases button[data-go="1902"]');assert.equal(await frame(),1902)
 await input(0);await hit('#play');await p.waitForTimeout(1100);console.log('1x',await p.evaluate(()=>[va.currentTime,vb.currentTime]));assert((await frame())>15)
 await p.waitForFunction(()=>document.querySelector('#num').value==='2146',null,{timeout:42000})
 console.log('fim',await frame(),await p.innerText('#infoB'))
 await hit('[data-tab=piloto]');await p.locator('#pilot').evaluate(v=>v.play());await p.waitForTimeout(1100);console.log('piloto',await p.locator('#pilot').evaluate(v=>[v.duration,v.currentTime]))
 await p.setViewportSize({width:390,height:844})
 for(const key of ['piloto','guia','estudo']){await hit('[data-tab='+key+']');console.log(key,await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]))}
 await input(1662);await p.waitForTimeout(120);await p.screenshot({path:'dados/mobile.jpg',quality:80})
 await p.goto(pathToFileURL(resolve('prova/index.html')).href);await p.locator('#more').click();console.log('3D',await p.innerText('output'));console.log('erros',err);assert.equal(err.length,0)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
