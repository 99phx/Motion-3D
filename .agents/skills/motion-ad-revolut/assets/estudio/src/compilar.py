from pathlib import Path as P
import base64,json
root=P(__file__).resolve().parents[1]
folder=root/'filme/cena'
def data(f,k):return 'data:'+k+';base64,'+base64.b64encode((folder/f).read_bytes()).decode()
icons={p.stem:data('icones/'+p.name,'image/jpeg')for p in (folder/'icones').glob('*.jpg')}
scripts=['lib/three.core.min.js','lib/three.module.min.js','lib/SVGLoader.js','curva.js','base.js','formas.js','telas.js','interface.js','cor.js','produto.js','vidro.js','iphone.js','atlas.js','terra.js','pagamento.js','lente.js','cursor.js','filme.js']
src={name:(folder/name).read_text() for name in scripts}
b=(folder/'index.html').read_text().replace('url(inter640.ttf)','url('+data('inter640.ttf','font/ttf')+')')
code='window.icons='+json.dumps(icons)+';window.planetTex='+json.dumps(data('planeta.png','image/png'))+';window.logoSVG='+json.dumps((folder/'Revolut.svg').read_text())+';'
code+='const source='+json.dumps(src,ensure_ascii=False).replace('</','<\\/')+';'
code+="""
const urls={}
for(let path of Object.keys(source)){
 let str=source[path].replace(/from\\s*['"](\\.\\/[^'"]+)['"]/g,(m,key)=>{
  const file=(path.startsWith('lib/')?'lib/':'')+key.slice(2)
  if(!urls[file])throw Error('Falta módulo '+file)
  return 'from "'+urls[file]+'"'
 })
 urls[path]=URL.createObjectURL(new Blob([str],{type:'text/javascript'}))
}
window.inicio=import(urls['filme.js']).then(()=>window.preparar)
"""
b=b.replace('<script type=module src="./filme.js"></script>','<script>'+code+'</script>')
(root/'filme/Abrir.html').write_text(b)
print('Gerado',len(b))
