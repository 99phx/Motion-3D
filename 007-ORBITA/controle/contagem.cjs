// Mede a área visível das faces por cor de identificação, com teste de profundidade.
// O passe de diagnóstico usa malhas e câmera da cena, sem névoa e sem luz de pós.
const {resolve}=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{
  const page=await b.newPage()
  page.on('pageerror',e=>console.log(e))
  await page.goto(pathToFileURL(resolve('projeto/index.html')).href+'?render&only=34')
  await page.waitForFunction(()=>window.pronto,null,{timeout:60000})
  const rows=await page.evaluate(async()=>{
    const {T}=await import('./base.js'),{brands}=await import('./acervo.js')
    
    const gl=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
    gl.setSize(270,480);gl.outputColorSpace=T.LinearSRGBColorSpace
    const all=[...brands,...Array.from({length:50},(_,i)=>'LABS '+i)]
    const records=all.map((id,k)=>({id,tipo:k<18?'marca':'capa',cidade:0,tunel:0,quadro_cidade:null,quadro_tunel:null}))
    let colors=[null,...all].map((n,i)=>new T.MeshBasicMaterial({color:new T.Color(i/255,0,0),side:T.DoubleSide,fog:false}))
    let buf=document.createElement('canvas');buf.width=270;buf.height=480
    let ctx=buf.getContext('2d',{willReadFrequently:true}),f=0
    const capture=(sc,cam)=>{
      let list=[]
      sc.traverseVisible(o=>{
       if(o.isSprite||o.isLine){list.push([o,null]);o.visible=false;return}
       if(!o.isMesh)return
       let key=all.indexOf(o.userData.marca||o.material.map?.name)+1
       if(key){
         let tube=false,par=o
         while(par){if(par.name==='interior')tube=true;par=par.parent}
         if((f>=1296)!==tube)key=0
       }
       list.push([o,o.material])
       if(!key&&o.material.transparent&&o.material.depthWrite===false)o.visible=false
       else o.material=colors[key]
      })
      let bg=sc.background;sc.background=null;gl.render(sc,cam);sc.background=bg
      for(let [o,m] of list){if(m)o.material=m;o.visible=true}
      ctx.drawImage(gl.domElement,0,0)
      const pix=ctx.getImageData(0,0,270,480).data
      let count=new Uint32Array(all.length+1)
      for(let i=0;i<pix.length;i+=4)count[pix[i]]++
      const part=f<1296?'cidade':'tunel'
      records.forEach((r,i)=>{if(r[part]<count[i+1]){r[part]=count[i+1];r['quadro_'+part]=f}})
    }
    // A instância original é interceptada por um gancho de inspeção em comp.
    window.medirRender=capture
    for(f=1019;f<=1285;f+=2)window.frame(f)
    for(f=1309;f<=1613;f+=2)window.frame(f)
    delete window.medirRender
    return records
  })
  console.log('Cidade',rows.filter(r=>r.cidade>0).length,'Tubo',rows.filter(r=>r.tunel>0).length)
  const m=rows.slice(0,18),t=rows.slice(18)
  console.log('Menores áreas',m.sort((a,b)=>a.cidade-b.cidade).slice(0,2),t.sort((a,b)=>a.tunel-b.tunel).slice(0,2))
  fs.writeFileSync('controle/visibilidade.json',JSON.stringify({resolucao:[270,480],passo:2,medida:'Maior área de cada textura em pixels por cena na amostra. Com oclusão de geometria opaca e antes de brilho, névoa, vinheta e fades.',itens:rows},null,2))
  assert(m.every(r=>r.cidade>0&&r.tunel>0)&&t.every(r=>r.tunel>0))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
