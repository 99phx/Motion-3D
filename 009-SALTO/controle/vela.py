from pathlib import Path
import cv2,numpy as np,sys,csv
def scan(frame,im):
 b,g,r=cv2.split(im.astype(np.int16))
 mask=(g-r>55)&(g-b>19)&(g>122)
 y,x=np.where(mask)
 return [frame,round(frame/60,5),int(y.min()),int(y.max()),round(np.median(x),2),int(np.quantile(x,.95)-np.quantile(x,.05)),len(y)]
if len(sys.argv)>1:
 p=Path('provas',sys.argv[1]);rows=[scan(i,cv2.imread(str(p/f'{i:04}.jpg')))for i in range(417,450)]
else:
 cap=cv2.VideoCapture("Labs-Salto.mp4");cap.set(cv2.CAP_PROP_POS_FRAMES,376)
 rows=[scan(i,cap.read()[1]) for i in range(376,450)]
 cap.release()
 with Path('controle/vela.csv').open('w',newline='')as out:
  w=csv.writer(out);w.writerow(['quadro','tempo_s','topo','base','centro_x','largura_central_90','area_verde_px']);w.writerows(rows)
print('Área mínima verde',min(x[-1]for x in rows))
for x in rows:
 if 428<=x[0]<=441:print(*x)
