import av,json,hashlib
import numpy as np, cv2, csv
from fractions import Fraction
from pathlib import Path
old=Path('../008-PULSO/Labs-Pulso.mp4');new=Path('Labs-Pulso-011.mp4')
def hashes(src):
 with av.open(str(src))as a:
  s=a.streams.video[0]
  assert s.average_rate==60 and (s.width,s.height)==(1080,1920) and len(a.streams.audio)==0
  return {int(p.pts*s.time_base*60):hashlib.sha256(p).hexdigest()for p in a.demux(video=0)if p.pts is not None}
a,b=hashes(old),hashes(new)
assert set(a)==set(b)==set(range(2010))
copies=[i for i in a if a[i]==b[i]]
assert all(i in copies for i in range(2010) if i<404 or i>=625)
vis=set();seq=[]
cv2.setNumThreads(1)
with av.open(str(new))as c, av.open(str(old))as o:
 i=-1;oldframes=o.decode(video=0)
 for i,im in enumerate(c.decode(video=0)):
  assert im.pts*im.time_base==Fraction(i,60),(i,im.pts)
  gray=im.to_ndarray(format='gray')
  key=cv2.resize(gray,(270,480),interpolation=cv2.INTER_AREA)
  vis.add(hashlib.blake2b(key).digest())
  if i<625:
   before=next(oldframes).to_ndarray(format='gray')
   rgb=im.to_ndarray(format='bgr24')
   seq.append([i,round(i/60,6),i in copies,round(float(cv2.absdiff(before,gray).mean()),4),round(float(gray.std()),3)])
   if i in (0,29,43,101,145,163,200,278,360,386,411,423,427,431,434,435,436,439,442,446,451,460,475,500):
    cv2.imwrite('provas/ok/%04d.jpg'%i,rgb)
assert i==2009 and len(vis)==2010
with open('controle/imagem.csv','w')as out:
 w=csv.writer(out);w.writerow(['quadro','s','pacote_original','dif_media_luz_008','contraste']);w.writerows(seq)
report=dict(fps=60,quadros=i+1,duracao=33.5,distintos=len(vis),copiados=len(copies),retocados=[423,452],diferenca_media_maxima_fora_do_retoque=max(r[3]for r in seq if r[0]<423 or r[0]>452),sha256=hashlib.sha256(new.read_bytes()).hexdigest())
Path('controle/video.json').write_text(json.dumps(report,indent=2))
print(report)
