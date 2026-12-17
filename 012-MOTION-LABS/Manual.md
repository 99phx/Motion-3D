# Motion Labs · 1.1.0

[Comparar movimentos](Guia.html) · [Ver o piloto Atlas](Atlas.mp4) · [Abrir os padrões de movimento](catalogo/plugins/motion-labs/skills/pulso/references/movimentos.md) · [Instruções da skill](catalogo/plugins/motion-labs/skills/pulso/SKILL.md)

O plugin local guarda os gestos, as razões das escolhas e o código que permite testá-los em outra conversa. A skill do plugin se chama **Pulso**. Na instalação de Paulo, a skill anterior motion também aponta para ela quando o pedido é de motion 3D da Labs.

## Começar com a versão 1.1.0

Para alunos, baixe [Motion-Labs.zip](distribuicao/Motion-Labs.zip), extraia em uma pasta nova e abra `ATIVAR.html`. O comando também está em [ATIVAR.txt](distribuicao/ATIVAR.txt). No Codex a versão do projeto se chama `$motion-labs`. O catálogo completo oferece o plugin Pulso.

Quem já instalou a skill no projeto pode executar, da pasta recém-extraída, `python3 motion-labs/scripts/instalar.py --projeto "CAMINHO_DO_PROJETO" --atualizar`. O instalador reconhece as cópias originais 1.0.1 e 1.0.2, guarda a anterior na raiz do projeto e preserva personalizações.

O [guia de acabamento](catalogo/plugins/motion-labs/skills/pulso/references/acabamento.md) explica como transferir o ritmo do filme-conceito Revolut R4 e o acabamento da LABS. Inclui 24 curvas em código, controle do ponto de contato, continuidade de câmera e inspeção de trajetória por CSV. [Produção e comandos](catalogo/plugins/motion-labs/skills/pulso/references/operar.md) traz o primeiro teste e a revisão.

O modo livre inicia em Full HD a 60 fps. O primeiro render já usa o perfil alto. O projeto traz uma bancada de material que você substitui pelo seu produto. O exemplo Atlas continua vertical. As revisões conservam o formato da fonte.

## Como chamar

Em uma nova conversa, escolha **Motion Labs** no seletor de plugins. No Codex, a skill qualificada é `$motion-labs:pulso`. Exemplo de pedido para uma peça nova:

> Use $motion-labs:pulso. Quero um anúncio vertical de 12 segundos de um editor de vídeo. O recorte sai da régua e vira a prévia final. Faça a mesma borda guiar o olhar durante a troca. Valide o trecho mais difícil e entregue o filme e o editável.

Exemplo de refinamento:

> Use $motion-labs:pulso. Minha base é a 008. Mude só o vapor entre F423 e F452. Preserve o resto, inclusive quem bate no vidro, e me mostre o comparativo.

Para acumular aprendizado, aponte a passagem e o que deve sobreviver. “Aprovo o quique da versão B. O clique continua sendo o da A.” Essa fala orienta duas escolhas parciais. Uma decisão sobre a abertura não substitui a referência do final. Quando existe uma escolha integral registrada, o comando base recupera o arquivo mesmo depois que outros testes foram produzidos.

## Por que uma nova execução podia regredir

Uma instrução como “movimento fluido” deixa em aberto quem se move, com que peso e qual evento provoca a cena seguinte. A 010 tinha a quantidade correta de quadros, o rosto central e o vídeo tecnicamente íntegro. A aterrissagem, a abertura da órbita e a transferência para o agente ciano haviam desaparecido. O contato passou de F163 para F84. Na subida, as velas vizinhas ocuparam boa parte do céu. Eram mudanças de direção, algumas exploradas por pedido do autor, que foram descartadas ao voltar para a 008.

O plugin mantém o histórico separado do último render. Em uma revisão mede diferenças fora das regiões e tempos autorizados. Para uma nova criação oferece curvas, tempo, iluminação, foco, mapa de profundidade, passagem de objeto entre planos e uma cena de referência. A avaliação visual continua necessária, sobretudo quando a ideia muda. As rotinas não atribuem nota de beleza e não conseguem confirmar sozinhas se uma frase de aprovação realmente veio do autor.

## O que foi testado

No teste retrospectivo, o contrato permitiu exclusivamente F423–452 da 008. Isso é um teste controlado de escopo, não uma alegação de que cada mudança da 009 ou 010 foi um defeito no contexto original. O sinalizador opcional de abertura Pulso compara oito características de posição, cor, escala e contato ligadas a essa coreografia em 60 fps.

| Material | Quadros fora da janela acima da tolerância | Características da abertura | Leitura |
|---|---:|---:|---|
| [008](provas/008.json) | 0 | 8 de 8 | Referência sem alterações |
| [009](provas/009.json) | 451 | 0 de 8 | Troca de ator e movimento |
| [010](provas/010.json) | 496 | 0 de 8 | Avanço frontal e nova subida |
| [011](provas/011.json) | 0 | 8 de 8 | Retoque restrito à passagem |
| [Atlas](provas/atlas.json) | Novo filme | 8 de 8 | Prova de transferência para viagem |

A contagem de diferenças usa os filmes completos de 2.010 quadros. As quatro prévias no pacote têm 564 quadros cada e compressão própria. A inspeção independente com prévias renomeadas identificou a 008 e indicou a 011 como a única variação compatível. Comparando as prévias compactas, a contagem muda para 452 e 498 na 009 e na 010. A leitura continua a mesma. O [teste do pacote instalado](provas/testes.txt) também verificou travada após compressão, pausa intencional, tentativa de sobrescrever ensaio, troca do arquivo e registro de decisões em dados temporários.

O piloto **Atlas** é uma demonstração muda de oito segundos. Mostra um aplicativo de viagens fictício. A primeira tentativa separava a ponta e o caminho nas curvas. A correção usa o mesmo comprimento de arco para os dois. O [teste geométrico](provas/projecoes.json) percorreu 162 posições do código 3D e mediu no máximo 11,01 px para uma tolerância local de 18 px. Foi examinado também o [render final](provas/atlas.jpg). O [parecer técnico](provas/parecer-atlas.json) não registra aprovação de Paulo.

O painel usa clipes leves para comparar o tempo. A curva é o percentil 90 do deslocamento local entre dois quadros, estimado por fluxo óptico em imagem reduzida, com suavização de cinco quadros. Ela combina movimento do objeto, câmera e reflexos. A altura do gráfico é relativa ao maior valor das duas séries em exibição. A dupla é uma ferramenta de inspeção. Pause e avance quadro a quadro para conferir um instante exato. Em um teste simultâneo houve descarte no navegador. A [reprodução isolada](provas/playback.json) entregou os 480 quadros sem descarte.

## Portabilidade e privacidade

O pacote reúne o catálogo local, scripts, curvas, quatro prévias mudas, fontes e componentes Three.js da prova Atlas. O estúdio fica em [assets/atlas](catalogo/plugins/motion-labs/skills/pulso/assets/atlas/index.html). Para editar, peça uma cópia em outro projeto. Para testar WebGL use o servidor local descrito no [guia operacional](catalogo/plugins/motion-labs/skills/pulso/references/operar.md). O comparador Guia.html abre diretamente com o restante desta pasta ao lado.

A instalação local foi feita pelo Codex CLI e a descoberta foi verificada com a lista de skills de uma sessão nova. O catálogo fica em `~/.codex/local-marketplaces/labs-local`. Isso permite continuar usando a skill mesmo se a pasta dos vídeos mudar. Os MP4 integrais, os editáveis completos de Pulso e os brutos da Artlist permanecem no acervo local. Para achar uma edição integral movida, aponte LABS_ACERVO para a pasta que contém 008-PULSO. Nada foi publicado.

Para instalar o plugin do repositório completo em outra máquina, abra a pasta `012-MOTION-LABS` e execute os comandos abaixo se o catálogo ainda não estiver registrado. O ZIP dos alunos usa a instalação de projeto descrita acima.

~~~sh
codex plugin marketplace add ./catalogo
codex plugin add motion-labs@labs-local
codex plugin list --marketplace labs-local --json
~~~

A integração opcional com a skill motion anterior pertence à instalação atual. O catálogo funciona independentemente. Sem a instalação global, é possível abrir diretamente o SKILL.md deste pacote. A documentação oficial descreve [plugins locais](https://developers.openai.com/plugins/build/plugins) e [descoberta de skills](https://developers.openai.com/codex/skills).

Para conferência automática use Python com NumPy e OpenCV, FFmpeg e ffprobe. Para a cena 3D, Node 22 ou mais recente, Playwright e Chromium. Os códigos de terceiros conservam [a licença Three.js](catalogo/plugins/motion-labs/skills/pulso/assets/atlas/lib/LICENSE), [Inter](catalogo/plugins/motion-labs/skills/pulso/assets/atlas/arte/inter-LICENSE.txt) e [Inter Tight](catalogo/plugins/motion-labs/skills/pulso/assets/atlas/arte/inter-tight-LICENSE.txt). As prévias Pulso são material de estudo do próprio projeto. Usam a adaptação da [família A320 para FlightGear](https://github.com/legoboyvdlp/A320-family/tree/098c98403c0ddd126681ecf3cb10c1761494153d/Models/Fuselage/res), cujos fontes e créditos ficam com o projeto 008. A demonstração Atlas usa o mascote autoral e relevo procedural.
