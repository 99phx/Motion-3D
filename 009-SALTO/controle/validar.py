from pathlib import Path
import json,cv2,csv,numpy as np,hashlib,subprocess,sys
from fractions import Fraction
root=Path('controle');focus=root/'foco';focus.mkdir(exist_ok=True)
review=root/'checagem';review.mkdir(exist_ok=True)
chapter=json.loads((root/'planos.js').read_text().split('=',1)[1].strip().rstrip(';'))
frames={p['atual'] for p in json.loads((root/'amostras.json').read_text())}
main=Path('Labs-Salto.mp4')
cv2.setNumThreads(3)
meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','frame=pts','-show_streams','-of','json',str(main)]))
assert len(meta['streams'])==1
s=meta['streams'][0]
assert s['codec_type']=='video' and s['width']==1080 and s['height']==1920 and s['color_space']=='bt709'
assert float(s['duration'])==33.5 and Fraction(s['avg_frame_rate'])==60
assert len(meta['frames'])==2010 and all(frame['pts']*Fraction(s['time_base'])==Fraction(i,60) for i,frame in enumerate(meta['frames']))
def still(dst,bgr,q=95):
 assert cv2.imwrite(str(dst),bgr,[cv2.IMWRITE_JPEG_QUALITY,q])
def tile(dst,ims,num):
 while len(ims)%num:ims.append(np.zeros_like(ims[-1]))
 still(dst,np.vstack([np.hstack(ims[k:k+num]) for k in range(0,len(ims),num)]),93)
def mark(img,f):
 cv2.rectangle(img,(0,img.shape[0]-17),(43,img.shape[0]),(5,9,12),-1)
 cv2.putText(img,str(f).zfill(4),(4,img.shape[0]-4),cv2.FONT_HERSHEY_SIMPLEX,.4,(244,246,255),1,cv2.LINE_AA)
 return img
cap=cv2.VideoCapture(str(main));stats=[];seen=set();duplicates=[];old=None;seq=[];allframes=[];zoom=[];first=0;znotes=[]
join=[108,111,123,126,128,132,143,146,151,159,165,170,183,189,205,224,230,233,237,243,249,286,294,303,311,342,348,349,350,351,358,446,470,493,512,531,538,539,540,541,546,561,585,597,602,605,609,630,664,686,702,710,718,727,731,735,736,737,746,765,770,796,816,821,848,861,867,871,895,906,910,916,917,920,926,931,937,938,939,942,953,970,981,986,990,994,997,1004,1005,1010,1045,1098,1127,1144,1151,1152,1154,1169,1176,1181,1193,1240,1278,1292,1293,1294,1295,1296,1297,1298,1304,1308,1312,1330,1395,1424,1470,1525,1540,1557,1558,1559,1560,1561,1562,1568,1578,1585,1586,1591,1604,1617,1627,1637,1643,1653,1654,1655,1660,1670,1693,1729,1742,1760,1787,1796,1806,1817,1832,1851,1866,1878,1893,1919,1942,1956,1975,2009]
prevmap=json.loads((root/'de-para.json').read_text())
join=[prevmap[i]for i in join if i>542]+[0,1,4,7,14,20,23,27,32,39,48,57,65,69,72,75,78,80,82,83,84,85,86,87,89,92,97,103,110,126,143,151,168,176,197,212,231,247,268,304,345,349,352,356,359,360,363,366,370,376,383,389,394,400,409,416,422,428,431,432,433,434,435,436,437,439,442,448,453,461,479,491,498,499,500,501,503,508,551,603,607,608,610]
for f in range(2010):
 ok,img=cap.read();assert ok
 proxy=cv2.resize(img,(270,480),interpolation=cv2.INTER_AREA)
 gray=cv2.cvtColor(proxy,cv2.COLOR_BGR2GRAY)
 key=hashlib.blake2s(proxy).digest()
 if key in seen:duplicates.append(f)
 seen.add(key)
 stats.append([f,round(f/60,5),round(float(gray.mean()),3),round(float(gray.std()),3),round(float(cv2.absdiff(proxy,old).mean()),4) if old is not None else 0])
 if 1276<=f<=1318:
  prev=cv2.cvtColor(old,cv2.COLOR_BGR2GRAY)
  mask=np.zeros_like(gray);cv2.circle(mask,(135,240),130,255,-1);cv2.circle(mask,(135,240),31,0,-1)
  x=cv2.goodFeaturesToTrack(prev,400,.002,4,mask=mask,blockSize=5)
  opts=dict(winSize=(17,17),maxLevel=3)
  y,ok,err=cv2.calcOpticalFlowPyrLK(prev,gray,x,None,**opts)
  q,ok2,err=cv2.calcOpticalFlowPyrLK(gray,prev,y,None,**opts)
  valid=(np.linalg.norm(q-x,axis=-1)<1.12)&(ok>0)&(ok2>0)
  m,inliers=cv2.estimateAffinePartial2D(x[valid],y[valid],method=cv2.RANSAC,ransacReprojThreshold=1.62)
  zoom.append([f,round(100*(np.linalg.norm(m[:,0])-1),4),int(inliers.sum())])
 old=proxy
 if f in frames:
  still(focus/f'{f}.jpg',img)
  z=cv2.imread(str(focus/f'{f}.png'),cv2.IMREAD_GRAYSCALE)
  assert z is not None and z.shape==(1920,1080)
  znotes.append((f,int(z.min()),int(z.max()),round(float(z.std()),3)))
  seq.append(mark(cv2.resize(proxy,(189,336),interpolation=cv2.INTER_AREA),f))
 if f in join:allframes.append(mark(cv2.resize(proxy,(144,256),interpolation=cv2.INTER_AREA),f))
 if len(allframes)>=40 or (f==2009 and allframes):
  tile(review/f'passagens-{first+1}.jpg',allframes,8)
  allframes=[];first+=1
assert not cap.read()[0];cap.release()
tile(review/'sequencia.jpg',seq,9)
for filename,columns,rows in [('medidas','quadro,tempo_s,brilho,desvio,diferenca',stats),('ampliacao','quadro,ampliacao_aparente_percentual,pontos',zoom),('profundidade','quadro,minimo,maximo,desvio',znotes)]:
 with (root/f'{filename}.csv').open('w',newline='') as out:
  w=csv.writer(out);w.writerow(columns.split(','));w.writerows(rows)
print('Maiores diferenças',sorted(stats[1:],key=lambda r:r[-1])[-6:])
print('Menores diferenças',sorted(stats[1:],key=lambda r:r[-1])[:4])
print('Foco com menos variação',sorted(znotes,key=lambda r:r[-1])[:5])
print('Crescimento na entrada', min(r[1] for r in zoom),max(r[1] for r in zoom),'pares',len(zoom))
info={'arquivo':str(main),'quadros':len(stats),'duracao_s':33.5,'fps':60,'resolucao':[1080,1920],'audio':False,'imagens_distintas':len(seen),'repeticoes':duplicates,'pares_em_avanco_no_tunel':sum(int(z[1]>0) for z in zoom),'amostras_foco':len(seq),'sha256':hashlib.sha256(main.read_bytes()).hexdigest()}
print(info)
(root/'conferencia.json').write_text(json.dumps(info,indent=2))
