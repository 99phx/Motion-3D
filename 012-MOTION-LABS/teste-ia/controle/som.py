from pathlib import Path
import csv,json,hashlib,subprocess
from scipy.io import wavfile
import numpy as np
base=Path(__file__).resolve().parents[1]
ia=base.parents[1]/'013-IA'
mudo=ia/'Arco/saidas/Arco-IA.mp4'
foley=ia/'Arco-Som/saidas/Arco-IA-Foley.mp4'
canal=ia/'Arco-Som/Foley'
def txt(*args):
    return subprocess.check_output(args,text=True)
def essencia(p):
    return txt('ffmpeg','-nostdin','-v','error','-i',str(p),'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-').strip().split('=')[1]
videos=[essencia(p) for p in [mudo,foley]]
assert videos[0]==videos[1]
def wav(path):
    hz,x=wavfile.read(path)
    assert hz==48000 and x.shape==(720000,2)
    return x.astype('float64')
stems=sorted(canal.glob('0*.wav'))
assert len(stems)==4
mix=wav(canal/'Mix.wav')
delta=np.abs(sum(wav(x) for x in stems)-mix)
assert delta.max()<.00001
linhas=list(csv.reader((canal/'Mapa.csv').open()))
stat=json.loads(txt('ffprobe','-v','error','-show_entries','stream=codec_name,width,height,channels,nb_frames,duration,sample_rate,r_frame_rate','-of','json',str(foley)))
nivel=subprocess.run(['ffmpeg','-v','info','-nostats','-i',str(foley),'-map','0:a:0','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
d=dict(sha256_mp4_com_efeitos=hashlib.sha256(foley.read_bytes()).hexdigest(),sha256_h264_nos_dois_mp4=videos[0],pistas=[p.name for p in stems],diferenca_maxima_soma_e_mix=float(delta.max()),eventos_csv=len(linhas)-1,faixas=stat['streams'],niveis=[s.strip() for s in nivel.stderr.split('Summary:')[-1].splitlines() if 'I:' in s or 'Peak:' in s])
print(d)
(base/'provas/som.json').write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
