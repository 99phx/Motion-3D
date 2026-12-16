from pathlib import Path
exec(Path('../controle/tempo.py').read_text().split("p=Path('filme.js')")[0])
p=Path("agentes.js");s="import {launch} from './partida.js'\n"+p.read_text()
s=s[:s.index("const fall=")]+'''const fall=spline([[-15,-340,257,139,-12,16,-18],[0,-201,439,279,-9,8,17],[8,-113,503,419,-9,-11,11],[17,5,732,532,7,-12,0],[24,68,1087,535,4,-5,-5],[29,47,1289,526,4,5,-3],[33,18,1149,551,3,-1,-4],[42,-43,746,591,-7,3,-9],[50,-39,772,568,-8,4,-6],[58,-13,1045,505,-7,0,2],[64,4,1137,483,-3,-2,6],[74,17,975,412,7,5,4],[90,12,1008,373,6,3,-5],[109,-10,1017,357,-2,6,3],[121,-25,987,363,-10,-5,-4],[133,-202,1068,307,9,4,4],[146,-788,1225,207,16,0,11],[174,-1564,1574,120,54,-17,26]])
'''+s[s.index('export function elenco'):]
s=s[:s.index(" const travel=")]+''' const entrance=launch(sc)
 const travel=spline([[101,224,1315,157,-14,4,-12],[116,195,1050,197,2,3,1],[125,282,791,251,15,-7,14],[136,181,786,329,18,-7,15],[143,169,936,318,20,4,-5],[148,191,958,307,24,2,-11],[156,347,806,315,29,-2,-21],[163,617,879,352,-3,1,3],[171,825,974,343,-9,3,10],[189,725,974,267,-6,4,11]])
'''+s[s.index(' function draw'):]
s=s[:s.index('    if(i===6)')]+'''    // A abertura no grupo prepara o salto do agente ciano.
    if(i===2){u-=101*(ss(108,128,f)-ss(143,163,f));l-=118*(ss(107,125,f)-ss(143,155,f))}
    if(i===6){l+=67*ss(109,130,f)}
'''+s[s.index('    let z=-fl/300'):]
s=s.replace('  parent.visible=true','  parent.visible=true\n  entrance(c,f,fl)').replace('ss(23,28.4,f)-ss(28.4,34.8,f)','ss(24,29.7,f)-ss(29.7,37,f)').replace('ss(57,60,f)-ss(60,64,f)','ss(58,63,f)-ss(63,69,f)').replace('ss(29,35,f)-ss(35,43,f)','ss(30,38,f)-ss(38,47,f)').replace('1-.39*squish+.2*launch-.16*rem','1-.343*squish+.168*launch-.112*rem').replace('1+.31*squish-.103*launch+.13*rem','1+.263*squish-.078*launch+.089*rem').replace('ss(22,27,f)*(1-ss(36,44,f))','ss(22,28,f)*(1-ss(34,42,f))')
s=s.replace('f-54-(i-1)*3.8','f-55-(i-1)*3.04').replace('k=clamp(bounce(a,.23,.131)','k=clamp(bounce(a,.204,.128)').replace('ang=(i-1)*TAU/6+.043','ang=Math.PI+(i-1)*TAU/6+.039').replace('size=197*scale','size=191*scale').replace('x+Math.cos(ang)*rad','x+Math.cos(ang)*rad').replace('ss(139,166,f)','ss(123,147,f)').replace('if(i===1&&f>=114)','if(i===1&&f>=107)').replace('ss(114,135,f)','ss(107,124,f)').replace('b.o.visible=f<196','b.o.visible=f<187').replace('b.decay.value=(f-160)/34','b.decay.value=(f-167)/18').replace('ss(116,134,f)','ss(107,121,f)').replace('ss(128,151,f)','ss(111,133,f)').replace('ss(122,157,f)','ss(115,143,f)')
s=s.replace('  let leader=bots[0];pose','''  let leader=bots[0];pose''')
s=s.replace(' return {draw,agent:bots[1]', ''' // Até F163 a face e o vidro estão separados. Depois do toque a pose
 // segue a tela, inclusive quando ela recua e o brilho se dispersa.
 function touch(f,cell,fl){
   if(f<126||f>204)return
   const b=bots[1],o=b.o,[px,py,size]=travel(f)
   let wind=ss(130,143,f)-ss(143,151,f),dart=ss(146,158,f)-ss(158,164,f)
   let squash=ss(163,166.8,f)-ss(166.8,175,f),spread=ss(167,171,f)-ss(171,185,f)
   let bind=ss(148,163,f),lock=ss(158,163,f)
   const r=524-53*ss(173,189,f)
   let nx=1+.11*wind+.19*dart-.33*squash+.44*spread
   let ny=1-.14*wind-.135*dart+.35*squash+.076*spread
   let nz=1-.83*squash-.63*spread
   nz=Math.max(.086,nz)
   const tip=cell.localToWorld(v(0,106,.5*r*nz+2.1))
   let depth=mix(fl/size,-tip.z,bind)
   let x=mix(px,540+tip.x*fl/-tip.z,lock),y=mix(py,960-tip.y*fl/-tip.z,lock)
   o.position.set((x-540)*depth/fl,(960-y)*depth/fl,-depth)
   let sc=mix(size*depth/fl,r,bind)
   o.scale.set(nx*sc,ny*sc,nz*sc)
   o.quaternion.slerp(cell.quaternion,ss(155,164,f))
   const engage=ss(151,163,f)
   b.body.position.multiplyScalar(1-engage)
   b.body.scale.lerp(v(1,1,1),engage)
   for(let k of ['x','y','z'])b.body.rotation[k]*=1-engage
   const d=b.body.children[0].material.uniforms
   d.surprise.value=ss(144,152,f)-ss(161,165,f)
   d.mood.value*=1-ss(141,151,f)
   let blink=ss(161,165,f)-ss(168,174,f)
   if(f>=157)d.blink.value.set(blink,blink)
 }
 return {draw,touch,agent:bots[1]''')
p.write_text(s)
p=Path('abertura.js');s=p.read_text()
s=s[:s.index('const path=')]+'''const path=spline([[92,2260,1640,430,-32,16,-16],[114,1620,1101,495,-32,12,-16],[127,1097,956,542,-33,8,-11],[141,841,976,568,-27,7,-7],[154,751,992,620,-23,3,-4],[164,680,980,661,-21,1,-3],[176,591,971,678,-16,-2,1],[191,514,967,722,-11,-5,-2],[209,527,961,722,-8,-4,1],[225,546,987,774,-15,-6,4],[241,579,1030,837,-28,-10,6],[260,704,1082,1018,-44,-14,10],[275,822,1102,1251,-49,-19,12],[289,857,1137,1664,-47,-21,12],[307,989,1166,2288,-48,-24,7],[337,1316,1172,3487,-51,-31,1]])
'''+s[s.index('function app'):]
s=s.replace('if(reveal<1)ignition(c,f)','if(reveal<1)ignition(c,f)').replace('cell.visible=f>121','cell.visible=f>108').replace('let u=path(f)','''let u=path(f)
   const dt=Math.max(0,f-163)
   const kick=ss(0,5,dt)*Math.exp(-dt*.103)*Math.cos((dt-4)*.195)
   u[0]+=88*kick;u[1]+=54*kick;u[2]-=64*kick;u[3]-=15*kick;u[4]+=8*kick;u[5]+=4*kick''').replace('plot.place(f,fl,u,ss(245,309,f),c)','plot.place(f,fl,u,ss(245,309,f),c)\n   cast.touch(f,cell,fl)').replace('ss(164,183,f)','ss(156,165,f)').replace('mix(43,29,ss(211,332,f))','mix(48,33,ss(224,332,f))')
p.write_text(s)
change('mascote.js',[('float x=(10.-id.x)*.033+seed*.306;', 'float x=.68*(1.-min(length(id)*.1,1.))+.31*seed;')])
