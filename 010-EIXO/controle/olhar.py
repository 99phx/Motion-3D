"""Mede o enquadramento do rosto pela distância entre as duas luzes dos olhos."""
import cv2,numpy as np,csv
from pathlib import Path
cv2.setNumThreads(1)
src=cv2.VideoCapture('Labs-Eixo.mp4')
rows=[]
for i in range(85):
    ok,im=src.read()
    assert ok
    white=cv2.inRange(im,(238,238,238),(255,255,255))
    _,_,boxes,pos=cv2.connectedComponentsWithStats(white,8)
    eyes=[(area,p) for (x,y,w,h,area),p in zip(boxes,pos) if area>2300 and 290<x<780 and 555<y<1280 and 33<w<146 and 34<h<274]
    first=sorted(eyes,key=lambda b:-b[0])[:2]
    assert len(first)==2,(i,first)
    (x,y),(a,b)=sorted([pt for _,pt in first],key=lambda p:p[0])
    assert x<540 and a>540 and abs(y-b)<64,(i,first)
    rows.append([i,round(i/60,5),round((x+a)/2,1),round((y+b)/2,1),round(np.hypot(x-a,y-b),1)])
src.release()
with Path('controle/olhar.csv').open('w',newline='')as out:
    w=csv.writer(out);w.writerow(['quadro','tempo_s','centro_olhos_x','centro_olhos_y','distancia_px']);w.writerows(rows)
print('Maior desvio horizontal do centro',max(abs(r[2]-540)for r in rows))
print('Maior distância interocular',max(rows,key=lambda r:r[4]))
print('Primeiro e último',rows[0],rows[-1])
