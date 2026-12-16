'use strict';
const path=require('node:path'),fs=require('node:fs');
const root=__dirname,ler=f=>fs.readFileSync(path.join(root,f),'utf8');
function montar(dados,saida){
 const doc=JSON.stringify(dados||JSON.parse(ler('presets/sequencia.json'))).replaceAll('<','\\u003c');
 let html=ler('montagem.html').replace(/<script id="projeto" type="application\/json">[^<]*<\/script>/,()=>'<script id="projeto" type="application/json">'+doc+'</script>');
 const lista=['banco/movimentos.js','banco/direcao.js','banco/lago.js','cenas/continuidade.js','acervo/trilhas.js','acervo/familias.js','acervo/motor.js','banco/espaco.js','banco/detalhes.js','banco/estudos.js','sequencia.js'];
 html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  if(!lista.includes(file))throw Error('Arquivo inesperado na montagem.');
  return '<script>'+ler(file).replace(/<\/script/gi,'<\\/script')+'</script>'
 });
 const font=fs.readFileSync(path.join(root,'banco/fontes/inter.woff2'),'base64');
 html=html.replace('url(banco/fontes/inter.woff2)','url("data:font/woff2;base64,'+font+'")')
 .replace('</head>',()=>'<script type="text/plain" id="licenca">'+ler('banco/fontes/inter-LICENSE.txt')+'</script></head>')
 .replace('href="estudos.html"','href="Estudos.html"').replace('href="banco/index.html"','href="Banco-Motion.html"').replace('href="acervo/index.html"','href="Acervo.html"');
 const alvo=saida||path.join(root,'saida/Sequencia.html');
 fs.mkdirSync(path.dirname(alvo),{recursive:true});fs.writeFileSync(alvo,html);return alvo
}
if(require.main===module)console.log(montar(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null,process.argv[3]));
module.exports=montar;
