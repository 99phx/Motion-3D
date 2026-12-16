# Labs · Cor, foco e movimento

[Abrir o comparador](Foco.html) · [Revisar o movimento](Revisar.html) · [Ver os vetores e as capas](Acervo.html)

A direção parte de uma pergunta em cada plano. Qual superfície deve ser reconhecida primeiro? No início são os olhos. No clique é o botão inteiro. Na avenida é a frente de pixels que sobe pelo ícone. No túnel, o foco vai do rosto para as telas e para a estrela.

## Paleta da cena

| Função | Cor de partida | Uso |
|---|---|---|
| Vidro do bot | Preto frio, com pouca luz difusa | A região dos olhos continua escura durante a rotação. Os reflexos mais claros ficam afastados da boca. |
| Fundo profundo | #030C38 | Separa as luzes do piso, das fachadas e do fundo do tubo. |
| Azul principal | #1A41EC | Borda inferior do bot, estado Inscrito, luzes de trânsito e anéis. |
| Passagem | #197CF2 e #19B1F9 | A sensação de avanço cresce quando o azul-claro chega ao anel mais próximo. |
| Reflexo frio | #A2EAFF e branco | Friso, reflexo de estúdio e núcleo da frente de pixels. Conserve áreas de sombra ao lado. |
| Claude | #D97757 no SVG e #FF6231 na emissão | O primeiro tom dá a base e o segundo aquece a parte iluminada. A subida faz o laranja se destacar do fundo azul. |
| Higgsfield | #D1FE17 | O verde-lima vem do fundo do ativo original. A versão 3D aplica a cor ao recorte do próprio símbolo. |

Os códigos descrevem cores de entrada. A luz incidente, a névoa, o material e a compressão alteram o valor de cada pixel. Uma marca preta pode receber um recorte prateado para continuar legível no trecho escuro. Gemini, Lovable, Mistral, Copilot e outras marcas multicoloridas aproveitam a textura do vetor.

## Brilho do rosto nas duas versões

A tabela usa a mesma região central em cada par de quadros dos MP4s. Os números são níveis de cinza entre 0 e 255. A mediana representa o corpo escuro e o percentil 99,8 mostra a intensidade das áreas mais claras, onde estão os olhos. Os valores ajudam a conferir uma decisão de luz. Não medem a qualidade estética.

| Quadro | Mediana anterior | Mediana atual | Luzes anteriores | Luzes atuais |
|---|---:|---:|---:|---:|
| 43 · Piscada | 57 | 22 | 254 | 254 |
| 65 · Sorriso | 57 | 25 | 254 | 255 |
| 1198 · Túnel | 73 | 25 | 254 | 254 |

## O que repetir em outras campanhas

1. **Defina o protagonista antes de iluminar.** Escolha uma base escura, uma cor dominante, um recorte claro e um destaque reservado para o acontecimento. Mantenha o tom das marcas. Em outro nicho, substitua o destaque pela cor do objeto que muda de estado.
2. **Teste o contraste no rosto.** Compare [a piscada](Foco.html#43) e [o bot no túnel](Foco.html#1198). Observe se os reflexos se confundem com os olhos quando o bot gira. Reduza a largura do reflexo antes de reduzir a exposição da cena. Confira a [medida local de brilho](controle/contraste.json).
3. **Marque o contato e a expressão na mesma curva de tempo.** Em F0027–0031, a base do corpo acompanha o chão. A altura cai e a largura aumenta. A recuperação lança o corpo para a piscada. A oscilação curta acompanha o rosto. Preserve a órbita em torno dele enquanto a expressão muda.
4. **Mova o foco com o gesto.** Comece na superfície dianteira do protagonista. Passe ao destino antes que o objeto de origem saia do quadro. No gráfico, o foco migra entre as últimas duas velas. Na cabine ele vai dos olhos para o botão. O comparador mostra isso em [F0754](Foco.html#754), [F0836](Foco.html#836) e [F0930](Foco.html#930).
5. **Faça o elemento clicado virar a passagem.** A [face do botão](Foco.html#956) recebe a renderização da rua no instante atual. O mesmo contorno limita a cena até que o movimento de câmera leve a borda para fora. A avenida segue o mesmo relógio antes e depois da travessia.
6. **Dê uma direção ao brilho.** Na [transição do Claude](Foco.html#1061), a coordenada vertical compensa a rotação da peça. Uma leve diferença de tempo entre células quebra a linha reta. O interior atrás da frente de luz assume a cor de destino. O reflexo no chão e o emissor da estação acompanham o mesmo progresso.
7. **Separe velocidade de desfoque.** A mudança de escala dos anéis e o deslocamento das capas comunicam a velocidade. O desfoque radial e angular cresce na periferia. A leitura dos olhos pede amostras nítidas no centro. Verifique [o rosto](Foco.html#1198), [os monitores](Foco.html#1280) e [a estrela](Foco.html#1325).

## Ajustes que controlam o resultado

| Arquivo em projeto | Controle |
|---|---|
| mascote.js e agentes.js | Refletância, expressões, reação amortecida, altura do chão, órbita e salto. |
| lente.js | Distância de foco, tolerância da faixa nítida, raio máximo, rotação e velocidade periférica. |
| grafico.js | Curva de crescimento, altura dos pavios e ponto de acompanhamento. |
| filme.js, botao.js e cabine.js | Instante da vista para a rua, recorte, luz do aro e avanço da câmera. |
| relevo.js e cidade.js | Cores de emissão, tamanho dos pixels, estados branco e colorido, início e fim de cada preenchimento. |
| aneis.js, monitores.js e tubo.js | Perfil dos anéis, cores ao longo do eixo, monitores de CCTV e foco na travessia. |

Os tempos desta peça são ajustes para 60 fps. Ao adaptar a duração, multiplique os tempos em segundos pela nova taxa de quadros. Refaça o teste de leitura no tamanho de exibição da plataforma.
