// Reproduz cada instante central e mede as duas projeções em pixels do render.
const {pathToFileURL}=require('url'),{resolve}=require('path'),fs=require('fs')
;(async()=>{
 const b=await require('./browser.cjs')()
 try{
  const p=await b.newPage()
  await p.goto(pathToFileURL(resolve(__dirname,'index.html')).href+'?render')
  await p.waitForFunction(()=>window.pronto)
  const dados=await p.evaluate(()=>{
    const m=[]
    for(let i=240;i<=401;i++){frame(i);m.push(window.labsRota)}
    return m
  })
  if(!dados.every((d,j)=>d&&d.f===j+240&&[d.x,d.y,d.erro].every(Number.isFinite)))throw Error('Medição incompleta')
  const pior=dados.reduce((a,d)=>d.erro>a.erro?d:a)
  const falhas=dados.filter(d=>d.erro>18||d.x<0||d.x>=1080||d.y<0||d.y>=1920)
  const r={amostras:dados.length,limite:18,pior,falhas,projecoes:dados}
  fs.writeFileSync(process.argv[2]||'projecoes.json',JSON.stringify(r,null,1),{flag:'wx'})
  console.log({amostras:dados.length,pior,falhas:falhas.length})
  if(falhas.length)process.exitCode=2
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
