"""Comparação de movimento 005 / 006. Rodar dentro da pasta 006-IMPULSO."""
from pathlib import Path
import cv2,numpy as np,subprocess,hashlib,json
from PIL import Image, ImageDraw, ImageFont
old=Path('../005-PORTAL/Labs-Portal.mp4')
new=Path('Labs-Impulso.mp4')
out=Path('Labs-Comparacao.mp4')
sources=[old,new]
for p in sources:
 assert hashlib.sha256(p.read_bytes()).hexdigest()==json.loads((p.parent/'controle/conferencia.json').read_text())['sha256']
assert not out.exists()
cuts=[
 ('Agentes em órbita',101,101,46,39),
 ('Do agente ao aplicativo',204,204,64,51),
 ('Continuidade do gráfico',350,350,75,35),
 ('Contato com a asa',605,605,35,45),
 ('Reação do passageiro',753,753,37,58),
 ('Travessia do botão',966,974,51,39),
 ('Luz nos símbolos',1061,1152,44,32),
 ('Da avenida aos anéis',1140,1296,47,48),
]
def font(n,weight='640'):
 return ImageFont.truetype('projeto/arte/inter'+weight+'.ttf',n)
head=ImageFont.truetype('projeto/arte/inter-tight800.ttf',32)
small,md,detail=font(19),font(23,'740'),font(18,'400')
W,H=1920,704
def layout(n,title):
 bg=Image.new('RGB',(W,H),'#070d1b')
 d=ImageDraw.Draw(bg)
 d.text((34,33),'Labs',font=head,fill='#ffffff',anchor='lm')
 d.rounded_rectangle((134,17,213,50),radius=8,fill='#172646')
 d.text((173,33),f'{n+1:02} / {len(cuts):02}',font=small,fill='#a2cfff',anchor='mm')
 d.text((235,33),title,font=md,fill='#fbfdff',anchor='lm')
 d.text((1884,33),'0,5×    /    30 quadros por segundo',font=small,fill='#9cb1d1',anchor='rm')
 for x,k in [(32,0),(976,1)]:
  d.rounded_rectangle((x,79,x+10,102),radius=5,fill=('#61708e','#1659ff')[k])
  d.text((x+21,90),('005   /   Portal','006   /   Impulso')[k],font=md,fill=('#b4c1d4','#86cfff')[k],anchor='lm')
 return np.ascontiguousarray(np.array(bg)[:,:,::-1])
def stamp(f):
 label=Image.new('RGB',(320,45),'#070d1b')
 ImageDraw.Draw(label).text((319,22),('F%04d     %05.2f s'%(f,f/60)).replace('.',','),font=detail,fill='#c1d0ec',anchor='rm')
 return np.array(label)[:,:,::-1]
def stream(path):
 cap=cv2.VideoCapture(str(path))
 frame=-1
 def get(f):
  nonlocal frame
  assert f>frame
  while f>frame:
   assert cap.grab()
   frame+=1
  ok,img=cap.retrieve()
  assert ok
  return cv2.resize(img,(912,513),interpolation=cv2.INTER_AREA)
 return cap,get
caps=[stream(p)for p in sources]
enc=subprocess.Popen(['ffmpeg','-v','error','-n','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','15','-preset','fast','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
count=0
try:
 for n,(title,centerA,centerB,before,after)in enumerate(cuts):
  img=layout(n,title)
  for t in range(-before,after):
   for i,(x,f)in enumerate(((32,centerA+t),(976,centerB+t))):
    img[68:113,x+592:x+912]=stamp(f)
    img[126:639,x:x+912]=caps[i][1](f)
   for j in range(len(cuts)):
    x=32+233*j
    img[665:670,x:x+224]=[65,47,28]
    if j<=n:img[665:670,x:x+(224 if j<n else round(224*(t+before+1)/(before+after)))]=[255,118,41]
   enc.stdin.write(img.tobytes());count+=1
finally:
 enc.stdin.close()
 for cap,_ in caps:cap.release()
 assert enc.wait()==0
test=cv2.VideoCapture(str(out))
assert test.get(cv2.CAP_PROP_FRAME_COUNT)==count and test.get(cv2.CAP_PROP_FPS)==30
assert count==sum(x[-1]+x[-2] for x in cuts)
print('Comparação',count,'quadros',count/30,'segundos')
test.release()
