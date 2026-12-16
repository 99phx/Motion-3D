from pathlib import Path
import cv2,numpy as np,hashlib
ims=[];seen=set()
for i in range(50):
 p=Path('arte/'+(f'v{i}.jpg' if i<3 else f'thumbs/t{i}.jpg'))
 if not p.exists():print('sem',i);continue
 a=cv2.imread(str(p))
 if a is None:print('corrompido',i);continue
 if a.shape[1]<470:print('resolução',i,a.shape)
 key=hashlib.sha256(p.read_bytes()).hexdigest()
 if key in seen:print('duplicado',i)
 seen.add(key)
 im=cv2.resize(a,(208,117),interpolation=cv2.INTER_AREA);cv2.putText(im,str(i),(2,112),cv2.FONT_HERSHEY_DUPLEX,.5,(0,200,255))
 ims.append(im)
print(len(ims),len(seen))
while len(ims)%5:ims.append(np.zeros_like(ims[0]))
cv2.imwrite('../provas/catalogo.jpg',np.vstack([np.hstack(ims[i:i+5])for i in range(0,len(ims),5)]))
