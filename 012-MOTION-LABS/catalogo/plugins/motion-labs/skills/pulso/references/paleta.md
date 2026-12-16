# Paleta, contraste e continuidade

Ao receber um pedido de cor, identifique a função da cor no conjunto de planos. Para uma marca nova, faça a leitura com as referências e os materiais do projeto. O laranja foi um exemplo de destaque. Escolha o acento a partir da identidade e da ação.

## Antes de aplicar

1. Compare fundos, superfícies, pessoas, conteúdo de tela e marcas em grupos separados. Uma miniatura, pele, papel ou logotipo pode explicar um tom quente na imagem. Verifique o plano anterior e o seguinte.
2. Para cada ação, marque o primeiro ponto de leitura e onde o olho precisa chegar. Confira no tamanho de uso, inclusive em tons de cinza. Se os planos se misturam, ajuste valores claros e escuros, recorte lateral e sombra de contato antes de acrescentar matizes.
3. Para variar um fundo, desloque a luz ou mude a profundidade do azul conforme a silhueta e o conteúdo. Um conjunto de fotos já coloridas pode pedir uma superfície neutra. O destaque deve nascer do evento e ceder quando sua função terminar. Mantenha o significado de cada cor entre gráficos sucessivos.
4. Em interfaces, preserve os controles durante o gesto e use a reação no ponto do toque. Ao mudar o cenário, faça a trajetória do objeto ou da luz continuar. Inspecione as bordas da transição e o trecho de leitura em velocidade normal e reduzida. Uma parada medida em uma demonstração de baixa cadência pode ser intencional.

## Exemplo de aula com fundo azul

Na revisão MiniMax 04, a tecla ficou branca com reação azul-clara. A linha do terminal virou a barra de preço do produto. A coluna de desempenho manteve a luz fria enquanto estava sozinha e aqueceu quando a outra coluna entrou para comparação. A área de leitura do terminal ficou escura e a luz âmbar nas bordas cedeu antes da chegada dos personagens.

No estudo de dez vídeos de Sanji Nai-Chien, 958 de 5.462 quadros-chave tinham azul predominante e só 52 desses 958 apresentavam laranja vivo em mais de 1% da imagem. A proporção inclui elementos das interfaces. A mediana do matiz azul nas margens foi 224°. Na comparação dos mesmos 645 instantes da aula, a mediana da luminância relativa das margens azuis passou de 0,032 para 0,071. Esses números descrevem este estudo. Escolha a paleta de cada peça pelo material e pela leitura da ação.

## Medição opcional de cenas azuis

O utilitário local exige FFmpeg, NumPy e OpenCV. Use vídeos que o projeto pode analisar. Para comparar versões, mantenha o intervalo e a amostragem. O comando escreve um resumo JSON no terminal, sem gerar imagens ou áudio.

```sh
python3 scripts/paleta.py referencia.mp4 candidato.mp4 --inicio 0 --duracao 30
```

A análise reduz a imagem a uma grade de 256 × 144, mede a ocupação normalizada e usa as margens externas para aproximar o fundo. A medição é sensível a compressão, barras e objetos nas bordas. Os valores dos quadros-chave do estudo e os de amostragem regular podem diferir. Confira visualmente os tempos sinalizados. Use esta métrica apenas se azul e laranja forem relevantes para a cena.
