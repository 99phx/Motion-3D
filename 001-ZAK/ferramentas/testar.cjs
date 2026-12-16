const {pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('assert');
(async()=>{
const b=await require('../piloto/browser.cjs')();try{
let p=await b.newPage({viewport:{width:1430,height:900}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>!r.url().endsWith('mp4')&&errors.push(r.url()));
await p.goto(pathToFileURL(resolve('Estudo.html')).href);const hit=(s)=>p.locator(s).first().click({timeout:4000}); const pos=()=>p.locator('#num').inputValue();
await hit('[data-jump="396"]');await hit('[data-jump="442"]');await p.waitForTimeout(250);assert.equal(await pos(),442);
await p.screenshot({path:'estudo/teste.jpg',quality:88});
await p.keyboard.press('ArrowRight');assert.equal(await pos(),443);
await hit('nav [data-mode=guide]');console.log('técnicas',await p.locator('.palette button').count());await hit('[data-source="262"]');assert.equal(await pos(),262);
await hit('#play');await p.waitForTimeout(720);console.log('play',await pos(),await p.locator('#vid').evaluate(el=>[el.readyState,el.currentTime,el.duration,el.error?.message]));await hit('#play');
await hit('nav [data-mode=compare]');assert.equal(await pos(),740);await hit('#play');await p.waitForTimeout(2250);console.log('pares',await pos(),await p.evaluate(()=>[document.querySelector('#vid').currentTime,document.querySelector('#altvid').currentTime]));await p.waitForTimeout(2500);console.log('fim',await pos());
await hit('[data-jump="886"]');await p.waitForTimeout(200);await p.screenshot({path:'estudo/comparar.jpg',quality:88});
await p.setViewportSize({width:390,height:844});await hit('nav [data-mode=study]');await p.waitForTimeout(200);await p.screenshot({path:'estudo/celular.jpg',quality:82});
for(const m of ['study','guide','compare']){await hit('nav [data-mode="'+m+'"]');console.log(m,await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]))}
console.log('erros',errors.slice(0,4));assert(!errors.length)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
