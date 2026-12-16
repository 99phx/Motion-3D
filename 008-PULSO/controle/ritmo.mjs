import {edit,at} from '../projeto/ritmo.js'
import fs from 'node:fs'
const table=['quadro,tempo_s,gesto_007,avanco']
for(let i=0;i<2010;i++){
 const before=edit(i-1),current=edit(i)
 if(!(current>before))throw Error('Avanço interrompido no quadro '+i)
 table.push([i,(i/60).toFixed(6),current.toFixed(4),(current-before).toFixed(5)].join(','))
}
fs.writeFileSync('controle/tempo.csv',table.join('\n'))
fs.writeFileSync('controle/de-para.json',JSON.stringify(Array.from({length:2010},(_,i)=>at(i))))
