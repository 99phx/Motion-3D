from pathlib import Path
import cv2,json,numpy as np,sys,re
from hashlib import sha256
from itertools import groupby
base=Path('controle/anterior')
base.mkdir(exist_ok=True,parents=True)
frames=json.loads(re.search(r'frames=(\[.*?\])',Path('Foco.html').read_text()).group(1))
if '--anterior' in sys.argv:
 src=Path('../004-AGENTES/Labs-Agentes.mp4')
 assert sha256(src.read_bytes()).hexdigest()==json.loads(Path('../004-AGENTES/controle/conferencia.json').read_text())['sha256']
 cap=cv2.VideoCapture(str(src))
 for i in range(max(frames)+1):
  assert cap.grab()
  if i in frames:
   _,image=cap.retrieve()
   assert cv2.imwrite(str(base/f'{i}.jpg'),image,[cv2.IMWRITE_JPEG_QUALITY,95])
 cap.release()
 assert len(list(base.glob('*.jpg')))==len(frames)
 print('Amostras da versão 004',len(frames))
 exit()
# Mede apenas a região central do próprio mascote. O fundo fica fora da máscara.
def levels(img):
 l=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)
 p=np.percentile(l,[50,99.8])
 return {'mediana':round(float(p[0]),1),'luzes':round(float(p[1]),1),'amplitude':round(float(p[1]-p[0]),1)}
out={'metodo':'Cinza de 8 bits do OpenCV. Diferença entre o percentil 99,8 e a mediana em região comum às duas versões, em níveis de 0 a 255. Não é medida perceptual nem pontuação de qualidade.','comparacao':[]}
for f in [43,65,1198]:
 old=cv2.imread(str(base/f'{f}.jpg'))
 new=cv2.imread(f'controle/foco/{f}.jpg')
 if new is None and '--piloto' in sys.argv:new=cv2.imread(f'provas/Labs-Portal/{f:04}.jpg')
 depth=cv2.imread(f'controle/foco/{f}.png',0)
 assert new is not None and old is not None
 _,_,stats,centers=cv2.connectedComponentsWithStats(np.uint8(depth>185))
 ix=1+stats[1:,cv2.CC_STAT_AREA].argmax()
 x,y=map(round,centers[ix]);w,h=stats[ix,2:4]
 r=int(min(w,h)*.345)
 assert r>60 and 250<x<1650
 def crop(img):
  a=img[y-r:y+r,x-r:x+r]
  yy,xx=np.mgrid[-r:r,-r:r]
  return a[(xx**2+yy**2)<=r*r].reshape(-1,1,3)
 o={'quadro':f,'x':x,'y':y,'raio':r,'004':levels(crop(old)),'005':levels(crop(new))}
 out['comparacao'].append(o)
print(out)
if '--piloto' not in sys.argv: Path('controle/contraste.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
