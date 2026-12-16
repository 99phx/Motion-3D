# SPDX-License-Identifier: GPL-2.0-only
# Conversão das duas malhas do A320 Family. Rodar na pasta modelo.
from pathlib import Path
import re, numpy as np,json
fp=open('jato.bin','wb');index=[]
for f in ['A320-216.ac','CFMLEAP1A.ac']:
 for ob in Path(f).read_text().split('OBJECT poly')[1:]:
  if 'numvert ' not in ob:continue
  n=ob.split('"')[1]
  if re.search(r'Placard|navglass$|WingtipFence|FanSpinning|ULD45|Rat$|RatSpinner|Stay|GearLDoor|Actuator|\.Inner|Mechanism|Wiper',n) and not re.match(r'EngineLEAP.\.Inner',n):continue
  if ('MLG' in n or 'NLG' in n) and not re.search(r'^MLGGearDoor|^NLG.*Door',n):continue
  tex=ob.split('texture "')[1].split('"')[0] if 'texture "' in ob else ''
  pts=ob.split('numvert ')[1].splitlines()
  if int(pts[0])==0:continue
  x=np.loadtxt(pts[1:1+int(pts[0])])*np.array([-1,1,-1])
  ids=[];uv=[]
  for part in ob.split('refs ')[1:]:
   lines=part.splitlines();k=int(lines[0])
   if k<3:continue
   corners=[list(map(float,it.split())) for it in lines[1:1+k]]
   for j in range(1,k-1):
    for i in [0,j,j+1]:ids.append(int(corners[i][0]));uv.append(corners[i][1:3])
  if not ids:continue
  xyz=x[ids];tri=xyz.reshape(-1,3,3)
  normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
  def unit(m):return m/np.maximum(np.linalg.norm(m,axis=1)[:,None],1e-12)
  N=np.repeat(unit(normals),3,axis=0)
  res=np.zeros_like(x);np.add.at(res,ids,N);res=unit(res)[ids]
  norm=np.where(((N*res).sum(1)>.72)[:,None],res,N)
  if n=='Fuselage':print('Fuselage',xyz.shape, 'sample',np.column_stack((xyz,norm,np.array(uv)))[(xyz[:,0]>5)&(xyz[:,2]>1.91)][::72][:8])
  index.append([n,tex,fp.tell(),len(ids)]);fp.write(np.column_stack((xyz,norm,np.array(uv))).astype('<f4').tobytes())
fp.close()
Path('jato.json').write_text(json.dumps(index));print('triângulos',sum(r[-1] for r in index)//3)
