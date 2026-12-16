const fs=require('fs'),vm=require('vm')
const read=x=>fs.readFileSync('projeto/'+x,'utf8')
let source=read('curva.js').replace('export function','function')+'\n'+read('grafico.js').split('\n').find(x=>x.startsWith('const travel='))
let travel=vm.runInNewContext(source+'\ntravel')
let min=0,peak=0
const r=['quadro,segundo,rotacao_x_graus,rotacao_y_graus,rotacao_z_graus,focal_mm']
for(let f=303;f<696;f++){
 const t=Math.max(0,Math.min(1,(f-368)/63)),mm=40-29*t*t*(3-2*t)
 let [x,y,s,p,a,b]=travel(f)
 if(f<462&&a<min){min=a;peak=f}
 r.push([f,(f/60).toFixed(5),...(f<462?[a,p,-b].map(x=>x.toFixed(3)):['','','']),mm.toFixed(3)].join(','))
}
console.log(peak,min);fs.writeFileSync('controle/angulo.csv',r.join('\n')+'\n')
