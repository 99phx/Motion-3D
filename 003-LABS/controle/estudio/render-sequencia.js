'use strict';
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),{pipeline}=require('node:stream/promises');
async function render(args){
 const alpha=args.includes('--alpha'),quick=args.includes('--previa')&&!alpha;
 const taxa=args.find(s=>s.startsWith('--fps='))?.slice(6)??'25';
 if(!['25','50'].includes(taxa))throw Error('Use --fps=25 ou --fps=50.');
 const fator=Number(taxa)/25;
 const input=args.find(s=>s.endsWith('.json'))||path.join(__dirname,'presets/sequencia.json');
 const json=JSON.parse(fs.readFileSync(input,'utf8')),ext=alpha?'.mov':'.mp4';
 const output=args.find(s=>s.endsWith(ext))||path.join(__dirname,'saida','sequencia-'+Date.now()+ext);
 if(fs.existsSync(output))throw Error('Escolha outro arquivo de destino. A saída já existe.');
 fs.mkdirSync(path.dirname(output),{recursive:true});
 const navegador=await chromium.launch();
 try{
  const p=await navegador.newPage({viewport:{width:1440,height:940}});
  await p.goto(pathToFileURL(path.join(__dirname,'montagem.html')).href);
  await p.evaluate(()=>window.pronto);
  const {total,shots}=await p.evaluate(data=>window.abrirMontagem(data),json);
  const codec=alpha?['-c:v','prores_ks','-profile:v','4','-pix_fmt','yuva444p10le','-alpha_bits','16']:
   ['-c:v','libx264','-crf',quick?'17':'15','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart'];
  const base=quick?['-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709']:['-vf','scale=out_color_matrix=bt709'];
  const enc=spawn('ffmpeg',['-nostdin','-n','-v','error','-f','image2pipe','-framerate',taxa,'-vcodec',quick?'mjpeg':'png','-i','pipe:0','-an',...base,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',...codec,output],{stdio:['pipe','ignore','inherit']});
  const ready=new Promise((ok,fail)=>{enc.once('close',code=>code?fail(Error('Falha durante a codificação.')):ok());enc.once('error',fail)});
  async function* frames(){
   for(let j=0;j<total*fator;j++){
    const novo=shots.find(s=>s.inicio*fator===j);
    if(novo)console.log(j,novo.rotulo);
    const d=await p.evaluate(([n,a,r])=>window.quadroMontagem(n,a,r),[j/fator,alpha,quick]);
    yield Buffer.from(d,'base64')
   }
  }
  try{await Promise.all([ready,pipeline(frames(),enc.stdin)])}
  catch(e){enc.stdin.destroy();if(enc.exitCode==null)enc.kill();throw e}
  console.log(total*fator,'quadros · '+taxa+' fps ·',output)
 }finally{await navegador.close()}
}
if(require.main===module)render(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports=render;
