from pathlib import Path
s=Path('../controle/cabine1.js').read_text()
s=s.replace('1.48,.38,2.1,-.105,.249,-.05,24','1.48,.38,2.1,-.105,.308,-.05,23').replace('1.27,.45,1.91,-.098,.282,-.08,28','1.27,.45,1.91,-.098,.365,-.08,25').replace('1.09,.463,1.89,-.068,.3,-.079,30','1.09,.463,1.89,-.068,.351,-.079,27.8').replace('.833,.488,1.93,-.05,.31,-.075,31','1.01,.488,1.93,-.04,.344,-.075,28.7').replace('.57,.512,1.82,-.037,.306,-.043,31.5','.71,.512,1.82,-.037,.34,-.043,29.5').replace('.29,.587,1.685,.048,.263,.04,31.4','.34,.587,1.685,.048,.263,.04,29.6')
s=s.replace('function traveller(sc){','''function surface(r,table,m){
 // [altura, raio x, raio z, deslocamento z, deslocamento x]
 let A=new T.CatmullRomCurve3(table.map(([y,x,z])=>v(x,y,z))),B=new T.CatmullRomCurve3(table.map(([y,,_,z,x=0])=>v(x,y,z))),g=new T.BufferGeometry(),vs=[],idx=[],col=[]
 for(let i=0;i<=60;i++){
   let a=A.getPoint(i/60),p=B.getPoint(i/60)
   for(let j=0;j<=80;j++){
    let t=TAU*j/80,k=i*81+j
    let u=a.x*Math.sin(t)+p.x,z=a.z*Math.cos(t)+p.z
    vs.push(u,a.y,z)
    const face=m===skin2
    let ambient=face?.75+.25*Math.cos((i/60-.48)*4)-.13*ss(.05,.19,a.y):.91+.075*Math.sin(t*4+.3)
    let cheek=face?.18*Math.exp(-(((Math.abs(u)-.124)**2+(a.y+.082)**2)/.00245))*ss(.06,.2,z):0
    col.push(ambient+cheek,.99*ambient-.38*cheek,ambient-.42*cheek)
    if(i&&j)idx.push(k-82,k-81,k,k-82,k,k-1)
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 let mm=m.clone();mm.vertexColors=true;mm.side=T.DoubleSide
 return mesh(r,g,mm)
}
function traveller(sc){''')
s=s.replace(''' ell(person,[.064,-.045,0],[.291,.445,.354],knit,[0,0,-.088])
 ell(person,[.115,-.226,.01],[.304,.245,.313],knit)''',''' surface(person,[[-.42,.03,.03,0,.106],[-.394,.226,.28,0,.115],[-.354,.29,.324,0,.113],[-.282,.31,.335,0,.119],[-.151,.285,.332,0,.105],[.055,.272,.347,0,.078],[.176,.25,.345,0,.049],[.264,.189,.259,0,.028],[.318,.095,.132,0,.022],[.326,.008,.01,0,0]],knit)
 for(let sign of [-1,1]){
   const cord=mat(0xd8bc93),zip=mat(0x4e2e22)
   tube(person,[[.238,.255,.097*sign],[.31,.156,.11*sign],[.345,.05,.11*sign],[.38,-.02,.084*sign]],.0085,cord)
   between(person,[.38,-.02,.084*sign],[.383,-.056,.08*sign],.0103,zip)
 }''')
s=s.replace(''' ell(person,[0,.274,0],[.284,.12,.3],hem)
 ell(person,[-.044,.306,.006],[.25,.117,.324],knit)''',''' ell(person,[-.09,.278,.006],[.218,.132,.315],knit)
 let hood=[]
 for(let i=0;i<=18;i++){let t=i*TAU/18;hood.push([.23*Math.cos(t),.291-.043*Math.cos(t),.261*Math.sin(t)])}
 tube(person,hood,.066,hem)''')
a=s.index(' ell(h,[0,.016,0]');b=s.index(' const eyes=[]')
s=s[:a]+''' surface(h,[[-.274,.002,.01,.103],[-.258,.098,.128,.101],[-.218,.156,.166,.081],[-.157,.198,.205,.049],[-.086,.227,.223,.028],[-.023,.236,.23,.008],[.054,.24,.224,.004],[.167,.229,.21,-.01],[.219,.176,.16,0],[.28,.008,.008,0]],skin2)
''' +s[b:]
s=s.replace('-.024,.216','-.024,.22').replace('s*.046,.047,.226','s*.051,.046,.228').replace('s*.098,.062,.21','s*.098,.063,.212').replace('s*.148,.043,.178','s*.15,.043,.184').replace("]],.013,hair)","]],.011,hair)").replace('-.078,.269],[.048,.035,.043','-.073,.258],[.044,.035,.038').replace('-.098,.288','-.094,.278')
s=s.replace('-.148,.239','-.14,.245').replace('-.158,.253','-.157,.258').replace('-.158,.254','-.157,.258').replace('-.148,.24','-.14,.245')
s=s.replace("let h=group(person,.075,.638,.016)","let h=group(person,.046,.657,.016);h.scale.setScalar(.949)").replace('h.position.y=.636','h.position.y=.665').replace('1.1+.11*k','1.19+.1*k').replace('-.033','-.033')
s=s.replace('let k=ss(718,767,f);h.rotation.set(.46+.122*k','let k=ss(718,767,f);h.rotation.set(.472+.08*k')
s=s.replace('for(let i=0;i<28;i++)','for(let i=0;i<24;i++)').replace('.079+rand(i*9)*.045,.079,.123','.079+rand(i*9)*.045,.065,.118').replace('i%6?hair:brown','hair')
s=s.replace('let band=', 'let band=').replace(" [s*.101,-.091,-.041]", " [s*.124,-.091,-.066]")
s=s.replace('ell(p,[s*.101,-.091,-.041],[.059,.097,.05]','ell(p,[s*.129,-.106,-.061],[.053,.093,.044]').replace('-.03:.014','-.034:.01')
s=s.replace('[-.114,-.048,.02]', '[-.116,-.039,.02]').replace('[-.115,-.046,.039]', '[-.116,-.036,.039]')
s=s.replace('let thumb=group(p,.139,-.133,.009)','''for(let side of [-1,1]){
    between(p,[side*.145,-.138,-.044],[side*.14,-.107,-.004],.032,skin2)
    ell(p,[side*.149,-.112,-.023],[.033,.052,.042],skin2)
  }
 let thumb=group(p,.139,-.133,.009)''')
s=s.replace(" between(sc,wr,[.336,-.1,.148+side*.137],.068,skin2)","")
s=s.replace(" return f=>{\n   let k=ss(718",""" let wrist=[-1,1].map(s=>between(sc,[0,0,0],[0,.077,0],.061,skin2))
 return (f,held)=>{
   for(let i=0;i<2;i++){
    let side=i*2-1,A=v(.265,-.15,.155+side*.142),B=held.localToWorld(v(side*.124,-.128,-.068)),U=B.clone().sub(A)
    wrist[i].position.copy(A.lerp(B,.5));wrist[i].scale.y=U.length()/.077;wrist[i].quaternion.setFromUnitVectors(v(0,1,0),U.normalize())
   }
   let k=ss(718""").replace('channel.draw(f);move(f);hand(f)','channel.draw(f);hand(f)').replace('  let [px,py,pz','  move(f,held)\n  let [px,py,pz')
s=s.replace(" const move=traveller(sc)"," const move=traveller(sc)").replace('let move=traveller(sc)','''let move=traveller(sc)
 const weave=ctx(256,256)
 for(let i=0;i<256;i++)for(let j=0;j<256;j++){
  let point=Math.round(225+12*Math.sin(i*1.571+.85*Math.cos(j*1.571))+13*rand(i+257*j));weave.fillStyle='rgb('+point+','+point+','+point+')';weave.fillRect(i,j,1,1)
 }
 let noise=tex(weave);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(4,3)
 for(let m of [linen,knit,vinyl,hem]){
   m.map=noise;m.needsUpdate=true
 }''')
s=s.replace("sun(sc,0xffdeb3,1.98,1.8,3,-1);sun(sc,0xc4d9ff,.93,3,.7,4);sun(sc,0xb1d9ff,1.78,-4,1,-3)","""let key=sun(sc,0xffe8c7,2.36,2,2.2,-1.2)
 sun(sc,0xc4d9ff,.94,3,.7,4);sun(sc,0xb1d9ff,2.34,-4,1,-3)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.1,right:1.1,top:1.1,bottom:-1.1,near:.01,far:6.2});key.shadow.bias=-.00055;key.shadow.normalBias=.003;key.shadow.radius=4
 rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFShadowMap""")
s=s.replace(' const hand=grip(held)',''' const hand=grip(held)
 sc.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})''')
s=s.replace(' .183*',' .183*').replace("700,959,'#fff1d4',.183", "770,801,'#ffedcc',.32")
s=s.replace('let rise=ss(711,799,f)','let rise=ss(711,799,f)').replace('.081+.071*rise','.101+.058*rise')
Path('cabine.js').write_text(s)
