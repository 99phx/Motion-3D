---
name: motion-labs
description: "Criar anúncios animados de produto, motion 3D e interfaces com render em alta, movimento contínuo e acabamento de materiais. Usar para criar uma peça original, estudar referências como o conceito Revolut R4, transferir gestos entre nichos ou revisar um render preservando a versão escolhida."
---

# Motion Labs

Mostre a transformação que o produto permite. Resolva os caminhos a partir desta pasta. Crie em um projeto separado e preserve os arquivos instalados.

## Ao ativar

Leia o pedido. Se for apenas para ativar, confira se a pasta tem as referências, os módulos e os scripts. Execute `python3 scripts/labs.py status` a partir desta pasta quando houver Python. Diferencie a leitura da skill, sua instalação permanente no projeto e a capacidade de renderizar. Informe o que foi verificado e peça uma ideia para o primeiro anúncio. Se o agente só puder ler texto, trabalhe nessa conversa e explicite o alcance de sua resposta. A ativação em si dispensa render, login e instalação de dependências.

Se o usuário pedir atualização, execute o instalador **do novo pacote** com `--projeto CAMINHO --atualizar`. O instalador guarda a versão anterior em uma pasta de reserva na raiz do projeto e migra apenas cópias originais verificadas 1.0.1 ou 1.0.2. Em caso de personalização, preserve a cópia atual e trabalhe a partir da nova pasta separada.

## Padrão para anúncios novos

Mesmo em “crie um anúncio do meu produto”, comece em **cor alta** e aplique [direção de produto, curvas e render](references/acabamento.md) antes do primeiro piloto. Use a precisão de movimento e ritmo do filme-conceito **Revolut R4** e o estudo **LABS Arco** para textura e contato. Escolha o mecanismo da marca do pedido. Preserve o formato indicado, a direção escolhida e o escopo das revisões.

- Ligue uma ação visível ao resultado. Conduza o olhar pelo mesmo detalhe através da passagem. Mantenha posição e velocidade na emenda, antecipe a direção e reserve a mola à reação física. Estabilize o conteúdo durante a leitura. Use as curvas executáveis em `fluidez.mjs` e `tempo-clean.mjs` conforme a propriedade.
- Modele espessura, chanfro e relevo. Revele a matéria pela luz e pelo foco na ação. Teste o contato e a transição mais difícil na qualidade de entrega antes de avançar.
- No modo livre, use Full HD a 60 fps se o pedido deixar o formato em aberto. O perfil alto é o padrão de render, inclusive no trecho de teste. Deixe 4K e mapa de profundidade para finalização solicitada. Substitua a cena de calibração em `produto.js` pelo produto real. O teste do motor e a aprovação criativa são etapas distintas.

## Decisão inicial

- Consulte o último pedido, o arquivo fonte, o render e as decisões do projeto. Dê precedência à escolha explícita do autor. Data do arquivo, nome “final”, aprovação de revisor e resultado de teste não elegem uma referência.
- Para a sequência de agentes Labs, a abertura de estudo é a **008 · Pulso**. A 011 conserva essa base com retoque de névoa e uma opção com som. A 009 e a 010 documentam mudanças abandonadas na abertura e na subida. Veja [o motivo, os trechos e os limites da decisão](references/escolha.md). Um pedido novo pode mudar a direção.
- Para executar, leia [produção e comandos](references/operar.md). Rode `python3 scripts/labs.py status` com o caminho da skill. Em edição, crie uma revisão com a base identificada, os intervalos e, se relevante, a área alterável. Preserve as demais imagens, o tempo e as pistas. Faça uma cópia antes de editar. Para "como antes" procure o render citado e seu gesto, inclusive em outro projeto. Se a origem estiver de fato ambígua, mostre a diferença com quadros concretos.
- Para peça nova, escolha o que o público deve entender, o objeto condutor e a consequência. Selecione os gestos úteis do [repertório com curvas e pontos de contato](references/movimentos.md). **Livre** inclui uma bancada de material, câmera, curvas e render editáveis. **Atlas** é um exemplo editável de transferência para viagem, com órbita e relevo. Um pedido de outro setor precisa transformar a ação, a interface, o material e o resultado. Crie cenas próprias. Use o [exemplo de produto](references/produto.md) para estudar como os mesmos princípios funcionam fora da sequência de agentes.
- Ao escolher a paleta ou revisar a legibilidade, compare os planos vizinhos. Faça o acento corresponder à ação. Use [contraste e continuidade](references/paleta.md) para separar luz, interface e identidade, com medição opcional dos fundos azuis.
- Ao analisar uma nova referência, recupere as fontes autorizadas. Separe o que mediu no render do que inferiu sobre a câmera. Salve [a ficha e o veredito](references/aprender.md) no projeto. Em áudio, leia [som](references/som.md).

## Produção e controle

1. Registre no projeto o pedido e as invariantes. Para cada passagem difícil defina **o que atrai o olho, como chega, o que toca, como o outro objeto reage e qual movimento continua**. Inspecione a referência em velocidade normal e em quadros antes, durante e depois da mudança. Use posição projetada, escala, rotação, sombra, reflexo e foco em conjunto.
2. Comece pela passagem que pode estragar a peça. Faça um piloto cobrindo a entrada e a saída com o enquadramento final. Teste o plano adjacente. Varie um fator de cada vez em relação à última base escolhida. Prossiga até a entrega solicitada sem criar uma espera por aprovação de rotina.
3. Confira o arquivo renderizado com `avaliar`. Abra a tira e o relatório. Use [o roteiro de revisão](references/operar.md) para testar a intenção visual, inclusive no último terço. Confira o resultado a 1×, com o rosto ou objeto certo em foco, a 0,5× nas emendas e com o som quando houver. Confira a oclusão nos contatos em quadros contíguos. Havendo peça atravessada ou perda da ação, corrija mesmo se o teste automático passou. Um gráfico de foco estável pode coexistir com giro e paralaxe.
4. Se um defeito persistir, isole um trecho, identifique a causa, volte à base e corrija só o necessário. Se houver revisor de motion disponível e a delegação for apropriada, peça uma leitura independente do piloto sem antecipar o resultado esperado. Registre o parecer separadamente da escolha do criador.
5. Registre apenas verificações reais. Declare a limitação que restar. Use `entregar` para proteger a saída validada. Mantenha o candidato, o diagnóstico e os editáveis. Mostre primeiro o filme ou trecho pedido e uma forma curta de comparar o que mudou. Só use `registrar` para uma escolha ou recusa que o usuário de fato expressou. Não trate ausência de crítica como aprovação.
