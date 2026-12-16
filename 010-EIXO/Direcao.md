# Direção de movimento · 010

[Filme](Labs-Eixo.mp4) · [Lado a lado em 0,5×](Labs-Comparar.mp4) · [Comparar o salto](Revisar.html#c-60) · [Comparar as nuvens](Revisar.html#c-434) · [Projeto](LEIA-ME.md)

## O olhar conduz o salto

A câmera permanece no eixo do agente preto. Ele já salta no primeiro quadro. Os seis agentes menores reagem em tempos ligeiramente diferentes e abrem espaço pelas bordas. A sombra no chão se alarga. O rosto ganha escala até preencher a largura do quadro e revela o celular atrás de si quando se afasta. A mesma malha chega ao vidro e se desfaz.

| Instante | Ação e controle |
|---|---|
| [F0](Revisar.html#0) | A base comprimida começa a subir. O impulso estica o corpo e as pequenas partículas ficam no ponto de partida. |
| [F23 · 0,38 s](Revisar.html#c-23) | O bot pisca um olho no caminho da lente. O outro continua visível. |
| [F39–60](Revisar.html#c-39) | O rosto se aproxima ao máximo. As bordas do telefone surgem atrás do personagem quando ele se encaminha para o alvo. |
| [F84 · 1,40 s](Revisar.html#c-84) | A aproximação conserva velocidade até o toque. A profundidade do corpo comprime, o contorno se expande e o telefone recua. O reflexo azul no vidro marca o contato. |
| [F88–129](Revisar.html#88) | A malha se desfaz da periferia para o centro. As 317 partículas saem do mascote e recompõem a expressão na tela. |

O arquivo agentes.js controla o salto pela altura e pelo diâmetro aparente. A face se orienta para a objetiva até alinhar com o vidro. O centro do alvo de ativação fica 106 unidades acima do centro do telefone em abertura.js. Ao alterar o tamanho do celular, confira o enquadramento do rosto, a distância que resta para a colisão e a reação do vidro. A [trajetória dos olhos](controle/olhar.csv) registra o centro das duas áreas claras e a distância entre elas no vídeo.

## A subida atravessa as nuvens

O arquivo subida.js reúne os 30 preços de abertura, a trajetória da ponta, a altura da vela verde, os três ângulos e a escala projetada. Os dois planos usam a mesma série. O preço de fechamento de cada vela corresponde à abertura da seguinte. Ao editar o gráfico, confira a projeção das velas vizinhas dos dois lados da troca de câmera.

- Em [F360](Revisar.html#360) a última vela acelera. A câmera abre para 11 mm enquanto o céu começa a ocupar a grade escura.
- Em [F383–434](Revisar.html#383) a câmera se afasta o suficiente para conservar as velas anteriores. A fuselagem já está em movimento atrás do primeiro banco de nuvens. Outras nuvens passam à frente da base da série e deixam a ponta acesa visível.
- Em [F435](Revisar.html#435) a câmera do voo assume a projeção do gráfico. As mesmas dimensões, cores, mechas de vapor, chanfros e pavios preservam o contorno. A [medição no MP4](controle/vela.csv) permite conferir a altura do topo e a largura do corpo a cada quadro.
- Em [F500 · 8,33 s](Revisar.html#500) o topo encontra a parte inferior da asa na junção da malha. O pavio comprime. A asa flexiona e o clarão ilumina a fuselagem.

Para aplicar as mudanças de velocidade em outras peças, ajuste a lista keys em ritmo.js. Cada ponto tem quadro de saída, referência da ação e velocidade local. O render recalcula o estado da cena a cada subquadro. O comando `node controle/ritmo.mjs` verifica se há quadros sem avanço e grava o mapa temporal. Execute-o antes de atualizar os capítulos.

## Do enquadramento à trajetória

O sensor virtual tem 36 mm na dimensão longa. A mudança para retrato conserva a escala óptica no maior eixo e exige reposicionar os aparelhos e as trajetórias. Os seis agentes ficam distribuídos em altura nas duas margens. A câmera do gráfico acompanha a inclinação da tendência. Na cabine, o observador passa da janela para o rosto e depois segue o olhar até a tela.

Em cada nova montagem, confira a área livre em torno do bot preto no centro da tela, o enquadramento da mão, os dois limites do botão enquanto o texto precisa ser lido e a direção do movimento ao atravessar o vidro. O controle de foco no estúdio usa a profundidade do próprio render.

## Luz que conduz o olhar

O material preto do bot recebe um recorte azul. As demais formas têm cores distintas. Na avenida, as superfícies dos símbolos combinam metal, frisos, microgrão local e uma camada de esmalte. O passe de luz amostra apenas os pixels ativos e rejeita o que fica atrás de outras superfícies opacas. As marcas mais escuras ganham reflexos frios nos chanfros.

O gesto do Pixel Glow aparece na chegada do botão e no ponto de clique. A cor pulsa nas duas direções. O botão inteiro passa a mostrar a cidade antes da aproximação. Na assinatura, o contorno vetorial de cada letra controla a ocupação da grade de pixels. Cada partícula chega ao lugar onde aparece a geometria correspondente.

## Um desfecho que volta ao início

Aos 26 s a imagem do túnel continua sendo renderizada e passa a acompanhar o hemisfério posterior do personagem. A rotação revela o rosto e a câmera recua até mostrar o conjunto em órbita. A estrela amarela se aproxima da lente, espalha partículas e volta à família. A assinatura permanece em movimento suave durante a leitura. Para alterar a duração, edite primeiro os pontos de percurso e depois o instante de encaixe das letras.

## Verificação

Os pares de cor e profundidade usam o mesmo instante de referência. Para amostrar outra cena, altere controle/planos.py e gere os índices, os mapas e as imagens a partir de uma cópia do projeto. Os controles precisam de Python com OpenCV, Pillow e NumPy, Node, Playwright e FFmpeg. Para refazer os comparativos, mantenha a pasta 009-SALTO ao lado do projeto. Os scripts anterior.py e comparar.py usam os MP4 da edição anterior. As amostras prontas já acompanham o pacote.
