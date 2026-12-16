"""Execute a partir de 001-ZAK. Não requer rede."""
import cv2 as cv, numpy as np, json,csv,subprocess as sp,re,hashlib,math
from pathlib import Path
from scipy.signal import find_peaks
cv.setNumThreads(2)
root=Path('medidas')
source=Path('estudo/visual.mp4')
p=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','frame=pts:stream=nb_frames,time_base,width,height,duration,avg_frame_rate','-of','json',str(source)]))
pts=np.array([x['pts'] for x in p['frames']])
assert len(pts)==990 and np.array_equal(pts,np.arange(990)*256) and p['streams'][0]['time_base']=='1/15360'
meta=dict(p['streams'][0],sha256=hashlib.sha256(source.read_bytes()).hexdigest(),passo=256,origem='https://x.com/ZAKEditing/status/2132647986752541182/video/1',midia='2132647626948382720',versao='http-10368',som='somente RMS em dBFS, janelas de 10 ms')
(root/'fonte.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False))
db=np.array([max(-96,float(x)) for x in re.findall('RMS_level=(.*)',(root/'niveis.txt').read_text())])
assert len(db)>=1649
def rgb(pix):return '#%02X%02X%02X'%tuple(np.round(pix).astype(int))
def moda(pix):
 q=pix.reshape(-1,3).astype('int32')//16;ix=(q@[256,16,1]); m=np.bincount(ix).argmax()
 return rgb(np.median(pix.reshape(-1,3)[ix==m],axis=0))
# Specific swatches use the full resolution decoded colors, without extra JPEG round trips.
sw={0:[('Creme inicial',20,100,250,190,'m'),('Luz da fita',830,748,918,794,'m'),('Vermelho da base',467,1118,565,1160,'m')],114:[('Verbo',208,182,438,280,'d'),('Palavra de destaque',451,185,858,276,'r'),('Pêssego',883,721,1044,850,'m'),('Faixa em sombra',934,1260,1000,1338,'m')],177:[('Preço no alto',271,620,390,671,'m'),('Preço embaixo',250,851,386,921,'m')],240:[('Metal em sombra',293,1120,406,1320,'m'),('Metal em luz',720,868,796,1060,'m'),('Lente',300,438,360,486,'m')],262:[('Raio laranja',4,60,143,340,'m'),('Silhueta',340,1110,720,1270,'m')],301:[('Cartão escuro',259,953,343,978,'m')],435:[('Vidro do gráfico',380,894,573,944,'m'),('Fundo quente',47,1664,193,1752,'m')],592:[('Campo escuro',200,20,718,121,'m')],952:[('Símbolo final',143,845,414,1002,'r'),('Nome',449,870,940,1033,'d'),('Fundo final',58,287,400,535,'m')]}
pal=[];records=[];prev=None; tracks=[]
ff=sp.Popen(['ffmpeg','-v','error','-i',str(source),'-vf','scale=in_color_matrix=bt709:in_range=full:out_range=full,format=rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
def flows(a,b):
 points=cv.goodFeaturesToTrack(a,maxCorners=280,qualityLevel=.009,minDistance=5,blockSize=4)
 if points is None or len(points)<3:return [0,None,None,None]
 def lk(x,y,k):return cv.calcOpticalFlowPyrLK(x,y,k,None,winSize=(17,17),maxLevel=3)
 p,s,e=lk(a,b,points);q,u,_=lk(b,a,p)
 good=((s*u).ravel()>0)&(e.ravel()<22)&(np.linalg.norm((q-points).reshape(-1,2),axis=1)<.8)
 v=(p-points).reshape(-1,2)[good]*4
 return [len(v),*[round(float(t),2) for t in (*np.median(v,axis=0),np.percentile(np.linalg.norm(v,axis=1),90))]] if len(v)>5 else [len(v),None,None,None]
def track(i,a):
 r,g,b=np.moveaxis(a.astype('int16'),-1,0)
 masks=[]
 if i<=12:masks.append(('fita',(r-g>43)&(r-b>65),(0,150,450,580),'all'))
 if 172<=i<=213 or 320<=i<=357 or 764<=i<=814 or 815<=i<=886:
  roi=(60,530,375,680) if i<214 else (60,560,390,715) if i<358 else (85,244,372,713) if i<815 else (82,206,380,505)
  masks.append(('publicar' if i<214 else 'pagar' if i<358 else 'saque' if i<815 else 'selo',(r-g>48)&(r-b>73)&(r>184),roi,'big'))
 if 402<=i<=512:masks.append(('valor',(r-g>82)&(r-b>95)&(r>192),(266,127,430,391),'value'))
 if i>=889:masks.append(('simbolo',(r-g>96)&(r-b>114)&(r>183),(23,267,345,490),'all'))
 if 34<=i<218 or 264<=i<366 or 557<=i<795:
  masks.append(('capsula',(r<66)&(g<62)&(b<66),(138,0,313,340),'island'))
 for name,mask,(x0,y0,x1,y1),test in masks:
  m=mask[y0:y1,x0:x1].astype('uint8')
  if test=='all':
   if cv.countNonZero(m)<45:continue
   x,y,w,h=cv.boundingRect(m)
  else:
   cc=cv.connectedComponentsWithStats(m)[2][1:]
   if test=='island':cc=[(x,y,w,h,z) for x,y,w,h,z in cc if 38<=w<=102 and 10<=h<=32 and 2.5<w/h<4.4 and z>w*h*.72]
   if test=='value':cc=[(x,y,w,h,z) for x,y,w,h,z in cc if 49<=w<=82 and 20<=h<=49 and z>640]
   if test=='big':cc=[(x,y,w,h,z) for x,y,w,h,z in cc if z>116 and (name!='saque' or y+y0>335 or i>=803) and not (name=='selo' and y==0)]
   if not len(cc):continue
   x,y,w,h,z=max(cc,key=lambda c:c[4])
  tracks.append([i,name,*[round(float(k*2.4),2) for k in [x+x0+w/2,y+y0+h/2,w,h]]])
for i in range(990):
 data=ff.stdout.read(1080*1920*3)
 a=np.frombuffer(data,np.uint8).reshape((1920,1080,3))
 for n,x,y,xx,yy,how in sw.get(i,[]):
  pix=a[y:yy,x:xx].reshape(-1,3).astype('int16')
  if how=='d':pix=pix[pix.max(1)<54]
  elif how=='r':pix=pix[(pix[:,0]-pix[:,1]>137)&(pix[:,0]>210)]
  assert len(pix)
  pal.append([n,i,x,y,xx,yy,how,rgb(np.median(pix,axis=0)),len(pix)])
 small=cv.resize(a,(270,480),interpolation=cv.INTER_AREA)
 y8=np.rint(small@np.array([.2126,.7152,.0722],np.float32)).astype('uint8')
 delta=cv.absdiff(y8,prev) if i else np.zeros_like(y8)
 score=flows(prev,y8) if i else [0,None,None,None]
 rv=small[:,:,0].astype('int16')
 warm=(rv>148)&(rv-small[:,:,1]>55)&(rv-small[:,:,2]>78)
 lmx=round(i*100/60);rmx=round((i+1)*100/60)
 rms=10*np.log10(np.mean(10**(db[lmx:rmx]/10)))
 records.append([i,round(i/60,6),int(pts[i]),round(y8.mean(),3),round(delta.mean(),3),round((delta>12).mean()*100,2),round(warm.mean()*100,2),moda(small[::2,::2]),moda(small[warm]) if warm.sum()>15 else '',*score,round(rms,2)])
 track(i,cv.resize(a,(450,800),interpolation=cv.INTER_AREA))
 prev=y8
assert not ff.stdout.read() and ff.wait()==0
def save(name,header,rows):
 with open(root/(name+'.csv'),'w',newline='',encoding='utf-8-sig') as f:
  wr=csv.writer(f);wr.writerow(header.split());wr.writerows(rows)
save('sinais','f segundo pts Y deltaY mudou_pct quente_pct dominante acento n_fluxo dx_px dy_px p90_px rms_dbfs',records)
save('amostras','nome f x0 y0 x1 y1 filtro cor pixels',pal)
save('rastreio','f alvo cx cy largura altura',tracks)
print(pal)
print('mudanças',sorted([(r[0],r[4]) for r in records],key=lambda r:-r[1])[:17])
print('picos',[(i,round(db[i],1)) for i in find_peaks(db,distance=14,prominence=7)[0] if db[i]>-13])
