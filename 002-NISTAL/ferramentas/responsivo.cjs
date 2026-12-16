const {resolve}=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert')
;(async()=>{const b=await require('../prova/browser.cjs')();try{
 const p=await b.newPage();await p.goto(pathToFileURL(resolve('Estudo.html')).href+'#1662')
 for(let width of [1440,1024,820,720,390,360]){
  await p.setViewportSize({width,height:840})
  for(let tab of ['piloto','guia','estudo']){
   await p.locator('nav [data-tab='+tab+']').click()
   const W=await p.evaluate(()=>document.documentElement.scrollWidth)
   console.log(tab,width,W);assert(W<=width+1)
  }
  if(width===390)await p.screenshot({path:'dados/celular-final.jpg',fullPage:true,quality:83})
 }
 for(let sel of ['#rail button:nth-child(2)','#rail button:nth-child(16)','#rail button:last-child']){await p.locator(sel).click();console.log(await p.innerText('#title'))}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
