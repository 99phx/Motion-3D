"""Mixer de Pulso · 60 fps e 48 kHz. Rodar na raiz do projeto.
Os recortes e ganhos em sessao/gestos.csv são a entrada de edição.
A versão muda é preservada. Não substitui os originais da Artlist."""
from pathlib import Path
import subprocess as sp,hashlib,json,sys,csv,math
import numpy as np
from scipy import signal,ndimage
from functools import lru_cache
from bach import room,band,db,curva,R,N,make
from scipy.io import wavfile
from fractions import Fraction
T=Path('sessao')
OUT=Path('audio')
OUT.mkdir(exist_ok=True)
Path('provas').mkdir(exist_ok=True)
Path('controle').mkdir(exist_ok=True)
groups=['Corpo','Interface','Movimento','Ambiente']
tracks={k:np.zeros((N,2),dtype='f') for k in groups}
sends={k:np.zeros((N,2),dtype='f')for k in groups}
items=[]
def wav(p,x):
 sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','pcm_s24le',str(p)],input=np.ascontiguousarray(x,dtype='<f4').tobytes(),check=True)
@lru_cache(maxsize=20)
def load(name):
 file=Path('artlist')/name
 src=[d for d in csv.DictReader((T/'fontes.csv').open())if d['arquivo']==name][0]
 assert hashlib.sha256(file.read_bytes()).hexdigest()==src['sha256'],name
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(file),'-f','f32le','-ar',str(R),'-ac','2','-']),dtype='<f4').reshape(-1,2)
def textura(y,name,f,t):
 # Fragmenta os reflexos do vidro em atrasos cruzados. A curta resposta
 # muda de comprimento com o tamanho da peça na tela.
 if name=='cristal.wav' and 231<=f<=358:
  y=band(y,4360)
  body=y.copy()
  for j,(delay,vol) in enumerate([(.003,.46),(.007,-.33),(.012,.29),(.019,.22)]):
   q=round(R*delay*(1.13+(f%7)*.027))
   y[q:]+=body[:-q,::-1]*vol
  y*=np.exp(-1.97*t)[:,None]
 # Cada janela ilumina uma região do espectro segundo a frente de pixels.
 if (name in ['dados.wav','fluxo.wav','arco.wav','lente.wav'] and 946<=f<=1242) or (f in [777,1794,1823,1604]):
  z=np.zeros_like(y)
  pos=t*t*(3-2*t)
  for j,hz in enumerate([480,860,1380,2390,3760,6340,8810]):
   mask=np.exp(-((pos-j/6)/.24)**2)
   z+=band(band(y,hz*.66,'high'),hz*1.31)*mask[:,None]
  y=y*.23+z
 # Vapor e vidro recebem reflexos difusos curtos e diferentes em cada canal.
 if name=='agua.wav' or f in [1827,1839,1853,1866,845,163]:
  delay=room(y,.174,992+f,.002,7800)
  y=.31*y+1.25*delay if name=='agua.wav' else .67*y+.8*delay
 return y
def place(track,clip,start):
 off=max(0,-start); at=max(0,start);length=min(N-at,len(clip)-off)
 if length>0:track[at:at+length]+=clip[off:off+length]
def effect(row):
 frame,k,title,name,*params=row
 frame=int(frame);a,b,mark,speed,level,left,right,hp,lp,wet,attack,release,bend,width=map(float,params)
 raw=load(name)
 lo=round(a*R);hi=round(b*R)
 assert 0<=lo<hi<=len(raw),(name,hi,len(raw))
 y=raw[lo:hi]; pos=round(mark*R)-lo
 if speed<0:y=y[::-1].copy();pos=len(y)-1-pos
 if abs(speed)>1 or bend:
  maxspeed=abs(speed)*(1+abs(bend)/2)
  y=band(y,min(19600,20200/maxspeed),n=6)
 # A velocidade muda de forma contínua. A integral também transforma a marca.
 n=round(len(y)/abs(speed))
 t=(np.arange(n)+.5)/n
 index=(t+.5*bend*(t*t-t))*len(y)-.5
 contact=int(np.searchsorted(index,pos))
 y=np.column_stack([np.interp(index,np.arange(len(y)),v) for v in y.T])
 y=textura(band(band(y,hp,'high'),lp),name,frame,t)
 # Bordas com potência suave. A posição se move com o objeto no quadro.
 fade=np.sin(np.pi/2*np.minimum(1,t*n/(R*.001*attack)))**2
 fade*=np.sin(np.pi/2*np.minimum(1,(1-t)*n/(R*.001*release)))**2
 y=(y-y.mean(axis=1,keepdims=True)) * width + y.mean(axis=1,keepdims=True)
 peak=np.sqrt(max(1e-10,ndimage.uniform_filter1d(np.mean(y**2,axis=1),size=1728,mode='constant').max()))
 gain=db(level)/peak
 pan=left+(right-left)*(t*t*(3-2*t))
 v=y*(gain*fade[:,None])*np.sqrt(np.column_stack([1-pan,1+pan]))
 start=frame*800-contact
 place(tracks[k],v,start);place(sends[k],v*wet,start)
 items.append([frame,title,k,name,round(max(0,start)/R,6),round(frame/60,6),round(min(N,start+n)/R,6),start,contact,round(float(20*np.log10(gain)),2),level])
def loud(x):
 # Leitura integrada EBU R128, com a porta de medição do FFmpeg.
 r=sp.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','loudnorm=I=-15:LRA=12:TP=-1.3:print_format=json','-f','null','-'],input=np.ascontiguousarray(x,dtype='f').tobytes(),capture_output=True,check=True)
 log=r.stderr.decode()
 return {k:float(v)for k,v in json.loads(log[log.rindex('{'):log.rindex('}')+1]).items()if k in ['input_i','input_tp','input_lra']}
def meter(k,x):
 print(k,round(20*math.log10(float(np.abs(x).max())),1),round(20*math.log10(float(np.mean(x*x))**.5),1),flush=True)
def main():
 reader=csv.reader((T/'gestos.csv').open())
 next(reader)
 for row in reader:effect(row)
 with Path('controle/posicoes.csv').open('w',newline='')as out:
  w=csv.writer(out);w.writerow(['F','gesto','grupo','arquivo','entrada_projeto_s','marca_projeto_s','saida_projeto_s','origem_em_amostras','marca_no_recorte_amostras','ganho_dB','alvo_dB']);w.writerows(items)
 for j,k in enumerate(groups):
  x=tracks[k]
  send=sends[k]
  hot=room(send,[.43,.79,1.18,1.68][j],380+j,[.009,.017,.024,.019][j],[5670,9106,6200,3742][j])
  x+=hot
  delay=round([.066,.11,.145,.199][j]*R)
  x[delay:]+=.28*band(send[:-delay,::-1],3630)
  # Graves centrais para manter a pressão depois da soma mono.
  lo=band(x,133);x+=lo.mean(1,keepdims=True)-lo
  x[:240]*=np.linspace(0,1,240)[:,None];x[-4800:]*=np.linspace(1,0,4800)[:,None]
  # Amortece apenas os picos de poucos milissegundos de tecla, gelo e metal.
  x[:]=np.sign(x)*np.where(abs(x)<.288,abs(x),.288+.16*np.tanh((abs(x)-.288)/.16))
  meter(k,x)
 # Preparação do impacto, isolamento da janela e separação do último efeito.
 moves=[(0,0),(482,0),(490,-1.3),(496,-10),(499,-17),(500,-1),(502,0),(603,0),(622,-2),(630,-6),(657,-3),(685,0),(819,0),(833,-11),(835,-19),(837,0),(863,0),(1287,0),(1310,-1),(1349,0),(1574,0),(1600,-4),(1625,-2),(1661,0),(1952,0),(2010,-46)]
 params=json.load((T/'niveis.json').open())
 for k in groups:tracks[k]*=db(curva(moves)+params[k])[:,None]
 music=np.load('provas/bach.npy')if '--rapido' in sys.argv else make()
 music*=db(params['Musica']) 
 # Ganho compartilhado. As cinco pistas somam novamente o master.
 raw=sum(tracks.values())+music
 meter('Pre',raw)
 pre=loud(raw)
 mult=db(params['LUFS']-pre['input_i'])
 # Limitador de pico com antecipação de 4 ms e retorno de 85 ms.
 amp=np.max(np.abs(raw),axis=1)*mult
 peaks=ndimage.maximum_filter1d(amp,size=385,mode='nearest',origin=-1)
 need=np.maximum(0,20*np.log10(np.maximum(1e-7,peaks))-params['Teto'])
 block=need.reshape(-1,48).max(axis=1)
 for i in range(1,len(block)):block[i]=max(block[i],block[i-1]*.988)
 shaped=np.interp(np.arange(N)/48,np.arange(len(block))+.5,block)
 control=ndimage.gaussian_filter1d(shaped,49,mode='nearest')
 env=mult*db(-control)
 print('Antes',pre,'ganho',round(20*np.log10(mult),2),'redução máx',round(control.max(),2))
 for k,v in tracks.items():v*=env[:,None]
 music*=env[:,None]
 effects=sum(tracks.values())
 full=effects+music
 # Fim da cauda em zero.
 for x in [music,effects,full,*tracks.values()]:x[-600:]*=np.linspace(1,0,600)[:,None]
 levels={}
 for k,v in [('Mix',full),('Efeitos',effects),('Musica',music),*tracks.items()]:
  meter(k,v);wav(OUT/(k+'.wav'),v)
  if k in ['Mix','Efeitos','Musica']:levels[k]=loud(v)
 print(levels)
 np.save('provas/master.npy',full)
 metrics={'fontes':len(set(x[3]for x in items)),'eventos':len(items),'amostras':len(full),'Hz':R,'dB':levels,'ganho_geral_dB':round(20*np.log10(mult),3),'reducao_max_dB':round(control.max(),2)}
 Path('controle/mix.json').write_text(json.dumps(metrics,indent=2,ensure_ascii=False))
 with Path('controle/volumes.csv').open('w',newline='')as out:
  w=csv.writer(out);w.writerow(['F','s','reducao_pico_dB']+list(tracks)+['Musica','Efeitos','Mix'])
  def rms(x):return np.round(10*np.log10(1.e-12+(x*x).reshape(-1,1600).mean(1)),2)
  w.writerows(zip(range(2010),np.round(np.arange(2010)/60,6),np.round(control.reshape(-1,800).max(1),2),*[rms(x)for x in [*tracks.values(),music,effects,full]]))
if __name__=='__main__':main()
