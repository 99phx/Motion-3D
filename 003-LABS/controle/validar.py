from pathlib import Path
import numpy as np,cv2,subprocess,csv,json,hashlib,sys
from fractions import Fraction
video=Path('Labs-Ucrania.mp4')
data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','frame=pts','-show_streams','-of','json',str(video)]))
assert len(data['streams'])==1
s=data['streams'][0];base=Fraction(s['time_base'])
assert s['codec_type']=='video' and s['width']==1920 and s['height']==1080 and Fraction(s['avg_frame_rate'])==60 and float(s['duration'])==17
assert len(data['frames'])==1020 and all(d['pts']*base==Fraction(i,60)for i,d in enumerate(data['frames']))
cap=cv2.VideoCapture(str(video));hist=[];hashes=set();px=None;dups=[];stitched=[];seq=[]
root=Path('controle/checagem');root.mkdir(parents=True,exist_ok=True)
tiles=[9,37,63,81,112,149,170,215,265,298,303,320,345,365,397,430,455,473,514,536,580,622,650,675,683,687,690,694,695,696,713,728,741,766,772,793,822,849,880,905,928,945,949,950,955,962,978,1019]
for i in range(1020):
 ok,bgr=cap.read()
 assert ok
 key=hashlib.blake2s(cv2.resize(bgr,(960,540),interpolation=cv2.INTER_AREA)).digest()
 if key in hashes:dups.append(i)
 hashes.add(key)
 q=cv2.resize(bgr,(384,216),interpolation=cv2.INTER_AREA)
 lum=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY)
 hist.append([i,round(i/60,6),round(float(lum.mean()),3),round(float(lum.std()),3),round(float(cv2.absdiff(q,px).mean()),4) if i else None])
 px=q
 if i in tiles or i in [667,673,680,749,780,810,829,871,914,936,958,988]:
  cv2.imwrite(str(root/f'{i:04}.jpg'),cv2.resize(bgr,(960,540),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,93])
  if i in tiles:
   tile=q.copy();cv2.rectangle(tile,(0,196),(49,216),(0,0,0),-1);cv2.putText(tile,str(i),(4,211),cv2.FONT_HERSHEY_SIMPLEX,.44,(240,240,240),1,cv2.LINE_AA);stitched.append(tile)
 seq.append(cv2.resize(bgr,(148,83),interpolation=cv2.INTER_AREA))
 if len(seq)==180 or i==1019:
  while len(seq)%12:seq.append(np.zeros_like(seq[0]))
  cv2.imwrite(str(root/f'tira-{i//180:02}.jpg'),np.vstack([np.hstack(seq[k:k+12])for k in range(0,len(seq),12)]));seq=[]
assert not cap.read()[0]
cap.release()
cv2.imwrite(str(root/'sequencia.jpg'),np.vstack([np.hstack(stitched[k:k+4])for k in range(0,len(stitched),4)]),[cv2.IMWRITE_JPEG_QUALITY,95])
with open('controle/medidas.csv','w',newline='') as out:
 w=csv.writer(out);w.writerow(['quadro','segundo','luma','contraste_desvio','diferenca']);w.writerows(hist)
print('transições',sorted(hist[1:],key=lambda d:d[4])[-6:])
print('sem contraste',[x[0] for x in hist if x[3]<2])
print('diferença muito baixa',[x[0] for x in hist[1:] if x[-1]<.035][:30])
print('duplicados',dups)
assert not any(dups)
info={'fps':60,'largura':1920,'altura':1080,'duracao_s':17,'quadros':len(hist),'imagens_distintas':len(hashes),'audio':False,'sha256':hashlib.sha256(video.read_bytes()).hexdigest()}
print(info);Path('controle/conferencia.json').write_text(json.dumps(info,indent=2))
