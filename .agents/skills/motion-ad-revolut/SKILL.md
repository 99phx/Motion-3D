---
name: motion-ad-revolut
description: "Crie anúncios 3D de produto seguindo a direção do filme-conceito Revolut. Use em cenas de metal escovado, cartões, celulares, mapas, interação em vidro e transferência visual entre objetos, ou para editar o estúdio Three.js incluído."
---
# Motion 3D AD • Revolut

Comece pelo instante em que o produto faz algo. Identifique o detalhe que o público vai acompanhar até a transformação. A versão de estudo segue o reflexo de um cartão até o app, depois o avião da rota até o botão de envio. Preserve a lógica ao mudar de produto.

## Primeiro pedido

- Para assistir, abra o arquivo Abrir.html entregue na raiz do ZIP. Ele permite pausar, arrastar o tempo e alternar o mapa de profundidade sem instalar o projeto.
- Para refazer o filme, copie [o estúdio](assets/estudio) para uma pasta de trabalho nova e siga [a exportação](references/render.md). Mantenha a instalação original intacta. O filme tem 24 s, formato 16:9 e 60 fps. A interface é uma encenação. Todos os gestos acontecem na cena local.
- Para criar outra peça, use o produto, duração e enquadramento pedidos. Decida qual ação comprova a promessa. Consulte [direção de cena](references/direcao-clean.md) e escolha um mecanismo que faça sentido para o produto. Se faltar uma especificação, use uma hipótese reversível e avance até uma prévia visível. Para uma marca nova, refaça materiais, gestos e composição. Remova os símbolos e os dados da demonstração.
- Se o pedido for só ativação, instale a pasta desta skill em .agents/skills/motion-ad-revolut no projeto indicado após verificar que o destino está livre. Se já houver uma cópia, compare antes de substituir. Informe como iniciar uma nova conversa no projeto e usar $motion-ad-revolut.

## Condução de câmera

1. Escolha três poses por ação. O primeiro detalhe antecipa o contato, o segundo mostra a resposta do material e o último conduz o olhar para a próxima ação. No celular, centralize o alvo antes do toque. A compressão, a onda e a seta devem compartilhar a coordenada de contato.
2. Use a spline temporal de assets/estudio/filme/cena/curva.js para viagens com velocidade contínua. Para escolher o tempo do gesto, consulte [oito curvas](references/gestos.md), [amostras](references/tempo-clean.mjs) e [fluidez](references/fluidez.md). Aplique a curva à propriedade observada. Preserve o vetor no ponto de emenda. Reserve o retorno elástico para materiais que absorvem impacto.
3. Anime posição e distância focal juntas. No detalhe a 12 mm, compense a distância para manter legível a peça central. Nos instantes de leitura, estabilize a interface e mantenha movimento no reflexo ou segundo plano. Vincule a profundidade de campo ao objeto tocado.
4. Modele a borda, o relevo e a anisotropia do metal. Escolha a luz de recorte pelo contraste com o fundo. Mantenha uma família de cores por ação. No vidro, use refração curta centrada no contato. Use pixels luminosos apenas na troca de matéria ou na escrita da marca.
5. Faça cada transição herdar um elemento do plano anterior. Num anúncio de câmera, por exemplo, o aro físico pode fechar o diafragma até virar o seletor de exposição. A foto reage ao giro e comprova a mudança. O assunto determina o mecanismo.

## Entrega

Teste primeiro o encontro mais difícil com alguns quadros antes e depois. Corrija saltos, interseções, texto cortado, foco atrasado e vazios no movimento. Confira o vídeo a 1× e o áudio se houver. Na revisão de uma cena, compare as emendas com a versão escolhida. Entregue o vídeo e os editáveis pedidos, identifique o que conseguiu testar e indique o que depende de recursos externos. Consulte [fontes e marcas](references/fontes.md) para o exemplo.
