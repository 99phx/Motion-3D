from pathlib import Path
def prev(n):return Path('../../003-LABS/projeto',n).read_text()
s=prev('canal.js').replace('function seta','export function seta').replace('const percurso=','export const percurso=')
i=s.index('  let {x,y,quadro}');j=s.index('  let tabs=',i)
s=s[:i]+'''  // A sombra fica na interface. O botão é um sólido acima da superfície.
  let lift=ss(834,898,f),press=ss(944,950,f)-ss(950,961,f)
  c.save();c.shadowColor='#05112866';c.shadowBlur=20+35*lift;c.shadowOffsetY=8+34*lift-23*press
  rect(c,51,860,898,108,54,'#cfd2d9');c.restore()
'''+s[j:]
i=s.index('  if(f>860)');j=s.index('  c.restore();map.needsUpdate',i)
s=s[:i]+s[j:]
s=s.replace('shift=-635+ss(723,783,f)*626+ss(775,814,f)*9','shift=-108+ss(723,780,f)*108')
Path('canal.js').write_text(s)
s=prev('cabine.js').replace('0xbd7048','0xd59067').replace('0xd08258','0xe4a37b').replace('0xe79e7a','0xf0b09a').replace('0xdf6726','0x171925').replace('0xb34119','0x242431').replace('0x241d22','0x211916').replace("import {youtube}","import {youtube}").replace("import {finish}","import {botao3d} from './botao.js'\nimport {finish}")
s=s.replace('const eyes=[]','const eyes=[],brows=[]').replace("  tube(h,[[s*.051", "  brows.push(tube(h,[[s*.051").replace("]],.011,hair)","]],.011,hair))")
s=s.replace(" tube(h,[[-.066"," const smile=tube(h,[[-.066").replace(' tube(h,[[-.039',' const lip=tube(h,[[-.039')
s=s.replace(' // Cabelo',''' const mouth=group(h,0,-.15,.252)
 ell(mouth,[0,0,0],[.055,.047,.009],mat(0x311529))
 ell(mouth,[0,.023,.007],[.038,.014,.004],mat(0xfff2e0))
 ell(mouth,[0,-.023,.007],[.032,.014,.004],mat(0xd2575c))
 // Cabelo''')
s=s.replace(' const band=[]', ''' for(let i=0;i<13;i++)ell(h,[(i-6)*.016,.18+.017*Math.sin(i*.82),.188],[.024,.107,.075],hair,[.19,.01,-.93])
 const band=[]''')
s=s.replace("  for(let eye of eyes)eye.scale.y=blink",'''  let panic=(.79+.21*Math.sin(f*.3))*(1-ss(779,815,f))
   let jolt=panic*Math.sin(.56*f)
   h.rotation.x+=(-.245+.065*jolt)*panic
   h.rotation.y-=.5*panic
   h.rotation.z+=.071*jolt
   h.position.y+=.037*panic+.022*jolt
   for(let eye of eyes){eye.scale.y=blink*(1+.4*panic);eye.scale.x=1+.23*panic}
   for(let brow of brows)brow.position.y=.035*panic
   mouth.visible=panic>.14;mouth.scale.set(1,panic,1);smile.visible=lip.visible=!mouth.visible''')
s=s.replace(" const hand=grip(held)"," const hand=grip(held),subscribe=botao3d(device)")
s=s.replace('  channel.draw(f);hand(f)','''  let panic=(1-ss(764,831,f))
  channel.draw(f);hand(f)''')
s=s.replace('  move(f,held)','''  held.position.y+=.025*panic*Math.cos(f*.34);held.rotation.z+=.078*panic*Math.sin(f*.56)
  move(f,held);subscribe.update(f)''')
s=s.replace('  let pos=held.localToWorld', '''  let dive=ss(966,1022,f)**2
  cx=mix(cx,.004,dive);cy=mix(cy,.033,dive);cz=mix(cz,.014,dive)
  tx=mix(tx,0,dive);ty=mix(ty,.033,dive)
  mm2=mix(mm2,18,ss(974,1010,f));r2+=dive*32
  let pos=held.localToWorld''')
s=s.replace('cam.rotateZ(D*mix(r,r2,b))','cam.rotateZ(D*(mix(r,r2,b)+panic*(3.2*Math.cos(f*.193)+1.8*Math.sin(f*.438))))')
s=s.replace('  if(f<842)', '''  if(f<799){
   glow(c,1479,309,952,870,'#ff7821',panic*(.26+.12*Math.cos(.36*f)))
   c.save();c.globalCompositeOperation='screen';glow(c,370,138,680,710,'#ff4b22',.23*panic*(1+Math.sin(f*.34)));c.restore()
  }
  subscribe.enter(c,cam,f)
  if(f<842)''')
Path('cabine.js').write_text(s)
