from pathlib import Path
import zipfile,hashlib,json,re
here=Path.cwd()
s=Path('catalogo/plugins/motion-labs/skills/pulso')
catalogo=[p for p in sorted(Path('catalogo').rglob('*')) if p.is_file() and not p.name.startswith('.') and '__pycache__'not in p.parts]
proofs=[Path('provas')/(key+'.'+ext)for key in ['008','009','010','011','atlas'] for ext in ['json','jpg']]
proofs.extend(Path('provas')/name for name in ['dados.js','atlas-leve.mp4','playback.json','projecoes.json','testes.txt','parecer-atlas.json','reproducao.json','gestos.json'])
files=catalogo+proofs+[Path('Atlas.mp4'),Path('Manual.md'),Path('Guia.html')]
assert all(p.is_file() and not p.is_symlink()for p in files)
for p in files:
 if p.suffix not in ('.html','.md','.js','.py','.json','.cjs'):continue
 t=p.read_text()
 assert ('/'+ 'Users/') not in t and 'downloadUrl'not in t,p
 if p.suffix not in ['.md','.html']:continue
 if 'lib/'in str(p):continue
 for link in re.findall(r'\]\(([^)]+)\)|(?:href|src)="([^"]+)"',t):
  url=link[0]or link[1]
  if url.startswith(('http','#','data:')):continue
  rel=(p.parent/url.split('#')[0]).resolve().relative_to(here)
  assert rel in files,(p,url,rel)
for p in [Path('catalogo/.agents/plugins/marketplace.json'),Path('catalogo/plugins/motion-labs/.codex-plugin/plugin.json'),s/'SKILL.md']:assert p in files
dest=Path('Motion-Labs-1.0.1.zip')
with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for p in files:z.write(p,'Motion-Labs/'+str(p),compress_type=zipfile.ZIP_STORED if p.suffix=='.mp4'else zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(dest)as z:
 assert len(z.namelist())==len(files)
 for p in files:assert p.read_bytes()==z.read('Motion-Labs/'+str(p)),p
print('Verificados',len(files),'arquivos',dest.stat().st_size,'bytes')
