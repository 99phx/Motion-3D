from pathlib import Path
import cv2,json,numpy as np,sys
from hashlib import sha256
base=Path('controle/anterior')
base.mkdir(exist_ok=True,parents=True)
frames=json.loads(Path('controle/amostras.json').read_text())
if '--anterior' in sys.argv:
 src=Path('../005-PORTAL/Labs-Portal.mp4')
 assert sha256(src.read_bytes()).hexdigest()==json.loads(Path('../005-PORTAL/controle/conferencia.json').read_text())['sha256']
 mapping={x['base']:x['atual'] for x in frames}
 cap=cv2.VideoCapture(str(src))
 for i in range(max(mapping)+1):
  assert cap.grab()
  if i in mapping:
   _,image=cap.retrieve()
   assert cv2.imwrite(str(base/f'{mapping[i]}.jpg'),image,[cv2.IMWRITE_JPEG_QUALITY,95])
 cap.release()
 assert len(list(base.glob('*.jpg')))==len(frames)
 print('Amostras emparelhadas da 005',len(frames))
 exit()
def value(img,area):
 x,y,w,h=area
 a=img[y:y+h,x:x+w,:]
 gray=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
 return [round(float(v),1) for v in np.percentile(gray,[25,50,75])]
out={'metodo':'Percentis 25, 50 e 75 em cinza de 8 bits, mesma janela nos quadros dos dois filmes. Regiões em x, y, largura, altura. A janela do gráfico fica à direita das velas.','leituras':[]}
for f,area in [(308,(1400,410,365,385)),(350,(1400,410,365,385)),(432,(1400,410,365,385))]:
 old=cv2.imread(str(base/f'{f}.jpg'))
 new=cv2.imread(f'controle/foco/{f}.jpg')
 out['leituras'].append({'quadro':f,'regiao':area,'005':value(old,area),'006':value(new,area)})
print(out)
Path('controle/contraste.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
