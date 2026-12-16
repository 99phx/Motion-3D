from pathlib import Path
import subprocess as sp,numpy as np,cv2 as cv,csv,json,re,hashlib
from scipy.signal import find_peaks
cv.setNumThreads(3)
def write(name,header,data):
 with open('dados/'+name+'.csv','w',newline='',encoding='utf-8-sig') as fp:
  w=csv.writer(fp);w.writerow(header.split());w.writerows(data)
def rgb(x):return '#%02X%02X%02X'%tuple(np.rint(x).astype(int))
def mode(x):
 ix=(x.reshape(-1,3).astype(np.int32)//16)@[256,16,1];k=np.argmax(np.bincount(ix));return rgb(np.median(x.reshape(-1,3)[ix==k],axis=0))
def optical(prev,now):
 pt=cv.goodFeaturesToTrack(prev,180,.012,4,blockSize=4)
 if pt is None or len(pt)<5:return [0,'','','']
 q,s,er=cv.calcOpticalFlowPyrLK(prev,now,pt,None,winSize=(17,17),maxLevel=3)
 back,t,_=cv.calcOpticalFlowPyrLK(now,prev,q,None,winSize=(17,17),maxLevel=3)
 good=(s*t).ravel().astype(bool)&(np.linalg.norm((pt-back).reshape(-1,2),axis=1)<.85)&(er.ravel()<25)
 v=(q-pt).reshape(-1,2)[good]*6
 if len(v)<5:return [len(v),'','','']
 return [len(v),*np.round(np.median(v,axis=0),2),round(np.percentile(np.linalg.norm(v,axis=1),90),2)]
meta={};rms={};refs=[];match=[];readouts=[];labels=[]
for id,n,fps,post,media,fmt in [('A',2147,60,'2131788398826258541','2131787363328118784','http-10368'),('B',1074,30,'2131802939899396567','2131790476676116480','http-2176')]:
 p=Path(f'midia/{id}.mp4');info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,duration,avg_frame_rate,time_base,nb_frames,color_space,color_range:frame=pts','-of','json',str(p)]))
 t=np.array([int(f['pts']) for f in info['frames']]);assert len(t)==n and (t==np.arange(n)*(15360//fps)).all() and info['streams'][0]['time_base']=='1/15360'
 meta[id]=dict(**info['streams'][0],sha256=hashlib.sha256(p.read_bytes()).hexdigest(),url='https://x.com/n1stal/status/'+post,media=media,formato=fmt)
 db=np.array([max(-100,float(v)) for v in re.findall(r'RMS_level=(.*)',Path(f'dados/{id}-RMS.txt').read_text())]);rms[id]=db
 w,h=(320,180) if id=='A' else (1280,720)
 proc=sp.Popen(['ffmpeg','-v','error','-i',str(p),'-vf',f'scale={w}:{h}:in_color_matrix=bt709:in_range=tv:out_range=full:flags=area,format=rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
 rows=[];prev=None
 for i in range(n):
  im=np.frombuffer(proc.stdout.read(w*h*3),np.uint8).reshape(h,w,3)
  y=cv.cvtColor(im,cv.COLOR_RGB2GRAY)
  if id=='A':
   refs.append(cv.resize(y,(128,72),interpolation=cv.INTER_AREA))
  else:
   orig=cv.resize(y[429:669,42:468],(128,72),interpolation=cv.INTER_AREA)
   around=list(range(max(0,i*2-6),min(i*2+7,len(refs))))
   ds=[cv.absdiff(refs[j][2:-2,2:-2],orig[2:-2,2:-2]).mean() for j in around]
   j=around[np.argmin(ds)];match.append([i,i*2,j,j-i*2,round(ds[around.index(i*2)],3),round(min(ds),3),round(np.partition(ds,1)[1]-min(ds),3)])
   labels.append(y[26:68,264:490].copy());readouts.append(y[580:658,680:1220].copy())
   im=cv.resize(im,(320,180),interpolation=cv.INTER_AREA);y=cv.cvtColor(im,cv.COLOR_RGB2GRAY)
  d=cv.absdiff(y,prev) if i else np.zeros_like(y)
  r,g,b=im.astype(np.int16).transpose(2,0,1)
  green=(g>120)&(g-r>52)&(g-b>22);red=(r>115)&(r-g>55)&(r-b>18)
  a,bn=round(100*i/fps),round(100*(i+1)/fps);level=round(10*np.log10(np.mean(10**(db[a:bn]/10))),2) if a<len(db) else ''
  rows.append([i,int(t[i]),round(i/fps,6),round(y.mean(),2),round(d.mean(),3),round(100*(d>15).mean(),2),round(100*green.mean(),3),round(100*red.mean(),3),mode(im[::2,::2]),mode(im[green]) if green.sum()>15 else '',*(optical(prev,y) if i and id=='A' else ['']*4),level])
  prev=y
 assert proc.wait()==0
 write(id+'-medidas','quadro pts segundo Y deltaY area_pct verde_pct vermelho_pct dominante verde pontos dx_px dy_px p90_px rms_dbfs',rows)
 if id=='A':
  delta=np.array([row[4] for row in rows]);print('picos visuais',[(int(i),round(float(delta[i]),1)) for i in find_peaks(delta,height=13,distance=12)[0]])
 if id=='B':
  changes=[(i,cv.absdiff(labels[i],labels[i-1]).mean()) for i in range(1,n)]
  print('cabecalho',[(i,round(v,1)) for i,v in sorted(changes,key=lambda p:-p[1])[:22]])
np.savez_compressed('dados/leituras.npz',hud=readouts,labels=labels)
write('sincronia','B A_por_tempo A_mais_parecido diferenca_f MAE_tempo MAE_melhor margem',match)
q=np.array(match);print('alinhamento',np.unique(q[:,3],return_counts=True),'MAE',np.percentile(q[:,4],[50,90,99,100]),'dif',np.percentile(q[:,4]-q[:,5],[50,90,99,100]))
print('melhores com margem > .5',np.unique(q[q[:,6]>.5,3],return_counts=True))
l=min(map(len,rms.values()))-50;corr=[(float(np.corrcoef(rms['A'][20:20+l],rms['B'][20+j:20+j+l])[0,1]),j) for j in range(-20,21)]
print('audio',sorted(corr,reverse=True)[:4]);meta['rms_correlação_pico_lag_10ms']=max(corr)
Path('dados/fontes.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
