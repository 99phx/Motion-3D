const {pathToFileURL}=require('url'),fs=require('fs'),{resolve}=require('path'),{spawn}=require('child_process'),{once}=require('events')
;(async()=>{const br=await require('./browser.cjs')();try{
 const p=await br.newPage();p.on('pageerror',console.error);await p.goto(pathToFileURL(resolve('index.html')).href+'?r');
 let test=process.argv.includes('--test'),frames=test?[0,14,28,45,53,70,92,105,113,115,116,123,139,155,165,174,189,210,218,227]:Array.from({length:228},(_,i)=>i)
 const suffix=test?'-teste':(process.argv[2]||''),out='Orla'+suffix+'.mp4';if(!/^[-a-zA-Z0-9]*$/.test(suffix))throw Error('Sufixo inválido');if(!test)fs.mkdirSync('laterais'+suffix,{recursive:true})
 if(fs.existsSync(out))throw Error('Escolha uma saída nova')
 const proc=spawn('ffmpeg',['-loglevel','error','-n','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-an','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','14','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
 for(let f of frames){
 let [A,B]=await p.evaluate(f=>{draw(f);return ['film','mesa'].map(id=>document.getElementById(id).toDataURL('image/jpeg',.98).split(',')[1])},f)
 if(!proc.stdin.write(Buffer.from(A,'base64')))await once(proc.stdin,'drain')
 if(!test)fs.writeFileSync('laterais'+suffix+'/'+String(f).padStart(3,'0')+'.jpg',Buffer.from(B,'base64'))
 }
 proc.stdin.end();if((await once(proc,'close'))[0]!==0)throw Error('encoder')
}finally{await br.close()}})().catch(e=>{console.error(e);process.exit(1)})
