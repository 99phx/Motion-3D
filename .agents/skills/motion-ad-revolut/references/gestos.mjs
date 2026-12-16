// Catálogo somente de leitura. Um registro por relação visual comprovada.
import {readdirSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function carregar(pasta=new URL('./gestos/',import.meta.url)){
 const registros=readdirSync(pasta).filter(x=>x.endsWith('.json')).sort().map(arquivo=>{
  const doc=JSON.parse(readFileSync(new URL(arquivo,pasta),'utf8'))
  if(arquivo!==doc.id+'.json')throw Error('Identificador e nome divergem em '+arquivo)
  return doc
 })
 return validar(registros)
}
export function validar(registros){
 const ids=new Set(),origens=new Set(),hashes=new Set()
 for(const d of registros){
  function ok(v,msg){if(!v)throw Error((d.id??'?')+' · '+msg)}
  const txt=t=>typeof t==='string'&&t.trim().length>0
  ok(/^[a-z][a-z0-9-]+$/.test(d.id)&&!ids.has(d.id),'identificação repetida ou ausente')
  ids.add(d.id)
  for(const k of ['nome','quando','recusar','ancora','observado','evitar'])ok(txt(d[k]),'faltou '+k)
  for(const k of ['construcao','transpor'])ok(Array.isArray(d[k])&&new Set(d[k]).size>=(k==='construcao'?3:2)&&d[k].every(txt),'rever '+k)
  const f=d.fonte
  ok(f&&txt(f.publicacao)&&txt(f.obra)&&Number.isSafeInteger(f.quadros)&&f.quadros>0&&Number.isFinite(f.fps)&&f.fps>0,'fonte incompleta')
  const u=new URL(f.url)
  ok(u.protocol==='https:'&&!u.search&&!u.hash,'usar URL canônica HTTPS')
  ok(!origens.has(u.href)&&!hashes.has(f.sha256),'fonte repetida')
  origens.add(u.href)
  ok(/^[a-f0-9]{64}$/.test(f.sha256),'assinatura do arquivo')
  hashes.add(f.sha256)
  function cronologia(a){
   let ult=-1,s=-1
   ok(Array.isArray(a)&&a.length>=3,'mínimo de três marcos')
   for(const [q,t,v] of a){
    ok(Number.isSafeInteger(q)&&q>ult&&q<f.quadros&&Number.isFinite(t)&&t>s&&t>=0,'cronologia incorreta')
    ok(Number.isFinite(v)||txt(v),'valor ausente')
    if(!f.variavel)ok(Math.abs(q/f.fps-t)<0.001,'tempo incompatível com os quadros')
    ult=q;s=t
   }
  }
  cronologia(d.pontos.map(p=>[p.q,p.s,p.observacao]))
  ok(d.medidas.length>=1,'falta medição')
  for(const m of d.medidas){
   ok([m.titulo,m.limite,m.funcao,m.unidade].every(txt),'medida sem contexto')
   cronologia(m.marcos)
   ok(m.marcos.every(v=>Number.isFinite(v[2])),'medida sem valor numérico')
  }
 }
 return registros
}
export function descrever(d){
 return [d.nome+' · '+d.fonte.obra+' · '+d.fonte.url,'Usar quando · '+d.quando,'Descartar se · '+d.recusar,'Preservar · '+d.ancora,'Observação · '+d.observado,...d.medidas.flatMap(m=>[m.titulo+' · '+m.unidade,m.marcos.map(([q,t,v])=>'q'+q+' ('+t.toFixed(3)+'s) '+v).join(' → '),m.limite,m.funcao]),'Construção proposta',...d.construcao.map((x,i)=>(i+1)+'. '+x),'Evitar · '+d.evitar,'Outras matérias possíveis',...d.transpor].join('\n')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const all=carregar(),id=process.argv[2]
 if(!id)console.log(all.map(d=>d.id+' · '+d.quando+'\n  Recusar se · '+d.recusar).join('\n\n'))
 else if(id==='--json')console.log(JSON.stringify(all))
 else{
  const ficha=all.find(d=>d.id===id)
  if(!ficha){console.error('Sem ficha correspondente. Use o gesto real ou crie uma solução específica.');process.exitCode=2}
  else console.log(descrever(ficha))
 }
}
