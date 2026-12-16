# O que foi preservado

A fonte para recuperação é a [branch principal](https://github.com/99phx/AD-Motion-3D/tree/main) com os arquivos da [release privada](https://github.com/99phx/AD-Motion-3D/releases/tag/acervo-v1).

O inventário de 16 de dezembro de 2026 cobriu 28.145 arquivos e 12,76 GB na pasta de produção antes da preparação deste backup. As quantidades abaixo se referem a arquivos de origem. O Git reaproveita conteúdos iguais e inclui a documentação e as ferramentas novas separadamente.

| Destino | Arquivos de origem | Conteúdo |
|---|---:|---|
| Git | 2.094 | Skill, plugin, instruções, pacote da aula, capa, projetos editáveis, fontes, modelos, análises e testes. 2.059 cópias são idênticas e 35 passaram por ajustes de portabilidade e privacidade. |
| Release privada | 7.313 | 14 filmes e 7.299 arquivos dentro de quatro ZIPs. Há som, mapas, visuais de estudo e imagens de revisão. |
| Fora do backup | 18.738 | Sequências intermediárias, pacotes antigos, rascunhos, ambientes de teste e caches. |

[Inventário por pasta](inventario.csv) · [Índice de restauração](acervo.json) · [Downloads privados](https://github.com/99phx/AD-Motion-3D/releases/tag/acervo-v1)

## Limites ao apagar a pasta antiga

A criação com a skill e a restauração das sessões preservadas usam o clone e os downloads da release. Ao apagar a origem, perdem-se os itens a seguir.

| Fora do backup | Volume aproximado | Consequência |
|---|---:|---|
| 15.699 quadros intermediários | 7,86 GB | Os projetos mantidos permitem renderizar de novo. Quadros de tentativas descartadas podem ter diferenças ou não ser reproduzíveis. |
| 11 ZIPs de versões anteriores | 1,54 GB | Os editáveis selecionados foram preservados em pastas. O ZIP entregue aos alunos está intacto. Três kits de estudo foram reempacotados com caminhos portáteis e versões de dependências definidas. Os outros pacotes antigos não são recuperáveis byte por byte. |
| 2.286 prévias, ensaios e mídias de trabalho | 1,06 GB | Rascunhos, tentativas de mixagem, capturas e etapas intermediárias ficam fora. |
| 418 outros itens históricos e 324 arquivos de ambiente | 57 MB | Incluem ensaios técnicos, arquivos auxiliares, perfis de teste e dependências que se reinstalam. |

A revisão técnica verifica as versões, a instalação e a integridade dos arquivos. A escolha visual continua sendo de Paulo. Diferenças de GPU, navegador ou codificador podem alterar um novo render. Use os filmes preservados para comparação.

## Som e referências

A versão com som da 011 usa a adaptação do Prelúdio em dó maior, BWV 846, de J. S. Bach, com base na edição de Franz Kroll de 1866. O [mapa de edição](011-SOM/sessao/mapa-bach.csv), os [créditos dos efeitos](011-SOM/sessao/fontes.csv), a [automação](011-SOM/sessao/automacao-musica.csv) e o [projeto da mixagem](011-SOM/sessao) acompanham a sessão. O ZIP da sessão contém os WAVs usados na montagem.

Os estudos incluem vídeos de referência sem áudio. As mídias de terceiros e os arquivos de produção ficam restritos ao acervo privado. Preserve os créditos e as licenças junto de cada projeto.

## Verificar uma cópia recuperada

```sh
git fsck --full
python3 ferramentas/conferir.py
python3 ferramentas/restaurar.py tudo
python3 ferramentas/conferir.py --midias --testes
```

Os dois últimos comandos exigem as ferramentas descritas no [guia de uso](README.md). O verificador trata um arquivo ausente ou diferente como erro. Para recuperar a edição original, use um clone limpo. O material baixado da release é ignorado pelo Git para evitar reenvio acidental.
