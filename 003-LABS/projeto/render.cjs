const {resolve}=require('path'),{pathToFileURL}=require('url'),fs=require('fs')
let [dir,only,seq,quality='0',workers='2']=process.argv.slice(2)
if(!/^[\w-]+$/.test(dir))throw Error('Nome de pasta inválido')
let list=seq.split(',').flatMap(a=>{let [l,r]=a.split('-').map(Number);return Array.from({length:(r??l)-l+1},(_,i)=>l+i)})
const root=resolve('..','provas',dir)
fs.mkdirSync(root,{recursive:true})
;(async()=>{
 const b=await require('./browser.cjs')()
 try{
 let start=Date.now(),done=0
 await Promise.all(Array.from({length:+workers},async(_,id)=>{
 const page=await b.newPage(),err=[]
 page.on('pageerror',x=>{console.log(x);err.push(x.message)})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await page.goto(pathToFileURL(resolve('index.html')).href+'?render&only='+only+(Math.max(...list)<665?'&fora':''))
 await page.waitForFunction(()=>window.pronto,null,{timeout:15000})
 for(let i=id;i<list.length;i+=+workers){
 let f=list[i],file=resolve(root,String(f).padStart(4,'0')+'.jpg')
 if(fs.existsSync(file))continue
 let d=await page.evaluate(([f,q])=>{window.frame(f,q);return document.querySelector('#filme').toDataURL('image/jpeg',.985).split(',')[1]},[f,+quality])
 if(err.length)throw Error(err[0])
 fs.writeFileSync(file,Buffer.from(d,'base64'),{flag:'wx'})
 if(++done%40===0)console.log(done,f,(Date.now()-start)/1000)
 }
 }))
 console.log('Final',done,(Date.now()-start)/1000)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
