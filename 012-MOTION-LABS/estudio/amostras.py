import cv2,json,hashlib,subprocess
from pathlib import Path
S=Path('catalogo/plugins/motion-labs/skills/pulso')
samples=S/'assets/comparar'
db={}
for ver,pasta,arq,status in [('008','008-PULSO','Labs-Pulso','escolha de Paulo para a coreografia'),('009','009-SALTO','Labs-Salto','experiência substituída'),('010','010-EIXO','Labs-Eixo','rejeitada para a abertura e o gráfico'),('011','011-SOM','Labs-Pulso-011','variante de névoa da 008, sem promoção automática')]:
 folder=Path('..')/pasta
 video=folder/(arq+'.mp4')
 info=json.loads((folder/'controle'/('video.json'if ver=='011'else'conferencia.json')).read_text())
 assert hashlib.sha256(video.read_bytes()).hexdigest()==info['sha256']
 db[ver]={'arquivo':str(video.relative_to('..')),'sha256':info['sha256'],'decisao':status}
 if ver in db:
  dest=samples/(ver+'.mp4')
  if not dest.exists():
   subprocess.run(['ffmpeg','-v','error','-n','-i',str(video),'-an','-frames:v','564','-vf','scale=360:640:flags=lanczos','-c:v','libx264','-preset','fast','-crf','19','-g','30','-movflags','+faststart','-map_metadata','-1',str(dest)],check=True)
  db[ver]['amostra']=hashlib.sha256(dest.read_bytes()).hexdigest()
(S/'references/versoes.json').write_text(json.dumps(db,indent=2,ensure_ascii=False)+'\n')
