import sys,cv2,numpy as np
from pathlib import Path
name=sys.argv[1];root=Path("../005-PORTAL/provas/Labs-Portal")
cols,w=map(int,sys.argv[2:4]);h=round(w*9/16)
files=sorted(root.glob('*.jpg')) if len(sys.argv)==4 else [root/f'{i:04}.jpg' for i in map(int,sys.argv[4:])]
tiles=[]
for p in files:
 im=cv2.resize(cv2.imread(str(p)),(w,h),interpolation=cv2.INTER_AREA)
 cv2.rectangle(im,(0,h-20),(48,h),(0,0,0),-1)
 cv2.putText(im,p.stem,(3,h-4),cv2.FONT_HERSHEY_DUPLEX,.45,(255,255,255),1,cv2.LINE_AA)
 tiles.append(im)
while len(tiles)%cols:tiles.append(np.zeros_like(im))
cv2.imwrite('provas/'+name+'.jpg',np.vstack([np.hstack(tiles[i:i+cols]) for i in range(0,len(tiles),cols)]),[cv2.IMWRITE_JPEG_QUALITY,93])
