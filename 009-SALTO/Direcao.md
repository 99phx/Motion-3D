# Direção de movimento · 009

[Filme](Labs-Salto.mp4) · [Comparar o salto](Revisar.html#c-84) · [Rever a luz dos símbolos](Revisar.html#1119) · [Projeto](LEIA-ME.md)

## Um único salto

O primeiro quadro apresenta os sete personagens e o título. O bot preto já está saindo do chão e os seis agentes menores abrem espaço para ele. A sombra se alarga à medida que a altura aumenta. A câmera acompanha o arco, e o aparelho aparece à direita enquanto o corpo ainda está no ar. O mesmo objeto 3D percorre a cena inteira até a desintegração.

| Instante | Ação e controle |
|---|---|
| [F0](Revisar.html#0) | A curva de altura começa com velocidade positiva para cima. O impulso estica o corpo antes da piscada. |
| [F46](Revisar.html#46) | O olhar já aponta na direção do aparelho. A câmera conserva o corpo inteiro e deixa o grupo sair pelas bordas. |
| [F84 · 1,4 s](Revisar.html#84) | O ponto de contato se prende ao vidro. A aproximação conserva velocidade até a batida. A profundidade do corpo comprime e o aparelho recua. |
| [F88–129](Revisar.html#88) | A malha se desfaz da periferia para o centro. As 317 células saem do mascote e recompõem a expressão na tela. |

## Do gráfico para o voo

A câmera retomou a trajetória lateral da 007. As 30 velas começam mais cedo porque a troca de personagem foi removida. Isso dá tempo para mostrar a preparação da alta sem adiar o disparo dos 6 segundos.

- Em [F360](Revisar.html#360) a última vela acelera. O enquadramento segue a ponta e a câmera abre para 11 mm. A cor do céu aparece de cima para baixo.
- Em [F383–434](Revisar.html#383) as nuvens passam em velocidades diferentes. O avião já está em movimento atrás delas. O material e o perfil da vela usam a mesma referência nos dois lados da passagem.
- Em [F435](Revisar.html#435) a projeção da vela passa ao referencial do avião. O plano de nuvens que revela a fuselagem fica atrás da barra verde. Confira a [medição no MP4](controle/vela.csv) e o [comparativo com a 008](Revisar.html#c-434).
- O contato sob a asa chega em [F500 · 8,33 s](Revisar.html#500). A flexão e a luz da turbina seguem esse contato.

Para aplicar as mudanças de velocidade em outras peças, ajuste a lista keys em ritmo.js. Cada ponto tem quadro de saída, referência da ação e velocidade local. O render recalcula o estado da cena a cada subquadro. O comando `node controle/ritmo.mjs` verifica se há quadros sem avanço e grava o mapa temporal. Execute-o antes de atualizar os capítulos.

## Do enquadramento à trajetória

O sensor virtual tem 36 mm na dimensão longa. A mudança para retrato conserva a escala óptica no maior eixo e exige reposicionar os aparelhos e as trajetórias. Os seis agentes ficam distribuídos em altura nas duas margens. A câmera do gráfico acompanha a inclinação da tendência. Na cabine, o observador passa da janela para o rosto e depois segue o olhar até a tela.

Em cada nova montagem, confira a área livre em torno do bot preto que percorre a diagonal, o enquadramento da mão, os dois limites do botão enquanto o texto precisa ser lido e a direção do movimento ao atravessar o vidro. O controle de foco no estúdio usa a profundidade do próprio render.

## Luz que conduz o olhar

O material preto do bot recebe um recorte azul. As demais formas têm cores distintas. Na avenida, as superfícies dos símbolos combinam metal, frisos, microgrão local e uma camada de esmalte. O passe de luz amostra apenas os pixels ativos e rejeita o que fica atrás de outras superfícies opacas. As marcas mais escuras ganham reflexos frios nos chanfros.

O gesto do Pixel Glow aparece na chegada do botão e no ponto de clique. A cor pulsa nas duas direções. O botão inteiro passa a mostrar a cidade antes da aproximação. Na assinatura, o contorno vetorial de cada letra controla a ocupação da grade de pixels. Cada partícula chega ao lugar onde aparece a geometria correspondente.

## Um desfecho que volta ao início

Aos 26 s a imagem do túnel continua sendo renderizada e passa a acompanhar o hemisfério posterior do personagem. A rotação revela o rosto e a câmera recua até mostrar o conjunto em órbita. A estrela amarela se aproxima da lente, espalha partículas e volta à família. A assinatura permanece em movimento suave durante a leitura. Para alterar a duração, edite primeiro os pontos de percurso e depois o instante de encaixe das letras.

## Verificação

Os pares de cor e profundidade usam o mesmo instante de referência. Para amostrar outra cena, altere controle/planos.py e gere os índices, os mapas e as imagens a partir de uma cópia do projeto. Os controles precisam de Python com OpenCV, Pillow e NumPy, Node, Playwright e FFmpeg. O script de comparação com a 008 usa o MP4 e o relatório originais em uma pasta vizinha. As amostras prontas já acompanham o pacote.
