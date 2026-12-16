from pathlib import Path
def change(n,r):
 p=Path(n)
 s=p.read_text()
 for a,b in r:
  assert a in s,(a,n)
  s=s.replace(a,b)
 p.write_text(s)
change('base.js',[('W=1920,H=1080','W=1080,H=1920'),('cam.aspect=16/9;cam.fov=2*Math.atan(36*9/32/mm)/D;cam.updateProjectionMatrix();return mm*W/36','cam.aspect=W/H;cam.fov=2*Math.atan(18/mm)/D;cam.updateProjectionMatrix();return mm*H/36'),('(x-960)*z/fl,(540-y)*z/fl','(x-W*.5)*z/fl,(H*.5-y)*z/fl')])
change('lente.js',[('w=1920,h=1080','w=1080,h=1920'),('1./1920.,1./1080.','1./1080.,1./1920.'),('vec2(1.778,1.)','vec2(1.,1.778)'),('vec2(delta.y*.5625,-delta.x)','vec2(delta.y,-delta.x*.5625)')])
change('botao.js',[('vec2(1920.,1080.)','vec2(1080.,1920.)'),('1+1.05*ss(980,1005,real)','1+1.80*ss(980,1005,real)'),('(1+p.x)*960,y=(1-p.y)*540','(1+p.x)*540,y=(1-p.y)*960'),('960*(1-1/w),540*(1-1/w)','540*(1-1/w),960*(1-1/w)'),('153*(1.-smoothstep','087*(1.-smoothstep'),('.153*(1-ss','.087*(1-ss')])
change('emissao.js',[('768,432','432,768')])
change('relevo.js',[('768.,432.','432.,768.')])
change('index.html',[('width=1920 height=1080','width=1080 height=1920'),('Impulso','Órbita'),('Labs-Órbita','Labs-Orbita'),('width:min(92vw,145vh)','width:min(92vw,65vh)'),('canvas{width:100%','canvas{display:block;margin:auto;width:min(100%,39vh)'),('display:flex;gap','display:flex;flex-wrap:wrap;gap')])
change('../controle/prova.py',[('w*9/16','w*16/9')])
change('ativacao.js',[('(1+p.x)*960,(1-p.y)*540','(1+p.x)*540,(1-p.y)*960')])
