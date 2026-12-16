from pathlib import Path
import cv2 as cv, csv, numpy as np
base=Path('medidas')
def load(i):return cv.imread(f'estudo/f/{i:03}.jpg')
def gray(i):return cv.cvtColor(load(i),cv.COLOR_BGR2GRAY)
def write(p,rows):
 with open(base/p,'w',newline='',encoding='utf-8-sig') as f: csv.writer(f).writerows(rows)
L=list(csv.reader(open(base/'rastreio.csv',encoding='utf-8-sig')))
R=[r for r in L[1:] if r[1]!='valor' and not (r[1]=='pagar' and int(r[0])>=357)]
# White +49 matching in a moving window on the coral badge
T=[gray(i)[y-12:y+12,x-24:x+24] for i,x,y in [(421,342,192),(441,397,273),(477,339,366)]]
px,py=335,186
scores=[]
for i in range(402,513):
 im=gray(i);x0,y0=px-41,py-29
 score,x,y=max((v,p[0]+x0+24,p[1]+y0+12) for t in T for _,v,_,p in [cv.minMaxLoc(cv.matchTemplate(im[y0:py+29,x0:px+41],t,cv.TM_CCOEFF_NORMED))])
 if score<.47:print('omitir',i,score);continue
 px,py=x,y;scores.append((i,round(score,3)))
 R.append([str(i),'valor',round(px*2.4,1),round(py*2.4,1),'',''])
write('trilhas.csv',[L[0]]+sorted(R,key=lambda r:(int(r[0]),r[1])))
write('correlacao.csv',[['f','correlacao']]+scores)
print('min NCC',min(x[1] for x in scores),'n',len(scores))
print([r[:4] for r in R if r[1]=='valor' and int(r[0])%5==0])
# Midside on 450x800 proxy. The diagonal backdrop also creates edges. Only visually placed landmarks are kept.
edges=[(221,182,278),(222,201,252),(223,190,251),(235,84,371),(240,91,366),(250,170,284),(252,205,243),(253,188,249)]
write('perfil.csv',[['f','x_esq_aprox','x_dir_aprox','largura_aprox_px','y_px']]+[[i,round(a*2.4,1),round(b*2.4,1),round((b-a)*2.4,1),960] for i,a,b in edges])
