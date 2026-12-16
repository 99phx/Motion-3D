'use strict';
// Inspeção de continuidade a 112 × 63. A triagem automática não substitui a revisão visual.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
function amostrar([area,n,skip]){
 const banco=area==='banco',lista=banco?MotionBanco.lista:all.slice(n*50,(n+1)*50);
 const WIDTH=112,HEIGHT=63,canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});const escala=WIDTH/1280;
 let resultado=[],invalidos=0,desenhos=0,fora=0;
 for(const name of ['shadowBlur','shadowOffsetX','shadowOffsetY']){
  const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,name);Object.defineProperty(ctx,name,{get(){return d.get.call(this)/escala},set(z){return d.set.call(this,z*escala)}})
 }
 const orig=ctx.fillText;ctx.fillText=function(t,x,y,...args){
  const pt=new DOMPoint(x,y).matrixTransform(this.getTransform());
  if(t!=null&&['undefined','NaN','Infinity','null'].includes(String(t)))invalidos++;
  if(!Number.isFinite(pt.x+pt.y))invalidos++;
  if(pt.x<0||pt.x>WIDTH||pt.y<0||pt.y>HEIGHT)fora++;
  desenhos++;orig.call(this,t,x,y,...args)
 };
 for(let [idx,m] of lista.entries()){
  const id=banco?String(116+idx):m.id,k=banco?m[0]:m.k,tot=banco?125:m.b-m.a;
  if(banco)troca(idx);
  const opt=banco?opts():{},prev=new Uint8Array(WIDTH*HEIGHT*3);
  let dif=[],last=0,still=0,endstill=0,maxstill=0,flat=0,score=0;
  invalidos=0;desenhos=0;fora=0;
  for(let j=0;j<tot;j+=skip){
   ctx.setTransform(escala,0,0,escala,0,0);ctx.clearRect(0,0,1280,720);ctx.save();
   if(banco)CENAS.continuidade.draw(ctx,j/25,opt);else AtlasMotion.draw(ctx,m,j,{});
   ctx.restore();
   let qtd=0,sum=0,lo=255,hi=0,miss=0;
   const px=ctx.getImageData(0,0,WIDTH,HEIGHT).data;
   for(let i=0,h=0;i<px.length;i+=4){
    if(px[i+3]<235)miss++;
    lo=Math.min(lo,px[i+1]);hi=Math.max(hi,px[i+1]);
    for(let w=0;w<3;w++,h++){
     let v=px[i+w],a=Math.abs(prev[h]-v);sum+=a;if(a>44)qtd++;prev[h]=v;
    }
   }
   if(miss>100)invalidos++;
   if(hi-lo<10)flat++;
   if(j===0)continue;
   const delta=Math.round(100*sum/prev.length)/100;
   dif.push(delta);if(delta<.07)still++;else{maxstill=Math.max(still,maxstill);still=0}
   score+=delta;
  }
  const max=Math.max(...dif,0),peak=(dif.indexOf(max)+1)*skip;
  const glitches=dif.map((x,j)=>[j+1,x]).filter(([j,x])=>j>1&&j<dif.length-1&&x>10&&x>3.2*Math.max(1,dif[j-2],dif[j])&&!(m.cortes||[]).some(c=>Math.abs(c-skip*j)<=2));
  resultado.push({id,k,tot,samples:dif.length+1,flat,invalidos,desenhos,fora,media:Math.round(100*score/(dif.length||1))/100,max,peak,maxstill,endstill:still,glitches,dif})
 }
 return resultado

}
async function conferir(destino){
 const nav=await chromium.launch(),rows=[];
 try{
  for(const area of ['banco','acervo']){
   const pendentes=Array.from({length:area==='banco'?1:21},(_,i)=>i);
   const verificar=async()=>{
    const p=await nav.newPage({reducedMotion:'reduce'});
    let erro;p.on('pageerror',e=>erro=e);
    await p.goto(pathToFileURL(path.join(__dirname,area,'index.html')).href);
    await p.evaluate(()=>document.fonts.ready);
    while(pendentes.length){
     const n=pendentes.shift();
     rows.push(...await p.evaluate(amostrar,[area,n,1]));
     if(erro)throw erro
    }
    await p.close()
   };
   await Promise.all(Array.from({length:area==='banco'?1:3},verificar))
  }
 }finally{await nav.close()}
 rows.sort((a,b)=>a.id.localeCompare(b.id));
 const resumo={largura:112,altura:63,itens:rows.length,quadros:rows.reduce((v,o)=>v+o.samples,0),
  invalidos:rows.filter(o=>o.invalidos).map(o=>o.id),revisar:rows.filter(o=>o.glitches.length).map(o=>o.id)};
 fs.mkdirSync(path.dirname(destino),{recursive:true});fs.writeFileSync(destino,JSON.stringify({resumo,rows}));console.log(resumo,destino);
 if(rows.length!==1025||resumo.invalidos.length)throw Error('Confira as medições e os IDs da galeria.')
}
if(require.main===module)conferir(path.join(__dirname,'saida','revisao-'+Date.now()+'.json')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports=conferir;
