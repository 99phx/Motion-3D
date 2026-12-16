"""Arco. Som de objeto criado com atrito, impulsos filtrados e turbulência."""
import sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
import csv
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=False)
sr=48000
n=sr*15
rng=np.random.default_rng(13027)
stem={k:np.zeros((n,2)) for k in ('01-Ponta','02-Mecanica','03-Ar','04-Superficie')}
rows=[]
def env(a):
 a=np.clip(a,0,1)
 return a*a*(3-2*a)
def noise(t,lo,hi,order=2):
 x=rng.normal(size=len(t)+1200)
 y=signal.sosfilt(signal.butter(order,(lo,hi),btype='bandpass',output='sos',fs=sr),x)[1200:]
 return y/max(.000001,y.std())
def lay(s,f,x,pan,level,what):
 off=round(f*800)
 p=np.linspace(*pan,len(x)) if type(pan)==tuple else np.full(len(x),pan)
 a=np.column_stack([np.sqrt((1-p)*.5),np.sqrt((1+p)*.5)])*(level*x)[:,None]
 start=max(off,0);end=min(off+len(x),n)
 stem[list(stem.keys())[s-1]][start:end]+=a[start-off:end-off]
 rows.append([what,list(stem.keys())[s-1],f,start,end,round(level,4)])
def stroke(f,g,level,pan):
 t=np.arange(int((g-f)*800))/sr
 dt=t/t[-1]
 grit=noise(t,1960,4410,2)*.23+noise(t,715,1820)*.28+noise(t,2730,2930)*.18
 bumps=np.maximum(.0,noise(t,4,31,1))**1.15
 grains=grit*(.6+.32*bumps+.13*np.abs(noise(t,45,120)))
 p=env(t/.016)*env((t[-1]-t)/.053)*(.75+.32*np.cos(2*np.pi*(1.39*dt-.31)))
 skips=np.maximum(.0,noise(t,14,126,3)-1.19)*.11
 taps=noise(t,2680,6470,1)*skips
 lay(1,f,(grains+taps)*p,pan,level*.88,'Atrito da ponta')
def whoosh(a,b,c,level,pan,speed=1,kind='Ar'):
 t=np.arange(round((c-a)*800))/sr
 peak=(b-a)/60
 e=env(t/peak)*env((t[-1]-t)/(t[-1]-peak))
 k1=noise(t,103*speed,254*speed,2)
 k2=noise(t,460*speed,1070*speed,2)
 k3=noise(t,1260*speed,4730*speed,2)
 # A passagem afina ao chegar e fica abafada na saída.
 u=(t-peak)
 front=np.exp(-((u+.014)/(.22*peak+.026))**2)
 rustle=(.78+.23*np.clip(noise(t,6,24),-1.5,1.5))
 u=e**1.34
 v=(.26*k1+.23*k2*u+(k3*.12+k2*.14)*front*rustle)*u
 # Fluxo de ar na passagem por uma fenda. A banda de ruído desce enquanto o objeto se afasta.
 pos=np.cumsum(.47+1.32*env((peak-t)/(.26*peak+.062)+.49))
 src=noise(np.arange(round(pos[-1])+8),338*speed,493*speed,3)
 v+=.24*np.interp(pos,np.arange(len(src)),src)*u**1.61
 lay(3,a,v,pan,level,kind)
def impact(f,level,pan,scale=1,hard=1,kind='Encaixe',s=2):
 t=np.arange(round(.275*sr))/sr
 tx=t*scale
 bass=noise(t,65*scale,224*scale)*.79*np.exp(-tx*43)
 body=noise(t,255*scale,640*scale)*.53*np.exp(-tx*98)
 edge=noise(t,1230*scale,5300*scale)*np.exp(-tx*290)*.60*hard
 echo=noise(t,680*scale,1230*scale)*env((tx-.009)/.00043)*np.exp(-np.maximum(0,tx-.009)*173)*.30
 # Impulso de uma carcaça curta com modos inarmônicos, sem altura sustentada.
 modes=np.zeros(len(t))
 for k,(hz,tail,amp) in enumerate([(484,.026,.74),(874,.014,.51),(2489,.018,.30),(4270,.012,.22)]):
  vel=hz*(1+.65*np.exp(-tx/.004))*rng.uniform(.92,1.11)
  modes+=amp*np.sin(np.cumsum(vel)*(2*np.pi*scale/sr))*np.exp(-tx/tail)
 if 'Amostra' in kind or 'amostra' in kind or 'Concha' in kind:
  modes*=.83
 if 'Almofada' in kind or 'Letra' in kind or 'Ponta' in kind:
  modes*=.41
  bass*=1.54
 if 'Anel' in kind or 'Mola' in kind:
  modes*=.58
  edge*=1.31
 click=(.29*bass+.38*body+.52*edge+.39*echo+.92*modes)*env(tx/.00025)
 lay(s,f,click,pan,level,kind)
def tap(f,l,p,kind):
 impact(f,l,p,1.66,.64,kind,4)
 impact(f+.91,l*.44,p,1.09,.55,kind,4)
def boom(f,gain,pan=0,kind='Pressão'):
 t=np.arange(round(.55*sr))/sr
 body=noise(t,42,86,3)*.79+noise(t,71,138,2)*.21
 body*=env(t/.012)*np.exp(-t*11.5)
 lay(2,f,body,pan,gain*.69,kind)
def grains(a,b,count,gain,side,kind):
 for x in np.sort(rng.uniform(0,1,count)):
  f=a+(b-a)*x
  t=np.arange(round(sr*rng.uniform(.015,.070)))/sr
  hi=rng.uniform(4800,9300)
  y=noise(t,hi*.37,hi)*np.exp(-t*rng.uniform(162,421))*env(t/.00035)
  lay(4,f,y,rng.uniform(-.68,.68)*side,gain*rng.uniform(.16,.74),kind)
def textile(a,b,gain,pan,kind):
 t=np.arange(round((b-a)*800))/sr
 u=t/t[-1]
 damp=env(u/.126)*env((1-u)/.42)
 cloth=noise(t,245,945)*.55+noise(t,1260,2880)*.41
 lay(4,a,cloth*damp*(.41+.19*abs(noise(t,10,83))),pan,gain,kind)
def rasp(a,b,gain,pan,kind):
 t=np.arange(round((b-a)*800))/sr;u=t/t[-1]
 pulses=np.zeros(len(t))
 for j in range(22):
  k=int(len(t)*(j/22)**.76)
  pulses[k]=rng.uniform(.3,1)
 y=signal.sosfilt(signal.butter(2,[730,3180],btype='bandpass',output='sos',fs=sr),pulses)
 y*=env(u/.10)*env((1-u)/.29)
 lay(2,a,y/(y.std()+1e-6),pan,gain*.48,kind)
# Abertura e papel
stroke(-3,57,.103,(-.27,.38));stroke(28,63,.046,(-.44,-.62))
stroke(60,80,.067,(.5,.22));stroke(74,96,.086,(.36,.52))
whoosh(-5,23,53,.034,(-.37,.26),1.33,'Recuo da lente')
impact(58,.092,.36,1.44,.48,'Mudança de pressão',1)
whoosh(62,77,87,.044,0,1.43,'Botão na tela')
impact(95,.094,.51,2.05,.34,'Saída da ponta',1)
whoosh(96,113,131,.064,(.64,.23),.83,'Descida da caneta')
tap(130,.235,.29,'Ponta no botão');impact(134,.17,.24,.81,.34,'Curso da tecla')
boom(134,.135,.25);tap(141,.069,.50,'Soltura')
# O fio técnico, o couro e as duas conchas
whoosh(131,164,214,.072,(-.25,.18),.89,'Leitura do desenho')
grains(146,194,42,.037,1,'Grade')
textile(146,194,.025,(-.48,.61),'Relevo')
whoosh(165,187,209,.049,(.25,-.44),1.61,'Arco de cima')
impact(194,.115,0,.77,.65,'Fim da varredura')
textile(202,252,.029,(-.64,.36),'Almofada')
whoosh(196,228,251,.067,(-.39,.35),.89,'Separação das peças')
rasp(225,248,.012,.31,'Trilho')
whoosh(237,261,283,.085,(-.36,.48),.82,'Aproximação da lente')
impact(266,.162,-.21,.94,.56,'Almofada interna')
impact(273,.168,.37,.75,.52,'Almofada externa')
impact(287,.174,.24,1.23,1,'Anel de metal')
impact(295.7,.262,.18,.82,.98,'Trava da tampa');boom(296,.133,.15)
impact(296.92,.128,.17,1.91,.98,'Mola da tampa')
whoosh(290,306,327,.069,(.44,-.2),1.09,'Abertura para a paleta')
for j in range(4):impact(314+j*3.5,.083+j*.004,-.48+j*.32,1.7-.11*j,.43,'Amostra no suporte',4)
# Material
textile(363,382,.029,-.19,'Pressão da amostra')
tap(375,.118,-.17,'Desencaixe da amostra')
whoosh(373,396,418,.072,(-.24,-.04),1.18,'Primeira rotação')
whoosh(390,413,442,.091,(-.04,.35),.75,'Passagem da amostra')
whoosh(419,433,441,.061,(.15,.42),1.88,'Aproximação da concha')
impact(437,.274,.32,.78,.52,'Contato com a concha')
impact(438.4,.119,.32,1.74,.66,'Travamento da amostra')
boom(437,.181,.29)
whoosh(437,449,478,.111,(.36,.06),.86,'Onda de cor')
grains(440,467,32,.019,1,'Pigmento')
textile(443,486,.023,(.24,-.3),'Acabamento')
whoosh(456,477,498,.043,(.41,-.37),.94,'Mudança de face')
# Grade de acabamentos, retorno do arco e assinatura
whoosh(478,506,549,.092,(-.51,.36),.87,'Giro do modelo')
whoosh(502,538,584,.076,(-.2,.24),.73,'Recuo para a coleção')
rasp(512,547,.011,-.37,'Posições')
textile(537,574,.031,(.68,-.54),'Giro das almofadas')
whoosh(556,583,615,.040,(.44,-.40),1.46,'Coluna direita')
whoosh(573,607,633,.056,(-.42,.5),.79,'Coluna esquerda')
whoosh(611,642,669,.098,(-.56,.22),.89,'Retorno ao centro')
impact(654,.106,.1,.83,.59,'Reentrada')
textile(654,687,.043,(.39,-.54),'Cor da marca')
rasp(662,686,.013,0,'Guias retráteis')
impact(683,.158,-.32,1.27,.82,'Concha esquerda')
impact(685,.181,.26,1.16,.88,'Concha direita')
whoosh(676,700,722,.074,(-.26,.12),.94,'Retração')
impact(700,.164,0,.67,.39,'Arco externo')
whoosh(698,716,753,.096,(.12,-.11),.69,'Abertura do arco interno')
boom(725,.126,0,'Assentamento')
whoosh(729,756,792,.086,(.12,-.48),.83,'Símbolo para a esquerda')
impact(778,.18,-.38,1.21,.64,'Marca')
whoosh(771,791,817,.054,(-.4,.34),1.49,'Palavra')
for i in range(4):impact(783+3.02*i,.087-i*.009,-.09+i*.13,1.61,.43,'Letra',4)
textile(796,827,.015,(-.49,.49),'Assinatura')
whoosh(793,816,881,.033,(.33,-.29),.81,'Reflexo final')
# Resposta curta de sala compartilhada, estéreo e dinâmica vinculada.
ir=np.zeros((round(sr*.34),2))
for ch in range(2):
 t=np.arange(len(ir))/sr
 rv=noise(t,161,5150)*np.exp(-t*21)*env((t-.012)/.012)
 ir[:,ch]=rv/np.linalg.norm(rv)*.156
 for j,gain in enumerate([.106,.076,.046,.03]):
  ir[round(sr*(.0052+j*.0099+rng.uniform(0,.0021))),ch]+=gain
 ir[0,ch]=1
for name,x in stem.items():
 y=signal.fftconvolve(x,ir,axes=0)[:n]
 y=signal.sosfilt(signal.butter(2,32,fs=sr,btype='highpass',output='sos'),y,axis=0)
 y[:280]*=np.linspace(0,1,280)[:,None]
 y[-4000:]*=np.linspace(1,0,4000)[:,None]
 stem[name]=y
mix=sum(stem.values())
gain=float(sys.argv[2]) if len(sys.argv)>2 else 4.36
drive=mix*gain
scale=.86*np.tanh(drive/.86)/np.where(np.abs(mix)>1e-8,mix,1.)
for key,x in stem.items():stem[key]=x*scale
mix=sum(stem.values())
for key,x in list(stem.items())+[('Mix',mix)]:
 write(out/(key+'.wav'),sr,x.astype(np.float32))
 print(key,round(20*np.log10(np.max(abs(x))),2),'dBFS')
with (out/'Mapa.csv').open('w',newline='') as h:
 w=csv.writer(h);w.writerow(['Objeto','Grupo','Quadro inicial','Amostra inicial','Fim exclusivo','Ganho antes do barramento'])
 w.writerows(sorted(rows,key=lambda a:a[2]))
