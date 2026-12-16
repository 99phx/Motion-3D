"""Inspeção de um render e do escopo autorizado de uma revisão. Nenhuma nota estética."""
import subprocess as sp, json, csv, math, hashlib
from pathlib import Path
from fractions import Fraction

def sha(path):
 h=hashlib.sha256()
 with open(path,'rb')as f:
  for buf in iter(lambda:f.read(1048576),b''):h.update(buf)
 return h.hexdigest()

def probe(path):
 cmd=['ffprobe','-v','error','-show_streams','-show_entries','stream=index,codec_type,width,height,time_base,avg_frame_rate,duration,nb_frames:frame=best_effort_timestamp,media_type','-of','json',str(path)]
 data=json.loads(sp.check_output(cmd))
 streams=data['streams']
 videos=[s for s in streams if s['codec_type']=='video']
 if len(videos)!=1:raise ValueError('Indique um arquivo com uma única faixa de imagem.')
 v=videos[0]
 pts=[int(f['best_effort_timestamp']) for f in data['frames'] if f['media_type']=='video']
 if len(pts)<2:raise ValueError('Arquivo curto ou sem tempos válidos.')
 fps=Fraction(v['avg_frame_rate'])
 if fps<=0:raise ValueError('Cadência inválida.')
 step=float(fps*Fraction(v['time_base']))
 bad=[j for j,p in enumerate(pts) if abs((p-pts[0])*step-j)>max(.03,step*.51) or j and p<=pts[j-1]]
 sound=[s for s in streams if s['codec_type']=='audio']
 return {'largura':int(v['width']),'altura':int(v['height']),'fps':str(fps),'quadros':len(pts),'audio':len(sound),'tempos_irregulares':bad[:16],'inicio':float(pts[0]*Fraction(v['time_base']))}

def audiohash(p):
 r=sp.check_output(['ffmpeg','-nostdin','-v','error','-i',str(p),'-vn','-map','0:a','-c:a','pcm_s16le','-f','streamhash','-hash','SHA256','-'])
 return r.decode().strip()
def intervalos(indices):
 out=[]
 for i in indices:
  if out and out[-1][1]+1==i:out[-1][1]=i
  else:out.append([i,i])
 return out
def analisar(c,arquivo,output):
 import numpy as np,cv2
 from pulso import PONTOS,detectar,testar
 poses={}
 cv2.setNumThreads(1)
 fail=[];warn=[];rows=[]
 info=probe(arquivo);h=sha(arquivo)
 if info['tempos_irregulares']:fail.append('Tempos não regulares para o render a cadência constante')
 base=c.get('base')
 for k,n in (c.get('formato')or{}).items():
  if k in ('altura','largura','quadros','fps')and str(info[k])!=str(n):fail.append(f'{k} mudou de {n} para {info[k]}')
 if base:
  src=Path(base['arquivo'])
  if sha(src)!=base['sha256']:raise ValueError('A referência mudou no disco. Recupere a fonte da revisão ou crie outro projeto.')
  if abs(info['inicio']-c['formato']['inicio'])>.001:fail.append('Início da imagem deslocado')
 if c['audio']=='mudo' and info['audio']:fail.append('Faixa de áudio em peça muda')
 if c['audio']=='presente'and not info['audio']:fail.append('Falta o áudio pedido')
 if c['audio']=='manter'and base:
  if info['audio']!=c['formato']['audio'] or (info['audio'] and audiohash(src)!=audiohash(arquivo)):fail.append('Áudio diferente da referência protegida')
 if base and info['quadros']!=c['formato']['quadros']:base=None
 fps=float(Fraction(info['fps']))
 r=info['largura']/info['altura'];size=(192,max(12,round(192/r)))if r>1 else(max(12,round(192*r)),192)
 w,ht=size
 frozen=[];near=[];outside=[];legal=[];peaks=[];prev=None;worst=0;large=0;strip={}
 caps=[cv2.VideoCapture(str(p))for p in ([arquivo,src]if base else[arquivo])]
 if not all(q.isOpened() for q in caps):raise ValueError('Decodificador indisponível')
 samples=set(round(i) for i in np.linspace(0,info['quadros']-1,16))
 for fr in c.get('pontos',[]):samples.add(fr)
 for win in c['edicao']:
  samples.update([max(0,win[0]-1),win[0],(win[0]+win[1])//2,win[1],min(info['quadros']-1,win[1]+1)])
 def tile(index,arr):
  width=148 if r<1 else 222
  height=max(30,round(width/r))
  tiles=[cv2.resize(im,(width,height),interpolation=cv2.INTER_AREA)for im in reversed(arr)]
  pair=np.hstack(tiles)
  cv2.rectangle(pair,(0,height-21),(65,height),(6,12,26),-1)
  cv2.putText(pair,'F%04d'%index,(5,height-6),cv2.FONT_HERSHEY_DUPLEX,.39,(253,251,238),1,cv2.LINE_AA)
  return pair
 try:
  for i in range(info['quadros']):
   ims=[]
   for q in caps:
    ok,img=q.read()
    if not ok:raise ValueError(f'Falha de decodificação em F{i}')
    ims.append(img)
   if c.get('abertura_pulso')and i in PONTOS:poses[i]=detectar(ims[0])
   small=cv2.resize(ims[0],size,interpolation=cv2.INTER_AREA)
   gray=cv2.cvtColor(small,cv2.COLOR_BGR2GRAY)
   delta=refdiff=block=flow=0.;changed=False
   if prev is not None:
    delta=float(cv2.absdiff(small,prev).mean())
    if delta<.32:near.append(i)
    if delta>28:peaks.append(i)
    # Movimento local do percentil 90, separado da variação luminosa.
    xy=cv2.calcOpticalFlowFarneback(prev_gray,gray,None,.5,2,13,2,5,1.1,0)
    flow=float(np.percentile(cv2.magnitude(xy[:,:,0],xy[:,:,1]),90))
    # Até uma imagem repetida pode mudar levemente ao ser codificada em H.264.
    if delta==0 or (delta<.04 and flow<.025 and cv2.blur(cv2.absdiff(gray,prev_gray),(5,5)).max()<=3):frozen.append(i)
   prev=small;prev_gray=gray
   if base:
    before=cv2.resize(ims[1],size,interpolation=cv2.INTER_AREA)
    diff=cv2.absdiff(before,small).astype(np.float32).mean(axis=2)
    clear=diff.copy()
    for win in c['edicao']:
     if not win[0]<=i<=win[1]:continue
     if len(win)==2:clear[:]=0
     else:
      x,y,x2,y2=win[2:]
      clear[int(y*ht):math.ceil(y2*ht),int(x*w):math.ceil(x2*w)]=0
    refdiff=float(clear.mean());block=float(cv2.blur(clear,(7,7)).max())
    changed=refdiff>2.1 or block>24
    if changed:outside.append(i)
    if diff.max()>0 and np.any(diff>clear):legal.append(i)
    if block+refdiff*4>large:large=block+refdiff*4;worst=i;worst_tile=tile(i,ims)
   if i in samples or changed and len(outside)==1:strip[i]=tile(i,ims)
   rows.append([i,round(i/fps,6),round(delta,4),round(flow,4),round(float(gray.std()),3),round(float(cv2.Laplacian(gray,cv2.CV_32F).var()),3),round(refdiff,4),round(block,3)])
 finally:
  for q in caps:q.release()
 if c.get('abertura_pulso'):
  ausentes=testar(poses)
  (output/'poses.json').write_text(json.dumps(dict(poses=poses,faltas=ausentes),ensure_ascii=False,indent=2))
  if ausentes:fail.append('Abertura Pulso alterada ou oclusa em '+', '.join(ausentes))
 if base and large>0 and outside:strip[worst]=worst_tile
 def permitted(a,b):return any(x<=a and y>=b for x,y in c['pausas'])
 stalls=[[a-1,b]for a,b in intervalos(frozen)if b-a+1>=max(2,math.ceil(fps*.05))and not permitted(a-1,b)]
 slow=[[a-1,b]for a,b in intervalos(near)if b-a+1>=max(3,math.ceil(fps*.08))and not permitted(a-1,b)]
 if stalls:fail.append('Sequência de imagens paradas ou quase idênticas fora das pausas declaradas')
 if outside:fail.append('Mudança visível fora do escopo da edição')
 if slow:warn.append('Pouca variação. Verificar pausa, direção e reflexos')
 if peaks:warn.append('Salto visual ou corte. Conferir entradas e saídas')
 if base and c['edicao'] and not legal:warn.append('Não foi observada alteração na janela solicitada')
 if c['modo']=='novo'and h in c['historico']:fail.append('Reutilização integral do filme de referência num trabalho novo')
 if c['modo']=='novo'and max(r[2]for r in rows)<.4:fail.append('Nenhum movimento discernível no filme')
 cols=3 if base else(6 if r<1 else 4)
 tiles=[strip[j]for j in sorted(strip)]
 while len(tiles)%cols:tiles.append(np.zeros_like(tiles[0]))
 if not cv2.imwrite(str(output/'quadros.jpg'),np.vstack([np.hstack(tiles[i:i+cols])for i in range(0,len(tiles),cols)]),[cv2.IMWRITE_JPEG_QUALITY,93]):raise ValueError('Não foi possível gravar a tira')
 with (output/'medidas.csv').open('x',newline='')as fp:
  z=csv.writer(fp);z.writerow(['F','s','delta_cor','fluxo_p90_px','contraste','detalhe','delta_fora','bloco_fora']);z.writerows(rows)
 return {'tecnica':'corrigir'if fail else 'sem bloqueio automático','estetica':'aguarda revisão visual','veredito_do_autor':'pendente','falhas':fail,'rever':warn,'fora_total':len(outside),'fora':intervalos(outside),'maior_desvio':worst if outside else None,'congelamentos':stalls,'movimento_baixo':slow,'cortes_ou_saltos':intervalos(peaks),'amostras':sorted(strip),'referencia_esquerda':bool(base),'video':str(arquivo),'sha256':h,'formato':info}
