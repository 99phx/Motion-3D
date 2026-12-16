from pathlib import Path
from html import escape
import hashlib,json
from PIL import Image
assets=Path('projeto/arte')
videos=json.loads((assets/'thumbs/catalogo.json').read_text())
icons=json.loads((assets/'marcas/fontes.json').read_text())
check=json.loads(Path('controle/visibilidade.json').read_text())
vis={el['id']:el for el in check['itens']}
assert len(videos)==len({x['videoId'] for x in videos})==len({hashlib.sha256((assets/x['arquivo']).read_bytes()).hexdigest() for x in videos})==50
assert len(icons)==len({hashlib.sha256((assets/'marcas'/x['arquivo']).read_bytes()).hexdigest() for x in icons})==18
html="""<!doctype html><html lang="pt-BR"><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Labs · Marcas e miniaturas</title><style>
@font-face{font-family:Inter;src:url(projeto/arte/inter400.ttf)}@font-face{font-family:Inter;src:url(projeto/arte/inter-tight800.ttf);font-weight:800}
*{box-sizing:border-box}html{background:#050a19;color:#f4f7ff;font:15px/1.5 Inter,system-ui}
body{width:min(94vw,1420px);margin:0 auto 70px}header,nav,footer{display:flex;align-items:center;flex-wrap:wrap;gap:16px}nav{margin-left:auto;gap:18px}header{border-bottom:1px solid #202a44;padding:21px 0}h1,h2{font-size:28px;margin:0;letter-spacing:-.9px}h2{margin-top:29px;font-size:23px}p,small{color:#b7c7e6}p{margin:6px 0 22px}a{color:#9acbff;text-decoration:none}a:hover{text-decoration:underline}section{display:grid;grid-template-columns:repeat(auto-fill,minmax(194px,1fr));gap:12px}article{display:flex;flex-direction:column;padding:12px;border:1px solid #1d3052;border-radius:14px;background:#0a142d}figure{margin:0 0 10px;border-radius:8px;overflow:hidden}img{width:100%;height:100%;object-fit:cover;display:block}#marcas figure{aspect-ratio:2.08;background:#f7faff;padding:10%}#marcas img{object-fit:contain}#marcas .dark{background:#1a41ec}footer{font-size:13px;margin-top:auto;gap:12px;padding-top:7px}#capas{grid-template-columns:repeat(auto-fill,minmax(238px,1fr))}#capas figure{aspect-ratio:16/9}b{font-size:17px}#capas b{font-size:15px;line-height:1.24}#capas small{margin:8px 0}input{font:inherit;border:1px solid #355082;padding:9px 14px;border-radius:12px;background:#0c1a39;color:white;min-width:180px;width:min(100%,360px)}[hidden]{display:none}#hits{margin-left:12px;color:#caddff}aside{margin:18px 0 30px}article:focus-within{outline:2px solid #4f80fb}
@media(max-width:590px){section{grid-template-columns:1fr 1fr;gap:7px}header{gap:8px}nav{margin-left:0}h1{font-size:24px}#hits{margin:9px 0;display:block}}
</style>
<header><h1>Labs &nbsp; / &nbsp; Acervo</h1><nav><a href="Revisar.html">Ver filme</a><a href="Revisar.html#c-651">Comparar versões</a><a href="#m">Marcas</a><a href="#t">Miniaturas</a></nav></header>
<aside><input type=search id="q" placeholder="Buscar por título ou marca" aria-label="Buscar por título ou marca"><span id="hits" aria-live="polite">68 itens</span></aside>
<h2 id=m>18 logotipos em 3D</h2>
<p>Os vetores originais aparecem aqui nas cores do acervo. No filme, pixels iluminados preenchem cada símbolo em relevo de baixo para cima. A Higgsfield usa o verde-lima do fundo da marca. Cada link abre um quadro em que a peça ocupa uma área grande da imagem.</p>
<section id="marcas">
"""
for x in icons:
 name=Path(x['arquivo']).stem
 a=vis[name]
 f=a['quadro_cidade'];g=a['quadro_tunel'];assert f and g
 back=""
 iconpath='projeto/arte/marcas/'+name+'.svg'
 if name=='kling':
  import base64
  iconpath='data:image/svg+xml;base64,'+base64.b64encode(Path(iconpath).read_text().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').encode()).decode()
 html+=f"""<article><figure class="{back}"><img src="{iconpath}" alt="{escape(x["marca"])}"></figure><b>{escape(x["marca"])}</b><footer><a href="Revisar.html#{f}">Cidade · {f}</a><a href="Revisar.html#{g}">Túnel · {g}</a></footer></article>"""
html+="""</section><h2 id=t>50 miniaturas do canal</h2><p>As três primeiras também aparecem no telefone. O túnel distribui 50 capas em dez seções curvas, com cinco monitores por seção. A busca usa o título do vídeo.</p><section id="capas">"""
for x in videos:
 idx=x['i'];name='LABS '+str(idx)
 f=vis[name]['quadro_tunel'];assert f
 item=assets/x['arquivo']
 w,h=Image.open(item).size
 html+=f"""<article><figure><img loading=lazy src="{item}" alt=""></figure><b>{escape(x['title'])}</b><small>{idx+1:02} &nbsp; · &nbsp; {w} × {h}</small><footer><a href="Revisar.html#{f}">Túnel · {f}</a><a href="{item}">Abrir original ↗</a></footer></article>"""
html+="""</section><p>A medição compara a área das superfícies no espaço da avenida e do túnel antes do efeito de lente e da projeção sobre o mascote, a cada dois quadros. Inclui imagens parciais. O tamanho do painel em cena não garante a leitura do título em velocidade normal.</p>
<script>
const norm=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()
document.querySelector('input').oninput=e=>{let n=0;for(const el of document.querySelectorAll('article')){el.hidden=!norm(el.querySelector('b').textContent).includes(norm(e.target.value));if(!el.hidden)n++}document.querySelector('#hits').innerText=n+(n===1?' item':' itens')}
</script></html>"""
Path('Acervo.html').write_text(html)
