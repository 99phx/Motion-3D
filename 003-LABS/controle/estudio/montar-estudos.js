const fs=require('node:fs'),path=require('node:path');
function montar(destino=path.resolve(__dirname,'saida/Estudos.html'),local=false){
 const ler=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
 const fontes={9:'../Referencias-Sanji/Leitura/09-fDZ8GX4aGzc.mp4',10:'../Referencias-Sanji/Leitura/10--wuREoa4inE.mp4'};
 const html=ler('estudos.html')
 .replace("const anterior=''",()=>local?"const anterior='../Motion-1.7.0/Motion-30-estudos-50fps.mp4'":"const anterior=''")
 .replace("const proxy=''",()=>local?"const proxy='Motion-30-estudos-50fps.mp4'":"const proxy=''")
 .replace('const fontes={}',()=> 'const fontes='+JSON.stringify(local?fontes:{}))
 .replace('href="montagem.html"','href="Sequencia.html"')
 .replace('href="banco/index.html"','href="Banco-Motion.html"')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  if(!['banco/movimentos.js','banco/direcao.js','banco/espaco.js','banco/detalhes.js','banco/estudos.js'].includes(file))throw Error('Módulo inesperado');
  return '<script>'+ler(file).replace(/<\/script/gi,'<\\/script')+'</script>'
 })
 .replace('url(banco/fontes/inter.woff2)','url("data:font/woff2;base64,'+fs.readFileSync(path.resolve(__dirname,'banco/fontes/inter.woff2'),'base64')+'")')
 .replace('</head>',()=>'<script type="text/plain" id="licenca">'+ler('banco/fontes/inter-LICENSE.txt')+'</script></head>');
 fs.mkdirSync(path.dirname(destino),{recursive:true});fs.writeFileSync(destino,html);return destino
}
if(require.main===module)console.log(montar(process.argv[2],process.argv.includes('--local')));
module.exports=montar;
