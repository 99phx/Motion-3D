"""Gerar o visualizador offline com as fontes e os módulos do próprio projeto."""
from pathlib import Path
import base64,re,json,sys
root=Path(__file__).resolve().parent
dest=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent.parent/'Arco-Estudio.html'
def data(content,mime):
 return 'data:'+mime+';base64,'+base64.b64encode(content).decode()
def link(p):
 return 'arco/'+p.resolve().relative_to(root).as_posix()
imports={}
for mod in list(root.glob('*.js'))+list((root/'lib').glob('*.js')):
 if mod.name=='SVGLoader.js':continue
 txt=mod.read_text()
 txt=re.sub(r'''(["'])(\.\.?/[^"'\n]*?\.js)\1''',lambda m:m[1]+link(mod.parent/m[2])+m[1],txt)
 imports[link(mod)]=data(txt.encode(),'text/javascript')
s=(root/'index.html').read_text()
s=re.sub(r'url\((arte/[^)]+)\)',lambda m:'url('+data((root/m[1]).read_bytes(),'font/ttf')+')',s)
s=s.replace('<script type=module src=filme.js></script>','<script type="importmap">'+json.dumps(dict(imports=imports))+'</script><script type="module">import "arco/filme.js"</script>')
with dest.open('x')as f:f.write(s)
print(dest,dest.stat().st_size)
