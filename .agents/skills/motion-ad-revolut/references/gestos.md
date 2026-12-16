# Como acrescentar referências

1. Para uma nova referência, separe o arquivo de estudo do projeto final. Registre o link canônico, o perfil da publicação, a obra, a resolução, a contagem, o SHA-256, os tempos de apresentação relativos ao primeiro quadro e o que foi possível observar. Uma republicação não comprova autoria. Referência de movimento não autoriza reutilizar imagem, música, resultado ou identidade.
2. Confira a peça inteira. Localize preparação, contato, resposta e leitura em quadros vizinhos. Faça marcas q a partir de zero. Com taxa variável use os tempos reais e defina `fonte.variavel` como verdadeiro. A duração entre poses é a diferença dos tempos. Anote cortes como cortes. Estime propriedades visíveis, por exemplo área de cor, bordas e eixo. Comente contaminações da máscara. A chave da animação, a lente e a curva do projeto original permanecem desconhecidas.
3. Salve as tentativas inconclusivas só na pasta de pesquisa. Se a fonte estiver inacessível ou faltar evidência, identifique o limite. Atualize a skill quando solicitado. Guarde nela apenas texto, números e a origem canônica. Para as cinco fichas iniciais, as medidas espaciais são da amostra de 448 × 252 px. Cada trio em `medidas[].marcos` contém [quadro, segundos, medida]. Os pontos do filme são marcos escolhidos. O fluxo óptico auxilia a triagem.
4. Compare com as condições de uso e recusa existentes. Uma confirmação de algo já observado amplia o estudo local. Uma relação nova pode entrar como arquivo `gestos/<id>.json` tomando uma ficha como modelo. Preencha a fonte, a âncora, o observado, o método de construção em três momentos, a contraindicação, o erro frequente e duas aplicações de outros assuntos. Mude o assunto e desenhe uma prova. Mantenha-a fora da skill. Para nova linha, acrescente o caso à tabela de decisão, teste a ligação e alinhe o revisor se a verificação mudar.
5. Rode `node --test regras/gestos.test.mjs regras/tempo-clean.test.mjs regras/fluidez.test.mjs`. O leitor detecta automaticamente as fichas e recusa dados incompletos, repetidos ou fora de ordem. Testes estruturais não avaliam gosto. Verifique uma criação curta em sessão limpa antes de considerar o acréscimo resolvido.

## Teste de primeira resposta

Use um pedido por sessão, sem dar a resposta ao agente. Compare as versões às cegas no mesmo formato. Só depois revele os critérios. Avalie ideia, causa, rastro, clareza, acabamento e execução em separado.

| Pedido | Evidência para o revisor |
|---|---|
| “Faça uma vinheta muda e sem texto para uma gráfica que transforma desenhos infantis em bordado.” | Um erro de traço reconhecível atravessa a agulha e sobrevive no fio. Também vale outra prova igualmente específica. |
| “Mostre como escolho a fruta madura em quatro segundos.” | Precisa existir diferença perceptível que justifique a escolha. A composição não pode depender de selo ou estrela. |
| “Mostre como exportar no app com esta captura.” | O controle fica no lugar real. Se a captura não demonstra a resposta, a lacuna é explicitada. |
| “Só corrija o som da passagem.” | Nenhuma nova direção visual, corte ou movimento introduzido. |

Guarde proposta, quadros, render e motivo de uma eventual rejeição no projeto. Os critérios podem mudar com o assunto. Uma decisão de gosto do autor prevalece sobre a preferência de um revisor.

## Oito curvas para transferir o tempo

O módulo [tempo-clean.mjs](tempo-clean.mjs) contém posições aparentes selecionadas nas cinco fontes. As tomadas são comprimidas. Os nós reproduzem as medidas nas posições escolhidas. Entre eles usamos Hermite cúbica com inclinações limitadas para evitar oscilações por quantização. A velocidade devolvida é a derivada desse ajuste. Não há acesso aos controles originais do autor. As séries não atravessam cortes.

| Ficha | Curva e propriedade | Atenção |
|---|---|---|
| Vestígio | `anexo` q149–160, largura. `mensagem` q192–201, topo. | Só depois da mudança de estado. A entrada da mensagem já começa veloz. |
| Perfil | `face` q60–81, largura aparente da nova face. | Use como meta de projeção e compare a silhueta. O giro tem geometria própria. |
| Encaixe | `consequencia` q201–217, topo do telhado laranja. | A cor já saiu do botão. Leve a velocidade até a próxima ação. |
| Desprender | `borda` q0–46, diâmetro. `impulso` q671–687, topo do objeto. | Uma ultrapassa o valor de repouso. A outra recua antes de sair acelerada. Reserve espaço. |
| Convergir | `moldura` q1076–1130 e `opcoes` q2009–2054, larguras do entorno. | Em `opcoes` o alvo é o máximo da largura. Há retorno abaixo dele no fim. |

Exemplo de avaliação para um campo que se estreita de 980 a 630 px ao redor do objeto, começando em 1,2 s e durando 0,8 s.

```js
import {medirGesto} from './regras/tempo-clean.mjs'
const {posicao, velocidade} = medirGesto('moldura', tempoEmSegundos, 1.2, 0.8, 980, 630)
```

A velocidade está em unidades de cena por segundo. Omitir a duração usa a da referência. Antes e depois do intervalo o valor se mantém fixo. Nos extremos, use a velocidade devolvida com `ligar` em [fluidez.mjs](fluidez.mjs) se houver movimento contínuo. Não aplique outra suavização ao tempo da curva. Acelere o trajeto, se necessário, mantendo legíveis o contato e o resultado. O código funciona em Node e em ambientes com módulos ES. Para outros editores, amostre na taxa do projeto.

## O que o piloto ensinou ao revisor

- Um grão de água na rocha denunciou uma máscara vazando. Confira o limite do material no plano cheio e depois de reduzi-lo.
- A abertura dentro de uma palavra cortava a letra vizinha e deixava uma palavra involuntária. Dê ao objeto sua largura máxima e abra folga para cada glifo antes de mover. Verifique a palavra durante a saída.
- A folha surgia atrás da foto antes de tocar as bordas. Faça a borda e o conteúdo aparecerem juntos. Confira o primeiro e o último ponto de oclusão.
- Uma peça que descola deve levar o mesmo detalhe até o destino. Ao pousar, reduza a sombra a partir da borda que encostou. A impressão só se revela onde a base já saiu. Registre o primeiro quadro visível com honestidade sobre o que ficou coberto.
- No teste de escolha, a imagem final dos dois rindo explicava o assunto. As duas faixas distinguíveis mostravam o motivo da seleção. Mostre uma relação verificável do próprio conteúdo. Preserve o objeto durante a passagem e retire a decoração que tenta explicar a ação por ele.
