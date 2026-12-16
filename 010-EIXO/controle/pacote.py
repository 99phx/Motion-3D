from pathlib import Path
import re,hashlib,zipfile,json
base=Path('projeto')
items=[p for p in sorted(base.rglob('*'))if p.is_file()and p.name!='.DS_Store'and 'node_modules'not in p.parts and p.suffix!='.tmp']
for folder in ['controle/foco','controle/anterior','controle/capas']:
 items.extend(sorted(p for p in Path(folder).iterdir() if p.suffix in ['.png','.jpg']))
assert len(list(Path('controle/foco').glob('*.png')))==len(list(Path('controle/foco').glob('*.jpg')))==63
assert len(list(Path('controle/anterior').glob('*.jpg')))==63
items.extend(Path(n)for n in ['Labs-Eixo.mp4','Labs-Final.mp4','Labs-Abertura.mp4','Labs-Comparar.mp4','Acervo.html','Revisar.html','LEIA-ME.md','Direcao.md'])
items.extend(Path('controle')/n for n in ['comparar.py','anterior.py','capas.py','lenta.cjs','lenta.json','amostras.json','ritmo.mjs','de-para.json','tempo.csv','planos.js','planos.py','galeria.py','revisao.js','revisar.cjs','validar.py','olhar.py','olhar.csv','vela.py','vela.csv','conferencia.json','profundidade.cjs','profundidade.csv','medidas.csv','ampliacao.csv','visibilidade.json','contagem.cjs','reproducao.json','checagem/sequencia.jpg','pacote.py'])
for p in items:assert p.is_file(),p
for doc in ['LEIA-ME.md','Direcao.md']:
 for link in re.findall(r'\]\(([^)]*)\)',Path(doc).read_text()):
  if not link.startswith('http'):assert Path(link.split('#')[0])in items,link
for doc in ['Acervo.html','Revisar.html','projeto/index.html']:
 for x in re.findall(r'(?:href|src)="([^"]+)"',Path(doc).read_text()):
  link=x.split('#')[0]
  if not link or link.startswith(('http','data:')):continue
  target=(Path(doc).parent/link).resolve()
  assert target.relative_to(Path.cwd())in items,link
assert hashlib.sha256(Path('Labs-Eixo.mp4').read_bytes()).hexdigest()==json.loads(Path('controle/conferencia.json').read_text())['sha256']
out=Path('Labs-Eixo-editavel.zip')
with zipfile.ZipFile(out,'x',zipfile.ZIP_DEFLATED,compresslevel=5)as z:
 for p in items:z.write(p,'Labs-Eixo/'+str(p))
with zipfile.ZipFile(out)as z:
 assert not z.testzip()
 for p in items:assert z.read('Labs-Eixo/'+str(p))==p.read_bytes()
 print(len(z.namelist()),'arquivos verificados',out.stat().st_size,'bytes')
