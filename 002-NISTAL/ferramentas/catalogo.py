import csv,json,re,math
from pathlib import Path
import numpy as np,cv2 as cv
def ler(nome):
 with open('dados/'+nome+'.csv',encoding='utf-8-sig') as f:return list(csv.reader(f))
def gravar(nome,linhas):
 with open('dados/'+nome+'.csv','w',newline='',encoding='utf-8-sig') as f:csv.writer(f).writerows(linhas)
def num(t):
 try:return float(t) if '.' in t else int(t)
 except:return t or None
def js(n):return json.dumps(n,ensure_ascii=False,separators=(',',':'),allow_nan=False)
text=Path('ferramentas/cenas.txt').read_text().strip()
scenes=[];acts=[]
for block in re.split(r'\n(?=\d+\|)',text):
 line,a,b,c,*markers=block.splitlines()
 f,fb,name,short,poster=line.split('|')
 marks=[]
 for m in markers:
  top,caption=m.split(' ',1)
  acts.append([int(top),caption]);marks.append(len(acts)-1)
 scenes.append(dict(a=int(f),b=int(fb),nome=name,titulo=short,poster=int(poster),filme=a,externo=b,receita=c,indices=marks))
ha,*va=ler('A-medidas');hb,*vb=ler('B-medidas')
dataA=[[num(t) for t in r] for r in va];dataB=[[num(t) for t in r] for r in vb]
camera=[[num(t)for t in r[2:]] for r in ler('camera-revista')[1:]]
assert len(camera)==len(vb)==1074 and len(va)==2147 and len(scenes)==18
lookup=np.zeros(2147,dtype=int);lookupB=np.zeros(1074,dtype=int)
lookupAct=np.zeros(2147,dtype=int)
events=[['A_inicial','A_final','inicio_s','fim_exclusivo_s','ação']]
chap=[['bloco','original','titulo','A_inicio','A_fim','B_inicio','B_fim','inicio_s','duracao_s','anuncio','bastidores','reconstrucao']]
for j,(f,msg) in enumerate(acts):
 end=acts[j+1][0]-1 if j+1<len(acts) else 2146;assert end>=f
 lookupAct[f:end+1]=j
 events.append([f,end,round(f/60,6),round((end+1)/60,6),msg])
for j,sc in enumerate(scenes):
 a,b=sc['a'],sc['b'];end=scenes[j+1]['a']-1 if j<17 else 2146
 stop=scenes[j+1]['b']-1 if j<17 else 1073
 assert acts[sc['indices'][0]][0]==a and 0<=2*b-a<=1
 lookup[a:end+1]=j;lookupB[b:stop+1]=j
 sc.update(fim=end,fimB=stop,id='L%02d'%(j+1))
 chap.append([sc['id'],sc['nome'],sc['titulo'],a,end,b,stop,round(a/60,6),round((end+1-a)/60,6),sc['filme'],sc['externo'],sc['receita']])
gravar('18-cenas',chap);gravar('gestos',events)
paired=[ha+['bloco_A','B_ao_mesmo_tempo','bloco_B','atraso_B_ms','foco_u_B','pan_B','tilt_B','roll_B','origem_B','gesto_inicio','observacao']]
for i,r in enumerate(va):
 j=i//2
 paired.append(r+[scenes[lookup[i]]['id'],j,scenes[lookupB[j]]['id'],round((i%2)*1000/60,3),*camera[j],*acts[lookupAct[i]]])
gravar('quadros-pareados',paired)
gravar('bastidores-por-quadro',[hb+['bloco','A','foco_u','pan','tilt','roll','fonte']]+[r+[scenes[lookupB[i]]['id'],2*i,*camera[i]]for i,r in enumerate(vb)])
# Medianas dos pixels mais característicos por função. Coordenadas na prévia 768x432. Seleção é documentada.
samples=[
(82,'Fundo de abertura',0,0,245,157,'base'),(82,'Título claro',25,158,355,209,'branco'),(82,'Verde sobre preto',31,210,215,276,'verde'),
(150,'Passe verde',373,0,700,161,'verde'),(150,'Passe rosa',393,65,734,182,'rosa'),(150,'Passe lavanda',411,132,743,248,'lilas'),(150,'Passe azul',422,182,732,385,'azul'),
(210,'Fundo frio',4,22,258,146,'base'),(210,'Verde sobre claro',35,212,345,285,'verde'),(265,'Balão',148,137,625,279,'preto'),
(548,'Confirmação',426,102,712,311,'verde'),(598,'Metal dourado',355,31,727,418,'ouro'),(650,'Chip',390,20,748,401,'lima'),(740,'Queda',30,157,416,385,'rosa'),(851,'Vinho',0,25,154,145,'base'),
(1171,'Rosas',428,60,690,345,'rosa'),(1171,'Ambiente rosado',106,355,328,418,'base'),(1375,'Lâminas',365,63,699,412,'laranja'),(1440,'Crédito',427,178,752,298,'verde'),
(1610,'Limite disponível',35,247,471,282,'verde'),(1663,'Recusa',88,295,436,370,'rosa'),(1910,'Túnel',0,0,768,432,'verde'),(2050,'Assinatura',73,115,185,231,'verde'),(2050,'Fundo final',10,5,750,117,'base')]
pal=[]
for i,label,x,y,X,Y,method in samples:
 rgb=cv.imread(f'midia/a/{i:04}.jpg')[y:Y,x:X,::-1].astype('int16').reshape(-1,3)
 r,g,b=rgb.T
 mask={'base':r>=0,'verde':(g-r>93)&(g-b>35)&(g>137),'lima':(g>176)&(g-r>31)&(r>96)&(r-b>31),'ouro':(r>190)&(g>106)&(r-b>87)&(g-b>39),'branco':rgb.min(1)>219,'preto':rgb.max(1)<53,'rosa':(r>160)&(r-g>45)&(r-b>13),'lilas':(b>151)&(b-g>19)&(r>120)&(b-r>8),'azul':(b>170)&(b-r>38)&(b-g>8),'laranja':(r>136)&(r-g>75)&(r-b>68)}[method]
 if mask.sum()<25:print('amostra descartada',label);continue
 pal.append([label,i,'#%02X%02X%02X'%tuple(np.rint(np.median(rgb[mask],axis=0)).astype(int)),x,y,X,Y,method,int(mask.sum())])
gravar('paleta',[['nome','f','hex','x0','y0','x1','y1','filtro','pixels']]+pal)
lib=dict(titulo='Tuyo × Grok Bot',versao=1,fontes=json.loads(Path('dados/fontes.json').read_text()),cenas=scenes,gestos=acts,paleta=pal,campos=['foco_u','pan_graus','tilt_graus','roll_graus','origem'],instrucao='B a 30 fps. Usar o intervalo b até fimB de cada cena. Não interpolar entre blocos. Números exibidos nos bastidores, sem parâmetros internos da câmera.',camera=camera)
Path('biblioteca.json').write_text(json.dumps(lib,ensure_ascii=False,indent=1))
Path('dados/leitor.js').write_text('const D='+js(dict(**lib,sinais=[[r[4],r[5],r[6],r[7],r[8],r[13],r[14]]for r in dataA]))+';')
print(len(acts),len(scenes),len(pal),len(paired)-1,'quadros A',int((lookup!=lookupB[np.arange(2147)//2]).sum()),'F nas bordas')
print(', '.join(n+' '+c for n,i,c,*_ in pal))
