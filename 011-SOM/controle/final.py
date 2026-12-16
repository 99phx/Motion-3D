from pathlib import Path
import av,numpy as np,subprocess as sp,hashlib,csv,json
from scipy.io import wavfile
from scipy import signal
from fractions import Fraction
base='Labs-Pulso-011.mp4'; full='Labs-Pulso-Som.mp4'
def check(f,frames,aud):
 with av.open(f)as v:
  track=v.streams.video[0]
  assert (track.width,track.height,track.frames,track.average_rate)==(1080,1920,frames,60)
  assert len(v.streams.audio)==aud
  if aud:
   a=v.streams.audio[0];assert a.rate==48000 and a.channels==2 and a.duration*a.time_base==Fraction(frames,60) and a.start_time==0
  hashes={}
  for p in v.demux(video=0):
   if p.pts!=None:hashes[p.pts*p.time_base]=hashlib.sha256(p).digest()
  assert set(hashes)==set(Fraction(i,60)for i in range(frames))
  return hashes
assert check(full,2010,1)==check(base,2010,0)
assert check('Labs-Abertura.mp4',576,0)==check('Labs-Abertura-Som.mp4',576,1)
def wav(n):
 r,x=wavfile.read('audio/'+n+'.wav');assert x.shape==(1608000,2)and r==48000;return x.astype('float64')/2**31
m=wav('Mix');s=wav('Efeitos');mus=wav('Musica')
delta=float(np.abs(m-s-mus).max())
delta2=float(np.abs(s-sum(wav(n)for n in ['Corpo','Movimento','Interface','Ambiente'])).max())
assert max(delta,delta2)<1.e-6
raw=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',full,'-vn','-ar','48000','-f','f32le','-']),dtype='<f4').reshape(-1,2)[:len(m)]
assert raw.shape==m.shape
lag=[]
for i in [29,163,360,435,500,837,1117,1307,1604,1794,1920]:
 lo=i*800-9600;hi=i*800+9600
 kc=signal.correlate(raw[lo:hi].mean(1),m[lo:hi].mean(1),mode='full')
 lag.append(int(kc.argmax()-(hi-lo-1)))
assert max(abs(i)for i in lag)<=1
mono=raw.mean(axis=1)
corr=float(np.corrcoef(raw.T)[0,1])
rows=list(csv.DictReader(open('controle/posicoes.csv')))
assert all(int(r['F'])*800==int(r['origem_em_amostras'])+int(r['marca_no_recorte_amostras'])for r in rows)
r=sp.run(['ffmpeg','-nostats','-i',full,'-vn','-af','loudnorm=I=-15:TP=-1.3:LRA=11:print_format=json','-f','null','-'],capture_output=True)
l=r.stderr.decode();q=json.loads(l[l.rindex('{'):l.rindex('}')+1])
info=dict(quadros=2010,video_identico_entre_copias=True,marcas=len(rows),desvios_amostras=lag,correlacao_estereo=round(corr,4),residuo_mix=delta,residuo_grupos=delta2,LUFS=float(q['input_i']),dBTP=float(q['input_tp']),sha256=hashlib.sha256(Path(full).read_bytes()).hexdigest())
Path('controle/entrega.json').write_text(json.dumps(info,indent=2))
print(info)
