import cv2,numpy as np,sys
def detect(im):
 im=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA)
 hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
 g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
 def large(mask):
  n,_,stats,pts=cv2.connectedComponentsWithStats(mask.astype('uint8'))
  return [(round(x+.5*w),round(y+.5*h),int(w),int(h),int(area))for x,y,w,h,area in sorted(stats[1:].tolist(),key=lambda a:-a[-1]) if area>180 and w>10 and h>8]
 dark=large((g<85))
 cyan=large((hsv[:,:,0]>80)&(hsv[:,:,0]<105)&(hsv[:,:,1]>114)&(hsv[:,:,2]>70))
 return dark,cyan
if __name__=='__main__':
 for file in sys.argv[1:]:
  cap=cv2.VideoCapture(file);print(file)
  for i in range(170):
   ok,x=cap.read()
   if i in (0,29,43,95,124,143,154,163,166):
    dark,cyan=detect(x)
    print(i,dark[:1],len(dark),cyan[:1])
