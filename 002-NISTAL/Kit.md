# Motion Ads 02 • kit de câmera e piloto

Descompacte a pasta inteira. Para ver o resultado e sua construção, abra prova/Orla-dupla-02.mp4. A cena independente em prova/index.html permite explorar os dois pontos de vista com as setas do teclado. Requer navegador com WebGL 2.

## Aplicar uma curva

Abra biblioteca.json ou dados/camera-revista.csv. O arquivo registra leituras dos indicadores do making of, em 30 amostras por segundo. O campo de foco utiliza a unidade u exibida pelo autor. Não há conversão validada para milímetros. Confira o enquadramento no seu aplicativo e ajuste os sinais de rotação à convenção dos seus eixos.

Para uma cena específica, use Node na raiz do kit. O exemplo escreve uma nova planilha com o leque de passes a 60 fps e velocidade normal.

~~~sh
node ferramentas/exportar.mjs L02 minha-curva.csv 60 1
~~~

A coluna tipo distingue instantes observados e calculados. A exportação termina na última amostra observada. Preserve a última pose até o corte. Não interpole de uma cena à próxima.

## Adaptar a demonstração

O arquivo prova/movimento.js contém 114 amostras correspondentes a L01 e L02. Em prova/orla.js estão cores, dados da viagem, tipografia e movimentos. Em prova/palco.js estão malha, lente e cálculo dos reflexos. A vista lateral usa o arquivo prova/externo.js e os mesmos objetos da animação frontal.

Para exportar uma variação, instale Node, Playwright com Chromium e FFmpeg com libx264. Rode na pasta prova, com sufixo novo.

~~~sh
node render.cjs -03
sh compor.sh -03
~~~

O projeto Orla é uma peça demonstrativa muda de 3,80 s criada em código. O kit exclui os dois vídeos do autor, suas miniaturas e o leitor que depende desses arquivos. A pasta de trabalho original inclui Estudo.html e Manual.md. As fontes públicas constam de dados/fontes.json. O método de leitura é sujeito a erros de dígito e não recupera o projeto original do autor.
