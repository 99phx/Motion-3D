# Direção de produto e qualidade de render

Use estas decisões já no primeiro plano. Uma referência expressa ou uma revisão com escopo definido prevalece. A prioridade para ritmo e atuação dos objetos vem do **filme-conceito Revolut R4** do estúdio. O estudo **LABS Arco** complementa textura, leitura da ponta e contato. A **008 · Pulso** orienta a sequência de agentes quando solicitada. As cenas, marcas, cores e durações pertencem a cada trabalho.

## Antes de construir

Escreva uma frase que possa ser comprovada visualmente. Desenhe três poses para a passagem de maior risco. Marque o detalhe que antecipa o gesto, a coordenada e o instante do contato e o primeiro quadro que prova o resultado. Deixe espaço na direção do movimento. Verifique as três poses no enquadramento de entrega e o intervalo inteiro em movimento. Continue a produção depois do teste, salvo pedido de aprovação.

### O que aproveitar do R4

Tempos aproximados do estudo de 24 s a 60 fps. Transfira a relação entre os eventos. Dimensione os intervalos pela distância aparente, peso e tempo de leitura do novo produto.

| Trecho | Ação observada | Decisão transferível |
|---|---|---|
| 0–3,86 s | Um reflexo percorre o metal. Outras peças surgem por trás da primeira. | Comece com um detalhe reconhecível. Separe as camadas por oclusão, atraso curto e profundidade. |
| 3,86–7,75 s | O acabamento do cartão passa para a interface. | Dê a cada fragmento uma origem e um destino na superfície. Mostre as duas matérias em contato. |
| 7,75–14,62 s | O ícone ganha volume, desenha a rota e reconduz ao telefone. | Faça o olho atravessar a emenda seguindo o mesmo detalhe. A volta já prepara o próximo toque. |
| 14,62–18,27 s | Contato, valor e confirmação respondem em sequência. | Conduza o foco ao controle antes do toque. A reação nasce ali e a próxima intenção começa durante o retorno. |
| 18,27–22,09 s | O valor viaja entre aparelhos até ocupar a linha do recibo. | Preserve o dado durante a viagem e encaixe a própria geometria no destino. Dê tempo para conferir o resultado. |
| 22,09–24 s | O cartão cobre o telefone e conduz à assinatura. | Faça a última ação entregar a marca. Durante a leitura, deixe o brilho percorrer uma borda. |

Em uma câmera, o aro ajusta a abertura, a luz atravessa as lâminas e a foto revela a exposição escolhida. Num editor, a alça delimita o corte e as mesmas bordas passam a enquadrar o resultado. Num tênis, a compressão da sola desloca o tecido, o retorno transfere peso à ponta e a passada revela o perfil. Escolha o mecanismo próprio do produto. Elimine o efeito se ele esconder o resultado.

## Movimento e câmera

1. **Desenhe em tela.** Observe a ponta ou inscrição projetada, inclusive quando o objeto gira. Posicione o ponto de articulação no contato. Antecipe a direção com uma inclinação curta, acelere ao atravessar o espaço livre e estabilize a leitura. Para cursor, alinhe o corpo à tangente com atraso discreto. Gire em torno da ponta. No clique, comprima em profundidade, propague a deformação a partir do toque e amorteça só a resposta elástica.
2. **Ligue os planos.** Combine posição, direção, escala aparente e velocidade na emenda. Continue a curva durante a troca de cena. Quando trocar de câmera, projete o ponto na primeira e reconstrua a posição na segunda com `ancorar` em `qualidade.js`. Confira 2–4 quadros de cada lado. Para uma ocultação intencional, cubra o corte com a própria borda em movimento e deixe o destino reagir antes de a origem sumir.
3. **Dirija a lente.** Feche para mostrar matéria, abra para situar, acompanhe o alvo na mudança de escala. Em perspectiva, `distancia(d,mmAntes,mmDepois)` conserva o tamanho aparente no plano focal ao mudar a lente com o mesmo sensor. No R4, uma passagem sai de cerca de 33 mm para 12 mm com compensação. Mude o ângulo ao revelar uma face. Evite recuo automático após toda aproximação.
4. **Distribua o esforço.** Eleja um gesto principal. Durante uma leitura, segure a região de texto e mantenha vida no recorte, luz ou plano posterior. Faça um corredor avançar por uma curva contínua, com paralaxe e foco seletivo. Reserve paradas para a intenção do plano. Se um gesto parecer lento, encurte primeiro o caminho supérfluo. Evite empilhar curvas de aceleração na mesma propriedade.
5. **Faça a interface responder.** Preserve posição, hierarquia, estado e valor. Ao abrir um app, eleve o ícone, mantenha o contato com o visor por sombra e reflexo e expanda o próprio limite até a tela. Escalone elementos pela função. Só confirme uma ação depois da entrada que a provoca. No retorno, use a mesma inscrição ou superfície para introduzir o comprovante.

### Curvas executáveis

Em `cena/`, `movimento.js` traz spline temporal, relógio e mola. A spline usa pontos de controle, que podem ficar fora do trajeto. Use uma condição explícita no instante do toque. `percurso` em `qualidade.js` remapeia uma curva em tela pelo comprimento. Anime o progresso uma vez. `fluidez.mjs` oferece 16 perfis e `tempo-clean.mjs` oferece 8 gestos do acervo de estudos usado na direção do R4. São medidas de projeção e interpolações. Não identificam os keyframes de terceiros.

~~~js
import {trecho,ligar} from './fluidez.mjs'
import {medirGesto} from './tempo-clean.mjs'
import {percurso} from './qualidade.js'

// Prepare uma vez. Pontos em pixels, tempo em segundos.
const arco = percurso(u => [280 + 760*u, 580 - 110*Math.sin(Math.PI*u)])
function pose(t) {
  const fim = trecho('partida', .42, 0, .42, 0, .46)
  const u = t <= .42 ? trecho('partida', t, 0, .42, 0, .46).posicao
                     : ligar(t, .42, .86, .46, 1, fim.velocidade, 0)
  const largura = medirGesto('moldura', t, .65, .6, 980, 630).posicao
  return {ponta: arco(u), largura}
}
~~~

Confira o sinal da velocidade ao usar `ligar`. Ajuste a distância ou o intervalo se a derivada inverter. Para adaptar ao editor, amostre `amostrar('giro',60)` e aplique a posição à rotação medida. Use o tempo da composição, inclusive nos subquadros.

| Intenção | Perfis e limites |
|---|---|
| Abrir e orientar | `recuo` para revelar, `cobertura` para ocupar, `emblema` e `placa` para separar inclinação e largura. |
| Atravessar | `aro` e `volta` para raio aparente, `partida` e `chegada` para lançamento e recepção. |
| Dosar informação | `titulo` e `aproximar` para troca de foco, `numero` e `soltar` para leitura e saída. |
| Mudar de face | `giro` concentra velocidade após a metade. `deslize` preserva o dado, `subida` devolve ao conjunto, `assinatura` assenta a marca. |
| Transformar | `anexo`, `mensagem`, `face` e `consequencia` medem largura ou topo. `borda` ultrapassa o repouso, `impulso` recua, `moldura` e `opcoes` reorganizam o conjunto. |

Estudos de tempo já catalogados no estúdio — [A](https://www.instagram.com/reel/DByvbyKNRW6/) e [B](https://www.instagram.com/reel/C1hIQ4gvJ2L/) de Keanu Visuals, [Nova](https://x.com/hinedfxs/status/2131077872827986125), [Trust](https://x.com/itskostia/status/2132788455218319804), [Whop Invest](https://x.com/gvofeyii/status/2132748829417939356), [SeamPTCL](https://x.com/anugrahthegoat/status/2133230679265513812) e [Wiive](https://x.com/_ganimate_/status/2126767290100461740). O kit funciona sem esses vídeos.

## Matéria, foco e luz

- Modele espessura, chanfro, junção e sombra de contato em escala coerente. No metal, use ranhura direcional com filtragem pela distância, variação de rugosidade e reflexos de áreas largas e estreitas. Verifique se as arestas pegam luz durante o giro e se o relevo sobrevive em tamanho real.
- Em vidro, faça a distorção acompanhar a normal, a espessura da borda e o que de fato está atrás. Preserve um miolo limpo para leitura. Verifique a mudança da imagem refratada quadro a quadro. Em tecido, modele trama, dobra e compressão. Em superfícies foscas, controle a luz rasante e reduza o reflexo especular.
- Calcule foco pela profundidade do ponto tocado no espaço da câmera a cada subquadro. Proteja rosto, marca e informação. Use desfoco seletivo e fontes de luz em movimento com contraste local. Um brilho forte deve preservar o contorno da ponta. Faça a tipografia acompanhar a perspectiva e a iluminação do plano.
- Para uma troca de matéria, derive os pontos da malha ou máscara do produto. Mantenha identificador, posição inicial, destino e atraso estáveis. Desloque a frente de transformação a partir do toque. Use emissão breve nos pontos ativos e limite o brilho às altas luzes.

## Render e revisão

Comece em cor alta, inclusive no piloto. O modo livre usa 1920 × 1080 a 60 fps por padrão. Respeite orientação, formato e cadência pedidos. Preserve a base em revisões. Deixe 4K e mapa de profundidade para uma finalização solicitada. Em outro motor, use o equivalente de qualidade na cena e confira a exportação.

O render incluído verifica MSAA 4×, calcula subquadros, transfere quadros PNG e codifica H.264, CRF 13, Rec.709 e início rápido. Em `produto.js` escolha o perfil pela ação. Diminua o intervalo de exposição ao perder o contorno. Aumente as amostras se surgirem cópias do objeto. Evite aplicar outro desfoque temporal no editor.

| Perfil | Amostras | Exposição em fração de quadro |
|---|---:|---:|
| `leitura` | 5 | 0,55 |
| `rapido` | 7 | 0,74 |
| `mergulho` | 12 | 0,90 |
| `macro` | 15 | 0,74 |
| `fecho` | 16 | 0,59 |
| `ponta` | 20 | 0,405 |

Para ganhar tempo, prepare geometria e texturas uma vez e renderize uma janela curta no tamanho de entrega. O modo `quick` serve ao diagnóstico explícito. Confira a cor em alta depois de qualquer alteração. Se a máquina não suportar a configuração, explique o limite e preserve a fonte editável.

Em 1×, siga a intenção sem áudio. Em 0,5× e nos quadros adjacentes, procure inversão, freada, salto de escala, interseção, cintilação, rastro duplo e perda do alvo. Veja a marca e o texto no começo e no fim da leitura. Confira a mixagem quando houver. Corrija e repita o trecho com o plano seguinte antes de exportar tudo.

Para medir projeções, use `node cena/render.cjs --trajetoria amostra.csv` no projeto livre ou exporte um CSV com `quadro,ponta_x,ponta_y,alvo_x,alvo_y`. O alvo é opcional. O módulo aceita pontos ausentes e interrompe o cálculo da distância naquele intervalo. Em [produção](operar.md) há um exemplo. No estudo Arco, o desvio à direita antes da confirmação caiu de 98 para 13 px, as lacunas de registro no portal passaram de 76 a zero e as inversões horizontais na travessia de nove para duas. Use esses valores como diagnóstico daquele caso. Oclusão, foco e qualidade visual exigem conferir o filme.
