import numpy as np,csv,cv2 as cv
from pathlib import Path
with open('../dados/camera-revista.csv',encoding='utf-8-sig') as f: nums=list(csv.reader(f))[1:115]
records=[]
for j in range(114):
 im=cv.imread(f'../midia/hud/{j:04}.jpg').astype('int16')
 b,g,r=cv.split(im)
 y,x=np.where((r>160)&(r-g>48)&(r-b>60)&(np.indices(r.shape)[1]<298)&(np.indices(r.shape)[0]>29)&(np.indices(r.shape)[0]<76))
 if not len(x): records.append([j,2*j,*nums[j][2:6],None,None]);continue
 end=x.max();yy=np.median(y[x>end-6])
 records.append([j,2*j,*nums[j][2:6],int(end)-3,round(float(yy),2)])
with open('analise/grafico-foco.csv','w',newline='')as out:
 w=csv.writer(out);w.writerow(['B','A','foco_u','pan','tilt','roll','marcador_x_aprox','marcador_y_aprox']);w.writerows(records)
for a,b in [(0,58),(58,114)]:
 vals=np.array(records[a:b],float);print('foco por linha do grafico',np.corrcoef(vals[:,2],vals[:,-1])[0,1], 'nulos',np.isnan(vals[:,-1]).sum());print(records[a:b:10])
