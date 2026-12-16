from pathlib import Path
import shutil
base=Path(__file__).resolve().parents[1]
src=base.parent/'011-SOM/projeto'
dst=base/'cena'
(dst/'arte').mkdir(parents=True,exist_ok=True)
for n in ['index.html','browser.cjs','render.cjs','filme.js','fim.js','mascote.js','assinatura.js','cosmos.js','base.js','emissao.js','curva.js','nevoa.js','ritmo.js','percurso.js','lente.js']:
    shutil.copyfile(src/n,dst/n)
for pat in ['*.ttf','letras.js','nuvem*.png','*-LICENSE.txt']:
    for n in (src/'arte').glob(pat):shutil.copyfile(n,dst/'arte'/n.name)
shutil.copytree(src/'lib',dst/'lib',dirs_exist_ok=True)
def trocar(file,orig,nova):
    p=dst/file;s=p.read_text();assert orig in s;p.write_text(s.replace(orig,nova))
# A mesma pose da cena 011 em torno de F1917. Distância e projeção ajustadas à área segura da vitrine.
trocar('fim.js','const [r,x,y]=pull(f),','const [raio,x,y0]=pull(f),r=raio*.747,y=y0+158,')
trocar('assinatura.js','960-1138','960-1135')
trocar('assinatura.js','pane.scale.setScalar(1/270)','pane.scale.setScalar(.956/270)')
trocar('assinatura.js','x,1037','x,1035')
