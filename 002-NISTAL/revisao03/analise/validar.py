import csv, json, cv2, subprocess, sys, hashlib, numpy as np
from pathlib import Path
from fractions import Fraction
def audit(path):
 d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_entries','frame=pts','-of','json',str(path)]))
 assert len(d['streams'])==1
 stream=d['streams'][0]
 assert stream['codec_type']=='video' and stream['codec_name']=='h264'
 assert stream['width']==1920 and stream['height']==(540 if 'dupla' in path.name or 'antes' in path.name else 1080)
 assert Fraction(stream['avg_frame_rate'])==60 and Fraction(stream['duration'])==Fraction('3.8')
 expected=Fraction(1,60)/Fraction(stream['time_base'])
 assert len(d['frames'])==228 and all(x['pts']==i*expected for i,x in enumerate(d['frames']))
 cap=cv2.VideoCapture(str(path)); hashes=[];prev=None;diffs=[]
 for i in range(228):
  ok,img=cap.read();assert ok
  hashes.append(hashlib.sha256(img).digest())
  if prev is not None: diffs.append(cv2.mean(cv2.absdiff(prev,img))[:3])
  prev=img
 assert len(set(hashes))==228
 cap.release()
 return dict(arquivo=path.name,resolucao=[stream['width'],stream['height']],audio=False,quadros=228,quadros_distintos=len(set(hashes)),duracao=3.8,fps=60,passo_pts=str(expected),base=stream['time_base'],menor_diferenca_media=float(np.min(np.mean(diffs,axis=1))),sha256=hashlib.sha256(path.read_bytes()).hexdigest())
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
data=[audit(q) for q in sorted(root.glob('Orla-03-*.mp4'))]
assert len(data)>=3
print(data);(root/'analise'/'conferencia.json').write_text(json.dumps(data,indent=2)+'\n')
