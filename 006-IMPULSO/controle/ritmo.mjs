import {tempo,frameFor,rail,end} from '../projeto/percurso.js'
import fs from 'node:fs'
const index=[['Piscada',43],['Órbita',101],['Salto',155],['Desintegração',171],['Chegada',191],['Brilho',204],['Ativação',220],['Celular',249],['Giro',289],['Lateral',308],['Expansão',350],['Alta',432],['Contato',605],['Motor',624],['Janela',722],['Passageiro',753],['Olhar',792],['Canal',836],['Inscrito',930],['Botão',956],['Portal',966],['Travessia',975],['Avenida',1002],['Cidade',1045],['Claude',1061],['Higgsfield',1069],['Último prédio',1127],['Entrada',1139],['Anéis',1147],['Esfera',1198],['Monitores',1280],['Estrela',1325]]
let samples=index.map(([nome,base])=>({nome,base,atual:frameFor(base)}))
fs.writeFileSync('controle/amostras.json',JSON.stringify(samples,null,2))
let table=['quadro,segundo,relogio_da_cena,percurso,deslocamento_por_quadro,distancia_ao_aro_inicial,raio_aproximado_px']
let prev=rail(tempo(937))[0],series=[]
for(let f=938;f<1650;f++){
 let t=tempo(f),p=rail(t)[0],d=end-p+10.55
 let row=[f,f/60,t,p,p-prev,d,d>0?960*5.55/d:'']
 table.push(row.join(','))
 if(f>=1276&&f<=1318)series.push(row)
 if(!(p>prev))throw Error('Sem avanço em '+f)
 prev=p
}
fs.writeFileSync('controle/velocidade.csv',table.join('\n'))
console.log('Câmera em avanço, F1276–1318',Math.min(...series.map(r=>r[4])),Math.max(...series.map(r=>r[4])))
console.log(samples.map(x=>x.nome+' '+x.atual).join(', '))
