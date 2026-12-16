import hashlib,json,zipfile,pathlib,re
from pathlib import Path
allfiles=[*sorted(p for p in Path('projeto').rglob('*') if p.is_file() and p.suffix!='.tmp' and '.DS_Store' not in p.name and 'node_modules' not in p.parts)]
allfiles+=sorted(Path('controle/foco').glob('*'))
assert len(list(Path('controle/foco').glob('*.png')))==len(list(Path('controle/foco').glob('*.jpg')))==18
for n in ['Foco.html','controle/galeria.py','controle/profundidade.cjs','Labs-Agentes.mp4','LEIA-ME.md','Revisar.html','controle/conferencia.json','controle/medidas.csv','controle/trajetoria.csv','controle/calc.cjs','controle/revisar.cjs','controle/visibilidade.json','controle/contagem.cjs','Acervo.html','controle/validar.py','controle/checagem/sequencia.jpg']:
 allfiles.append(Path(n))
for n in re.findall(r'\]\(([^)]*)\)',Path('LEIA-ME.md').read_text()):
 if not n.startswith('http'):assert Path(n) in allfiles,n
assert hashlib.sha256(Path('Labs-Agentes.mp4').read_bytes()).hexdigest()==json.loads(Path('controle/conferencia.json').read_text())['sha256']
dest='Labs-Agentes-editavel.zip'
with zipfile.ZipFile(dest,'x',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in allfiles:z.write(p,'Labs-Agentes/'+str(p))
with zipfile.ZipFile(dest) as z:
 assert not z.testzip()
 for p in allfiles:assert z.read('Labs-Agentes/'+str(p))==p.read_bytes()
 print('ok',len(z.namelist()),Path(dest).stat().st_size)
