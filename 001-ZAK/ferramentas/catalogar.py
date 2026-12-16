import csv, json, math, statistics as st
from collections import defaultdict
from pathlib import Path
from cenas import scenes,beats
path=Path('medidas')
def read(name):
 with open(path/(name+'.csv'),encoding='utf-8-sig') as f:return list(csv.reader(f))
def write(name,data):
 with open(path/(name+'.csv'),'w',newline='',encoding='utf-8-sig') as f:csv.writer(f).writerows(data)
def n(s):
 if not s:return None
 try:return float(s) if '.' in s else int(s)
 except ValueError:return s
def indices(rows):
 assert sorted(set(r[0] for r in rows))==[r[0] for r in rows] and rows[0][0]==0
 return [ [i,rows[j+1][0]-1 if j<len(rows)-1 else 989,*r] for j,(i,*r) in enumerate(rows)]
sc=indices(scenes);bt=indices(beats)
assert {a[0] for a in scenes}<={b[0] for b in beats}
meta=json.loads((path/'fonte.json').read_text())
head,*raw=read('sinais')
assert len(raw)==990 and all(int(r[0])==i and int(r[2])==256*i for i,r in enumerate(raw))
sig=[[n(s) for s in r] for r in raw]
tr=defaultdict(list);maps=defaultdict(list)
for f,kind,*items in read('trilhas')[1:]:
 f=int(f);x,y,w,h=map(n,items)
 if kind=='capsula' and (215<=f<=263 or 363<=f<=556 or f in (592,593)):continue
 maps[f].append([kind,x,y,w,h]);tr[kind].append([f,x,y,w,h])
def section(i,rows):return next(j for j,(a,b,*rest) in enumerate(rows) if a<=i<=b)
sheet=[head+['cena','trecho_inicio','trecho_fim','observacao','alvos_cx_cy_px']]
for i,r in enumerate(raw):
 j=section(i,sc);k=section(i,bt)
 sheet.append(r+[sc[j][3],*bt[k],' | '.join(f'{s} {x} {y}' for s,x,y,w,h in maps[i])])
write('990-quadros',sheet)
write('gestos',[['inicio','fim','t0_s','t1_exclusivo_s','cena','leitura']]+[[a,b,round(a/60,6),round((b+1)/60,6),sc[section(a,sc)][3],msg] for a,b,msg in bt])
intent={'fita':'Símbolo em relevo','capsula':'Ilha da câmera','saque':'Botão de saque','selo':'Selo de confirmação','simbolo':'Símbolo final','valor':'Etiqueta +49','publicar':'Botão de publicação','pagar':'Pagamento'}
recipes=[]
for k,start,end in [('fita',0,12),('capsula',47,119),('publicar',177,202),('pagar',330,345),('valor',420,475),('saque',780,814),('selo',852,885),('simbolo',905,945)]:
 rows=[row for row in tr[k] if start<=row[0]<=end]
 assert len(rows)==end-start+1,(k,len(rows))
 def val(v):return round(v,6)
 points=[[val((i-start)/(end-start)),val(x/1080),val(y/1920),val(w/1080) if w else None,val(h/1920) if h else None] for i,x,y,w,h in rows]
 recipes.append(dict(id=k,nome=intent[k],inicio=start,fim=end,amostras=points))
library=dict(fonte=meta,campos=['t_0_1','centro_x_div_largura','centro_y_div_altura','largura_div_largura','altura_div_altura'],nota='Amostras na tela. Não são poses 3D. Nulo indica dimensão não medida. Uma trajetória pode incluir deriva de câmera.',curvas=recipes,cenas=sc,gestos=bt)
Path('biblioteca.json').write_text(json.dumps(library,ensure_ascii=False,indent=1))
pal=[[n(s) for s in r] for r in read('amostras')[1:]]
data=dict(scene=sc,beat=bt,signals=sig,pal=pal,tracking=[maps[i] for i in range(990)],names=intent,curves=recipes)
Path('estudo/dados.js').write_text('const DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';')
print(len(sc),len(bt),len(sig),len(recipes),len(pal))
