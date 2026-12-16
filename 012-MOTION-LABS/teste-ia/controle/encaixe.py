"""Pareamento de quadros do monitor da revisão independente, sem tocar nas matrizes."""
import sys
sys.dont_write_bytecode=True
from conferir import *
indices=[295,298,301,304,307,311]
filmes=[Path(p) for p in sys.argv[1:]]
assert len(filmes)==2
W,H=1480,765
tela=Image.new('RGB',(W,H),'#0d1017')
d=ImageDraw.Draw(tela)
def fonte(t,b=False):
    return ImageFont.truetype(str(tipos/('inter-tight800.ttf' if b else 'inter640.ttf')),t)
d.text((29,25),'Arco   /   Encaixe da tampa',font=fonte(38,True),fill='#f6f7fd')
d.text((1448,44),'REVISÃO VISUAL     ·     60 FPS',font=fonte(17),fill='#9faec9',anchor='rm')
for i,arq in enumerate(filmes):
    mov=cv2.VideoCapture(str(arq));mov.set(cv2.CAP_PROP_POS_FRAMES,indices[0])
    y=124+i*316; cor=['#ffad85','#88baff'][i]
    d.text((31,y-35),['Primeiro render','Após a revisão do agente'][i],font=fonte(21),fill=cor)
    for idx in range(indices[0],indices[-1]+1):
        ok,q=mov.read()
        assert ok
        if idx in indices:
            x=32+237*indices.index(idx)
            tile=q[738:1320,339:1055]
            tela.paste(Image.fromarray(cv2.resize(tile,(228,186),interpolation=cv2.INTER_AREA)[:,:,::-1]),(x,y))
            d.text((x,y+198),'F'+str(idx),font=fonte(18),fill='#edf1f6')
            d.text((x+227,y+198),('%.3f s'%(idx/60)).replace('.',','),font=fonte(16),fill='#afbdd3',anchor='ra')
    mov.release()
d.line([(32,696),(1448,696)],fill='#383e4e')
d.text((32,717),'Mesmo recorte nos dois arquivos. Observe o símbolo no centro da concha entre 4,97 e 5,07 segundos.',font=fonte(18),fill='#c0cada')
tela.save(dest/'encaixe.jpg',quality=95,subsampling=0)
