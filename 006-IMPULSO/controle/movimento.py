"""Mede a expansão aparente da região dos anéis em pares consecutivos."""
from pathlib import Path
import json,csv,cv2,numpy as np,sys
cv2.setNumThreads(2)
def analyze(take,frames):
    a=None
    for f in frames:
        q=take(f)
        assert q is not None
        b=cv2.resize(cv2.cvtColor(q,cv2.COLOR_BGR2GRAY),(960,540),interpolation=cv2.INTER_AREA)
        if a is not None:
            # A máscara ignora o centro e as pontas, onde o blur é mais forte.
            mask=np.zeros(b.shape,np.uint8)
            cv2.circle(mask,(480,270),254,255,-1)
            cv2.circle(mask,(480,270),65,0,-1)
            x=cv2.goodFeaturesToTrack(a,900,.003,7,mask=mask,blockSize=5)
            opts=dict(winSize=(27,27),maxLevel=3)
            y,status,err=cv2.calcOpticalFlowPyrLK(a,b,x,None,**opts)
            check,ok,_=cv2.calcOpticalFlowPyrLK(b,a,y,None,**opts)
            sel=(np.linalg.norm(check-x,axis=-1)<1.2)&(status>0)&(ok>0)
            x,y=x[sel],y[sel]
            H,good=cv2.estimateAffinePartial2D(x,y,method=cv2.RANSAC,ransacReprojThreshold=2.4)
            scale=np.linalg.norm(H[:,0])
            ids=good[:,0]==1
            diff=cv2.absdiff(a,b)
            yield [f,round(f/60,4),len(x),int(ids.sum()),round(100*(scale-1),4),round(float(np.median(np.linalg.norm(y[ids]-x[ids],axis=1))),4),round(float(diff.mean()),4)]
        a=b
def read(cap,f):
    if int(cap.get(cv2.CAP_PROP_POS_FRAMES))!=f:cap.set(cv2.CAP_PROP_POS_FRAMES,f)
    ok,img=cap.read()
    assert ok
    return img
if '--provas' in sys.argv:
    take=lambda f:cv2.imread(f'provas/Labs-Impulso/{f:04}.jpg')
else:
    cap=cv2.VideoCapture('Labs-Impulso.mp4')
    take=lambda f:read(cap,f)
rows=list(analyze(take,range(1275,1319)))
print('Faixa de expansão estimada (%)',min(x[4]for x in rows),max(x[4] for x in rows),'pares válidos, mínimo',min(x[3]for x in rows),'menor desvio',min(x[-1] for x in rows))
print('Transição',rows[16:24])
if '--provas' not in sys.argv:
    cap.release()
    with open('controle/movimento.csv','w',newline='')as f:
        out=csv.writer(f)
        out.writerow(['quadro','tempo_s','pontos_bidirecionais','pontos_do_ajuste','expansao_estimada_porcento','mediana_do_deslocamento_px_em_960x540','diferenca_media_cinza'])
        out.writerows(rows)
