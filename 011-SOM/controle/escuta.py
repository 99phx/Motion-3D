from pathlib import Path
import numpy as np,subprocess,sys
from scipy import signal
from scipy.io import wavfile
R=48000; res=[];sec=0
for name in sys.argv[1:]:
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(Path('artlist')/(name+'.wav')),'-f','f32le','-ar',str(R),'-ac','2','-']),dtype=np.float32).reshape(-1,2)
 np.save('provas/'+name+'.npy',x)
 a=np.abs(x).max(1)
 rms=np.sqrt(np.mean(x[:len(x)//240*240].reshape(-1,480)**2,axis=1))
 k=signal.find_peaks(rms,distance=23,prominence=rms.max()*.036)[0]
 ranks=k[np.argsort(-rms[k])][:11]
 print(name,round(sec,2),'d',round(len(x)/R,3),'pico',round(a.argmax()/R,3),'ataques em s/dB',[(round(float(j)/200,3),int(20*np.log10(rms[j]/rms.max())))for j in sorted(ranks)])
 res.extend([x/(.001+a.max())*.65,np.zeros((12000,2))]);sec+=len(x)/R+.25
wavfile.write('provas/ouvir.wav',R,(np.vstack(res)*32767).astype('int16'))
