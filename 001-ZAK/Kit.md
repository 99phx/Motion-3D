# Kit de motion • 01

Este pacote contém o piloto independente Orla, dados de movimento e exemplos para adaptação. Não inclui a mídia da referência. O estudo completo está na pasta MOTION ADS/001-ZAK do workspace de Paulo.

1. Descompacte a pasta toda. Assista a piloto/Orla.mp4 ou abra piloto/index.html em um navegador com WebGL 2.
2. Para adaptar a animação, edite a configuração em piloto/orla.js. Substitua o desenho da função emblem e ajuste o espaço real do nome. Confira o texto nos quadros 67, 74, 185, 192 e 219.
3. Para renderizar, use Node 20+, FFmpeg com libx264 e Playwright com Chromium disponível. Na pasta piloto rode `node render.cjs minha-versao.mp4`. Use um nome de saída livre.
4. Para aplicar o percurso a outro objeto, use a pasta raiz do pacote. Com Node, rode `node ferramentas/aplicar.mjs valor 60 300,300 600,850 novo-arco.csv`. A variante `node ferramentas/aplicar.mjs pagar 60 550 90 nova-largura.csv` transforma a contração num controle de 550 a 90 px.
5. Use o arquivo biblioteca.json para encontrar as cenas, os gestos e as curvas. Os exemplos em medidas mostram os formatos de entrada e saída. A geometria projetada da referência foi medida em 1080 × 1920, a 60 fps. Ajuste o enquadramento e a curva em cada novo caso.

A biblioteca registra observações de https://x.com/ZAKEditing/status/2132647986752541182/video/1. A marca Orla e o aplicativo de viagens são ilustrações. A peça visual é muda. O arquivo de dados guarda medições da imagem e interpretações técnicas. As curvas de animação do projeto de origem não estão disponíveis.
