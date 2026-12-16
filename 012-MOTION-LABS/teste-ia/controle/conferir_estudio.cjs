const fs=require('node:fs'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const base=resolve(__dirname,'..'),prova=(name)=>resolve(base,'provas',name)
async function verificar(){
 const browser=await require('../../catalogo/plugins/motion-labs/skills/pulso/assets/atlas/browser.cjs')()
 try{
 const p=await browser.newPage({viewport:{width:980,height:1050}}),erros=[]
 p.on('pageerror',e=>erros.push(String(e)))
 p.on('console',msg=>{if(msg.type()==='error')erros.push(msg.text().slice(0,1000))})
 const cena=resolve(process.argv[2]||resolve(base,'../../013-IA/Arco/cena/index.html'))
 await p.goto(pathToFileURL(cena).href+'?size=0.5')
 await p.waitForFunction(()=>window.pronto&&document.querySelectorAll('nav button').length>0)
 const botoes=await p.locator('nav button').all()
 const comandos=[]
 for(const bt of botoes){
  await bt.click()
  const f=await p.locator('#pos').inputValue(),nome=await bt.textContent()
  comandos.push([nome,f])
  if(nome==='Montagem'||nome==='Textura'){
   const marca=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.95))
   await p.click('#depth')
   assert.equal(await p.locator('#depth').getAttribute('aria-pressed'),'true')
   const z=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.95))
   assert.notEqual(z,marca)
   for(const [s,raw] of [['cor',marca],['z',z]])fs.writeFileSync(prova('estudio-'+f+'-'+s+'.jpg'),Buffer.from(raw.split(',')[1],'base64'))
   await p.click('#depth')
   assert.equal(await p.locator('#depth').getAttribute('aria-pressed'),'false')
  }
 }
 const toque=await p.evaluate(()=>{
   let dados=[]
   for(let f=126;f<=140;f++){
     window.frame(f)
     const meta=window.lastTouch
     if(!meta)continue
     const distancia=Math.hypot(...meta.point.map((v,k)=>v-meta.button[k]))
     dados.push({f,distancia})
   }
   return dados
 })
 const cor=await p.evaluate(()=>{
   let dados=[]
   for(let f=431;f<=447;f++){
     window.frame(f)
     const meta=window.lastChip
     if(!meta)continue
     const distancia=Math.hypot(...meta.puck.map((v,k)=>v-meta.target[k]))
     dados.push({f,distancia})
   }
   return dados
 })
 await p.locator('nav button').first().click()
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.locator('#pos').inputValue(),'1')
 await p.keyboard.press('ArrowLeft')
 assert.equal(await p.locator('#pos').inputValue(),'0')
 await p.click('#go')
 await p.waitForFunction(()=>Number(document.querySelector('#pos').value)>8)
 await p.click('#go')
 assert.equal(await p.locator('#go').innerText(),'Reproduzir')
 const quadroPausa=await p.locator('#pos').inputValue()
 await p.waitForTimeout(200)
 assert.equal(await p.locator('#pos').inputValue(),quadroPausa)
 assert.deepEqual(erros,[])
 const data={comandos,toque,cor,quadroPausa,erros}
 console.log(data);fs.writeFileSync(prova('estudio.json'),JSON.stringify(data,null,2))
 }finally{await browser.close()}
}
verificar().catch(e=>{console.error(e);process.exitCode=1})
