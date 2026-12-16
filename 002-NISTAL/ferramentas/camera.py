import numpy as np, csv, json
from ler import h,separated,mat
from pathlib import Path
# B, foco, pan, tilt, roll. Leituras de controle nas imagens do painel.
refs={0:[1510,-2,-2,-2],75:[2460,4,-5,0],105:[2248,-5.6,2,1.2],202:[2307,-7.3,-3.6,-.4],262:[2331,-6,7.9,-3],320:[2323,5,3,0],383:[2389,8.4,5.2,2.3],450:[1870,-34.1,11.2,5.4],477:[2336,11.8,-1.6,-1.4],560:[1610,41,14.7,38.5],679:[2501,-4,-5,-1],820:[2438,-16.9,9.9,-4],950:[2056,3.1,1.2,-12]}
from marcos import checks,valid
refs.update(checks)
def collect():
 bank=[[],[]];ids=[[],[]]
 for i,values in valid.items():
  focus,xyz=separated[i]
  for j,(digits,patches) in enumerate([(str(values[0]),focus)]+[(f'{abs(val):.1f}'.replace('.',''),x[1])for val,x in zip(values[1:],xyz)]):
   if len(patches)!=len(digits):
    print('tamanho',i,j,digits,len(patches));continue
   bank[int(j>0)]+=patches;ids[int(j>0)]+=list(digits)
 for j in [0,1]:
  assert len(set(ids[j]))==10
 return [(mat(bank[j]),np.array(ids[j]))for j in range(2)]
def predict(bank,j,patches):
 samples,ids=bank[j]
 scores=np.einsum('ik,jk->ij',mat(patches),samples)
 m=np.stack([np.max(scores[:,ids==str(d)],axis=1)for d in range(10)],axis=1)
 best=m.argmax(1);r=np.sort(m,axis=1)
 return int(''.join(map(str,best))),float(r[:,-1].min()),float((r[:,-1]-r[:,-2]).min())
bank=collect();D=[];uncertain=[]
for i,(fo,xyz) in enumerate(separated):
 row=[];conf=[];flags=[]
 for j,(neg,patches) in enumerate([(False,fo)]+xyz):
  z,q,margin=predict(bank,int(j>0),patches)
  value=(-1 if neg else 1)*z/(10 if j else 1)
  if i in refs:value=refs[i][j]
  elif q<.69 or margin<.009 or (not j and (z<180 or z>5600)) or (j and z>900):
   uncertain.append((i,j,value,round(q,3),round(margin,3)));flags.append(str(j));value=None
  row.append(value);conf.append((q,margin))
 D.append([i,2*i,*row,round(min(x[0] for x in conf),4),round(min(x[1] for x in conf),4),'manual' if i in refs else ('duvida '+'+'.join(flags) if flags else 'ocr')])
print(len(uncertain),'duvidas',uncertain[:15])
starts=[0,58,114,162,226,282,338,403,449,505,561,617,650,756,868,941,978,1012,1074]
for a,b in zip(starts,starts[1:]):
 u=np.array([r[2:6]for r in D[a:b]],float)
 print(a,b-1,D[a][2:6],D[b-1][2:6],np.nanmin(u,axis=0),np.nanmax(u,axis=0))
with open('dados/camera.csv','w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow('B A foco_u pan_graus tilt_graus roll_graus cosseno_min margem_min origem'.split());w.writerows(D)
