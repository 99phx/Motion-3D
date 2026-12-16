"""Inspeção independente dos vídeos a partir dos arquivos publicados no workspace."""
from pathlib import Path
from fractions import Fraction
import json, hashlib, sys, subprocess
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont
base = Path(__file__).resolve().parents[1]
dest = base/'provas'
tipos=base.parent/'catalogo/plugins/motion-labs/skills/pulso/assets/atlas/arte'
refs={'Pulso':base.parents[1]/'008-PULSO/Labs-Pulso.mp4','Atlas':base.parent/'Atlas.mp4'}

def descodifica(nome, arquivo):
    """Timestamps e impressões visuais em todos os quadros de apresentação."""
    info = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','frame=best_effort_timestamp_time','-select_streams','v:0','-show_streams','-of','json',str(arquivo)]))
    dados=info['streams'][0]
    pts=np.array([float(a['best_effort_timestamp_time']) for a in info['frames']])
    fps=Fraction(dados['avg_frame_rate'])
    duracao=float(dados['duration'])
    raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(arquivo),'-map','0:v:0','-vf','scale=36:64:flags=area,format=rgb24','-fps_mode','passthrough','-f','rawvideo','-'])
    quadros=np.frombuffer(raw,np.uint8).reshape(-1,64,36,3)
    assert len(quadros)==len(pts)==int(dados['nb_frames'])
    desvio=np.abs(pts-np.arange(len(pts))/float(fps))
    mud=np.abs(np.diff(quadros.astype('int16'),axis=0)).mean(axis=(1,2,3))
    hashf=hashlib.sha256()
    with arquivo.open('rb') as media:
        for buf in iter(lambda:media.read(2**20),b''): hashf.update(buf)
    faixas=subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type','-of','compact=p=0',str(arquivo)],text=True).strip().splitlines()
    qc={'sha256':hashf.hexdigest(),'dimensoes':[dados['width'],dados['height']],'fps':str(fps),'quadros':len(pts),'segundos':duracao,'faixas':faixas,'erro_maximo_de_tempo_ms':round(float(desvio.max()*1000),5),'amostras_consecutivas_iguais':list(map(int,1+np.where(mud==0)[0])),'maiores_variacoes_dos_pixels':[[int(i+1),round(float(mud[i]),3)] for i in np.argsort(-mud)[:8]]}
    (dest/(nome+'.json')).write_text(json.dumps(qc,indent=2,ensure_ascii=False)+'\n')
    print(nome,qc,flush=True)
    return np.array([hashlib.sha256(q.tobytes()).hexdigest() for q in quadros])

def tira(nome,arquivo,indices,largura=168,col=6):
    arq=cv2.VideoCapture(str(arquivo))
    fps=arq.get(cv2.CAP_PROP_FPS)
    m=10
    h=round(largura*arq.get(cv2.CAP_PROP_FRAME_HEIGHT)/arq.get(cv2.CAP_PROP_FRAME_WIDTH))
    tela=Image.new('RGB',((largura+m)*col+m,((len(indices)+col-1)//col)*(h+m+24)+m),'#10141c')
    draw=ImageDraw.Draw(tela)
    fonte=ImageFont.truetype(str(tipos/'inter640.ttf'),13)
    n=0
    for i,idx in enumerate(indices):
        if idx<n or idx-n>85:
            arq.set(cv2.CAP_PROP_POS_FRAMES,idx)
            n=idx
        while n<idx:
            assert arq.grab()
            n+=1
        ok,q=arq.read()
        assert ok,(arquivo,idx)
        n+=1
        x=m+(i%col)*(largura+m)
        y=m+(i//col)*(h+m+24)
        tela.paste(Image.fromarray(cv2.resize(q,(largura,h),interpolation=cv2.INTER_AREA)[:,:,::-1]),(x,y))
        draw.text((x,y+h+5), ('F%d'%idx), font=fonte, fill='#eff5ff')
        draw.text((x+largura,y+h+5),('%.3f s'%(idx/fps)).replace('.',','),anchor='ra',font=fonte,fill='#91baff')
    arq.release()
    tela.save(dest/(nome+'.jpg'),quality=93,subsampling=0)

if __name__=='__main__':
    dest.mkdir(exist_ok=True)
    if len(sys.argv)==1:
        for nome,arquivo in refs.items():
            np.save(dest/(nome+'.npy'),descodifica(nome,arquivo),allow_pickle=False)
        tira('pulso-pontos',refs['Pulso'],[0,29,84,163,181,256,359,500,827,882,1190,1310,1570,1740,1810,1875,1950,2009])
        tira('atlas-pontos',refs['Atlas'],[0,29,84,163,181,256,295,335,377,405,435,479])
    else:
        arquivo=Path(sys.argv[1]).resolve()
        novo=descodifica('Arco',arquivo)
        comum={k:len(np.intersect1d(novo,np.load(dest/(k+'.npy'),allow_pickle=False))) for k in refs}
        print('Quadros com amostras idênticas a 36 × 64 RGB',comum)
        (dest/'coincidencias.json').write_text(json.dumps({'metodo':'Imagem RGB reduzida para 36 × 64, média por área, SHA-256. Contagem de assinaturas distintas em comum. Imagens transformadas ou recodificadas podem escapar.','em_comum_com_Arco':comum},indent=2,ensure_ascii=False)+'\n')
        for n,sub in enumerate(np.array_split(np.linspace(0,len(novo)-1,60,dtype=int),3)):
            tira('arco-parte%d'%(n+1),arquivo,list(map(int,sub)),188,5)
        tira('arco-toque',arquivo,[124,127,128,129,130,131,133,136,137,138,140,147],190,6)
        tira('arco-volume',arquivo,[149,154,159,164,169,173,177,182,187,192,197,202],190,6)
        tira('arco-cor',arquivo,[421,430,434,435,436,437,438,440,442,445,448,456],190,6)
        tira('arco-historia',arquivo,[0,50,97,130,164,194,242,271,344,398,426,437,450,491,540,594,632,682,715,739,759,797,839,899],175,6)
