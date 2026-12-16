// Decodificação em tempo real no Chrome. O registro indica fotogramas que chegaram ao compositor.
const fs=require('node:fs'), {resolve,join}=require('node:path'),{pathToFileURL}=require('node:url')
const [,,src,dest]=process.argv
if(!src||!dest||fs.existsSync(dest))throw Error('Indique um MP4 e uma nova pasta para os relatórios.')
let pw
pw=require('playwright')
fs.mkdirSync(dest,{recursive:true})
;(async()=>{
 let b=await pw.chromium.launch({channel:'chrome',headless:true,args:['--allow-file-access-from-files','--mute-audio','--disable-background-networking']})
 try{
 let p=await b.newPage({viewport:{width:540,height:960}})
 await p.goto(pathToFileURL(resolve(__dirname,'revisao.html')).href)
 let url=pathToFileURL(resolve(src)).href
 let runs=[]
 for(let [rate,f0,f1] of [[1,0,899],[.5,121,211],[.5,274,317],[.5,423,465],[.5,659,741]]){
  let result=await p.evaluate(async([url,rate,f0,f1])=>{
   let v=document.querySelector('video')
   if(v.src!==url){v.src=url;await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(new Error(v.error.message))})}
   v.muted=true;v.playbackRate=rate
   if(f0>0){v.currentTime=f0/60;await new Promise(r=>v.onseeked=r)}
   let start=performance.now(),shown=[]
   await new Promise((r,j)=>{
    let timer=setTimeout(()=>{v.pause();j(new Error('Fim não localizado'))},26000)
    const end=()=>{clearTimeout(timer);v.pause();r()}
    v.onended=end
    let onFrame=(n,t)=>{
     let k=Math.round(60*t.mediaTime)
     shown.push(k)
     if(k>=f1)end()
     else if(!v.ended)v.requestVideoFrameCallback(onFrame)
    }
    v.play().then(()=>v.requestVideoFrameCallback(onFrame)).catch(j)
   })
   let q=v.getVideoPlaybackQuality()
   return {rate,f0,f1,elapsedMs:Math.round(performance.now()-start),callbacks:shown.length,first:shown[0],last:shown.at(-1),total:q.totalVideoFrames,drop:q.droppedVideoFrames}
  },[url,rate,f0,f1])
  console.log(JSON.stringify(result));runs.push(result)
  fs.writeFileSync(join(dest,'reproducao.json'),JSON.stringify(runs,null,2))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
