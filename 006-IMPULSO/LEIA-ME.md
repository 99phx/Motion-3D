# Labs · Impulso

[Assistir ao filme](Labs-Impulso.mp4) · [Comparar em movimento](Labs-Comparacao.mp4) · [Repetir uma cena](Revisar.html) · [Comparar com a 005](Foco.html) · [Explorar as marcas e capas](Acervo.html) · [Guia para novas peças](Direcao.md)

O filme tem 29 segundos, 1.740 quadros em 1920 × 1080, 60 fps, cor BT.709 e nenhuma faixa de áudio. Os quatro segundos extras ficam entre o clique e a saída do túnel. A revisão mantém a duração da abertura, do gráfico, do avião e da assinatura Labs.

## Como revisar

Abra Revisar.html na pasta descompactada. Escolha um trecho, marque **Repetir cena** e use 0,25× para examinar um gesto. A barra de espaço alterna reprodução e pausa. As setas percorrem os quadros. A numeração começa em zero.

| O que observar | Leitor | Comparação com a 005 |
|---|---|---|
| A esfera se desmancha, se recompõe na tela e aciona o app | [2,67 s](Revisar.html#160) | [Chegada](Foco.html#191) |
| A lateral acompanha o giro sobre o fundo quase preto | [4,67 s](Revisar.html#280) | [Expansão aos 5,83 s](Foco.html#350) |
| O pavio toca a asa antes da flexão e do recuo | [9,95 s](Revisar.html#597) | [Contato](Foco.html#605) |
| O passageiro reage à luz e volta a olhar o celular | [12,32 s](Revisar.html#739) | [Passageiro](Foco.html#753) |
| A rua ocupa a superfície do botão | [15,23 s](Revisar.html#914) | [Portal](Foco.html#974) |
| O brilho acompanha os pixels que dão cor às marcas | [18,77 s](Revisar.html#1126) | [Claude](Foco.html#1152) e [Higgsfield](Foco.html#1168) |
| O primeiro anel já aparece no fundo da rua e cresce com o avanço da câmera | [21,03 s](Revisar.html#1262) | [Entrada](Foco.html#1294) |

O comparador reúne 32 instantes. Arraste a divisão para confrontar a imagem final com a anterior ou com o mapa de profundidade. Depois do clique, as imagens foram alinhadas pela ação. A passagem perto de 19 s da 005 corresponde a 21,6 s na 006. O [índice dos pares](controle/amostras.json) indica os quadros nas duas versões.

## Onde editar cada ação

| Quadros | Ação | Arquivos em projeto |
|---|---|---|
| 0000–0139 | Queda, piscada, órbita de seis cores e título com mola por letra | mascote.js, agentes.js |
| 0140–0229 | Salto do agente ciano, desintegração, recomposição do rosto, brilho, pulso e mudança da luz do estúdio | abertura.js, ativacao.js, estudio.js |
| 0230–0454 | Saldo e velas em formação, inclinação do sistema inteiro, crescimento da superfície do gráfico | abertura.js, grafico.js |
| 0455–0539 | Disparo, faíscas, abertura da lente a 11 mm e nuvens | grafico.js |
| 0540–0709 | Encontro com a asa, reação do pavio, flexão, desprendimento e luz na turbina | voo.js, choque.js, atmosfera.js, modelo/aviao.js |
| 0710–0829 | Travessia do vidro, expressão, piscar e mudança de foco para o telefone | voo.js, cabine.js, passageiro.js |
| 0830–0940 | Canal, seta preta, botão com relevo e confirmação da inscrição | canal.js, botao.js |
| 0941–1003 | A rua aparece dentro do botão e a borda sai de quadro | botao.js, cabine.js, filme.js |
| 1004–1261 | Rua em 18 mm, reflexos, extrusão das marcas e preenchimento em pixels luminosos | cidade.js, acervo.js, relevo.js, emissao.js |
| 1262–1616 | Entrada no primeiro aro, órbita da esfera, monitores curvos e estrela | percurso.js, cidade.js, tubo.js, monitores.js, aneis.js |
| 1617–1739 | Saída para o branco e assinatura com as quatro letras em mola | tubo.js, fim.js, materia.js |

A tabela usa o relógio do MP4. O módulo filme.js converte os tempos de voo e cabine para as curvas próprias de cada sequência. Em percurso.js, a função tempo converte o quadro da edição para o relógio da cidade e do túnel. A função frameFor faz o caminho de volta. A assinatura a partir de F1650 preserva os últimos 90 quadros da 005.

## Abrir a cena e exportar

A pasta projeto traz os módulos JavaScript, Three.js, shaders GLSL, fontes, texturas, vetores e malhas. Para abrir o [estúdio local](http://127.0.0.1:8047/projeto/index.html), rode o comando abaixo na raiz da pasta descompactada.

~~~sh
python3 -m http.server 8047 --bind 127.0.0.1
~~~

O estúdio oferece navegação por marco e por quadro e exibe a profundidade. A reprodução da cena depende da GPU. Use o MP4 para julgar o tempo final. Para gerar uma variação com Node, Playwright, Chromium e FFmpeg com libx264, abra outro terminal na mesma raiz.

~~~sh
cd projeto
npm install --no-save playwright
npx playwright install chromium
sh exportar.sh Impulso-R2
~~~

A sequência vai para provas/Impulso-R2 e o MP4 fica na raiz. O exportador aproveita os quadros que já existem. Ao mudar o código, use um nome novo. Para compor uma sequência completa sem reabrir o navegador, use `sh exportar.sh Impulso-R2 --compor`. O exportador preserva o MP4 caso o nome já exista.

## Materiais e controles

- Os dados de [@canal-labs](https://www.youtube.com/@canal-labs), o perfil e as capas são do acervo de Paulo, com [registro do canal](projeto/arte/canal.json) e [catálogo de vídeos](projeto/arte/thumbs/catalogo.json) da consulta ao vidIQ de 15/12/2026. O banner vem do arquivo banner4.png do canal. Há 47 capas de 1280 × 720 e três de 480 × 360. O passageiro é um avatar estilizado. O gráfico, os números dos investimentos e a interação no YouTube são encenados. Nenhuma inscrição é feita.
- Os 18 símbolos vieram do Brandkit Motion Design Canal Labs. O [registro de marcas](projeto/arte/marcas/fontes.json) relaciona os arquivos às origens. Os símbolos e as marcas pertencem aos titulares. Os materiais do canal e a interface simulada são independentes das licenças de código.
- O [teste de visibilidade](controle/visibilidade.json) mediu a área de cada elemento em 480 × 270 a cada dois quadros, de F1019 a F1285 e de F1309 a F1619. Contou 18 marcas na avenida e 18 marcas e 50 capas no túnel. A medição inclui aparições parciais após a oclusão pela geometria opaca e antes do acabamento de luz. A passagem rápida permite perceber o conjunto. Para ler cada título, use o [acervo](Acervo.html).
- O [relatório do arquivo](controle/conferencia.json) guarda o formato e o hash. O [teste do player](controle/reproducao.json) registra uma execução local no Chromium. A taxa de exibição pode variar em cada dispositivo. A [tabela de 1.740 quadros](controle/medidas.csv) registra brilho, contraste e diferença entre imagens. Confira a [sequência de revisão](controle/checagem/sequencia.jpg), a [medida do fundo do gráfico](controle/contraste.json), a [projeção da vela](controle/trajetoria.csv) e o [avanço da câmera](controle/velocidade.csv). O teste identificou uma única repetição, F1649, durante a saída para o branco que antecede Labs.
- O trecho de anéis por volta de 31 s no [anúncio de n1stal](https://x.com/n1stal/status/2131788398826258541) orientou o estudo do eixo, dos reflexos e das mudanças de escala. Os [bastidores](https://x.com/n1stal/status/2131802939899396567) ajudaram a estudar o ritmo. Os personagens e o ambiente desta peça foram desenvolvidos para Labs. O pacote não inclui os vídeos de referência.

## Créditos técnicos

- [A320 Family para FlightGear](https://github.com/legoboyvdlp/A320-family/tree/098c98403c0ddd126681ecf3cb10c1761494153d/Models/Fuselage/res), revisão 098c98403c0ddd126681ecf3cb10c1761494153d. Autores conforme [aviso de direitos](projeto/modelo/README.copyright.md) e [GNU GPL v2](projeto/modelo/LICENSE). A pasta modelo contém a fuselagem e os motores CFM LEAP em AC3D, as texturas usadas, a conversão para malhas de render e a adaptação com materiais, pintura, janelas e movimento. A cena acrescenta separação da ponta da asa e iluminação local durante o impacto. A conversão de geometria gerou 65.897 triângulos antes da inclusão dos vidros. Nessa pasta, `python3 converter.py` com NumPy regenera jato.bin e jato.json. As adaptações do modelo ficam sob a mesma licença.
- Three.js, SVGLoader e RoundedBoxGeometry com os imports ajustados à pasta local. [Licença MIT](projeto/lib/LICENSE).
- Inter e Inter Tight. [Licença da Inter](projeto/arte/inter-LICENSE.txt) e [licença da Inter Tight](projeto/arte/inter-tight-LICENSE.txt). A geometria das palavras usa caminhos exportados por arte/letras.py com FontTools.
- As nuvens pré-renderizadas acompanham o projeto. natureza/nuvens.cpp e natureza/gerar.sh permitem refazê-las numa cópia sem as imagens anteriores.

