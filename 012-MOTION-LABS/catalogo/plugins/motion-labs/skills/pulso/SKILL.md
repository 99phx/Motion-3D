---
name: pulso
description: "Criar, adaptar ou refinar anúncios animados, motion 3D e movimentos de produto no estilo de Paulo Labs. Use para preservar uma versão escolhida, estudar a Pulso, levar gestos da Labs a outro nicho ou comparar renders. Para decupagem de fala, mídia estática e tarefas sem motion, dispense este fluxo."
---

# Motion Labs

Dirija o gesto que comunica o produto. Em revisões, recupere primeiro o que o autor quis preservar. Responda no idioma do pedido e entregue o material pronto dentro do escopo. Esta skill é autocontida. Resolve os caminhos abaixo a partir da pasta deste SKILL.md. Execute helpers no projeto de trabalho e mantenha o pacote instalado intacto.

## Decisão inicial

- Consulte o último pedido, o arquivo fonte, o render e as decisões do projeto. Dê precedência à escolha explícita do autor. Data do arquivo, nome “final”, aprovação de revisor e resultado de teste não elegem uma referência.
- Para a sequência de agentes Labs, Paulo escolheu recuperar a **008 · Pulso**. A 011 conserva essa base com retoque de névoa e uma opção com som. A 009 e a 010 documentam mudanças abandonadas na abertura e na subida. Veja [o motivo, os trechos e os limites da decisão](references/escolha.md). Um pedido novo pode mudar a direção.
- Para executar, leia [produção e comandos](references/operar.md). Rode `python3 scripts/labs.py status` com o caminho da skill. Em edição, crie uma revisão com a base identificada, os intervalos e, se relevante, a área alterável. Preserve as demais imagens, o tempo e as pistas. Faça uma cópia antes de editar. Para "como antes" procure o render citado e seu gesto, inclusive em outro projeto. Se a origem estiver de fato ambígua, mostre a diferença com quadros concretos.
- Para peça nova, escolha o que o público deve entender, o objeto condutor e a consequência. Selecione os gestos úteis do [repertório com curvas e pontos de contato](references/movimentos.md). **Livre** fornece os módulos de movimento. **Atlas** é um exemplo editável de transferência para viagem, com órbita e relevo. Um pedido de outro setor precisa transformar a ação, a interface, o material e o resultado. Não transforme uma troca de legendas no filme novo.
- Ao escolher a paleta ou revisar a legibilidade, compare os planos vizinhos. Faça o acento corresponder à ação. Use [contraste e continuidade](references/paleta.md) para separar luz, interface e identidade, com medição opcional dos fundos azuis.
- Ao analisar uma nova referência, recupere as fontes autorizadas. Separe o que mediu no render do que inferiu sobre a câmera. Salve [a ficha e o veredito](references/aprender.md) no projeto. Em áudio, leia [som](references/som.md).

## Produção e controle

1. Registre no projeto o pedido e as invariantes. Para cada passagem difícil defina **o que atrai o olho, como chega, o que toca, como o outro objeto reage e qual movimento continua**. Inspecione a referência em velocidade normal e em quadros antes, durante e depois da mudança. Use posição projetada, escala, rotação, sombra, reflexo e foco em conjunto.
2. Comece pela passagem que pode estragar a peça. Faça um piloto cobrindo a entrada e a saída com o enquadramento final. Teste o plano adjacente. Varie um fator de cada vez em relação à última base escolhida. Prossiga até a entrega solicitada sem criar uma espera por aprovação de rotina.
3. Confira o arquivo renderizado com `avaliar`. Abra a tira e o relatório. Use [o roteiro de revisão](references/operar.md) para testar a intenção visual, inclusive no último terço. Confira o resultado a 1×, com o rosto ou objeto certo em foco, a 0,5× nas emendas e com o som quando houver. Se um render tem todos os quadros e perdeu a ação, corrija. Um gráfico de foco estável pode coexistir com giro e paralaxe.
4. Se um defeito persistir, isole um trecho, identifique a causa, volte à base e corrija só o necessário. Se houver revisor de motion disponível e a delegação for apropriada, peça uma leitura independente do piloto sem antecipar o resultado esperado. Não confunda o parecer com a escolha de Paulo.
5. Registre apenas verificações reais. Declare a limitação que restar. Use `entregar` para proteger a saída validada. Mantenha o candidato, o diagnóstico e os editáveis. Mostre primeiro o filme ou trecho pedido e uma forma curta de comparar o que mudou. Só use `registrar` para uma escolha ou recusa que o usuário de fato expressou. Não trate ausência de crítica como aprovação.
