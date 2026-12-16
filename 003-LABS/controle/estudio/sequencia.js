// Montagem por quadro. O ID e o recorte continuam ligados à origem no preset.
(function(B){
'use strict';
const fps=25;
const lista=new Map(Tomadas.flatMap(v=>v.itens.map(it=>[it.id,{it,fps:v.fps}])));
const banco=CENAS.continuidade;
const tintas=['#1748c6','#103ab3','#1748c6','#1748c6','#1748c6','#1748c6','#1748c6','#1748c6','#243fdf','#1748c6','#122b93','#1575d1','#1748c6','#1b43eb','#1748c6','#1748c6','#1e70f5','#3449e2'];
const valida=(ok,pista)=>{if(!ok)throw Error(pista)};
async function imagem(src){
 valida(typeof src==='string'&&/^data:image\/(jpeg|webp|png);base64,/i.test(src),'Escolha imagens locais no formato JPEG, PNG ou WebP.');
 const img=new Image();img.src=src;await img.decode();return img
}
function projeto(m){
 const nome=s=>typeof s==='string'&&s.length<100;
 valida(nome(m.raiz)&&m.pastas?.every(nome)&&m.ordem?.length>0&&m.arquivos,'Confira a pasta do projeto.');
 for(const [p,item] of m.ordem){
  valida(m.pastas.includes(p)&&Array.isArray(m.arquivos[p])&&m.arquivos[p].every(nome)&&m.arquivos[p].includes(item),'A prévia deve referenciar um arquivo da pasta.')
 }
 return m
}
function conferirTrilha(dados,id){
 valida(['S06','S07','S08','S09'].includes(id),'Escolha uma ficha, linha do tempo ou checklist.');
 if(!Array.isArray(dados)){
  valida(dados?.trilhas?.length===1&&!dados.pendentes?.length&&dados.validos===dados.fim-dados.inicio&&
    dados.escala?.[0]===1280&&dados.escala[1]===720,'Use um plano contínuo e complete as âncoras faltantes.');
  dados=dados.trilhas[0]
 }
 valida(Array.isArray(dados)&&dados.length>=2&&dados.length<=2500&&dados[0]?.[0]===0,'Confira a duração e o início da trilha.');
 for(const [i,m] of dados.entries()){
  valida(Array.isArray(m)&&m.length===9&&m.every(Number.isFinite)&&Number.isInteger(m[0])&&
    (!i||m[0]>dados[i-1][0])&&m.slice(1).every(v=>Math.abs(v)<4000),'Confira os tempos e as coordenadas de cada amostra.');
  const p=m.slice(1);
  for(let j=0;j<8;j+=2){
   const dx=k=>p[(j+k+2)%8]-p[(j+k)%8];
   valida(dx(0)*dx(3)-dx(1)*dx(2)>1,'Ordem inválida dos cantos da superfície.')
  }
  B.espaco.calibrar(500,450,p)
 }
 return dados
}
async function preparar(config){
 const {identidade:direcao={},cenas,imagens=[]}=config;
 valida(Array.isArray(cenas)&&cenas.length&&cenas.length<=150,'Inclua de 1 a 150 cenas.');
 valida(Array.isArray(imagens)&&imagens.length<=64,'Use até 64 imagens no projeto.');
 const fontes=await Promise.all(imagens.map(imagem));
 const shots=[];
 let total=0;
 for(const [i,c] of cenas.entries()){
  const estilo=c.estilo??direcao.estilo??'';
  valida(!estilo||Object.hasOwn(B.perfis,estilo),'Perfil visual desconhecido.');
  const cor=c.azul||c.cor||direcao.azul||(estilo?B.identidade(estilo).azul:undefined);
  valida(!cor||/^#[0-9a-f]{6}$/i.test(cor),'Cor inválida.');
  const modelo=c.modelo??direcao.modelo??'Modelo de exemplo';
  const curva=c.curva??direcao.curva??'viagem';
  const it=lista.get(c.id),estudo=globalThis.EstudosMotion?.buscar(c.id);
  const intervalo=it?(c.faixa||[0,it.it.b-it.it.a]):null;
  if(it)valida(intervalo.every(Number.isInteger)&&intervalo.length===2&&intervalo[0]>=0&&intervalo[1]>intervalo[0]&&intervalo[1]<=it.it.b-it.it.a,'Confira o intervalo de '+c.id);
  const dur=c.duracao??(estudo?(estudo.b-estudo.a)/fps:it?(intervalo[1]-intervalo[0])/it.fps:4.8);
  valida(Number.isFinite(dur)&&dur>0&&dur<=60,'Duração inválida na cena '+(i+1));
  const n=Math.max(1,Math.round(fps*dur)),over=i===0?0:(c.entrada??direcao.entrada??18);
  valida(Number.isInteger(over)&&over>=0&&over<n&&(!i||over+shots.at(-1).entrada<shots.at(-1).quadros),'A passagem ocupa mais tempo que a cena '+(i+1));
  const indices=c.fontes||[];valida(Array.isArray(indices)&&indices.length<=12&&indices.every(x=>Number.isInteger(x)&&fontes[x]),'Confira as mídias de '+(c.id||i+1));
  const assets=indices.map(j=>fontes[j]);
  const titulo=c.titulo??c.texto;
  let desenhar,rotulo,ancora;
  if(estudo){
   valida(titulo==null||typeof titulo==='string'&&titulo.length<=400,'Confira o texto do estudo.');
   const rastreio=c.rastreio==null?null:conferirTrilha(c.rastreio,c.id);
   rotulo=estudo.id+' · '+estudo.nome;
   desenhar=(g,j,solo,alpha)=>EstudosMotion.desenhar(g,estudo,Math.min(1,j/Math.max(1,n-1))*(estudo.b-estudo.a-1),{texto:titulo,imagens:assets,cor,solo,alpha,rastreio,detalhes:c.detalhes})
  }else if(it){
   const {it:m}=it;
   valida(!c.tracar,'O traçado é para consulta local. Salve a versão Adaptar para a sequência.');
   valida((titulo==null||typeof titulo==='string'&&titulo.length<=400)&&typeof modelo==='string'&&modelo.length<=26,'Confira o conteúdo da adaptação.');
   const opts={texto:titulo,cor,tinta:c.tinta,modelo,estilo,passo:c.passo,idioma:c.idioma,peso:c.peso??direcao.peso??.46,imagens:assets,z:c.z||1,x:c.x||0,y:c.y||0};
   valida([opts.z,opts.x,opts.y,opts.peso].every(Number.isFinite)&&opts.peso>=0&&opts.peso<=1&&opts.z>0&&opts.z<=3,'Confira a escala ou o peso do ritmo.');
   rotulo=c.id+' · '+Familias[m.k][0];
   desenhar=(g,j,solo,alpha)=>AtlasMotion.draw(g,m,intervalo[0]+Math.round(j/Math.max(1,n-1)*(intervalo[1]-intervalo[0]-1)),{...opts,somenteFundo:solo,alpha})
  }else{
   const ix=c.cena??(Number(c.id)-116);
   valida(Number.isInteger(ix)&&ix>=0&&ix<B.lista.length,'Confira o código da cena '+(i+1));
   const opt=await B.preparar({estilo,curva,modelo,cena:ix,azul:cor||tintas[ix],duracao:n/fps,titulo,passo:c.passo??1});
   if(c.projeto)opt.projeto=projeto(c.projeto);
   if(ix===2&&i>0&&[119,'119'].includes(cenas[i-1].id)&&c.transicao==='encaixe')opt.vemDeResposta=true;
   if(assets.length){opt.imagem=assets[0];if(assets.length>1)opt.variantes=assets.map(imagem=>({imagem}))}
   rotulo=(116+ix)+' · '+B.lista[ix][1];
   const sel={0:1,2:1,3:1,4:0,13:1,14:2}[ix];
   if(sel!=null)ancora=indices[sel]??indices[0]??null;
   if(ix===4){
    const cv=document.createElement('canvas');cv.width=1920;cv.height=1080;
    const painter=cv.getContext('2d',{willReadFrequently:true});painter.scale(1.5,1.5);
    banco.draw(painter,n/fps*.73,{...opt,transparente:true,aoAmostrar:cores=>{opt.coresFixas=cores}});
   }
   desenhar=(g,j,solo,alpha,foco)=>banco.draw(g,j/fps,{...opt,somenteFundo:solo,transparente:alpha,ancora:foco})
  }
  const inicio=total-over;
  const tipo=c.transicao||'lateral';
  valida(['altura','lateral','encaixe','lente','forma','recolher','fileira'].includes(tipo),'Transição desconhecida.');
  const foco=c.foco??[640,360];
  valida(Array.isArray(foco)&&foco.length===2&&foco.every((p,i)=>Number.isFinite(p)&&p>=0&&p<=[1280,720][i]),'Ponto de foco inválido.');
  shots.push({rotulo,tipo,foco,ancora,indice:i,inicio,quadros:n,entrada:over,fim:inicio+n,eixo:c.eixo===-1?-1:1,desenhar});
  total=inicio+n
 }
 const desenho=(g,q,alpha=false)=>{
  const at=Math.max(0,Math.min(total-1,q));
  const ativos=shots.filter(s=>s.inicio<=at&&s.fim>at);
  const [a,b]=ativos;
  if(!b){a.desenhar(g,at-a.inicio,false,alpha);return}
  const igual=b.tipo==='encaixe'&&a.ancora!=null&&a.ancora===b.ancora;
  const midias=[];
  const camada=s=>({
   fundo:g=>{if(!alpha)s.desenhar(g,at-s.inicio,true,false)},
   frente:g=>s.desenhar(g,at-s.inicio,false,true,igual?ancora=>midias.push(ancora):null)
  });
  const tipo=b.tipo==='encaixe'&&!igual?'altura':b.tipo;
  const u=B.ligar(g,(at-b.inicio)/Math.max(1,b.entrada-1),camada(a),camada(b),{tipo,eixo:b.eixo,foco:b.foco,distancia:1458,arco:21});
  if(igual&&midias.length===2)banco.continuidade(g,midias[0],midias[1],u)
 };
 return {fps,total,shots,desenho}
}
globalThis.MontagemMotion={preparar,fps,conferirTrilha}
})(globalThis.MotionBanco);
