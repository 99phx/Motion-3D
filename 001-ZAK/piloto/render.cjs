const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{spawn}=require('child_process');
const {once}=require('events');
(async()=>{
 const b=await require('./browser.cjs')();try{
 const p=await b.newPage();p.on('pageerror',console.error);await p.goto(pathToFileURL(path.resolve(__dirname,'index.html')).href+'?render');
 await p.evaluate(()=>document.fonts.ready);const test=process.argv.includes('--test');
 const frames=test?[0,42,55,67,68,82,105,120,131,144,146,148,156,168,185,202,225,249]:Array.from({length:250},(_,i)=>i);
 fs.mkdirSync('provas',{recursive:true});const stats=[];
 const ff=test?null:spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','60','-c:v','png','-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-crf','15','-preset','fast','-movflags','+faststart',process.argv[2]||'Orla.mp4'],{stdio:['pipe','inherit','inherit']});
 for(const i of frames){
 let [pose,img]=await p.evaluate(f=>[frame(f),film.toDataURL().split(',')[1]],i);
 let data=Buffer.from(img,'base64');stats.push(pose);
 if(test)fs.writeFileSync('provas/'+i+'.png',data);else if(!ff.stdin.write(data))await once(ff.stdin,'drain');
 }
 if(ff){ff.stdin.end();if((await once(ff,'close'))[0])throw Error('Falha no encoder');fs.writeFileSync('poses.json',JSON.stringify(stats))}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
