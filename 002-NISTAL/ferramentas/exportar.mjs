// node ferramentas/exportar.mjs L04 oferta.csv 60 1
// Cada execução exporta somente uma cena. Não atravesse o corte com uma interpolação.
import {readFileSync,writeFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('../biblioteca.json',import.meta.url),'utf8'))
const [bloco,arquivo,rate='60',speed='1']=process.argv.slice(2)
const fps=+rate,vel=+speed,s=data.cenas.find(c=>c.id===bloco?.toUpperCase())
if(!s||!arquivo||!(fps>=1&&fps<=240)||!(vel>=.1&&vel<=10))throw Error('Use o ID L01 a L18, arquivo novo, fps e velocidade entre 0.1 e 10')
const am=data.camera.slice(s.b,s.fimB+1)
const intervals=Math.max(1,Math.round((am.length-1)*fps/(30*vel)))
let csv=['quadro_local,tempo_s,B_fracionario,foco_u,pan_graus,tilt_graus,roll_graus,tipo']
for(let i=0;i<=intervals;i++){
 const t=i/intervals*(am.length-1),j=Math.floor(t),q=Math.min(j+1,am.length-1),a=t-j
 let pose=am[j].slice(0,4).map((v,k)=>(v+(am[q][k]-v)*a).toFixed(4))
 csv.push([i,(i/fps).toFixed(6),(t+s.b).toFixed(5),...pose,a<.000001||a>.999999?'amostra':'interpolada'].join(','))
}
writeFileSync(arquivo,csv.join('\n')+'\n',{flag:'wx'})
console.log(bloco,intervals+1,'posições de câmera')
