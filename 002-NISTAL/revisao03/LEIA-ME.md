# Orla 03 · Continuidade e profundidade

[Filme](Orla-03-frente.mp4) · [02 à esquerda e 03 à direita](Orla-03-antes.mp4) · [Filme e câmera](Orla-03-dupla.mp4) · [Cena em WebGL 2](editavel/index.html)

Piloto independente para uma marca fictícia de viagens. São 3,80 segundos, de F000 a F227, a 60 fps, sem áudio. A imagem principal é 1920 × 1080. O teste abrange os dois primeiros planos do [anúncio de n1stal](https://x.com/n1stal/status/2131788398826258541) estudados com os [bastidores](https://x.com/n1stal/status/2131802939899396567). A aprovação estética da 03 fica com Paulo.

## Por que a 02 parecia parar

Entre os quadros B033 e B049 dos bastidores, o mostrador permanece em 2350 u. A posição vertical do ponto laranja acompanha a leitura de foco. Nos dois planos, a correlação é −0,998 e −0,992, respectivamente, porque a coordenada da imagem cresce para baixo. Esse indicador sozinho não descreve a velocidade do cartão. As curvas da versão 02 terminavam juntas enquanto a peça ainda se inclinava no anúncio.

Na 03 a câmera segue uma curva suavizada das 114 leituras. O passe tem posição, escala projetada e rotação independentes. O movimento prossegue por trás da leitura. Ao trocar de plano, a face do cartão cobre a lente e o próximo plano já começa em movimento.

## Como conferir

| Quadros a 60 fps | O que observar | Controle em percurso.js |
|---|---|---|
| 000–043 | A marca recua, o destino aparece e resta uma pequena mudança de ângulo. | rosto, headline |
| 044–068 | O passe mostra a espessura perto de F054 e abre a face durante a subida. | heroi, tagline |
| 069–099 | A inclinação e o brilho mudam mesmo no trecho horizontal do foco. | heroi |
| 100–115 | O passe avança até cobrir o quadro. O corte para azul em F116 é direto. | heroi, cameras |
| 116–155 | As quatro camadas se separam. Observe a largura da sombra e a ordem das cores. | leque |
| 156–179 | A saída dos passes tem defasagem de 2,05 quadros. O telefone já sobe por trás. | saida, tel |
| 180–214 | O item Embarque avança em relação à tela. F214 ainda permite ler o rótulo. | tel, lift |
| 215–227 | O título sai à esquerda. O plano aproxima a linha elevada e termina durante a passagem. | phrase, tel, lift |

**Escolhas que continuam diferentes do anúncio.** De F034 a F042 há uma breve sustentação na referência. Optei por um deslocamento pequeno na Orla para manter a continuidade. A troca F115–116 conserva a mudança rápida de cor e de orientação. A aproximação da Orla ganha velocidade um pouco antes. F227 tem desfoque e serve para emendar o próximo plano. A leitura está prevista antes desse ponto.

## O que a medição diz

O [CSV por quadro](analise/velocidade.csv) usa a distância percorrida entre quadros consecutivos pelos pontos da imagem que puderam ser rastreados. Em cada par, calcula-se o percentil 80 dessas distâncias. Nas linhas abaixo usamos a mediana desse indicador ao longo do trecho em pixels por quadro, na escala de 1920 × 1080.

| Trecho | Anúncio | Orla 02 | Orla 03 |
|---|---:|---:|---:|
| F027–039 · marca | 0,59 | 0,08 | 3,27 |
| F076–097 · passe | 2,42 | 0,00 | 3,40 |
| F143–155 · leque | 1,01 | 0,00 | 1,96 |
| F156–179 · troca para o telefone | 38,73 | 48,71 | 47,24 |
| F180–192 · leitura | 3,68 | 2,82 | 4,34 |
| F193–210 · destaque | 9,39 | 2,37 | 7,42 |
| F211–227 · aproximação | 51,01 | 20,40 | 76,81 |

Para identificar quase imobilidade, usei o limiar de 0,5 px por quadro. A 02 tinha 48 ocorrências nos três primeiros intervalos da tabela, cerca de 0,80 s no total. A 03 teve zero. No anúncio foram nove. A mediana do erro absoluto desse indicador em relação ao anúncio caiu de 6,30 para 2,51 px por quadro nas 224 comparações comuns. F000 não tem anterior, F116 é corte e em F114 e F115 da 02 faltaram pontos válidos. O [resumo](analise/resumo.json) traz os números sem arredondamento.

O rastreamento usa Lucas–Kanade em 640 × 360, com verificação de ida e volta e fator 3 para retornar à escala final. A iluminação, o texto e as feições que entram ou saem afetam o resultado. A medida não determina direção, posição 3D ou qualidade percebida. Para separar esses fatores, consulte o [marcador de foco](analise/grafico-foco.csv) e a [projeção das peças da Orla](analise/projecao.csv). As caixas da projeção usam cantos aproximados. Os ângulos e as distâncias da cena são uma interpretação das leituras exibidas. A unidade u não tem escala física validada.

## Reutilização

- Em [materiais.js](editavel/materiais.js), adapte nome, destino, itens, paleta e desenho do símbolo. O avião reaparece no ícone, no cartão, na interface e na miniatura. Preserve essa ligação entre os objetos quando trocar de nicho.
- Em [percurso.js](editavel/percurso.js), cada linha de controle de peça guarda o quadro, centro X e Y, largura desejada antes do giro e ângulos Y, X e Z. A curva B-spline cúbica usa o tempo como componente e preserva velocidade e aceleração internas quando os tempos são crescentes. Os controles intermediários orientam a trajetória e não são pontos de passagem obrigatórios. Estenda a tangente para além da área visível, sem cruzar cortes. As coordenadas são projetadas para o mundo 3D pela lente virtual.
- Em [palco.js](editavel/palco.js), as malhas têm espessura e borda chanfrada. A direção de observação controla o reflexo e o acabamento iridescente. O grão usa as coordenadas da superfície. A sombra é uma projeção aproximada das peças vizinhas, com penumbra conforme a distância. A luz e os materiais foram construídos para esta peça.
- Em [compor.js](editavel/compor.js), adapte títulos, fundo e exposição. A exportação usa 3, 9 ou 15 instantes por quadro, com uma janela entre 0,26 e 0,50 quadro. O corte fica entre F115 e F116. A prévia interativa mostra um instante por quadro e depende da GPU. Use o MP4 para avaliar o movimento.
- Para um próximo anúncio, meça o foco e o deslocamento visível em separado. Marque o objeto que conduz a leitura, a sobreposição com o elemento seguinte e o momento em que a lente fica coberta. Defina a direção da luz antes de testar os materiais. Refaça a verificação com a identidade e a proporção do novo projeto.

## Renderizar em outra pasta

Abra a pasta editavel com Node, Chromium do Playwright e FFmpeg com libx264 disponíveis. Instale as dependências apenas se ainda faltarem. As fontes preferenciais são Inter Display e Helvetica Neue, com substituição por Arial ou a fonte sem serifa do sistema. A métrica pode variar de computador para computador.

~~~sh
npm install --no-save playwright
npx playwright install chromium
node render.cjs Orla-04
sh compor.sh Orla-04
~~~

Use um nome novo em cada exportação. Os MP4 são criados um nível acima da pasta editavel. Para salvar as projeções do código atual numa cópia de trabalho, rode `node conferir-pos.cjs` a partir de editavel. O comando atualiza analise/projecao.csv nessa cópia.

Para medir um novo render, na raiz do projeto, com Python, OpenCV e NumPy disponíveis, rode `python3 analise/medir.py Orla-04-frente.mp4 v04`. O script deste piloto lê 228 quadros e usa a escala de um vídeo 1080p. Para outro formato ou duração, ajuste esses dois parâmetros. Os arquivos [de conferência](analise/conferencia.json) registram dimensões, tempos de apresentação, número de imagens distintas e hashes dos quatro MP4 entregues.

O comparador interativo Comparar.html integra o estudo local e depende das prévias das fontes. O pacote portátil contém os vídeos da Orla, o código e as medições. Ele exclui a mídia do autor e o comparador que depende dela.
