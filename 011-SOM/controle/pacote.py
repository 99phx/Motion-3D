from pathlib import Path
import re,zipfile,hashlib
items=[Path(s) for s in ['Revisar.html','LEIA-ME.md','Labs-Abertura-Som.mp4','Labs-Abertura.mp4','Labs-Pulso-011.mp4','Labs-Pulso-Som.mp4']]
for folder in ['audio','sessao','projeto']:
 items.extend(p for p in sorted(Path(folder).rglob('*'))if p.is_file() and '__pycache__'not in p.parts and not p.name.startswith('.')and'node_modules'not in p.parts)
items.extend(Path('controle')/name for name in ['video.json','entrega.json','posicoes.csv','volumes.csv','mix.json','reproducao.json','imagem.csv','player.cjs','final.py'])
for p in items:
 assert p.is_file() and not 'artlist' in p.parts,p
for f in ['LEIA-ME.md','Revisar.html','projeto/index.html']:
 doc=Path(f)
 for rel in re.findall(r'(?:href|src)="([^"]+)"|\]\(([^)]+)\)',doc.read_text()):
  src=rel[0]or rel[1]
  if src.startswith(('http','data:')):continue
  assert (doc.parent/src).resolve().relative_to(Path.cwd())in items,src
out=Path('Labs-Pulso-011-editavel.zip')
with zipfile.ZipFile(out,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=4)as z:
 for p in items:z.write(p,'Labs-Pulso-011/'+str(p),compress_type=zipfile.ZIP_STORED if p.suffix=='.mp4' else zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(out)as z:
 for p in items:assert hashlib.sha256(z.read('Labs-Pulso-011/'+str(p))).digest()==hashlib.sha256(p.read_bytes()).digest(),p
print(len(items),'arquivos conferidos',out.stat().st_size)
