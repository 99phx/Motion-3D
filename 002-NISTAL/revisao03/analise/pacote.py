import zipfile, json, re,hashlib
from pathlib import Path
from urllib.parse import unquote
p=Path('Orla-03-editavel.zip')
contents=[Path('LEIA-ME.md'),*sorted(Path('.').glob('Orla-03-*.mp4')),*sorted(q for q in Path('editavel').iterdir() if q.is_file() and q.suffix in ['.js','.cjs','.html','.sh']),*[Path('analise',k) for k in ('medir.py','validar.py','resumir.py','comparar.py','grafico-foco.csv','velocidade.csv','projecao.csv','ref.csv','v02.csv','v03.csv','conferencia.json','resumo.json')]]
for e in json.loads(Path('analise/conferencia.json').read_text()):assert hashlib.sha256(Path(e['arquivo']).read_bytes()).hexdigest()==e['sha256']
if not p.exists():
 with zipfile.ZipFile(p,'x',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for v in contents:z.write(v,'Orla-03/'+str(v))
with zipfile.ZipFile(p) as z:
 assert z.testzip()==None
 for v in contents:assert z.read("Orla-03/"+str(v))==v.read_bytes()
 for name in ('LEIA-ME.md','editavel/index.html'):
  for link in re.findall(r'(?:\]\(|src=")([^")]+)',z.read('Orla-03/'+name).decode()):
   if not link.startswith('https:'):assert str(Path('Orla-03',name).parent/link) in z.namelist(), link
 print('ZIP',len(z.namelist()),p.stat().st_size)
for f in ['../../README.md','../Manual.md','../Estudo.html','Comparar.html','editavel/index.html','LEIA-ME.md']:
 src=Path(f)
 urls=re.findall(r'(?:\]\(|href="|src=")([^")]+)',src.read_text().split('<script>')[0])
 skip=('https:','http:','data:','#')
 errs=[url for url in urls if not url.startswith(skip) and not (src.parent/unquote(url.split('#')[0])).exists()]
 print(f,len(urls),'links. Pendências',errs)
 assert not errs
for f in range(228):
 for target in (f'checagem/antes/{f:03}.jpg',f'checagem/depois/{f:03}.jpg',f'../midia/a/{f:04}.jpg',f'../midia/hud/{f//2:04}.jpg'):
  assert Path(target).is_file(),target
print('228 instantes, 4 caminhos verificados por instante')
