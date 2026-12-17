# Como produzir e conferir

Use a pasta de trabalho do criador para o projeto e uma subpasta nova para cada revisão. Nos exemplos, S é o caminho absoluto da pasta desta skill, não o projeto do vídeo. Defina `L="$S/scripts/labs.py"`. O helper usa Python 3.9+, NumPy, OpenCV e FFmpeg com ffprobe. O exemplo WebGL utiliza Node 22+, Playwright, Chromium e libx264. Verifique o ambiente antes de instalar dependências. Com outro editor, mantenha a fonte nativa e avalie o MP4 final da mesma forma.

A ativação do pacote é local e funciona sem instalar bibliotecas. As ferramentas listadas acima são para a renderização ou medição. No Windows, use o executável Python disponível. Para análise com Python, instale numpy e opencv-python em um ambiente do projeto quando necessário e autorizado. A verificação de uma skill carregada pode ser feita lendo seu arquivo mesmo sem Python.

Use `--base` com o próprio arquivo do aluno. Os códigos 008 a 011 descrevem um estudo. As quatro amostras estão em `assets/comparar`. As fontes completas desse estudo e faixas comerciais não fazem parte da distribuição.

## Criar

~~~sh
python3 "$L" status
python3 "$L" novo projeto --pedido "Animar o filtro de busca e mostrar o resultado"
~~~

O modo livre cria um projeto editável em `cena/`. Por padrão, o contrato pede 1920 × 1080 a 60 fps. A cena de calibração usa 180 quadros quando a duração está em aberto. Para fixar os quatro campos, passe por exemplo `--formato 1080:1920:60:600` ao criar um anúncio vertical de 10 s. Aceita taxa racional como `30000/1001`. Use `--audio mudo` ou `--audio presente` conforme o pedido. O render WebGL gera a imagem muda. Faça a montagem sonora pedida antes de avaliar o filme completo.

### Primeiro render em alta

Instale dependências somente se forem necessárias e permitidas. Rode `node projeto/cena/render.cjs --verificar` para testar o primeiro quadro, o navegador e o encoder sem criar um vídeo. A cópia procura o Playwright do projeto e pode reutilizar o da skill Motion já instalada no Codex. Se faltar o navegador ou Playwright, entre na pasta `cena/` do projeto e use `npm install` e `npx playwright install chromium`. Para Chrome já instalado, use a variável `LABS_BROWSER=chrome` com Playwright. Volte à pasta de trabalho antes dos exemplos. Verifique `ffmpeg` com libx264 e `ffprobe` no PATH. Em outro motor, preserve a fonte nativa e transfira as regras de [direção e render](acabamento.md).

~~~sh
node projeto/cena/render.cjs projeto/poses 0,36,64,66,90,150
node projeto/cena/render.cjs projeto/trecho.mp4 42:102
node projeto/cena/render.cjs projeto/filme.mp4
python3 "$L" avaliar projeto cor1 projeto/filme.mp4
~~~

Todos os comandos usam cor alta por padrão e exigem um novo destino. Uma pasta recebe poses PNG. Para vídeo, o intervalo é inclusivo desde zero. Omitir o intervalo renderiza a cena completa. Para testar só a geometria, `node projeto/cena/render.cjs projeto/diagnostico 35,36 quick` usa uma amostra. O navegador em reprodução local também prioriza inspeção. Baseie a revisão de acabamento na exportação em cor alta.

Edite `cena/produto.js` para implementar a nova ação. A função `montar` prepara objetos e devolve `desenhar(segundos)` e `trecho(segundos)`. Esta última escolhe a amostragem do plano. Ajuste `cena/config.js` à duração do anúncio e mantenha o contrato coerente. A bancada de metal testa luz, textura, foco visual e giro. Entregue a cena própria do produto solicitado. Em outro formato, reposicione a câmera e confira os limites nas poses extremas.

O modo livre pode exportar as coordenadas do ponto luminoso do seletor. Ao criar sua própria cena, ajuste `projetar(segundos)` em `produto.js` para devolver `[x,y]`, `[x,y,alvoX,alvoY]` ou `[]` quando o ponto estiver ausente. A projeção calcula a posição na tela. Confira visualmente se outra peça cobriu o ponto. Compare trechos equivalentes do cursor ou de outro detalhe rastreado. Use cabeçalho `quadro,ponta_x,ponta_y,alvo_x,alvo_y` e números com ponto decimal. As duas últimas colunas são opcionais.

~~~sh
node projeto/cena/render.cjs --trajetoria projeto/trajetoria.csv
python3 "$S/scripts/gesto.py" projeto/trajetoria.csv --trecho 42:102
~~~

Confira no vídeo os quadros sem ponto, inversões e o deslocamento em relação ao alvo. A contagem usa dados registrados pela cena ou pelo rastreador. Para medir o MP4 sem CSV, use `avaliar`.

### Exemplo de transferência com a abertura Pulso

~~~sh
python3 "$L" novo viagem --modelo atlas --pedido "O agente traça a trilha até o mirante" --preservar-abertura --audio mudo
node viagem/cena/render.cjs viagem/cor
node viagem/cena/medir.cjs viagem/projecoes.json
node viagem/cena/render.cjs viagem/piloto.mp4
python3 "$L" avaliar viagem teste1 viagem/piloto.mp4
~~~

Em uma finalização que peça profundidade, Atlas permite `node viagem/cena/render.cjs viagem/z 29,143,163,252,312,439 z` para inspecionar o passe auxiliar.

Atlas é uma demonstração fictícia de 8 s, 1080 × 1920 e 60 fps. Altere a cópia em cena. direcao.js controla o texto e a cor do trajeto. agentes.js e partida.js fazem a abertura. ativacao.js vincula as partículas ao alvo. abertura.js posiciona o telefone. mapa.js contém o terreno e o marcador. Se o produto mudar, substitua o núcleo da ação de forma coerente. Em outro formato ou duração, revise o contrato, o sensor, as margens e o número de quadros antes de medir. Abra o estúdio por HTTP local com `python3 -m http.server 8047 --bind 127.0.0.1 --directory viagem/cena` e http://127.0.0.1:8047/ se precisar investigar profundidade. Um render grava somente em destino novo.

O medidor projeta a ponta e o último segmento visível de F240 a F401. Sai com erro acima de 18 px, tolerância local do marcador, ou ao perder o alvo. É um teste geométrico do arquivo-fonte. Confira a oclusão no MP4. Em outra cena, escolha o par equivalente como ponta do cursor e superfície do botão. Não reutilize o limite de 18 px automaticamente.

## Revisar

~~~sh
python3 "$L" refinar ajuste --base minha-base.mp4 --copiar-cena --editar 423:452 --pedido "Apenas dar textura à nuvem"
python3 "$L" avaliar ajuste r1 /caminho/para/candidato.mp4
~~~

- `--base` aceita o MP4, uma edição local 008 ou 011, ou a pasta de outro projeto Motion Labs com escolha registrada. 009 e 010 só servem de base com uma nova decisão direta e o sinalizador `--retoma-experiencia`. O hash identifica inclusive amostras renomeadas e protege a referência contra substituição após iniciar. As prévias de 9,4 s servem para conferir, sem virar o filme entregue. Para a 011 com som, passe o MP4 sonorizado e preserve o áudio. `--copiar-cena` copia editáveis das edições internas conhecidas. Para outro projeto, indique a pasta de cena com `--cena`. Não use a pasta ancestral do novo projeto como fonte de cópia.
- As janelas usam quadros inclusivos desde zero. Repita `--editar` por trecho. Para um detalhe localizado, `--editar 160:185:0.25:0.35:0.86:0.76` libera só o retângulo em frações da tela, da esquerda e do topo. Inclua a área da sombra, reflexo e desfoque solicitados. Sem janela, a imagem fica protegida inteira, por exemplo para sonorização. Para alterar o áudio use `--audio presente`, `mudo` ou `livre`. O padrão de revisão é manter as amostras de áudio decodificadas. Reutilize a faixa sem recodificar se o som estiver protegido.
- Acrescente `--preservar-abertura` só quando o pedido exigir os mesmos atores, composição e tempos de Pulso. O detector mede regiões por contraste e cor em oito instantes. É sensível a mudanças intencionais de formato, cor, título e composição. Olhe os recortes antes de interpretar. Ajustes maiores de tempo, resolução ou narrativa cabem num projeto novo referenciado, com marcos correspondentes por evento.
- `--pausa 20:30` documenta um quadro sustentado intencional. Decida isso pelo roteiro. Não classifique travadas como pausas para fazer o teste passar. Se a origem já tiver pausas, examine-as e registre as intencionais.

## O que a medição prova

Cada ensaio preserva resultado.json, medidas.csv e quadros.jpg. A referência vem à esquerda de cada par. O script avalia a cadência dos timestamps, o formato, a mudança de cor e o fluxo óptico relativo no quadro reduzido com lado maior de 192 px. Mudanças externas com média acima de 2,1 em 255 ou média local acima de 24 em 7 × 7 são sinalizadas. Isso tolera pequenas diferenças do codec, mas pode perder texto muito pequeno. Amplie legendas, números e cantos a 100%. O teste de travada procura sequências de pelo menos 50 ms com diferença e fluxo quase nulos, descontando ruído de compressão e pausas declaradas. O fluxo óptico mede movimento aparente, inclusive o de reflexos. Contraste ou nitidez global não provam o foco correto. Em novos trabalhos eles são diagnóstico, não um limite estético.

Sem uma referência de revisão, o programa verifica a integridade do vídeo, o formato solicitado e travadas. Avalie as três partes do filme. A tabela marca saltos, baixa variação e áreas externas. Investigue em velocidade real, depois desacelere, veja os mapas de profundidade e ouça quando houver áudio. Um corte planejado pode gerar um alerta. Congelamentos, base adulterada, cadência irregular ou mudança protegida precisam de correção ou de revisão explícita do escopo. O retorno 0 indica teste técnico concluído sem falha bloqueante, 2 indica correção e 1 indica erro de operação. O parecer estético é separado do resultado técnico.

**Roteiro de conferência.** Na preparação, veja direção do olhar e separação das silhuetas. Durante o contato confira velocidade, ponto exato de toque e reação. Na consequência, veja se a atenção passa para o próximo objeto. Verifique o primeiro e o último quadro de cada emenda, leitura do texto no tamanho final, sombras, paralaxe e o desfecho. Ouça em estéreo e em mono e isole os efeitos se houver som. Aponte quadros e observações reais, não elogios genéricos.

Use `python3 "$S/scripts/testar.py"` para repetir a bateria local sem tocar nos projetos.

## Preservação e escolha

- Após conferir, use `python3 "$L" revisar projeto ID --passagem "observação com tempos" --foco "observação sobre o alvo" --fecho "observação sobre a saída" --parecer pronto`. Para áudio, registre a escuta com `--escuta "observação e tempos"`. Substitua os campos pela evidência observada. Se a imagem perdeu a intenção mesmo com testes limpos, use `--parecer corrigir`, corrija outra cópia e avalie com ID novo.
- `python3 "$L" entregar projeto ID` cria uma cópia sem sobrescrever. Um ensaio incompleto, alterado, descartado ou com problema fica disponível para inspeção sem virar a saída validada. Não há espera por uma aprovação de rotina. Se a pessoa só pediu diagnóstico, responda com as evidências obtidas.
- Apenas com uma escolha ou recusa real e inequívoca, use `python3 "$L" registrar projeto ID escolhida --fala "trecho dito pelo autor"` ou `descartada`. O programa não verifica quem disse a frase. Nunca invente esse texto. O histórico é separado do parecer e não altera os arquivos. `python3 "$L" base projeto` consulta a decisão efetiva. Para a próxima revisão passe `--base projeto` a uma nova pasta. Uma preferência por parte de uma versão deve ser registrada por passagem, sem promover o filme inteiro.
