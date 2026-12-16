# Direção de movimento · Labs 006

[Filme](Labs-Impulso.mp4) · [Comparação em movimento](Labs-Comparacao.mp4) · [Comparar quadros e foco](Foco.html) · [Abrir o projeto](LEIA-ME.md)

## Conduzir o olhar

| Superfície em foco | Sinal que prepara a próxima ação | Onde conferir |
|---|---|---|
| Olhos do agente principal | Os menores passam por trás e o ciano se aproxima pela lateral | [Órbita](Foco.html#101) |
| Partículas da esfera ciano | O rosto reaparece na tela, pisca, estabiliza e envia um pulso para a primeira vela | [Brilho](Foco.html#204) |
| Ponta da vela em formação | A grade aumenta sem arrastar as coordenadas das velas. A borda do aparelho deixa o campo | [Giro](Foco.html#308) |
| Contato do pavio com a asa | Um toque precede o recuo e o clarão na turbina. O clarão alcança o passageiro | [Contato](Foco.html#605) |
| Olhos do passageiro | O olhar volta ao celular antes que a câmera chegue à interface | [Olhar](Foco.html#792) |
| Confirmação de inscrição | A borda do botão traz a nova cena para dentro da tela e escapa pelas laterais | [Travessia](Foco.html#990) |
| Faixa luminosa de pixels | A cor toma o relevo. O anel aparece ao fundo, entre os últimos prédios | [Claude](Foco.html#1152) e [entrada](Foco.html#1294) |
| Esfera, monitores e estrela | Os anéis aceleram na periferia enquanto o olhar permanece perto do eixo | [Esfera](Foco.html#1375) e [monitores](Foco.html#1485) |

## Cor e luz

- **Identidade Labs.** O azul royal #1A41EC organiza o conjunto. A esfera principal conserva o corpo preto, com reflexos azuis desenhados pelas normais da superfície. A luz branca estreita marca o volume e deixa espaço para ler os olhos. No túnel, os anéis percorrem cobalto, azul royal, ciano e gelo. O fundo entre eles fica escuro.
- **Órbita.** A paleta party em mascote.js dá à esfera ciano #00C9F6 o papel de conduzir o salto. Laranja #FF6317, violeta #9A42FF, amarelo #FFBC03, coral #FF2466 e verde #11CC7E separam as outras formas. O agente maior continua com a mesma identidade. Para trocar um agente, mantenha a relação entre índice, forma, material e destino no telefone.
- **Estúdio e gráfico.** As superfícies curvas nas laterais do estúdio recebem luz da ativação. O brilho diminui antes de o gráfico crescer. No giro, a base quase preta concentra a atenção nas velas saturadas. Examine os [quartis do fundo](controle/contraste.json) antes e depois da expansão. A região medida é a mesma em ambas as versões. Em F350, a mediana do fundo caiu de 23 para 7 na escala de cinza de 0 a 255 após a compressão.
- **Símbolos.** A cor de entrada do Claude no vetor é #D97757. O tom de emissão é #FF6231. A Higgsfield usa #D1FE17 do fundo do ativo, aplicado ao símbolo em relevo. Marcas multicoloridas usam a textura do vetor. As formas escuras têm reflexos de borda para se separar do azul. A cor percebida varia com a luz, a névoa e o acabamento.
- **Glow.** Em relevo.js, uma pequena diferença de tempo entre células quebra a linha reta da carga. A coordenada de altura compensa a rotação do ícone. emissao.js produz um passe de luz de 768 × 432 para a frente de pixels ativa. A profundidade da câmera impede que um símbolo brilhe através de outra peça opaca. lente.js soma amostras em várias escalas. Ao aumentar o brilho, preserve os espaços internos das marcas.

## Como reaplicar os movimentos

1. **Separe o impulso da distância.** Use uma curva contínua no espaço. A aterrissagem comprime o mascote e a recuperação muda a expressão. Permita ao rosto, aos reflexos e à rotação responderem em tempos diferentes. Aplique a mola à escala do corpo e das velas. Mantenha o avanço da câmera durante a resposta.
2. **Dê um destino a cada partícula.** Em ativacao.js, 317 células recompõem um disco. Os pontos partem da superfície projetada do agente e chegam a posições da tela. A matriz completa ganha uma piscada e uma onda de luz. Para mudar a forma, ajuste a seleção das células e as posições do rosto. A primeira ação do aplicativo deve partir do ponto que recebeu o gesto.
3. **Mantenha a geometria durante o giro.** O gráfico usa uma superfície desde a tela. De F276 a F372, a malha se estende mantendo a referência das linhas e das velas. A câmera chega a cerca de 58° de giro e 43° de inclinação para trás. A lente passa a 11 mm com sensor virtual de 36 mm. Confira a [trajetória](controle/trajetoria.csv) e avance de F348 a F352 com as setas.
4. **Faça o contato anteceder a reação.** Para um novo objeto, alinhe o ponto de chegada e a superfície de contato em coordenadas de câmera. Confira o último quadro com vão, o primeiro quadro com toque e o início da resposta. Nesta peça, F605 é a referência. Examine [o impacto](Revisar.html#597) em câmera lenta.
5. **Atravesse o contorno útil do botão.** A impressão do clique vem do deslocamento do relevo. A cidade já se move quando surge na cápsula. A câmera atravessa a superfície inteira. Confira a saída das duas bordas e o primeiro quadro em que a rua preenche a tela.
6. **Estenda o tempo dentro do plano.** Em percurso.js, cada linha de beats indica o quadro final, o tempo interno da cena e a velocidade local. A interpolação cúbica preserva a derivada. A avenida e os anéis compartilham a mesma câmera, com 18 mm, a mesma curva e o mesmo espaço 3D. A 006 passa pelo tempo interno 1140 em F1296. O primeiro anel sai fisicamente de campo poucos quadros depois. Para variar a duração, preserve o sinal da velocidade e examine o deslocamento dos aros mais próximos.
7. **Reserve o desfoque para as bordas rápidas.** O mapa de profundidade vem da distância gravada pela geometria. A escala de cinza muda com o foco de cada plano. Objetos próximos aparecem claros. Partículas, nuvens, transparências e composição posterior podem ficar fora do mapa. O diagnóstico usa o instante central. O filme integra três instantes nos trechos rápidos. Avalie os olhos no centro e a velocidade nos frisos dos monitores.

## Testar uma variação

Na raiz do pacote, rode `node controle/ritmo.mjs` com Node 22 ou superior para reconstruir a [medição da câmera](controle/velocidade.csv) e os [pares de comparação](controle/amostras.json). O teste interrompe a execução se a posição longitudinal estacionar ou recuar entre F938 e F1649. Para recalcular o gráfico, entre em projeto e execute `node ../controle/calc.cjs`.

Para medir a imagem depois da compressão, rode `python3 controle/movimento.py` na raiz com OpenCV e NumPy. A [tabela de movimento](controle/movimento.csv) cobre 43 pares de quadros de F1275 a F1318. O teste acompanha pontos nos dois sentidos pelo método de Lucas–Kanade. Usa um ajuste robusto de escala, rotação e translação na região dos anéis, em 960 × 540. Uma escala crescente indica aproximação. No MP4 da 006, a expansão estimada foi positiva nos 43 pares, de 2,1% a 5,1% por quadro. O resultado descreve a projeção local e pode variar com o reflexo, o desfoque e a passagem de objetos na frente da câmera.

A [comparação em movimento](Labs-Comparacao.mp4) usa o mesmo número de quadros por lado, em meia velocidade. Os trechos são alinhados por um acontecimento comum. A diferença de velocidade nas proximidades desse ponto faz parte da comparação. O filme principal permanece em 60 fps. O MP4 comparativo pronto acompanha o pacote. Para refazê-lo com `python3 controle/comparar.py`, é preciso ter a 005 em uma pasta vizinha chamada 005-PORTAL, com o MP4 e o respectivo relatório. Esse script usa também Pillow e FFmpeg.
