import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './lib/three.module.min.js'
import {amostragem,distancia,ancorar,percurso} from './qualidade.js'

test('Amostragem alta, simétrica e determinística',()=>{
 for(const [tipo,n] of Object.entries({leitura:5,rapido:7,mergulho:12,macro:15,fecho:16,ponta:20})){
  const a=amostragem(34,tipo)
  assert.equal(a.length,n)
  assert.ok(Math.abs(a.reduce((a,b)=>a+b,0)/n-34)<1e-10)
  assert.deepEqual(a,amostragem(34,tipo))
  assert.deepEqual(amostragem(34,tipo,false),[34])
 }
 assert.throws(()=>amostragem(34,'rascunho'))
})
test('A ponta coincide nas duas lentes mesmo com rotação e câmera deslocada',()=>{
 for(const mm of [33.117,12,114]){
  const cam=new T.PerspectiveCamera(40,16/9,.01,150)
  cam.setFocalLength(mm)
  cam.position.set(2,3,4)
  cam.lookAt(-3,1,-5)
  const z=distancia(6,33.117,mm),pos=ancorar(T,cam,1444,313,1920,1080,z)
  const v=pos.clone().project(cam)
  assert.ok(Math.abs(960*(v.x+1)-1444)<1e-6)
  assert.ok(Math.abs(540*(1-v.y)-313)<1e-6)
  assert.ok(Math.abs(pos.applyMatrix4(cam.matrixWorldInverse).z+z)<1e-6)
 }
})
test('Remapeamento da curva em pixels',()=>{
 const p=percurso(t=>[540*t*t,720*t*t])
 for(let i=0;i<=10;i++) assert.ok(Math.abs(Math.hypot(...p(i/10))-90*i)<.004)
 assert.throws(()=>percurso(t=>[0,0]))
})
