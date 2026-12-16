import {test} from 'node:test'
import assert from 'node:assert/strict'
import {perfis,avaliar,trecho,ligar,amostrar} from './fluidez.mjs'
const perto=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' ≠ '+b)
for (const [id,c] of Object.entries(perfis)){
 test(id+' · tempo, continuidade e velocidade',()=>{
  const n=c.q1-c.q0
  assert.equal(c.progresso.length,n+1)
  perto(c.duracao,n/c.fps)
  perto(avaliar(id,0).posicao,0);perto(avaliar(id,1).posicao,1)
  for(let j=0;j<=n;j++)perto(avaliar(id,j/n).posicao,c.progresso[j])
  for(let j=1;j<n;j++)perto(avaliar(id,j/n-1e-9).velocidade,avaliar(id,j/n+1e-9).velocidade,1e-5)
  for(let k=0;k<1001;k++){const a=avaliar(id,k/1000);assert(a.velocidade>=-1e-8&&a.posicao>=-1e-8&&a.posicao<=1.000001)}
  for(let fps of [23.976,24,25,30,50,60]){
   const a=amostrar(id,fps);perto(a.at(-1).posicao,1);assert.ok(Math.abs(a.at(-1).t-c.duracao)<=.50001/fps)
  }
 })
}
test('giro · 40 intervalos passam a 80 sem repetir posição',()=>{
 const y=amostrar('giro',50)
 assert.equal(y.length,81)
 for (let i=0;i<81;i++) {if (i%2===0)perto(y[i].posicao,perfis.giro.progresso[i/2]);if(i>0)assert(y[i].posicao>y[i-1].posicao)}
 const pico=y.reduce((a,b)=>a.velocidade>b.velocidade?a:b)
 assert.ok(pico.q>=49&&pico.q<=53)
})
test('ligação com velocidade herdada, inclusive no sentido inverso',()=>{
 for(const sign of [-1,1]){
  const a=trecho('chegada',.5,.5,1,sign*50,sign*66)
  const b=ligar(.5-1e-7,0,.5,0,sign*50,sign*8,a.velocidade)
  perto((a.posicao-b)/1e-7,a.velocidade,.0003)
  perto(trecho('aro',.5,0,1,0,sign*42).velocidade,sign*42)
 }
})
test('bloqueia duração zero e chaves ausentes',()=>{
 assert.throws(()=>trecho('aro',.5,1,1))
 assert.throws(()=>avaliar('nada',0))
})

