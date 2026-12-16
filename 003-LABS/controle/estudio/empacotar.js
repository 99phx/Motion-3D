// Gera a galeria em um HTML transportável com os módulos e as licenças das fontes.
const fs=require('node:fs');
const path=require('node:path');
const ler=(nome,formato='utf8')=>fs.readFileSync(path.resolve(__dirname,'banco',nome),formato);

function montar(){
 let html=ler('index.html').replace('../estudos.html','Estudos.html').replace('../montagem.html','Sequencia.html').replace('../acervo/index.html','Acervo.html');
 html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
   if(!['movimentos.js','direcao.js','lago.js','../cenas/continuidade.js'].includes(src))throw Error('Módulo inesperado '+src);
   return '<script>'+ler(src).replace(/<\/script/gi,'<\\/script')+'</script>';
 });
 for(const nome of ['inter','inter-tight']){
   const f='fontes/'+nome;
   html=html.replace('url('+f+'.woff2)','url("data:font/woff2;base64,'+ler(f+'.woff2','base64')+'")');
   html=html.replace('</head>',()=>'<script type="text/plain" id="license-'+nome+'">'+ler(f+'-LICENSE.txt')+'</script>\n</head>');
 }
 if(/<script src=|url\(fontes\//.test(html))throw Error('Recurso externo na galeria.');
 const destino=path.join(__dirname,'saida','Banco-Motion.html');
 fs.mkdirSync(path.dirname(destino),{recursive:true});
 fs.writeFileSync(destino,html);
 return destino;
}
if(require.main===module)console.log(montar());
module.exports=montar;
