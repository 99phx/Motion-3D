from pathlib import Path
import re,csv,json,hashlib,subprocess,zipfile,cv2 as cv,numpy as np
def rows(name):return list(csv.reader(open('dados/'+name+'.csv',encoding='utf-8-sig')))[1:]
lib=json.load(open('biblioteca.json'))
pair=rows('quadros-pareados');camera=rows('camera-revista')
assert len(pair)==2147 and len(camera)==1074
assert all(int(r[0])==i and int(r[16])==i//2 for i,r in enumerate(pair))
assert [f for r in rows('gestos')for f in range(int(r[0]),int(r[1])+1)]==list(range(2147))
assert len(rows('gestos'))==165 and len(rows('paleta'))==24
assert all([int(r[0]),int(r[1])]==[j,2*j] and np.isfinite(np.array(r[2:6],float)).all() for j,r in enumerate(camera))
assert all(json.loads(Path('prova/movimento.js').read_text().split('=',1)[1].rstrip(';\n'))[i]==list(map(float,camera[i][2:6]))for i in range(114))
for name,N,size in [('a',2147,(432,768)),('b',1074,(432,768)),('hud',1074,(90,760))]:
 for i in range(N):
  img=cv.imread(f'midia/{name}/{i:04}.jpg',0)
  assert img is not None and img.shape==size,(name,i)
for f,n in [('midia/A.mp4',2147),('midia/B.mp4',1074),('prova/Orla-02.mp4',228),('prova/Lateral-02.mp4',228),('prova/Orla-dupla-02.mp4',228)]:
 d=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_entries','stream=nb_read_frames,codec_type,avg_frame_rate','-of','json',f]))['streams']
 assert len(d)==1 and d[0]['codec_type']=='video' and int(d[0]['nb_read_frames'])==n and d[0]['avg_frame_rate']==('30/1' if n==1074 else '60/1')
 if f.startswith('midia'):assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==lib['fontes'][Path(f).stem]['sha256']
files=['biblioteca.json','ferramentas/exportar.mjs','Kit.md']+['dados/'+f for f in ['fontes.json','camera-revista.csv','18-cenas.csv','quadros-pareados.csv','bastidores-por-quadro.csv','gestos.csv','paleta.csv','exemplo-L02.csv','exemplo-L16.csv','sincronia.csv']]+['prova/'+p for p in ['Orla-02.mp4','Lateral-02.mp4','Orla-dupla-02.mp4','index.html','movimento.js','palco.js','orla.js','externo.js','browser.cjs','render.cjs','compor.sh']]
zipname='Kit-Motion-02.zip'
with zipfile.ZipFile(zipname,'x',zipfile.ZIP_DEFLATED) as z:
 for file in files:z.write(file,'Motion-02/'+('README.md' if file=='Kit.md' else file))
with zipfile.ZipFile(zipname) as z:assert z.testzip()==None and len(z.namelist())==len(files)
for doc in ['Estudo.html','Manual.md','prova/index.html','../README.md']:
 p=Path(doc)
 for l in re.findall(r'(?:src|href)="([^"]+)"' if doc.endswith('.html') else r'\]\(([^)]+)\)',p.read_text()):
  if not l.startswith('http'):assert (p.parent/l.split('#')[0]).exists(),(doc,l)
print('OK',len(pair),len(camera),len(rows('gestos')),len(files),'arquivos no kit',Path(zipname).stat().st_size)
