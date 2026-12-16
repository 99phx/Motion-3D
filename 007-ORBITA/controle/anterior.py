from pathlib import Path
import cv2,hashlib,json
base=Path('../006-IMPULSO')
src=base/'Labs-Impulso.mp4'
assert hashlib.sha256(src.read_bytes()).hexdigest()==json.loads((base/'controle/conferencia.json').read_text())['sha256']
out=Path('controle/anterior');out.mkdir(exist_ok=True)
frames={e['base']for e in json.loads(Path('controle/amostras.json').read_text())if e['base'] is not None}
frames.add(1739)
cap=cv2.VideoCapture(str(src))
for i in range(max(frames)+1):
 assert cap.grab()
 if i in frames:
  ok,im=cap.retrieve()
  assert ok and cv2.imwrite(str(out/f'{i}.jpg'),cv2.resize(im,(1280,720),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,95])
cap.release()
print('Quadros da 006 alinhados por tempo',len(frames))
