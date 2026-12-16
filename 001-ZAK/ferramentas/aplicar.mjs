import {readFileSync,writeFileSync} from 'node:fs';
import {caminho,dimensao} from './curvas.mjs'
const lib=JSON.parse(readFileSync(new URL('../biblioteca.json',import.meta.url)));
const [id,Hz,start,end,output,fcount,arc='1']=process.argv.slice(2);
const c=lib.curvas.find(x=>x.id===id),fps=Number(Hz);
if(!c||!output||!(fps>=1&&fps<=240))throw Error('Exemplo: node ferramentas/aplicar.mjs valor 60 480,200 470,780 curva.csv');
const N=fcount?+fcount:Math.max(1,Math.round((c.fim-c.inicio)*fps/60));
const from=start.split(',').map(Number),to=end.split(',').map(Number);
if(!Number.isInteger(N)||N<1||N>60000||from.length!==to.length||![1,2].includes(from.length)||![...from,...to,+arc].every(Number.isFinite))throw Error('Verifique os pontos, intervalos e curvatura');
const rows=[from.length===1?'f,t_s,largura_px':'f,t_s,cx_px,cy_px'];
for(let i=0;i<=N;i++){
 const v=from.length===1?[dimensao(c,i/N,from[0],to[0])]:caminho(c,i/N,from,to,+arc);
 rows.push([i,(i/fps).toFixed(6),...v.map(x=>x.toFixed(3))].join(','))
}
writeFileSync(output,rows.join('\n')+'\n',{flag:'wx'});
