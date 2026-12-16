// Render determinístico em ProRes 4444. O FFmpeg recebe os PNGs por stdin, sem cache no disco.
const {chromium} = require('playwright');
const {spawn,execFileSync} = require('node:child_process');
const {pipeline} = require('node:stream/promises');
const {parseArgs} = require('node:util');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const FPS = 25;
function argumentos(){
  const {values,positionals} = parseArgs({
    options: {preset:{type:'string'},video:{type:'string'},em:{type:'string',default:'0'}},
    allowPositionals:true
  });
  const nome=positionals[0] || (values.preset?'continuidade':'exemplo-duas-vozes');
  if(positionals.length>1 || !/^[\p{Letter}\p{Number}_-]+$/u.test(nome)
     || !fs.existsSync(path.join(__dirname,'cenas',nome+'.js'))){
    throw Error('Escolha uma cena da pasta cenas, sem a extensão .js.');
  }
  if(values.preset!==undefined && nome!=='continuidade')throw Error('Use o preset com a cena continuidade.');
  const em=Number(values.em.replace(',','.'));
  if(!Number.isFinite(em)||em<0)throw Error('O tempo de entrada deve ser um número positivo ou zero.');
  const ajustes=values.preset===undefined?undefined:JSON.parse(fs.readFileSync(values.preset,'utf8'));
  const video=values.video?path.resolve(values.video):null;
  if(video&&!fs.statSync(video).isFile())throw Error('Vídeo de referência ausente.');
  return {nome,em,ajustes,video}
}

async function* quadros(pag,total){
  for(let q=0;q<total;q++){
    const png=await pag.evaluate(t=>{
      window.desenhar(t);
      return document.getElementById('palco').toDataURL('image/png').split(',')[1]
    },q/FPS);
    yield Buffer.from(png,'base64');
  }
}

async function codificar(pag,total,mov){
  const ff=spawn('ffmpeg',['-n','-v','error','-f','image2pipe','-framerate',String(FPS),
    '-vcodec','png','-i','pipe:0','-an','-c:v','prores_ks','-profile:v','4',
    '-pix_fmt','yuva444p10le','-alpha_bits','16','-vendor','apl0',mov],
    {stdio:['pipe','ignore','inherit']});
  const fim=new Promise((ok,fail)=>{
    ff.once('error',fail);
    ff.once('close',code=>code===0?ok():fail(Error('FFmpeg encerrou com código '+code)));
  });
  try{await Promise.all([fim,pipeline(quadros(pag,total),ff.stdin)])}
  catch(err){ff.stdin.destroy();if(ff.exitCode===null)ff.kill();throw err}
}

async function render(){
  const {nome,em,ajustes,video}=argumentos();
  const saida=path.join(__dirname,'saida');
  fs.mkdirSync(saida,{recursive:true});
  const nav=await chromium.launch();
  let mov,base;
  try{
    const pag=await nav.newPage({viewport:{width:1920,height:1080}});
    const address=pathToFileURL(path.join(__dirname,'previa.html'));
    address.searchParams.set('cena',nome);address.searchParams.set('render','1');
    await pag.goto(address.href);
    await pag.waitForFunction(()=>window.PRONTO===true,null,{timeout:15000});
    if(ajustes!==undefined)await pag.evaluate(d=>window.aplicarPreset(d),ajustes);
    const dur=await pag.evaluate(n=>CENAS[n].dur,nome),total=Math.round(dur*FPS);
    if(!Number.isSafeInteger(total)||total<1)throw Error('Duração de cena inválida.');
    const id=ajustes?nome+'-'+(116+Number(ajustes.cena)):nome;
    base=path.join(saida,id);
    if(fs.existsSync(base+'.mov')||fs.existsSync(base+'_previa.mp4'))base+='-'+Date.now();
    mov=base+'.mov';
    await codificar(pag,total,mov);
    console.log('ProRes 4444 · '+total+' quadros · '+total/FPS+' s · '+mov);
  }finally{
    await nav.close();
  }
  if(video){
    const mp4=base+'_previa.mp4';
    const filtros=[
      '[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps='+FPS+'[base]',
      '[1:v]setpts=PTS-STARTPTS+'+em+'/TB[g]',
      '[base][g]overlay=eof_action=pass:format=auto[v]'
    ];
    execFileSync('ffmpeg',['-n','-v','error','-i',video,'-i',mov,'-filter_complex',filtros.join(';'),
      '-map','[v]','-map','0:a?','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac',mp4],
      {stdio:'inherit'});
    console.log('Prévia · '+mp4);
  }
}
render().catch(err=>{console.error('Falha no render · '+err.message);process.exitCode=1});
