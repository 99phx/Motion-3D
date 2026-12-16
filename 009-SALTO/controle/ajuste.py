from pathlib import Path
def change(name,pairs):
 p=Path(name);s=p.read_text()
 for a,b in pairs:
  assert a in s,(name,a)
  s=s.replace(a,b)
 p.write_text(s)
change('agentes.js',[
 ("const px=a+side*","const aside=ss(1,23,t)\n     const px=a-(j===1?151*aside:0)+side*"),
 ("const py=b+29","const py=b+(j===2?249*ss(27,47,t):0)+29"),
 ("[32,343,714,497,12,-3,14]","[32,353,679,475,12,-3,14]"),
 ("[47,221,701,402,21,6,7],[57,223,737,355,24,6,-3]","[47,241,684,399,21,6,7],[57,213,727,355,24,6,-3]"),
 ("[155,1001,182,-1]","[155,1025,178,-1]"),
 ("[909,975,216,1]","[888,975,206,1]")])
change('filme.js',[("||i===3&&/[24]/.test(args.get('only'))","||i===3&&/[24]/.test(args.get('only'))||i===1&&args.get('only').includes('0')"),
 ("324/254:u)","324/254:u,id===0?func[1]:false)")])
change('abertura.js',[('return (c,f)=>{','return (c,f,exterior)=>{'),
 ('   plot.place(f,fl,u,ss(245,309,f),c)','''   if(f>457&&exterior)exterior(c,462+(f-540)*234/196,true)
   plot.place(f,fl,u,ss(245,309,f),c)''')])
p=Path('grafico.js')
s=Path('../../007-ORBITA/projeto/grafico.js').read_text()
s="import {edges} from './ceu.js'\n"+s
s=s.replace('const cloud=await Promise.all([0,1,2]', 'const cloud=await Promise.all([0,1,2,3,4,5]')
s=s.replace('ss(467,504,f)*421','ss(464,504,f)*421')
s=s.replace('let wick=13+rand(i)*23','let wick=mix(13+rand(i)*23,9.8,i===29?ss(481,529,f):0)')
s=s.replace('  gl_FragColor=vec4(ink,alpha);','''  float skyY=gl_FragCoord.y/1920.;
  float k=clamp((f-459.)/45.,0.,1.);
  float sweep=smoothstep(.03,.98,1.76*k-.73*(1.-skyY)+.055*sin(gl_FragCoord.x*.006+1.9*skyY)*k*(1.-k));
  gl_FragColor=vec4(ink+vec3(.0,.022,.19)*sin(3.14159*sweep),alpha*(1.-sweep));''')
a=s.index('   let k=ss(470,532,f)')
b=s.index('  const extend',a)
s=s[:a]+'''   // O último plano da lente de 11 mm tem a mesma seção da vela aérea.
   const k=ss(470,504,f)
   const [xTip,yTip]=rise(f)
   cell.position.x+=((540-xTip)*head.z/fl-head.x)*k
   cell.position.y+=((yTip-960)*head.z/fl-head.y)*k
  }
'''+s[b:]
s=s.replace(' const gridMat=', ''' const rise=spline([[465,665,663],[480,619,552],[493,513,535],[504,453,675],[517,472,932],[529,545,1234],[542,541,1330],[554,487,1209]])
 const gridMat=''')
s=s.replace('floor.visible=f<511','floor.visible=f<505').replace('ss(226,242,f)*(1-reveal)','ss(226,242,f)')
s=s.replace('collapse=i===29?ss(508,538,f):0, shorten=collapse*(h-63)','collapse=i===29?ss(500,531,f):0, shorten=collapse*Math.max(0,h-(199+1.95*(540-f)+.141*(540-f)**2))')
s=s.replace('wick.position.set(x-500,1050-(bot+top-shorten)/2,7);wick.scale.set(w,(bot-top-shorten)*w,w)','''const lower=bot-shorten
   wick.position.set(x-500,1050-(lower+top)/2,7);wick.scale.set(w,(lower-top)*w,w)''')
a=s.index('  if(f>482){');b=s.index(' return {place',a)
s=s[:a]+'''  edges(c,cloud,f)
 }
'''+s[b:]
s=s.replace('1.-smoothstep(.36','1.-smoothstep(.36')
p.write_text(s)
p=Path('voo.js');s="import {climb,edges} from './ceu.js'\n"+p.read_text()
s=s.replace(' return function(c,f){',' return function(c,f,pre=false){')
s=s.replace('   r.visible=f>463','''   r.visible=f>391
   r.position.set(0,0,0)
   const reveal=ss(395,468,f)
   z+=41*(1-reveal)''')
s=s.replace('   const focusCandle=colisao.update(f)','''   if(f<468)r.position.copy(v(-95*(1-reveal),4.9*(1-reveal),0).applyQuaternion(cam.quaternion))
   const focusCandle=colisao.update(f,pre)''')
s=s.replace('   let focus=mix(focusCandle,z*.9,ss(471,495,f))','   let focus=mix(focusCandle,z*.9,ss(471,495,f))\n   if(f<462)focus=z*.85')
a=s.index('   // O primeiro banco');b=s.index("   c.save();c.globalCompositeOperation='screen'",a)
s=s[:a]+'''   climb(c,clouds,f)
'''+s[b:]
p.write_text(s)
p=Path('choque.js');s=p.read_text()
s=s.replace(' function update(f){',' function update(f,pre=false){')
a=s.index(' const cover=');b=s.index(' const focal=',a);s=s[:a]+s[b:]
a=s.index('   cover.visible');b=s.index('   if(path.visible){',a)
s=s[:a]+'''   path.visible=!pre&&t<47
'''+s[b:]
s=s.replace('(H*.5-1450)/focal','(H*.5-1310)/focal').replace('3.585+1.52*ss(462,473,f)-2.805*ss(473,497,f)','11.47-9.17*ss(459,496,f)').replace('ss(463+(j-1)*1.27,468+(j-1)*1.27,f)','ss(470+(j-1)*1.27,475+(j-1)*1.27,f)')
p.write_text(s)
