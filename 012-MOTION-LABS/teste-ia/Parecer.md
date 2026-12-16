# Arco · teste independente

[Filme com efeitos](../../013-IA/Arco-Som/saidas/Arco-IA-Foley.mp4) · [Sem som](../../013-IA/Arco/saidas/Arco-IA.mp4) · [Comparar os filmes](Comparar.html) · [Pedido e critérios definidos antes da primeira prova](Protocolo.md)

## Como foi o teste

Um agente novo iniciou sem as mensagens anteriores. Recebeu a localização do Motion Labs 1.0.1, o pedido de uma plataforma de IA, formato vertical e instruções de entrega. O criador decidiu inventar a Arco IA, definir a ação e modelar o produto. As referências que acompanham o plugin fizeram parte do material disponível. Os comentários de revisão ficaram fora da criação.

## O que a abertura comunica

Um segundo agente viu [24 amostras do piloto](../../013-IA/Arco/ensaios/P03.jpg) sem receber a sinopse. Sua primeira leitura foi que a Arco IA transforma desenhos em modelos 3D. Identificou a caneta, o comando, a faixa de luz e a construção do mesmo fone. O melhor indício é o instante em que as conchas já têm volume e a haste ainda é um traço. Também registrou o risco de interpretar a segunda metade como publicidade de fones. Essa leitura usa uma sequência de quadros e serve para testar compreensão, sem medir a velocidade percebida nem substituir um teste de público.

## O que foi transferido

- **Atenção e contato.** Em Pulso um agente atinge a tela. Em Arco uma caneta alcança o comando aos 2,17 s e acompanha a compressão. A ponta coincide com o alvo entre F130 e F137 na cena 3D.
- **Movimento entre planos.** Em Atlas o trajeto continua sobre o relevo do mapa. Em Arco o traço mantém a silhueta enquanto a superfície ganha volume. A câmera se aproxima da concha e permite ver a distância entre as peças. [Cor em F254](provas/estudio-254-cor.jpg) · [Profundidade](provas/estudio-254-z.jpg)
- **Causa e efeito.** A amostra viaja do seletor até o fone. Em F437, aos 7,28 s, o centro da amostra coincide com o ponto de encaixe dentro da precisão numérica. Essa medida testa posições programadas. A leitura visual depende do tempo de voo e do instante em que a tinta se espalha. [Medição na cena](provas/estudio.json)
- **Fecho.** Depois das variações de cor, as conchas recuam e a haste vira o símbolo inicial. A leitura de “Design 3D com IA” permanece até o último quadro. O nome vem do próprio movimento. [Ver os últimos cinco segundos em quadros](provas/arco-parte3.jpg)

## O que a revisão capturou

O [primeiro render](../../013-IA/Arco/matrizes/Arco-mudo-R01.mp4) passou na triagem automática. Na conferência visual o agente percebeu a tampa azul passando por dentro do suporte. Marcou o [ensaio para correção](../../013-IA/Arco/ensaios/Arco-IA-R01/revisao.json) e voltou à animação. No segundo render, a tampa acompanha o conjunto e o símbolo permanece visível. Confira F301 no [comparador](Comparar.html) com **Arco R01** selecionado.

![A mesma tampa entre F295 e F311 no primeiro render e na revisão](provas/encaixe.jpg)

A nova trajetória também dá espaço à ponta da caneta antes do toque. O fechamento recebeu mais espaço entre as letras. Todas as mudanças vieram do agente criador, sem instrução criativa adicional.

## Minha avaliação

**O nível se manteve na modelagem, na continuidade dos contatos e na integração da marca.** A Arco constrói sua história com a caneta, o editor, o objeto e sua transformação. Pulso tem mais mudanças de ambiente e de escala. Este teste comprova a transferência para um anúncio curto de produto. Ainda faltaria uma prova com múltiplos ambientes e personagens para avaliar como a técnica se comporta nessa complexidade.

Na leitura independente dos quadros da primeira versão inteira, a promessa ficou clara, inclusive a possibilidade de experimentar acabamentos. Dois detalhes merecem atenção na versão entregue.

- **6,3–6,9 s.** A cor laranja já saiu da paleta enquanto a marca de seleção ainda está no azul. A aplicação é clara, mas o gesto que escolheu a cor tem menos destaque. [Ver a sequência](provas/arco-parte2.jpg)
- **8,6–10,6 s.** O conjunto de variações lembra um catálogo de fones. Se o objetivo for mostrar mais a plataforma, eu reduziria essa passagem e manteria o retorno à marca. É uma escolha de direção para um próximo ensaio. O teste preserva o trabalho autônomo.

## Conferência da entrega

- A cena está no modo livre do plugin instalado. Ela usa as bibliotecas, as curvas, as fontes e parte da estrutura de renderização. Os arquivos do desenho, da geometria do fone, da paleta, da câmera e da assinatura diferem dos exemplos do pacote. O código dos personagens, do telefone e do mapa de Atlas não aparece como cópia integral nessa cena. [Comparação dos arquivos](provas/origem.json)
- O [MP4 mudo](../../013-IA/Arco/saidas/Arco-IA.mp4) tem 900 quadros em 15 s, 1080 × 1920 a 60 fps. A decodificação e os tempos foram conferidos em todo o arquivo. A inspeção visual usou amostras e sequências curtas nas transições. Veja o [toque](provas/arco-toque.jpg), a [passagem para volume](provas/arco-volume.jpg), a [mudança de cor](provas/arco-cor.jpg) e o [filme em 24 momentos](provas/arco-historia.jpg).
- Nenhuma assinatura RGB reduzida coincidiu com as da Pulso ou de Atlas. Esse cálculo corrobora a análise visual, mas uma recodificação ou mudança no enquadramento pode escapar ao teste. [Método e contagem](provas/coincidencias.json)
- O [relatório do plugin](../../013-IA/Arco/ensaios/Arco-IA/resultado.json) indica pouca variação em partes da assinatura a partir de F832. O tempo de leitura é intencional. Não houve congelamentos detectados ou cadência irregular. A avaliação estética de Paulo permanece em aberto.
- Na [reprodução da entrega com som](provas/reproducao-foley.json) em Chromium, o monitor de vídeo contabilizou 900 quadros, sem descartes a 1× e 0,5×. O teste automatizado usou uma janela de 390 × 844 com o player silenciado. Na [matriz muda](provas/reproducao.json), o mesmo player registrou um descarte na partida a 1×, em cerca de 11 ms, e nenhum em velocidade reduzida. A [segunda medição do criador](../../013-IA/Arco/ensaios/execucao02/reproducao.json) não apontou descarte na reprodução dele. Os dois MP4 possuem o mesmo fluxo de vídeo. Não identifiquei um quadro ausente na mídia.
- Ouvi a faixa do MP4 separadamente, em blocos de dois canais e em mono. O atrito acompanha o desenho. O ataque curto marca o botão aos 2,17 s e o impacto mais grave coincide com a chegada da amostra aos 7,28 s. Há várias passagens de ar na apresentação das cores. A versão tem efeitos sintetizados localmente, sem trilha ou locução. A soma das quatro pistas reproduz a mixagem WAV com erro máximo inferior a 0,000001. [Níveis, canais e assinatura do vídeo](provas/som.json) · [Mapa de efeitos](../../013-IA/Arco-Som/Foley/Mapa.csv)
- Testei no [estúdio autônomo](../../013-IA/Arco-Estudio.html) os dez pontos de navegação, a reprodução, a pausa, o avanço e recuo por quadro e a alternância com a profundidade. No comparador conferi [18 pares de trechos](provas/painel.json), atalho de quadro, reprodução e larguras entre 320 e 1440 px. A edição se faz nos arquivos do [projeto Three.js](../../013-IA/Arco-Editaveis.zip). O ZIP foi conferido por integridade e conteúdo. O [guia de edição](../../013-IA/LEIA-ME.md) traz as instruções para renderizar.
