import numpy as np,cv2 as cv,csv,json
from pathlib import Path
cv.setNumThreads(3);cv.setRNGSeed(16)
h=np.load('dados/leituras.npz')['hud']
def extract(m,slot,x):
 c=m[40:70,x:x+96]; mask=(c>152).astype('uint8')
 def has(q):return mask[11:21,0:14].sum()>q
 neg=mask[12:21,:14].sum()>12 and mask[:12,:14].sum()<5 and mask[21:,:14].sum()<5
 left=int(neg)
 # degree mark, height 9, near upper edge
 widths=[left+3,left+4]
 def score(k):
  idx=round(k*14.5)
  return int(mask[4:16,idx:idx+14].sum())-int(mask[16:28,idx:idx+14].sum())-int(mask[:,idx+14:idx+26].sum())+int(mask[20:27,idx-41:idx-33].sum())
 end=max(widths,key=score)
 slots=[k for k in range(left,end) if k!=end-2]
 return neg,[c[4:27,round(k*14.5):round(k*14.5)+14] for k in slots]
def split(m):
 return [m[12:27,44+round(i*9.5):53+round(i*9.5)]for i in range(4)],[extract(m,j,x) for j,x in enumerate([151,296,441])]
separated=[split(m) for m in h]
mats=[[i for a,b in separated for i in a],[i for a,b in separated for n,s in b for i in s]]
def mat(seg):
 out=np.array(seg).astype('float32')
 out=np.maximum(0,out-70);out/=np.sqrt((out*out).sum((1,2))[:,None,None]+1)
 return out.reshape(len(seg),-1)
def templates(index,k):
 samples=mat(mats[index]);_,labels,c=cv.kmeans(samples,k,None,(cv.TERM_CRITERIA_EPS+cv.TERM_CRITERIA_MAX_ITER,60,.00001),5,cv.KMEANS_PP_CENTERS)
 return labels.ravel(),c
if __name__=='__main__':
 for idx in [0,1]:
  labels,c=templates(idx,15)
  print(idx, np.bincount(labels))
  for j in range(0,15,5):
   print(' '.join(str(k).center(10) for k in range(j,j+5)))
   imgs=[cv.resize(q.reshape(mats[idx][0].shape),(10,12),interpolation=cv.INTER_AREA) for q in c[j:j+5]]
   for row in range(12):
    print(' '.join(''.join(' #+'[int(p>.40*z.max())+int(.24*z.max()<p<=.4*z.max())*2] for p in z[row])for z in imgs))
