import cv2 as cv, numpy as np, csv, hashlib, re, json, subprocess
from pathlib import Path
from html.parser import HTMLParser
def read(p):
 with open('medidas/'+p+'.csv',encoding='utf-8-sig') as f:return list(csv.reader(f))[1:]
lib=json.loads(Path('biblioteca.json').read_text())
assert hashlib.sha256(Path('estudo/visual.mp4').read_bytes()).hexdigest()==lib['fonte']['sha256']
for key in ['cenas','gestos']:
 assert [i for a,b,*_ in lib[key] for i in range(a,b+1)]==list(range(990))
assert [int(r[0]) for r in read('990-quadros')]==list(range(990))
assert len(read('correlacao'))==111
for name in ['estudo/visual.mp4','piloto/Orla.mp4']:
 data=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_entries','stream=codec_type,nb_read_frames,width,height,avg_frame_rate','-of','json',name]))['streams']
 assert len(data)==1 and data[0]['codec_type']=='video'
 count=250 if name.startswith('piloto') else 990
 assert (int(data[0]['nb_read_frames']),data[0]['avg_frame_rate'],data[0]['width'],data[0]['height'])==(count,'60/1',1080,1920)
 folder=Path('piloto/quadros' if count==250 else 'estudo/f')
 for i in range(count):
  a=cv.imread(str(folder/f'{i:03d}.jpg'))
  assert a.shape==(800,450,3) and a.std()>5,(folder,i)
for file in ['manual.md','../README.md']:
 p=Path(file)
 for x in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  if not x.startswith('http'):assert (p.parent/x).exists(),x
for file in ['Estudo.html','piloto/index.html']:
 p=Path(file)
 for x in re.findall(r'(?:href|src)="([^"]+)"',p.read_text()):
  if not x.startswith('http'):assert (p.parent/x).exists(),x
for name in ['exemplo-arco','exemplo-botao']:
 a=np.asarray(read(name),float)
 assert np.isfinite(a).all() and (np.diff(a[:,0])==1).all()
 if name=='exemplo-arco':
  assert np.allclose(a[0,2:],[460,280]) and np.allclose(a[-1,2:],[700,790])
  assert np.max(abs(a[:,2]-460-(a[:,3]-280)*240/510))>100
 else:assert a[0,2]==620 and a[-1,2]==104
print('OK •',len(lib['cenas']),'cenas,',len(lib['gestos']),'intervalos,',len(lib['curvas']),'curvas, 1240 quadros, 2 vídeos mudos, links e exemplos verificados.')
