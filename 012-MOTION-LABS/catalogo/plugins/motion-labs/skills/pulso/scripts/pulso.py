"""Assinatura de poses da abertura de Pulso. Somente quando solicitada."""
from pathlib import Path
import json,sys
PONTOS=(0,29,43,95,124,143,154,163)
def detectar(im):
 import cv2,numpy as np
 im=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA)
 hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
 g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
 def grandes(mask):
  _,_,stats,_=cv2.connectedComponentsWithStats(mask.astype('uint8'))
  return [[round(x+.5*w),round(y+.5*h),w,h,area]for x,y,w,h,area in sorted(stats[1:].tolist(),key=lambda a:-a[-1])if area>180 and w>10 and h>8]
 dark=grandes(g<85)
 cyan=grandes((hsv[:,:,0]>80)&(hsv[:,:,0]<105)&(hsv[:,:,1]>114)&(hsv[:,:,2]>70))
 return {'escuro':(dark or [None])[0],'ciano':(cyan or [None])[0],'regioes':len(dark)}
def testar(d):
 def mede(i,key,axis):
  return (d.get(i,{}).get(key)or[-999]*5)[axis]
 def y(i):return mede(i,'escuro',1)
 def x(i):return mede(i,'ciano',0)
 fisica={
 'origem alta em F0':80<y(0)<197,
 'queda até F29':y(29)>275 and y(29)-y(0)>108,
 'compressão no chão':mede(29,'escuro',2)>1.42*max(1,mede(29,'escuro',3)),
 'rebote F43':130<y(43)<233 and y(29)-y(43)>72,
 'órbita visível em F95':d.get(95,{}).get('regioes',0)>=6 and 47<x(95)<109,
 'saída do agente ciano':22<x(124)<85 and 25<x(143)<85 and x(154)>x(143)+13,
 'agente chega ao vidro':114<x(163)<189 and x(163)-x(154)>38 and mede(163,'ciano',4)>3300,
 'lateral do telefone':mede(143,'escuro',0)>165 and mede(143,'escuro',3)>250}
 return [k for k,v in fisica.items()if not v]
if __name__=='__main__':
 import cv2
 out={}
 for p in sys.argv[1:]:
  cap=cv2.VideoCapture(p);d={}
  for i in range(164):
   ok,im=cap.read()
   if ok and i in PONTOS:d[i]=detectar(im)
  cap.release()
  out[Path(p).name]={'poses':d,'faltas':testar(d)}
 print(json.dumps(out,ensure_ascii=False,indent=1))
