from pathlib import Path
import csv,json,numpy as np,itertools,math
def metrics(name):
 with open('analise/'+name+'.csv') as f:return [[(float(t) if t!='' else None)for t in row] for row in list(csv.reader(f))[1:]]
raw=[metrics(n)for n in ('ref','v02','v03')]
assert all(len(x)==228 for x in raw)
def runs(r):
 out=[]
 for val,group in itertools.groupby(range(1,len(r)),lambda i:i!=116 and r[i][2] is not None and r[i][2]<.5):
  ix=list(group)
  if val:out.append([ix[0],ix[-1],len(ix)])
 return out
def median(r,a,b):
 q=[r[j][2]for j in range(a,b+1)if r[j][2]!=None]
 return round(float(np.median(q)),2) if q else None
focus=metrics('grafico-foco')
def export(d):return json.dumps(d,allow_nan=False,ensure_ascii=False)
res=[]
for a,b in [(1,16),(17,26),(27,39),(45,60),(61,75),(76,97),(98,115),(117,142),(143,155),(156,179),(180,192),(193,210),(211,227)]:
 med=[median(q,a,b)for q in raw];res.append([a,b,*med])
print('janelas',res)
print('sequências',list(map(runs,raw)))
probes={}
with open('analise/projecao.csv')as f:
 for row in list(csv.reader(f))[1:]:
  i=int(row[0]);k=row[1];probes.setdefault(k,[None]*228)[i]=list(map(float,row[2:]))
data=dict(v=[[q[i][2]for q in raw]for i in range(228)],nivel=focus,medianas=res,pausas=list(map(runs,raw)),poses=probes)
Path('analise/dados.js').write_text('const curvas='+export(data)+';')
with open('analise/velocidade.csv','w',encoding='utf-8-sig',newline='')as f:
 w=csv.writer(f);w.writerow(['F','t_s','p80_ref','p80_v02','p80_v03','foco_original_u','foco_adaptado_u','corte'])
 for i,row in enumerate(data['v']):
  w.writerow([i,round(i/60,6),*row,focus[i//2][2],(probes['marca'][i]or probes['telefone'][i])[-1],int(i==116)])
