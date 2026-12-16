import test from 'node:test'
import assert from 'node:assert/strict'
import {medirGesto as f,movimentos} from './tempo-clean.mjs'
import {carregar} from './gestos.mjs'
const fichas=carregar()
for(const [id,m] of Object.entries(movimentos))test(id+' · origem, amostras, derivada e limites locais',()=>{
 const g=fichas.find(d=>d.id===m.gesto)
 assert.ok(g?.medidas[m.medida])
 assert.equal(g.fonte.fps,m.fps)
 const a=m.amostras,q0=a[0][0],t=q=>(q-q0)/m.fps
 const val=q=>f(id,t(q),0,undefined,m.base,m.alvo)
 for(let i=0;i<a.length;i++){
   const [q,y]=a[i]
   assert.ok(Math.abs(val(q).posicao-y)<1e-8)
   if(i>0&&i<a.length-1){
     const s1=val(q-1e-7).velocidade,s2=val(q+1e-7).velocidade
     assert.ok(Math.abs(s1-s2)<.002)
   }
   if(!i)continue
   const [q1,y1]=a[i-1];assert.ok(q1<q)
   for(let j=0;j<=96;j++){
    const v=val(q1+j*(q-q1)/96).posicao
    assert.ok(v>=Math.min(y1,y)-1e-8&&v<=Math.max(y1,y)+1e-8)
   }
 }
 assert.equal(f(id,-1).velocidade,0)
 const a1=f(id,.17,0,.5),a2=f(id,1.34,1,1)
 assert.ok(Math.abs(a1.velocidade-2*a2.velocidade)<1e-8)
})
test('retorno, recuo e contexto conservam a direção',()=>{
 assert.ok(f('borda',16/30).posicao>1)
 assert.ok(f('impulso',9/30).posicao<0)
 assert.ok(f('opcoes',.95).posicao<.15)
 assert.throws(()=>f('nao-existe',0))
 assert.throws(()=>f('face',0,0,0))
})
