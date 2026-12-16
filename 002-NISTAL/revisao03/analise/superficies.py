import numpy as np,cv2 as cv,sys,csv
def sample(f):
 cap=cv.VideoCapture(f);res=[]
 for i in range(228):
  ok,im=cap.read()
  if not ok:raise Exception(i)
  a=cv.resize(im,(960,540),interpolation=cv.INTER_AREA)
  k=cv.cvtColor(a,cv.COLOR_BGR2GRAY)
  if 44<=i<116:
   mask=((k>109)&(np.arange(960)[None,:]> (437 if i<103 else 60))).astype('uint8')
   cnt=max(cv.findContours(cv.morphologyEx(mask,cv.MORPH_CLOSE,np.ones((7,7),np.uint8)),cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)[0],key=cv.contourArea,default=None)
   if cnt is not None and cv.contourArea(cnt)>350:
    ((x,y),(w,h),t)=cv.minAreaRect(cnt)
    if w<h:t-=90;w,h=h,w
    res.append([i,round(x*2),round(y*2),round(w*2),round(h*2),round(t,1)])
  if 168<=i:
   contours=cv.findContours((k[:,420:]<95).astype('uint8'),cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE)[0]
   boxes=[cv.boundingRect(c) for c in contours];boxes=[(x+420,y,w,h)for x,y,w,h in boxes if w>170 and h>245]
   if boxes:
    x,y,w,h=max(boxes,key=lambda z:z[2]*z[3])
    res.append([i,x*2+w,y*2+h,w*2,h*2,''])
 return res
for src,tag in zip(sys.argv[1::2],sys.argv[2::2]):
 r=sample(src)
 print(tag,[a for a in r if a[0] in [50,53,56,58,61,63,67,70,75,78,82,87,90,94,96,98,100,102,105,107,109,111,113,115,176,182,190,196,205,211,215]])
 with open('analise/forma-'+tag+'.csv','w',newline='') as out:
  w=csv.writer(out);w.writerow(['F','cx','cy','w','h','roll_aprox']);w.writerows(r)
