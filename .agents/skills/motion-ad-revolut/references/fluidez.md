# Fluidez em movimento · Paulo Labs

Regra do canal para cenas com movimento, a pedido de Paulo em 16/12/2026. Use em composição, montagem e revisão. A direção visual continua sendo a do projeto. Os dois estudos de @keanu.visuals informam o tempo dos movimentos, a distribuição da velocidade e a troca de foco.

## Antes de animar

1. Escolha o que o espectador deve enxergar, a palavra de contato, a região de leitura e o que continua atravessando a emenda. Marque a última posição útil do objeto anterior e a primeira do próximo. Em um tutorial, proteja a legibilidade de comando, rosto, gesto e cursor.
2. Desenhe uma trajetória por camada e uma curva por propriedade. A forma orienta o caminho. O gráfico diz quanto desse caminho se percorre por segundo. Para um caminho curvo, use distância acumulada ao longo do arco. Para corrigir a velocidade aparente em 3D, confira o ponto projetado na tela. A profundidade altera o deslocamento aparente.
3. Faça o destino começar enquanto a origem ainda deixa uma pista visual. Se for uma passagem por dentro de um objeto, mantenha a borda viajando antes, durante e depois da mudança do conteúdo. Se houver uma troca de tomada, cubra os dois quadros da emenda. Preserve o eixo do olhar. O movimento pode passar da câmera para a mídia, o gesto ou a luz.
4. Na mesma trajetória, ligue posição e velocidade nas junções. Preserve a direção e a velocidade de chegada quando a ação prossegue. Se a direção muda, faça um arco ou combine um eixo que freia com outro que começa a andar. Se um botão precisa parar para ser lido, mantenha o conteúdo vivo sem deslocar o alvo. Evite reiniciar a aceleração a cada novo elemento.
5. Aplique a curva uma vez. Verifique se a entrada já chegou acelerada pelo editor, pelo rig ou pelo render. Para recuar um plano ou girar um objeto já animado, prefira aplicar o perfil à câmera ou ao ângulo originais. Duas curvas em sequência podem concentrar um movimento inteiro em poucos quadros. Proteja o tempo da locução e dos exemplos.
6. Use o pico para a mudança de foco e mantenha o contorno legível antes e depois dele. Reserve o borrão para o objeto rápido. Faça as amostras de exposição acompanharem a trajetória. Luz, quique e clarão entram quando têm causa visível. Um toque que desloca uma peça pode justificar um retorno curto. Um comando digitado pede estabilidade.

## Perfis observados

As referências são [A · carro](https://www.instagram.com/reel/DByvbyKNRW6/) a 30 fps e [B · retrospectiva](https://www.instagram.com/reel/C1hIQ4gvJ2L/) a 25 fps. A contagem inicia em zero. O intervalo entre duas poses vale a diferença dos quadros dividida pela frequência. As durações abaixo são observações da referência. Ajuste-as ao tempo disponível e à função do gesto.

| Situação | Perfil do módulo | Evidência e aplicação |
|---|---|---|
| Abrir até ler o conjunto | `recuo` | A171–188. A linha do teto percorre metade da mudança em cerca do primeiro quarto do tempo. Deixe o entorno assumir o movimento. |
| Ambiente dentro da peça | `cobertura` | A227–246. Até q238 resta perto de 8% do céu claro inicial. Usar a perda de área como referência de revelação. |
| Orientação e profundidade | `emblema` e `placa` | A252–282. A inclinação cruza a metade cerca de 0,20 s antes da largura. Meça as duas propriedades de forma independente. |
| Passagem por abertura | `aro` e `volta` | A421–437 e A479–488. O raio projetado é quase linear durante a troca. O retorno progride cerca de 1,94 vez mais rápido em pixels por segundo. Conecte a reta a uma preparação e a uma saída. |
| Palavra que dá passagem | `titulo` e `aproximar` | B94–109. A inclinação desacelera, a largura acelera e o próximo ícone ocupa o espaço livre. |
| Dado em foco | `numero` e `soltar` | B160–175 e B178–189. A largura chega ao valor de leitura. A saída vertical concentra o avanço no final. Para iniciar em repouso, use uma entrada curta ligada à velocidade inicial do trecho. |
| Rotação com pico tardio | `giro` | B214–254. Cerca de 55% do giro entre q235 e q243, em 20% da duração. A curva de transferência tem pico perto de 64% do tempo, a 3,46 vezes a velocidade média. Em interface, aplique uma fração do ângulo à peça ou ao reflexo. |
| Imagem sai, informação fica | `deslize` | B415–432. O extremo da imagem percorre cerca de 234 px e o centro do número apenas 13 px, em largura de 360 px. Mantenha o título independente. |
| Lançamento e cauda | `partida` e `chegada` | B655–664 e B629–639. Duas janelas de observação separadas pelo período de leitura. Em uma nova passagem, use a partida para preparar, atravesse a borda em velocidade, ligue à chegada, depois estabilize. A chegada já começa rápida. |
| Retorno à grade | `subida` | B751–767. A grade perde velocidade de forma progressiva enquanto a próxima capa se adianta. |
| Marca em repouso | `assinatura` | B889–899. A maior parte do ajuste de largura ocorre em 0,20 s. Mantenha a deriva da luz sem deslocar texto pequeno. |

## Aplicar e testar

O [módulo de curvas](fluidez.mjs) não tem dependências. Copie-o para o trabalho em código ou leia `perfis[chave]` para outro editor. Cada perfil guarda origem, duração, progresso, tangente, cúbica aproximada e desvio máximo da transferência. A posição normalizada vai de 0 a 1. A derivada usa como unidade a velocidade média do trecho. Em 50 fps, a volta de 40 intervalos a 25 fps corresponde a 80 intervalos, com 81 posições incluindo as duas extremidades. Para emendar, use uma única vez o quadro compartilhado.

```js
import {trecho, ligar} from './fluidez.mjs'
// Distâncias em pixels. A chegada termina perto de x = 640.
function centro(t) {
  const v = trecho('chegada', 0.60, 0.60, 1.00, 612, 640).velocidade
  if (t < 0.60) return ligar(t, 0, 0.60, 470, 612, 50, v)
  return trecho('chegada', t, 0.60, 1.00, 612, 640).posicao
}
const graus = t => trecho('giro', t, 6, 7.6, -229, 2).posicao
```

Para cada eixo, multiplique a tangente normalizada pelo deslocamento assinado e divida pela duração em segundos. O resultado em px/s ou graus/s permite ligar trechos com distâncias diferentes. Confira se a curva cúbica de ligação não inverte inadvertidamente a direção. Se inverter, ajuste a distância, o tempo ou a tangente. `trecho` limita posições fora do intervalo. Estenda explicitamente o movimento se a borda ainda estiver visível.

Para After Effects ou outro editor, use as amostras de progresso com seus tempos e derivadas. O valor `bezier` contém os quatro controles de uma aproximação CSS. Resolva o eixo horizontal antes de ler o vertical. Composição e arquivo de projeto originais dos Reels não estavam disponíveis. Os controles exportados são estimativas a partir da projeção na imagem.

## Revisar

- Confira o primeiro deslocamento, a maior velocidade, o quadro anterior e o posterior à emenda, o fim da desaceleração e a leitura. Reproduza em 1× com som, em silêncio e depois em 0,25×. Compare o resultado anterior e o novo no mesmo instante da voz.
- Para cada troca importante registre foco, propriedade, fonte e intervalo, duração aplicada, posição do pico, camada que continua e evidência no render. Verifique o sentido dos vetores, a manutenção das tangentes e a ausência de quadros repetidos nas travessias. Revise as diferenças entre a projeção do rig e o vídeo comprimido.
- Se o desfoque, reflexo ou ocultação reduzir o rastreio, confira a silhueta por quadros contíguos e documente a incerteza. Um pico de luminosidade não demonstra velocidade. A mesma cadência em qualquer cena empobrece a leitura. Ajuste a amplitude à intenção e valide o som no contato real.
- Execute `node --test fluidez.test.mjs` nesta pasta quando alterar o módulo. A verificação técnica fica separada do veredito de Paulo.
