# Direção de movimento · 008

[Filme](Labs-Pulso.mp4) · [Comparar o salto](Revisar.html#c-163) · [Rever a luz dos símbolos](Revisar.html#1119) · [Projeto](LEIA-ME.md)

## Como formar a abertura

O aro aparece no primeiro quadro e estabelece a direção da queda. O bot aterrissa, rebate e abre a órbita. O agente ciano olha para a tela que se aproxima pela direita. Entre F138 e F157, ele encolhe e se lança. A projeção do corpo leva em conta a distância até a câmera, mantendo o tamanho na tela durante a troca para o espaço do aparelho.

- **F163 · 2,72 s.** A esfera chega com velocidade residual. O ponto de contato passa a acompanhar o vidro.
- **F166–167 · 2,77 s.** A profundidade do corpo comprime, o eixo vertical estica e o aparelho recua. A luz parte do toque.
- **F167–204 · 2,78–3,40 s.** A malha se desfaz da periferia para o centro. As 317 células compartilham o relógio da superfície, saltam para fora e se reorganizam na tela. A expressão reaparece antes de o app abrir.
- **F354–360 · 5,90–6,00 s.** A última das 20 velas começa a se formar e a subida principal acelera. A câmera segue a mesma coordenada de mundo ao atravessar as nuvens. O contato com a asa ocorre em F500, aos 8,33 s.

O contato com a asa foi antecipado em 105 quadros. A edição distribui o tempo entre a entrada pela janela, a reação do passageiro, o clique e o trajeto na avenida. A partir de F1317, o relógio volta ao tempo da 007. A passagem aos 26 s e a assinatura preservam a duração.

Para aplicar as mudanças de velocidade em outras peças, ajuste a lista keys em ritmo.js. Cada ponto tem quadro de saída, referência da ação e velocidade local. O render recalcula o estado da cena a cada subquadro. O comando `node controle/ritmo.mjs` verifica se há quadros sem avanço e grava o mapa temporal. Execute-o antes de atualizar os capítulos.

## Do enquadramento à trajetória

O sensor virtual tem 36 mm na dimensão longa. A mudança para retrato conserva a escala óptica no maior eixo e exige reposicionar os aparelhos e as trajetórias. A órbita de seis agentes ocupa mais altura. A câmera do gráfico acompanha a inclinação da tendência. Na cabine, o observador passa da janela para o rosto e depois segue o olhar até a tela.

Em cada nova montagem, confira a área livre em torno do agente que sai da órbita, o enquadramento da mão, os dois limites do botão enquanto o texto precisa ser lido e a direção do movimento ao atravessar o vidro. O controle de foco no estúdio usa a profundidade do próprio render.

## Luz que conduz o olhar

O material preto do bot recebe um recorte azul. As demais formas têm cores distintas. Na avenida, as superfícies dos símbolos combinam metal, frisos, microgrão local e uma camada de esmalte. O passe de luz amostra apenas os pixels ativos e rejeita o que fica atrás de outras superfícies opacas. As marcas mais escuras ganham reflexos frios nos chanfros.

O gesto do Pixel Glow aparece na chegada do botão e no ponto de clique. A cor pulsa nas duas direções. O botão inteiro passa a mostrar a cidade antes da aproximação. Na assinatura, o contorno vetorial de cada letra controla a ocupação da grade de pixels. Cada partícula chega ao lugar onde aparece a geometria correspondente.

## Um desfecho que volta ao início

Aos 26 s a imagem do túnel continua sendo renderizada e passa a acompanhar o hemisfério posterior do personagem. A rotação revela o rosto e a câmera recua até mostrar o conjunto em órbita. A estrela amarela se aproxima da lente, espalha partículas e volta à família. A assinatura permanece em movimento suave durante a leitura. Para alterar a duração, edite primeiro os pontos de percurso e depois o instante de encaixe das letras.

## Verificação

Os pares de cor e profundidade usam o mesmo instante de referência. Para amostrar outra cena, altere controle/planos.py e gere os índices, os mapas e as imagens a partir de uma cópia do projeto. Os controles precisam de Python com OpenCV, Pillow e NumPy, Node, Playwright e FFmpeg. O script de comparação com a 007 usa o MP4 e o relatório originais em uma pasta vizinha. As amostras prontas já acompanham o pacote.
