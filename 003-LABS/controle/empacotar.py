import hashlib,json,zipfile,pathlib,re
from pathlib import Path
allfiles=[*sorted(p for p in Path('projeto').rglob('*') if p.is_file() and p.suffix!='.tmp' and '.DS_Store' not in p.name and 'node_modules' not in p.parts)]
for n in ['Labs-Ucrania.mp4','LEIA-ME.md','Revisar.html','controle/conferencia.json','controle/medidas.csv','controle/angulo.csv','controle/parametros.cjs','controle/validar.py','controle/checagem/sequencia.jpg']:
 allfiles.append(Path(n))
for n in re.findall(r'\]\(([^)]*)\)',Path('LEIA-ME.md').read_text()):
 if not n.startswith('http'):assert Path(n) in allfiles,n
assert hashlib.sha256(Path('Labs-Ucrania.mp4').read_bytes()).hexdigest()==json.loads(Path('controle/conferencia.json').read_text())['sha256']
dest='Labs-Ucrania-editavel.zip'
with zipfile.ZipFile(dest,'x',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in allfiles:z.write(p,'Labs-Ucrania/'+str(p))
with zipfile.ZipFile(dest) as z:
 assert not z.testzip()
 for p in allfiles:assert z.read('Labs-Ucrania/'+str(p))==p.read_bytes()
 print('ok',len(z.namelist()),Path(dest).stat().st_size)
