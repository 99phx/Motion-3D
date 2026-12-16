from pathlib import Path
import json,cv2
folder=Path('controle/capas')
folder.mkdir(exist_ok=True)
score=json.loads(Path('controle/planos.js').read_text().split('=',1)[1].strip().rstrip(';'))
before=0
for _,_,frames,_ in score:
 f=frames[0]
 p=folder.parent/'foco'/f'{f}.jpg'
 im=cv2.imread(str(p))
 before+=p.stat().st_size
 assert cv2.imwrite(str(folder/p.name),cv2.resize(im,(90,160),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,88])
print(before,'->',sum(p.stat().st_size for p in folder.glob('*.jpg')))
