"""Rastreia o corpo verde da vela líder no MP4, sem contar as demais velas na largura."""
from pathlib import Path
import cv2,numpy as np,csv
cv2.setNumThreads(1)
src=cv2.VideoCapture('Labs-Eixo.mp4')
src.set(cv2.CAP_PROP_POS_FRAMES,360)
rows=[];prev=None
for i in range(360,501):
 ok,im=src.read()
 assert ok
 b,g,r=cv2.split(im.astype(np.int16))
 mask=((g-r>25)&(g-b>9)&(g>112)).astype(np.uint8)
 n,labels,stats,centers=cv2.connectedComponentsWithStats(mask,8)
 choices=[]
 for k,(x,y,w,h,area) in enumerate(stats):
  if not k or area<340 or h<41 or w<7:continue
  center=centers[k]
  if prev is None:rank=y
  else:rank=np.linalg.norm(center-prev)
  choices.append((rank,k))
 assert len(choices),i
 _,k=min(choices)
 prev=centers[k]
 x,y,w,h,area=stats[k]
 body=labels[y:y+h,x:x+w]==k
 widths=body.sum(axis=1)
 thick=np.where(widths>=np.percentile(widths,90)*.54)[0]
 a,z=thick[0],thick[-1]
 tip=body[a:a+5,:].nonzero()[1]
 px=round(x+float(np.median(tip)),1)
 mid=round(float(np.median(widths[thick])),1)
 rows.append([i,round(i/60,5),px,y+a,y+z,mid,int(area),len(choices)-1])
src.release()
with Path('controle/vela.csv').open('w',newline='')as out:
 w=csv.writer(out);w.writerow(['quadro','tempo_s','x_topo_estimado','y_topo_estimado','y_base_estimada','largura_mediana_px','area_verde_px','outras_regioes_verdes']);w.writerows(rows)
print('Quantidade de amostras',len(rows),'Menor área verde',min(x[-2]for x in rows))
for x in rows:
 if x[0]%10==0 or x[0] in (433,434,435,436,499):print(*x)
for a,b in zip(rows,rows[1:]):
 if abs(b[2]-a[2])>22 or abs(b[3]-a[3])>35:print('Verificar contorno',a[0],b[0],b[2]-a[2],b[3]-a[3])
