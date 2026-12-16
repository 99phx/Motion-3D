"""J. S. Bach, BWV 846, prelúdio, compassos 1 a 11.
Edição de referência de Franz Kroll, Bach-Gesellschaft XIV, Leipzig, 1866.
Redução para o filme. Uma célula de oito semicolcheias por compasso, com
cortes, sustentações, dobramentos, transposição e orquestração eletrônica.
Não utiliza amostras de gravação musical.
"""
import numpy as np,csv
from scipy import signal
from pathlib import Path
from functools import lru_cache
from scipy.io import wavfile
R=48000
N=2010*800
pi=np.pi
db=lambda x:10**(x/20)
# Cinco alturas de cada figura, primeira e segunda com sustentação no baixo.
NOTAS=[
 (60,64,67,72,76),(60,62,69,74,77),(59,62,67,74,77),(60,64,67,72,76),
 (60,64,69,76,81),(60,62,66,69,74),(59,62,67,74,79),(59,60,64,67,72),
 (57,60,64,67,72),(50,57,62,66,72),(55,59,62,67,71)]
PERFIL=[0,1,2,3,4,2,3,4]
TONALIDADE=-3
def band(a,cutoff,mode='low',n=2):
 return signal.sosfilt(signal.butter(n,cutoff,fs=R,btype=mode,output='sos'),a,axis=0)
def curva(pontos):
 k,val=zip(*pontos)
 return np.interp(np.arange(N)/800,k,val)
def room(src,duration,seed,delay,bright):
 # Reflexões iniciais e campo difuso estéreo descorrelacionado.
 gen=np.random.default_rng(seed)
 n=round(duration*R)
 t=np.arange(n)/R
 out=np.zeros_like(src)
 for ch in range(2):
  mono=src[:,ch]*.7+src[:,1-ch]*.3
  ir=gen.normal(0,1,n)*np.minimum(1,t/.018)*np.exp(-6.3*t/duration)
  ir=band(band(ir,bright),260,'high')
  ir*=.65/max(np.linalg.norm(ir),1e-8)
  for j,a in enumerate([.29,-.23,.19,.17,-.13]):
   pos=int((.005+j*.013+gen.random()*.012)*R)
   if pos<n:ir[pos]+=a
  start=int((delay+.0027*ch)*R)
  out[start:,ch]=signal.oaconvolve(mono,ir)[:len(src)-start]
 return out
def stereo(x,pan):
 return x[:,None]*np.sqrt([1-pan,1+pan])[None,:]
@lru_cache(maxsize=150)
def timbre(pitch,patch,length):
 # Todos os osciladores recebem a nota escrita ou sua oitava.
 hz=440*2**((pitch-69)/12)
 t=np.arange(int(R*length),dtype='float64')/R
 phi=2*pi*hz*t
 if patch=='vidro':
  phase=phi+.15*(1-np.exp(-48*t))
  y=np.sin(phase+.62*np.exp(-13*t)*np.sin(2.004*phase))+.23*np.sin(phase*2.001)*np.exp(-5*t)
  y+=.082*np.sin(phase*3.012)*np.exp(-11*t)+.043*np.sin(phase*5.12)*np.exp(-41*t)
  y*=(1-np.exp(-1200*t))*np.exp(-5.7*t)
 elif patch=='fibra':
  y=np.sin(phi+(.32+1.3*np.exp(-26*t))*np.sin(phi*1.001))+.22*np.sin(phi*1.997)*np.exp(-5.1*t)
  y+=.14*np.sin(phi*3.01)*np.exp(-18*t)
  y*=(1-np.exp(-470*t))*np.exp(-7.9*t)
 elif patch=='baixo':
  a=phi+.45*(1-np.exp(-43*t))
  y=.87*np.sin(a)+.35*np.sin(2*a+.05)+.173*np.sin(3*a+.5)
  y+=.115*np.sin(4*a)*np.exp(-6*t)+.09*np.sin(5*a+.13)*np.exp(-8*t)
  y=np.tanh(1.29*y)*(1-np.exp(-88*t))*np.exp(-1.32*t)
 else:
  y=np.zeros_like(t)
  for i in range(1,10):
   off=np.sin(pitch*47.9+i*2.53)*pi
   trem=.032*i*np.sin(2*pi*.74*t+off)
   y+=(np.sin(phi*i*.9968+off+trem)+np.sin(phi*i*1.0031-off-trem)+.64*np.sin(phi*i+off*.4))/(2.4*i**1.33)
  y*=(1-np.exp(-7.6*t))*np.exp(-.61*t)
 tail=.045 if patch in ('vidro','fibra') else (.12 if patch=='baixo' else .34)
 y*=np.sin(pi*.5*np.minimum(1,(length-t)/min(length*.6,tail)))**2
 return y.astype('f')
def make():
 rows=[];notes=[]
 # Início, duração, compassos, gesto, timbre, intensidade. Uma só partitura.
 def passage(bars,frames,title,patch,gain,hold=False):
  for m,a,b in zip(bars,frames,frames[1:]):
   rows.append((a,b,m,title,patch,gain,hold))
 passage([1,2,3,4],[0,48,103,163,222],'Aro e agente','fibra',-2)
 passage([5,6,7,8,9],[222,270,316,360,425,498],'Expansão','vidro',-2)
 passage([10,11],[509,621,743],'Travessia da janela','fibra',-6,True)
 passage([1],[742,834],'Botão','vidro',-5)
 passage([2,3],[849,908,965],'Portal','fibra',0)
 passage([4,5,6,7,8,9,10,11],[965,1031,1101,1168,1234,1295,1352,1410,1463],'Avenida e túnel','vidro',1)
 passage([1,2],[1463,1521,1584],'Reflexo','fibra',0)
 passage([3,4],[1590,1669,1736],'Mudança de escala','vidro',-2)
 passage([1,2,3],[1736,1781,1827,1874],'Estrela e pixels','fibra',.3)
 passage([4],[1874,1999],'Assinatura','vidro',.4,True)
 path=Path('sessao')
 music=np.zeros((N,2),dtype='f'); pads=np.zeros_like(music);bass=np.zeros_like(music)
 def place(dst,patch,pitch,f,length,vol,pan):
  onset=round(f*800)
  length=max(.07,round(length,2))
  seg=timbre(pitch,patch,length)
  n=min(len(seg),N-onset)
  if n<=0:return
  dst[onset:onset+n]+=stereo(seg[:n],pan)*db(vol)
  notes.append([round(f,3),length,int(pitch),patch,round(vol,2),round(pan,3)])
 for a,b,m,title,patch,gain,hold in rows:
  chord=[x+TONALIDADE for x in NOTAS[m-1]]
  dur=(b-a)/60
  active=a>=849 and a<1584
  reg=-12 if 498<a<743 else 0
  for j,k in enumerate(PERFIL):
   if hold and j>=5:continue
   f=a+(b-a)*(j/8 if not hold else [0,.035,.066,.104,.153][j])
   place(music,patch,chord[k]+reg,f,1.21 if hold else .9,gain+[-8,-12,-8,-10,-7,-13,-13,-12][j]+(-7 if hold and a<1000 else 0),[-.06,.14,-.24,.29,-.12,.24,.08,-.21][j])
   if active or a in [360,425,1874]:
    place(music,'fibra',chord[k]-12,f+.52,.71,gain-16-.56*j,.32*np.cos(j*1.61))
  # Oitavas sustentadas do primeiro baixo e das vozes da própria figura.
  place(bass,'baixo',chord[0]-24,a,dur+.075,gain-6,.0)
  for j in [0,1,2,3,4]:
   t=a+(b-a)*j*(.021 if hold else .125)
   length=(b-t)/60+(.35 if hold else .21)
   place(pads,'halo',chord[j]-(12 if j in [0,2,4] else 0),t,length,gain-(15 if active or hold else 17),[-.2,.54,.27,-.61,-.12][j])
 # Retornos de fita filtrados e duas profundidades da mesma gravação.
 wet=room(music,1.65,330,.028,5700)
 for sec,l in [(.183,.115),(.346,.067),(.514,.036)]:
  shift=int(R*sec)
  wet[shift:]+=l*band(music[:-shift,::-1],4000)
 drive=curva([(0,.4),(165,.6),(275,.49),(411,.8),(515,.14),(721,.24),(855,.45),(942,1),(1125,.73),(1293,.86),(1472,1),(1577,.23),(1707,.29),(1811,.91),(1940,.48),(2009,.35)])[:,None]
 out=band(music,2660)+drive*band(music,2660,'high')+.47*wet
 out+=band(pads,4000)*1.41+room(pads,2.63,192,.037,3700)*.62
 out+=bass*.94
 out=band(out,31,'high')
 # Pausas anteriores a cada contato, filtro de cabine e respiração da cauda.
 tone=curva([(0,1),(455,1),(490,.63),(505,.09),(617,.035),(688,.29),(766,.89),(822,.38),(841,.12),(907,.9),(915,1),(1544,1),(1605,.10),(1634,.38),(1668,.92),(1942,.89),(2010,.14)])[:,None]
 dry=band(out,820)
 out=dry+(out-dry)*tone
 automation=[(0,-1),(22,-1),(28,-6),(37,-1),(79,-.5),(124,0),(155,-1),(162,-10),(185,-7),(206,-2),(235,-1),(315,.4),(357,-2),(379,0),(402,-1),(426,-3),(463,-1),(484,-4),(496,-26),(503,-30),(536,-8),(577,-5),(614,-6),(642,-1),(676,-2),(745,0),(799,-1),(822,-7),(834,-35),(841,-29),(856,-6),(889,-1),(907,-4),(921,.4),(1050,0),(1110,-2),(1160,0),(1228,-1),(1294,-3),(1314,0),(1465,1),(1545,.3),(1571,-2),(1598,-13),(1629,-5),(1657,-1),(1670,-3),(1722,1),(1766,1),(1789,-6),(1809,-1),(1864,-2),(1874,1),(1914,-1),(1957,-3),(1981,-8),(1999,-20),(2010,-56)]
 out*=db(curva(automation))[:,None]
 for n,h,data in [('mapa-bach',['F_entrada','F_saida','compasso_BWV846','cena','timbre','dB','sustentar'],rows),('notas',['quadro','duracao_s','MIDI','timbre','dB','pan'],notes),('automacao-musica',['quadro','dB'],automation)]:
  with (path/(n+'.csv')).open('w',newline='')as fp:
   w=csv.writer(fp);w.writerow(h);w.writerows(data)
 return out.astype('f')
if __name__=='__main__':
 x=make();np.save('provas/bach.npy',x);wavfile.write('provas/bach.wav',R,(x*.8/np.abs(x).max()).astype('f'))
 print('Prelúdio',x.shape,np.max(np.abs(x)))
