const fs=require('fs'),vm=require('vm')
const read=x=>fs.readFileSync(x+'.js','utf8')
let source=read('curva').replace('export function','function')+'\n'+read('base').split('\n').find(x=>x.startsWith('export const W')).replace('export ','')+'\n'+read('agentes').split('\n').find(x=>x.startsWith('export const bounce')).replace('export ','')+'\n'+read('grafico').split('const rail=')[1].split('export async')[0].replace(/^spline/,'const rail=spline')
let [rail,candle,ss,mix]=vm.runInNewContext(source+'\n;[rail,candle,ss,mix]')
;(async()=>{
const T=await import('../projeto/lib/three.module.min.js')
let data=['quadro,segundo,indice,angulo_lateral,angulo_recuo,focal,x_ponta,y_ponta']
for(let f=313;f<540;f++){
 let [x,y,s,p,t,r]=rail(f),i=Math.min(29,Math.floor((f-231)/7.4)),h=candle(i,f),v=new T.Vector3(h.x-x,y-h.close,12).applyEuler(new T.Euler(t*Math.PI/180,p*Math.PI/180,-r*Math.PI/180,'ZXY')),fl=mix(29,11,ss(433,509,f))*1920/36
 let a=960+v.x*fl/(fl/s-v.z),b=540-v.y*fl/(fl/s-v.z)
 if(f>=470){let k=ss(470,532,f);a=mix(a,960,k);b=mix(b,mix(348,935,ss(474,540,f)),k)}
 if(f%5===0)console.log(f,i,Math.round(a),Math.round(b))
 data.push([f,f/60,i,p,t,fl*36/1920,a,b].join(','))
}
fs.writeFileSync('../controle/trajetoria.csv',data.join('\n'))
})()
