const fs=require('fs'),vm=require('vm')
const pars=['movimento.js','palco.js','percurso.js'].map(a=>fs.readFileSync(a,'utf8')).join('\n')
const mock=`
const badge={id:'marca'},cards=Array.from({length:5},(_,i)=>({id:'passe'+i})),device={id:'telefone'},selected={id:'embarque'}
const rays=[]
for(let f=0;f<228;f++){
 const v=scene(f)
 for(let o of v.objects){
 const proj=p=>{let r=turn(p,o.angle),[x,y,z]=turn(o.pos.map((c,i)=>c+r[i]),v.cam,true);return [960+x*v.lens/(v.dist-z),540+y*v.lens/(v.dist-z),v.dist-z]}
 const [w,h]=o.id==='marca'?[148,148]:o.id==='telefone'?[457,950]:o.id==='embarque'?[388,99]:[409,250]
 const pts=[[-w,-h,0],[w,-h,0],[w,h,0],[-w,h,0]].map(proj),x=pts.map(p=>p[0]),y=pts.map(p=>p[1])
 rays.push([f,o.id,...proj([0,0,0]),Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y),...o.angle,...v.cam,v.dist])
 }
}
rays`
const r=vm.runInNewContext(pars+mock)
fs.writeFileSync('../analise/projecao.csv','F,peca,cx,cy,profundidade,x0,x1,y0,y1,objY,objX,objZ,pan,tilt,roll,distancia\n'+r.map(row=>row.map(x=>typeof x==='string'?x:+x.toFixed(3)).join(',')).join('\n'))
for(let row of r)if([0,8,14,27,46,53,61,78,90,100,112,115,116,125,137,154,160,167,177,191,205,218,227].includes(row[0])&& !['passe1','passe2'].includes(row[1])) console.log(row.slice(0,9).map(a=>typeof a==='number'?Math.round(a):a).join(' '))
