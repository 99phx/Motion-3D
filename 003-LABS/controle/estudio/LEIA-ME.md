# Estúdio de motion em código

Cada cena é um arquivo editável. Abra `banco/index.html` em um navegador moderno para experimentar os 18 exemplos. O estúdio desenha em coordenadas de 1280 × 720 e exporta em 1920 × 1080 a 25 quadros por segundo.

## Passagens e volume

Abra o [preset](presets/passagens.json) em montagem.html para conferir uma fileira e duas mudanças de forma. O [guia](../regras/passagens.md) mostra como projetar as peças da pasta 3D, resguardar o rosto e verificar junções em movimento.

## Repertório do Sanji

Para os tutoriais do Paulo Labs, use a [direção de edição do canal de referência](../regras/sanji.md). Localize um gesto com `node acervo/sanji.js miniatura` ou abra os candidatos de uma fonte com `node acervo/sanji.js --video=27 --triagem`.

## Estudos de movimento

Abra [estudos.html](estudos.html) e escolha um dos [30 movimentos](../regras/estudos.md). **Vincular MP4** compara o vídeo completo com o desenho gerado localmente. A opção **Usar na sequência** exporta um JSON compatível com [montagem.html](montagem.html). Para editar todos de uma vez, carregue [presets/estudos.json](presets/estudos.json).

Com o ambiente preparado, use estes comandos para empacotar a galeria e renderizar a coletânea de 2.245 quadros a 25 fps.

```sh
npm run estudos
npm run render:sequencia -- presets/estudos.json saida/estudos.mp4
```

## Rever o acabamento

Os pontos azuis na galeria identificam [30 efeitos isoláveis](../regras/detalhes.md). Use a lupa e repita só a região indicada. O botão de efeito atua no desenho e a escolha acompanha o JSON exportado. Para renderizar a série nova, use o preset de 11 movimentos.

```sh
npm run render:sequencia -- presets/novos.json saida/novos-50.mp4 --fps=50
```

Para localizar atrasos em relação à fonte, consulte [a comparação de ritmo a 25 ou 50 fps](../regras/detalhes.md#conferir-o-ritmo-de-uma-réplica).

## Medir outra referência

Veja [o procedimento completo](../regras/perspectiva.md). Para ensaiar com o trecho de barras S07, use uma cópia completa de V10 em 16:9 a 25 fps. A ferramenta usa Python com `numpy` e `opencv-python`. Os testes com marcadores sintéticos dispensam o vídeo.

```sh
python3 testes/medir_plano_test.py
python3 medir-plano.py V10.mp4 presets/medir-s07.json movimento.json
```

Selecione S07 em **Sequência** e use **Aplicar movimento medido**. Salve o projeto com os novos pontos. O botão **Restaurar câmera** recupera os valores anteriores do estudo. S06, S08 e S09 também aceitam trajetórias. Confirme que o formato e a posição da face correspondem ao estudo escolhido.

```sh
npm run render:sequencia -- presets/estudos.json saida/estudos-50.mp4 --fps=50
```

O padrão de saída continua em 25 fps. A opção de 50 fps mantém a duração, o texto e os pontos de corte do projeto. Animações que usam quadros discretos podem repetir estados. O render usa WebGL2 para materiais, foco e arrasto. A alternativa por CPU conserva a projeção, com suavização uniforme no plano e sem o desfoque direcional do shader.

## Preparar a renderização

Use uma cópia desta pasta, Node.js 20 ou mais recente e FFmpeg disponível no PATH. Instale as dependências e o navegador na primeira utilização.

```sh
npm ci
npx playwright install chromium
```

## Projeto de sequência

Abra `montagem.html` no navegador. O arquivo começa com cinco cenas. **Abrir projeto** aceita `presets/sequencia.json` com 19 cenas. Clique na faixa desejada, ajuste e use **Aplicar ajustes**. Para guardar o conjunto, use **Salvar projeto**. Em uma cópia preparada do estúdio, estes comandos geram as galerias e o vídeo.

```sh
npm run galerias
npm run render:sequencia -- presets/sequencia.json
npm run render:sequencia -- presets/sequencia.json --alpha
npm run conferir
```

A sequência usa 1920 × 1080 a 25 fps, sem som. O render padrão usa PNGs enviados ao FFmpeg, com saída H.264. Use `--previa` para trabalhar com quadros JPEG. A opção `--alpha` produz ProRes 4444 e omite a luz de fundo do palco. Um plano de mídia que cobre o quadro conserva a sua opacidade. Para gerar um HTML com material local, rode `node montar-sequencia.js meu-projeto.json saida/Sequencia.html` e mantenha as galerias na mesma pasta.

| Campo | Leitura |
|---|---|
| `identidade` | Valores compartilhados de `estilo`, `azul`, `curva`, `modelo`, `peso` e `entrada`. A direção da cena pode ser ajustada individualmente no JSON. |
| `cenas[].id` | Código 116 a 133 ou ID do acervo, como `V03-059`. No preset individual, `cena` é um índice de 0 a 17. |
| `titulo` e `texto` | O primeiro campo tem preferência. As adaptações aceitam a barra vertical entre componentes. |
| `duracao` | Segundos arredondados para o quadro mais próximo. No banco, de 1 a 20 segundos. Ao omitir a duração no acervo, vale o tempo do trecho original. |
| `faixa` | No acervo, primeiro quadro relativo incluído e primeiro excluído. O render remapeia a seleção para a duração de saída. Use o render do acervo para manter a taxa nativa. |
| `entrada` | Quadros compartilhados com a cena anterior. Zero produz corte direto. A soma das duas sobreposições deve caber na cena. |
| `transicao` e `eixo` | `lateral`, `altura`, `lente`, `encaixe`, `fileira`, `forma` ou `recolher`. As últimas duas seguem `foco`, um par [x, y] no palco de 1280 × 720. Eixo 1 leva para a esquerda ou para cima. Eixo −1 inverte a viagem. |
| `imagens` e `fontes` | No projeto, até 64 imagens locais incorporadas como data URLs de JPEG, PNG ou WebP. Cada cena usa até 12 índices em `fontes`, começando em zero. Reutilize o índice para uma mesma foto. |
| `projeto` da 123 | `raiz`, `pastas`, `arquivos` por pasta, `ordem` de pares de pasta e arquivo. O campo opcional `trechos` associa o nome do arquivo a até oito linhas visíveis. Use apenas conteúdo adequado à exibição. |

Para gerar uma montagem nova, copie as cenas do exemplo que atendem ao roteiro, altere ordem, duração e conteúdo, e remova as demais. O editor aceita o JSON da sequência. Os presets individuais continuam no banco e na mesa. Para levar mídias de um preset à sequência, coloque os dados em `imagens` na raiz e aponte para os índices da cena. O traçado local é consultado na mesa. A montagem usa o desenho adaptável.

## Conferir o movimento

`npm test` verifica os componentes, os limites das trilhas, a posição do seletor, a montagem, os presets e a continuidade das transições. `npm run conferir` produz um relatório JSON datado em `saida/`. Ele desenha as cenas padrão e cada adaptação em 112 × 63, comparando os canais RGB de quadros vizinhos. O relatório contém a série de diferenças, os picos, os quadros com pouca mudança e os candidatos a salto. Um candidato excede 10 níveis de diferença média, é mais de 3,2 vezes maior que os vizinhos e fica fora da margem de dois quadros de um corte conhecido. Esse limiar é uma heurística de triagem. Verifique os arquivos finais, com o texto e a mídia reais, em escala de entrega. A avaliação automática não estabelece fidelidade visual.

## Usar

1. **Prévia:** abra `previa.html` no Chrome. Para outra cena, use `previa.html?cena=nome` na barra de endereço.
   - As setas andam 1 quadro; Shift + seta anda 10; espaço toca.
   - Para testar opções sem mexer no arquivo: `?cena=nome&opcoes={"sai":5.2}`.
2. **Render:** `node render.js nome-da-cena`. Sai `saida/nome-da-cena.mov` (ProRes 4444, fundo transparente, 1920x1080,
   25 fps). Se o nome já estiver ocupado, o render recebe um sufixo de tempo e o arquivo anterior permanece intacto.
3. **Prévia sobre o vídeo:** `node render.js nome-da-cena --video seu.mp4 --em 12.5` gera
   `saida/nome-da-cena_previa.mp4`, com o gráfico entrando aos 12,5 s.
4. **Onda de verdade de uma fala:** `node envelope.js seu.mp4 --de 0 --ate 6.4 --nome VOZ` imprime uma linha
   `const VOZ = {...}` para colar na cena. Use quando a fala cita voz ou som: a cena desenha a voz, não um nome numa
   caixa.

## Arquivos

| Arquivo | O que é |
|---|---|
| `estilo.js` | o visual: cores, fonte, cartão, pílula, quadrado de ícone, texto com e sem sombra, ícones de traço |
| `motion.js` | os verbos e as curvas: `entrar`, `sair`, `palavra`, `estalo`, `camera`, `linha`, `contar`, `respirar` e `grupo`. O `grupo` desenha a peça inteira numa camada e cola com uma opacidade só: é o fade de conjunto |
| `cenas/` | uma cena por arquivo: `CENAS['nome'] = { dur, opcoes, draw(ctx, t, o) }`, desenhada em 1280x720 |
| `envelope.js` | a onda de uma fala tirada do áudio |
| `render.js` | envia os quadros diretamente ao FFmpeg para gerar o MOV e a prévia opcional sobre o vídeo |

As curvas e os tempos de `motion.js` são os de `../regras/acabamento.md`. As cores de `estilo.js` são um ponto de
partida: para o azul da casa, use os valores de `../visual.md`.

## Uma cena nova

1. Copie `cenas/exemplo-duas-vozes.js` com outro nome e troque a chave em `CENAS['...']`.
2. Escreva no topo a fala com o horário de cada palavra (segundos desde o começo do gráfico) e o conceito, em uma frase.
3. Desenhe com `ESTILO` e `M` (os verbos):
   - cada peça entra com `M.entrar(t, at)` na palavra dela;
   - sai com `M.sair(t, out)`;
   - é aplicada com `M.aplicar(ctx, look, cx, cy, desenho)`, se um fade de apoio sobre o orador fizer sentido. Para mudanças de plano, prefira [passagens por ação](../regras/passagens.md).
4. Confira na prévia, quadro a quadro, em volta de cada palavra: nada estala, nada no rosto, a ideia se entende sem som.

O exemplo (`exemplo-duas-vozes.js`) compara duas vozes com as ondas de verdade da fala. Uma versão anterior, com duas
pílulas "Minha voz" e "Voz criada", foi reprovada: pílula é simplificar demais para uma comparação.

## Banco de movimentos

Abra `banco/index.html` na cópia de trabalho. Selecione uma das cenas 116–133, ajuste o conteúdo e use a barra ou as setas para revisar. O tempo é arredondado a quadros de 25 fps. Salvar preset cria um JSON local com os parâmetros e a imagem escolhida, caso exista. Para compartilhar, revise o conteúdo desse arquivo. Abrir preset restaura a variação.

Na pasta do estúdio, com as dependências instaladas, os dois primeiros exemplos usam presets incluídos no repositório. O terceiro mostra como renderizar um arquivo salvo na galeria. A opção de fundo transparente fica no preset.

```sh
node render.js continuidade --preset presets/117-capitulo.json
node render.js continuidade --preset presets/119-envio.json
node render.js continuidade --preset 120-paleta-do-quadro.json
```

O módulo `banco/movimentos.js` oferece `MotionBanco.fundo`, `viagem`, `ficha`, `extrair`, `seletor`, `amostrar`, `paleta`, `rolo`, `pasta` e `estrutura`. A galeria demonstra esses componentes. Em `cenas/continuidade.js`, use `opcoes.quadro(g,t,x,y,w,h,z)` para desenhar os quadros reais no lugar da paisagem, com t de 0 a 1. Para pastas reais, substitua o exemplo por `opcoes.projeto` com raiz, pastas, arquivos e ordem de seleção. Passe `opcoes.preview(g,nome,indice)` para desenhar cada prévia. Funções e sequências de vídeo pertencem ao código da cena. O JSON da galeria contém somente os controles visíveis e a imagem estática.

A [cena 119](banco/index.html#119) recebe o nome do modelo pelo preset. `MotionBanco.seletor(g, micX, y, modelo)` desenha o controle na fileira de baixo, antes do microfone. Usar o mesmo componente no campo seguinte mantém a posição durante o envio. Se precisar alterar a direção, atualize também a galeria, as cópias portáteis e a revisão.


Use **Salvar quadro PNG** para obter o quadro visível em resolução de entrega com o fundo escolhido. **Salvar preset** guarda a cena atual em JSON. As variações de outras cenas ficam em memória apenas na aba aberta. Use `npm run banco` para gerar a versão portátil em `saida/Banco-Motion.html`, com as fontes e licenças incorporadas.

O número no catálogo e o índice do JSON são diferentes. A cena 116 corresponde ao índice 0, a 119 ao índice 3 e a 125 ao índice 9. A conversa aceita até 320 caracteres e reserva o espaço da frase antes da digitação. Os demais títulos aceitam até 52. Durações de 1 a 20 segundos são ajustadas ao quadro mais próximo.

## Verificar alterações

Use `npm test` para testar as 18 cenas no Chromium, a troca de rascunhos, a exportação em PNG, o carregamento de presets, a posição do seletor e a abertura do exemplo original. Ao mudar os componentes, examine também os giros, as trocas de fundo, a mensagem completa e o primeiro quadro depois do envio.

## Estudos 126–133

Use o número do catálogo menos 116 como índice. A cena 130 recebe os mesmos campos de modelo e pedido da 119. Ela termina no clique. O modelo é um parâmetro de ilustração. Use `presets/130-anexo.json` para iniciar um estudo e `presets/132-escalas.json` para conferir o movimento da fileira.

Em 129, passe `opcoes.variantes` com três objetos contendo `imagem` ou `quadro` para comparar materiais de verdade. Em 130, passe cinco opções e coloque a escolhida no índice 2. A galeria usa uma paisagem e variações de tratamento. Em 126 e 128 a conta demonstrada é fixa em cinco segundos a 25 fps. O controle de duração altera o tempo da demonstração. Altere juntos os valores no código e o texto se mudar a conta. O gráfico de 127 é didático. Para publicação, troque a curva e os marcos pelos dados do trabalho.

O perfil `deslize` serve para o trecho de freio de um movimento iniciado antes do plano. Veja os [tempos e limites da medição](../regras/repertorio.md).

## Mesa de referência

Abra `acervo/index.html` ou execute `npm run acervo` e `npm run banco` para gerar os dois HTML portáteis na pasta de saída. A versão de projeto aceita MP4 local por meio de **Vincular MP4**. Importe uma referência compatível com o vídeo e o início indicado. Confira o [guia de leitura](../regras/acervo.md).

```sh
node acervo/consultar.js giro --video=10
node acervo/consultar.js curva --tracado --json
node acervo/render.js V10-016
node acervo/render.js V06-013 --alpha
node acervo/render.js seu-preset.json
```

Para exportar só uma ação, selecione uma parte na curva da mesa ou marque o primeiro e o último quadro com I e O. Salve o preset. O JSON, o WebM e a exportação por linha de comando respeitam a seleção. O campo `faixa` é relativo ao ID, com o primeiro quadro incluído e o limite final excluído. O exemplo `node acervo/render.js presets/abertura-passo-2.json` produz 115 quadros a 25 fps. O título pode ser trocado no campo de texto.

Para o pacote de pesquisa do editor, acrescente o caminho de `Acervo.html` e a opção `--tracado` ao comando de renderização. O HTML deve estar junto das pastas de dados. Exportar a versão local com traçado requer o arquivo daquele ID. O comando interrompe a exportação quando o traçado pedido falta. Em qualquer modo a referência fica fora do render.

Para arquivos com falhas de busca, confira o PTS apresentado ao trocar de trecho. Se necessário, faça uma cópia de leitura sem alterar a taxa nem a quantidade de quadros e compare novamente. Preserve o original.

```sh
ffmpeg -i fonte.mp4 -map 0:v:0 -an -vf scale=896:504 -c:v libx264 -pix_fmt yuv420p -g 48 -movflags +faststart leitura.mp4
```

## Gestos de tutorial

Em uma cena com `banco/movimentos.js` carregado, use o tempo absoluto em segundos. Os valores abaixo são exemplos. Substitua o total por um dado conferido e as posições pelos controles do seu layout.

```js
const B = globalThis.MotionBanco
const numero = B.contagemViva(t, .1, 3.62, totalConferido)
const ponta = B.ponteiro(t, 6.98, 7.66, [[1080,620],[935,470],[700,610],[715,483]])
const arraste = B.arraste(t, 7.66, 8.78, 715, 925)
const x = t < 7.66 ? ponta.x : arraste.cursorX
const y = t < 7.66 ? ponta.y : 483
// Após o clique, use puxadorX para a alça, fase para a luz e impacto para a borda.
B.bordaPixels(ctx, progresso, 270, 90, 740, 490, {celula: 7, cor: '#6deaff'})
```

`ponteiro` calcula posição, inclinação e compressão. Aplique escala e giro com origem na ponta. `arraste` mantém o valor no limite e a fase em curso. `bordaPixels` desenha somente o brilho na frente de uma máscara. Faça a troca da imagem pelo mesmo progresso e recorte a borda pela forma local. A máscara opcional é um Path2D no mesmo espaço do desenho. Nenhum deles altera a taxa do projeto.

Para o [mapa e o teste de voz](../regras/conferencia.md), use `python3 revisar-edicao.py --help`. O estúdio de exemplos pode continuar a 25 fps. Converta os intervalos em segundos para a taxa de entrega antes de ajustar o quadro de contato. Teste com `npm test` e `python3 -B testes/revisar_edicao_test.py`.
