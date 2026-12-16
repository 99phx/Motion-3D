from pathlib import Path
import numpy as np,cv2 as cv,csv,sys
cv.setNumThreads(2)
def movement(path,label):
 cap=cv.VideoCapture(path)
 prev=None;rows=[]
 for f in range(228):
  ret,rgb=cap.read()
  assert ret
  src=cv.resize(rgb,(640,360),interpolation=cv.INTER_AREA)
  a=cv.cvtColor(src,cv.COLOR_BGR2GRAY)
  def measure(b,c):
   pts=cv.goodFeaturesToTrack(b,maxCorners=425,qualityLevel=.003,minDistance=5,blockSize=5)
   if pts is None:return [0]+[None]*6
   def lk(x,y,p):return cv.calcOpticalFlowPyrLK(x,y,p,None,winSize=(23,23),maxLevel=4)
   p,st,err=lk(b,c,pts);q,st2,err2=lk(c,b,p)
   good=((st*st2).flatten()>0)&(err.ravel()<30)&(np.linalg.norm((q-pts).reshape(-1,2),axis=1)<1.5)
   xy=pts[good].reshape(-1,2)
   speed=np.linalg.norm((p-pts)[good].reshape(-1,2)*3,axis=1)
   def peak(id):
    z=speed[id];return round(float(np.quantile(z,.8)),3) if len(z)>=3 else None
   return [len(speed),peak(xy[:,0]>=0),peak(xy[:,0]<300),peak(xy[:,0]>320),round(float(np.median(speed)),3) if len(speed) else None,round(float(cv.absdiff(b,c).mean()),4),round(float(np.mean(cv.absdiff(b,c)>8)*100),2)]
  rows.append([f,*(measure(prev,a) if prev is not None else [None]*7)])
  prev=a
 cap.release()
 with open('analise/'+label+'.csv','w',newline='') as out:
  writer=csv.writer(out);writer.writerow('F pontos p80 esq80 dir80 mediana deltaY area8'.split());writer.writerows(rows)
 print(label,'p80 em px/quadro')
 for x,y in [(1,17),(17,30),(30,43),(43,56),(56,71),(71,80),(80,95),(95,107),(107,116),(117,132),(132,145),(145,155),(155,168),(168,181),(181,193),(193,210),(210,219),(219,228)]:
  a=np.array(rows[x:y],float)
  print(f'{x:03}–{y-1:03}',*np.round(np.nanmedian(a[:,[2,3,4,6]],0),2),'mín',np.nanmin(a[:,2]),'máx',np.nanmax(a[:,2]))
 print('trechos p80 <0.5', [r[0] for r in rows if r[2]!=None and r[2]<.5])
for file,k in zip(sys.argv[1::2],sys.argv[2::2]):movement(file,k)
