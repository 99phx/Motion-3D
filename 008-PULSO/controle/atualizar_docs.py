from pathlib import Path
old=Path('../007-ORBITA')
doc=(old/'LEIA-ME.md').read_text()
doc=doc.replace('Labs · Órbita','Labs · Pulso').replace('Labs-Orbita','Labs-Pulso').replace('Orbita-R2','Pulso-R2').replace('Orbita-CPU','Pulso-CPU')
doc=doc.replace('· [Desfecho]', '· [Abertura de 9,6 s](Labs-Abertura.mp4) · [Desfecho]').replace('versão 007','versão 008')
doc=doc.replace('O trecho separado começa em 25 s e dura 8,5 s. Os dois arquivos usam a mesma sequência de quadros.', 'A abertura cobre os primeiros 9,6 s. O desfecho separado começa em 25 s e dura 8,5 s. Os três vídeos usam a mesma sequência de renderização.')
doc=doc.replace('z-748','z-651').replace('z-926','z-848')
doc=doc.replace('Em **Comparar com a 006**, o quadro vertical aparece ao lado da composição horizontal no mesmo instante. A 006 durava 29 segundos. Depois desse tempo, o comparador mantém a última imagem horizontal e avisa que aquela versão terminou.', 'Em **Comparar com a 007**, arraste a linha para comparar as duas versões verticais no mesmo instante. A 008 fica à esquerda. Veja o [contato no vidro](Revisar.html#c-163) e [a vela aos 6 s](Revisar.html#c-360).')
doc=doc.replace('0000–0139 | Aterrissagem','0000–0137 | Saída do aro, aterrissagem').replace('agentes.js, mascote.js','partida.js, agentes.js, mascote.js')
doc=doc.replace('0140–0275 | Salto, desintegração','0138–0257 | Impulso, colisão no vidro, desintegração').replace('0276–0539','0258–0434').replace('0540–0735','0435–0636').replace('0736–0819','0637–0732').replace('0820–0946','0733–0873').replace('0947–1003','0874–0943').replace('1004–1251','0944–1244').replace('1252–1559','1245–1559')
doc=doc.replace('Os arquivos ficam em projeto.', 'Os arquivos ficam em projeto. ritmo.js transforma o tempo da edição no tempo dos gestos, antes do relógio interno de cada cena. A [curva de avanço](controle/tempo.csv) registra o valor em cada quadro. A inclinação da curva se mantém positiva. A vela dispara em F360 e toca a asa em F500.')
Path('LEIA-ME.md').write_text(doc)
d=(old/'Direcao.md').read_text().replace('movimento · 007','movimento · 008').replace('Labs-Orbita','Labs-Pulso').replace('Comparar o passageiro](Revisar.html#c-748','Comparar o salto](Revisar.html#c-163').replace('#1155','#1119').replace('O script de comparação com a 006','O script de comparação com a 007')
d=d.replace('## Do enquadramento à trajetória','''## Como formar a abertura

O aro aparece no primeiro quadro e estabelece a direção da queda. O bot aterrissa, rebate e abre a órbita. O agente ciano olha para a tela que se aproxima pela direita. Entre F138 e F157, ele encolhe e se lança. A projeção do corpo leva em conta a distância até a câmera, mantendo o tamanho na tela durante a troca para o espaço do aparelho.

- **F163 · 2,72 s.** A esfera chega com velocidade residual. O ponto de contato passa a acompanhar o vidro.
- **F166–167 · 2,77 s.** A profundidade do corpo comprime, o eixo vertical estica e o aparelho recua. A luz parte do toque.
- **F167–204 · 2,78–3,40 s.** A malha se desfaz da periferia para o centro. As 317 células compartilham o relógio da superfície, saltam para fora e se reorganizam na tela. A expressão reaparece antes de o app abrir.
- **F354–360 · 5,90–6,00 s.** A última das 20 velas começa a se formar e a subida principal acelera. A câmera segue a mesma coordenada de mundo ao atravessar as nuvens. O contato com a asa ocorre em F500, aos 8,33 s.

O contato com a asa foi antecipado em 105 quadros. A edição distribui o tempo entre a entrada pela janela, a reação do passageiro, o clique e o trajeto na avenida. A partir de F1317, o relógio volta ao tempo da 007. A passagem aos 26 s e a assinatura preservam a duração.

Para aplicar as mudanças de velocidade em outras peças, ajuste a lista keys em ritmo.js. Cada ponto tem quadro de saída, referência da ação e velocidade local. O render recalcula o estado da cena a cada subquadro. O comando `node controle/ritmo.mjs` verifica se há quadros sem avanço e grava o mapa temporal. Execute-o antes de atualizar os capítulos.

## Do enquadramento à trajetória''')
Path('Direcao.md').write_text(d)
