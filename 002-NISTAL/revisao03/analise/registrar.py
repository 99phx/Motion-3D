from pathlib import Path
import json
def previous(name):return Path('anteriores',name).read_text()
def update(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
s=previous('README.md')
s=update(s,'[Orla · 3,80 s em duas vistas](002-NISTAL/prova/Orla-dupla-02.mp4) | Abertura e leque testados em WebGL. Julgamento estético de Paulo em aberto.','[Orla 03 · 3,80 s](002-NISTAL/revisao03/Orla-03-frente.mp4) · [Comparar](002-NISTAL/revisao03/Comparar.html) | Paulo apontou paradas na 02. Curvas, luz e textura revistas na 03. Parecer visual da 03 em aberto.')
s=update(s,'**Caso 02** · [Kit portátil](002-NISTAL/Kit-Motion-02.zip)','**Caso 02 · revisão 03** · [Código e vídeos](002-NISTAL/revisao03/Orla-03-editavel.zip) · [Cena 3D](002-NISTAL/revisao03/editavel/index.html) · [Medições e método](002-NISTAL/revisao03/LEIA-ME.md) · [Câmera e cena lado a lado](002-NISTAL/revisao03/Orla-03-dupla.mp4)\n\n**Caso 02 · estudo** · [Kit anterior 02](002-NISTAL/Kit-Motion-02.zip)')
s=update(s,'[Cena editável](002-NISTAL/prova/index.html)','[Cena anterior](002-NISTAL/prova/index.html)')
s=update(s,'## Como incorporar outra referência','''## Continuidade entre ações

Na Orla 02 o foco estabilizava e o objeto parava junto. Paulo apontou a sensação de movimento em etapas. A partir da 03, registre separadamente a câmera, a posição e a orientação de cada peça, o deslocamento visível e a luz sobre a superfície. Confira o que ainda muda quando o texto fica legível. Preserve uma pausa se ela tiver função no plano. Confira o recorte do brilho, as sombras entre objetos e a velocidade de entrada do próximo elemento. O [comparador](002-NISTAL/revisao03/Comparar.html) separa o indicador de foco do movimento medido na imagem.

## Como incorporar outra referência''')
Path('../../README.md').write_text(s)
s=previous('Manual.md')
s=update(s,'[Teste Orla](prova/Orla-dupla-02.mp4)','[Orla 03](revisao03/Orla-03-frente.mp4) · [Antes, depois e referência](revisao03/Comparar.html) · [Projeto 03](revisao03/Orla-03-editavel.zip)')
s=update(s,'## O que aprender com esta peça','''## Continuidade na revisão 03

O foco permanece em 2350 u entre B033 e B049. No anúncio, o cartão ainda se inclina. Na revisão 02 a desaceleração da câmera coincidia com a parada dos objetos. Paulo identificou três aspectos a corrigir no resultado, a continuidade, a iluminação e a textura. Na 03 o passe continua em movimento durante a leitura, com mudança na direção do reflexo. Cada peça tem posição, rotação e profundidade próprias. A curva de foco orienta apenas parte da encenação.

Em F083 o deslocamento visual estimado foi de 1,69 px na referência, 0,00 px na 02 e 1,70 px na 03. Essa proximidade num quadro ajuda a localizar a correção. Para entender o ritmo até o corte, consulte as [curvas completas](revisao03/Comparar.html), os [limites da medição](revisao03/LEIA-ME.md) e o [antes e depois](revisao03/Orla-03-antes.mp4). A 03 cobre só os dois primeiros blocos e aguarda avaliação estética.

## O que aprender com esta peça''')
s=update(s,'Manter a pose enquanto os objetos se preparam','Manter a orientação da câmera enquanto as peças se movem')
s=update(s,'A saída de cada passe começa três quadros após a do anterior. O movimento do aparelho começa antes de o último cartão sumir. Esse atraso de três quadros é uma decisão do teste.', 'Na 03, a curva de saída se repete com defasagem de 2,05 quadros entre peças. O telefone sobe antes de o último passe sumir. O atraso foi escolhido para esta cena.')
s=update(s,'Se a duração do plano tiver mais um quadro, sustente a última pose até o corte.', 'O CSV usa interpolação linear para consulta. No piloto 03 prolongamos a tangente final do plano por uma amostra de controle e suavizamos o caminho até o corte.')
s=update(s,'[Teste Orla](prova/index.html) e [comparação em vídeo](prova/Orla-dupla-02.mp4)', '[Cena 03](revisao03/editavel/index.html) e [duas vistas](revisao03/Orla-03-dupla.mp4)')
s=update(s,'Para uma nova versão, altere o objeto marca em prova/orla.js e as texturas vetoriais. Confira quais palavras precisam de espaço. Para renderizar com Node, Playwright, Chromium e FFmpeg disponíveis, abra a pasta prova e execute `node render.cjs -03` e `sh compor.sh -03`. Use sempre um sufixo novo.', 'Para adaptar, consulte as [instruções da revisão](revisao03/LEIA-ME.md). A marca está em `revisao03/editavel/materiais.js` e os controles ficam em `percurso.js`. A [versão anterior](prova/Orla-02.mp4) foi preservada.')
Path('../Manual.md').write_text(s)
s=previous('Estudo.html')
s=update(s,'Experimento independente / 228 quadros','Revisão 03 / 228 quadros')
s=update(s,'src="prova/Orla-dupla-02.mp4"','src="revisao03/Orla-03-dupla.mp4"')
a=s.index('<div class="files">',s.index('<article id="piloto"'))
b=s.index('</div>',a)
s=s[:a]+'''<div class="files"><a href="revisao03/Orla-03-frente.mp4">Assistir à revisão 03</a><a href="revisao03/Comparar.html">Comparar com a 02 e a referência</a><a href="revisao03/editavel/index.html">Explorar a cena 3D</a><a href="revisao03/Orla-03-editavel.zip">Editar a 03</a><a href="prova/Orla-02.mp4">Versão anterior</a>'''+s[b:]
s=update(s,'Em F115 a área limpa do acabamento iridescente cobre o quadro. F116 começa próximo de outra face.', 'Ele gira enquanto sobe e o reflexo se desloca. Em F115 o passe cobre a lente. F116 abre em outra face, sem misturar as exposições.')
s=update(s,'O telefone desacelera para mostrar o destino e a ação. A aproximação final prepara um próximo plano.', 'O telefone desacelera e a linha Embarque se projeta para fora da tela. A aproximação final prepara o próximo plano.')
s=update(s,'<h2>O que foi reaproveitado</h2>', '<h2>Como a trajetória continua</h2><p>Entre F076 e F097 o painel mantém o foco em 2350 u. A orientação do cartão continua mudando. Na revisão 03 a câmera e os objetos seguem curvas cúbicas independentes. A sombra acompanha a distância entre peças, e a aparência do acabamento varia com a inclinação. <a href="revisao03/LEIA-ME.md">Ver método e medições</a></p><h2>O que foi reaproveitado</h2>')
s=update(s,'href="Kit-Motion-02.zip">Kit portátil</a>', 'href="Kit-Motion-02.zip">Kit anterior 02</a><a href="revisao03/Orla-03-editavel.zip">Projeto 03</a>')
Path('../Estudo.html').write_text(s)
d=json.loads(previous('biblioteca.json'))
d['revisao_orla']={'versao':'03','pastas':['revisao03/editavel','revisao03/analise'],'escopo':['L01','L02'],'fps':60,'intervalo':[0,227],'corte_antes_de':116,'curvas':'B-splines cúbicas separadas para a câmera, a marca, o passe, a pilha, cada saída, o telefone, a linha elevada e os títulos. Extrapolar o controle terminal dentro do plano.','luz':'Chanfros, reflexo de área, iridescência pela direção de observação, microgrão local e sombra entre superfícies.','defasagem_passes_quadros':2.05,'foco_estavel_B':[33,49],'revisao02_trechos_lentos_F':[[27,39],[76,97],[143,155]],'observacao':'O indicador de foco pode estabilizar com a peça em movimento. Cruzar o gráfico com a projeção, o reflexo e as oclusões.','teste':'revisao03/Comparar.html','parecer_paulo_03':None}
Path('../biblioteca.json').write_text(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
