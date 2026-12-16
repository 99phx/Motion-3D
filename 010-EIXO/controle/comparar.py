"""Amostras sincronizadas da 010 e 009. Cada quadro de origem entra uma vez."""
from pathlib import Path
import subprocess,cv2,numpy as np
from PIL import Image, ImageDraw, ImageFont

def font(name,size):
    return ImageFont.truetype('projeto/arte/'+name+'.ttf',size)

display=font('inter-tight800',43)
body=font('inter640',31)
index=font('inter740',31)
small=font('inter640',25)
bg='#090e1b'
white='#f5f7ff'
plate=Image.new('RGB',(1440,1440),bg)
g=ImageDraw.Draw(plate)
for x,number,label,clr in [(24,'010','Atual','#244dff'),(732,'009','Anterior','#29334a')]:
    g.rounded_rectangle((x,28,x+100,86),radius=15,fill=clr)
    g.text((x+50,56),number,font=index,fill=white,anchor='mm')
    g.text((x+123,55),label,font=display,fill=white,anchor='lm')
g.text((1412,56),'Labs',font=display,fill='#cad5f3',anchor='rm')
g.text((1412,1376),'0,5×',font=body,fill='#8db2ff',anchor='rm')
g.line((24,1337,1415,1337),fill='#27314c',width=4)
sections=[(0,132,'Salto e contato com o vidro'),(342,534,'Subida entre as nuvens')]
videos=[cv2.VideoCapture(s) for s in ['Labs-Abertura.mp4','../009-SALTO/Labs-Abertura.mp4']]
assert all(v.isOpened() and v.get(cv2.CAP_PROP_FPS)==60 and v.get(cv2.CAP_PROP_FRAME_COUNT)==576 for v in videos)
cmd=['ffmpeg','-loglevel','error','-n','-f','rawvideo','-pix_fmt','bgr24','-video_size','1440x1440','-framerate','30','-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','15','-movflags','+faststart','-metadata','title=Labs | 010 e 009 a 0,5×','Labs-Comparar.mp4']
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
    for lo,hi,caption in sections:
        for v in videos:v.set(cv2.CAP_PROP_POS_FRAMES,lo)
        for i in range(lo,hi):
            frame=plate.copy()
            c=ImageDraw.Draw(frame)
            c.text((24,1376),caption,font=body,fill=white,anchor='lm')
            c.text((1218,1377),'F%04d    •    %s s'%(i,('%0.2f'%(i/60)).replace('.',',')),font=small,fill='#aabade',anchor='rm')
            c.line((24,1337,24+1391*(i-lo+1)/(hi-lo),1337),fill='#4d85ff',width=4)
            dst=cv2.cvtColor(np.asarray(frame),cv2.COLOR_RGB2BGR)
            for x,v in zip([24,732],videos):
                ok,src=v.read();assert ok
                dst[110:1326,x:x+684]=cv2.resize(src,(684,1216),interpolation=cv2.INTER_AREA)
            proc.stdin.write(dst.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
for v in videos:v.release()
result=cv2.VideoCapture('Labs-Comparar.mp4')
assert result.get(cv2.CAP_PROP_FPS)==30 and result.get(cv2.CAP_PROP_FRAME_COUNT)==324
for n in [23,84,132+412-342,132+434-342,132+500-342]:
    result.set(cv2.CAP_PROP_POS_FRAMES,n)
    ok,im=result.read();assert ok
    Path('provas').mkdir(exist_ok=True)
    cv2.imwrite('provas/dupla-%s.jpg'%n,cv2.resize(im,(605,605),interpolation=cv2.INTER_AREA))
result.release()
print('Comparação sincronizada com 324 pares, 10,8 s')
