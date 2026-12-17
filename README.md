# AD Motion 3D

Estúdio privado de motion 3D da Labs. A skill reúne os movimentos escolhidos, o código das curvas, cenas editáveis e testes que detectam quando uma revisão muda a intenção do gesto.

![Pulso 011. Quadros renderizados da cópia recuperada.](ferramentas/labs.jpg)

**[Skill do projeto](.agents/skills/motion-labs/SKILL.md)** · [Plugin Pulso](012-MOTION-LABS/Manual.md) · [Baixar Motion Labs 1.1.0](012-MOTION-LABS/distribuicao/Motion-Labs.zip) · [Filmes e sessões](https://github.com/99phx/AD-Motion-3D/releases/tag/acervo-v1) · [O que foi preservado](PRESERVACAO.md)

## Versão 1.1.0

Baixe a [skill atual em ZIP](012-MOTION-LABS/distribuicao/Motion-Labs.zip) ou use a que acompanha o clone. Extraia o ZIP e abra `ATIVAR.html` ou use o [texto de ativação](012-MOTION-LABS/distribuicao/ATIVAR.txt).

A [direção de produto](.agents/skills/motion-labs/references/acabamento.md) reúne o ritmo do filme-conceito Revolut R4, o acabamento da LABS e 24 curvas executáveis. [Crie um projeto](.agents/skills/motion-labs/references/operar.md) com bancada 3D editável, render em alta desde o piloto e medição de trajetória. O modo livre usa 1920 × 1080 a 60 fps por padrão. As revisões mantêm o formato da base.

O [guia de contraste](.agents/skills/motion-labs/references/paleta.md) registra como controlar a luz entre planos e medir fundos azuis. O plugin Pulso segue a mesma orientação. Os pacotes das aulas abaixo conservam as cópias preparadas para os alunos.

## Skill • Motion 3D AD

| Aula | Skill | Material para o aluno | Capa |
| --- | --- | --- | --- |
| Revolut | [Estúdio e direção](.agents/skills/motion-ad-revolut/SKILL.md) | [Baixar ZIP](014-ULTIMATO/aula/Motion-AD-Revolut.zip) · [Ativação](014-ULTIMATO/aula/Revolut.md) | [Revolut](014-ULTIMATO/aula/Revolut.png) |
| Agente de IA | [Motion Labs 1.1.0](.agents/skills/motion-labs/SKILL.md) | [Baixar ZIP](012-MOTION-LABS/distribuicao/Motion-Labs.zip) · [Ativação](012-MOTION-LABS/distribuicao/ATIVAR.txt) | [Agente de IA](014-ULTIMATO/aula/Agente-de-IA.png) |

## Usar em outro computador

Use uma conta com acesso ao repositório privado. No terminal, com Git, GitHub CLI e Python instalados, execute em uma pasta nova.

```sh
gh repo clone 99phx/AD-Motion-3D
cd AD-Motion-3D
python3 ferramentas/conferir.py
python3 .agents/skills/motion-labs/scripts/labs.py status
```

Abra o clone no Codex e chame **`$motion-labs`**. Se o agente só lê arquivos, indique o [SKILL.md](.agents/skills/motion-labs/SKILL.md). A ativação e as quatro prévias vêm no clone. O GitHub guarda o acervo. A renderização é executada no ambiente do agente ou do editor.

> Use $motion-labs para criar um anúncio vertical de 12 segundos de uma plataforma de design. Faça o gesto do usuário gerar a próxima cena. Leve o detalhe escolhido até a imagem resultante. Confira a passagem mais difícil em alta e entregue o filme e o editável.

Para usar em outro projeto, aponte para uma pasta já existente. O instalador preserva uma instalação diferente que já esteja ali.

```sh
python3 .agents/skills/motion-labs/scripts/instalar.py --projeto "/caminho/do/projeto"
```

O plugin do estúdio mantém o identificador **`$motion-labs:pulso`**. Para registrá-lo em um novo perfil do Codex, mantenha o clone em uma pasta estável e siga o [manual](012-MOTION-LABS/Manual.md). O identificador da aula continua sendo `$motion-labs`.

## Recuperar os arquivos grandes

A [release privada](https://github.com/99phx/AD-Motion-3D/releases/tag/acervo-v1) guarda os filmes e os materiais de produção. O [índice](acervo.json) liga cada arquivo ao caminho e ao SHA-256 esperados. O restaurador usa a sessão do GitHub CLI, verifica se o repositório é privado, recusa arquivos diferentes no destino e permite retomar um download interrompido.

```sh
python3 ferramentas/restaurar.py tudo
python3 ferramentas/restaurar.py tudo --verificar
export LABS_ACERVO="$PWD"
```

Para uma recuperação parcial, troque `tudo` pelo grupo desejado.

| Grupo | Conteúdo | Download |
|---|---|---:|
| `filmes` | 14 filmes de produção e comparação, incluindo Pulso, Atlas e Arco | 889,9 MB |
| `revisoes` | Mapas de profundidade, comparações, aberturas e encerramentos | 528,8 MB |
| `estudos` | Leitores dos estudos 001 e 002, vídeos sem áudio e quadros sincronizados | 268,0 MB |
| `som` | Sessão 011, 16 efeitos e 7 faixas WAV para uso privado | 116,2 MB |
| `arco` | Quatro pistas de efeitos e mixagem de Arco IA | 28,8 MB |

## Renderizar e revisar

Use Node.js 22 ou 24, npm, Chromium do Playwright, FFmpeg com ffprobe e Python 3.9 a 3.12. Na raiz do clone, os comandos para macOS ou Linux são os seguintes.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
npm ci --ignore-scripts
npx playwright install chromium
python3 ferramentas/conferir.py --testes
node .agents/skills/motion-labs/assets/atlas/render.cjs .trabalho/atlas 29,163,350
python3 .agents/skills/motion-labs/scripts/labs.py novo .trabalho/produto --pedido "Mostrar como o giro de um seletor muda a luz"
node .trabalho/produto/cena/render.cjs --verificar
node .trabalho/produto/cena/render.cjs .trabalho/piloto.mp4 42:102
```

Escolha novas pastas de saída a cada ensaio. O teste acima também instala o ZIP atual em um projeto temporário e verifica a atualização com backup. Para validar o material histórico da aula, rode `python3 014-ULTIMATO/controle/teste.py` com o Codex CLI disponível. Para conferir o acervo inteiro após baixá-lo, rode `python3 ferramentas/conferir.py --midias`.

Para reconstruir a distribuição atual depois de editar os arquivos da skill, mantenha a lista de caminhos em `.agents/skills/motion-labs/arquivos.json`, rode `python3 ferramentas/empacotar.py` e repita `python3 ferramentas/conferir.py --testes`. Confira o conteúdo do ZIP antes da publicação.

## Direção e exemplos

Para a sequência de agentes, **008 · Pulso** é a referência de movimento. A abertura sai do aro e transfere a ação para o agente ciano. A **011** ajusta a névoa nos quadros 423 a 452. A **009** e a **010** guardam experiências descartadas. [Decisão e evidências](.agents/skills/motion-labs/references/escolha.md) · [Curvas e pesos](.agents/skills/motion-labs/references/movimentos.md) · [Como produzir e conferir](.agents/skills/motion-labs/references/operar.md).

| Exemplo | O que estudar |
|---|---|
| [Estudo 001](001-ZAK/manual.md) e [estudo 002](002-NISTAL/Manual.md) | Ritmo, câmera, cor e continuidade. Abra os arquivos Estudo.html localmente após restaurar o grupo estudos. |
| [Pulso](008-PULSO/Direcao.md) e [011 com som](011-SOM/LEIA-ME.md) | No editor local, abra Revisar.html com os grupos filmes, revisoes e som. |
| [Atlas](012-MOTION-LABS/Guia.html) | Abrir Guia.html no clone para comparar curvas e prévias. |
| [Arco IA](013-IA/LEIA-ME.md) | Abrir Arco-Estudio.html no clone para inspecionar a cena. [Parecer do teste independente](012-MOTION-LABS/teste-ia/Parecer.md). |

![Atlas. Transferência de movimento para um mapa.](ferramentas/atlas.jpg)
![Arco IA. Do desenho de produto ao volume 3D.](ferramentas/arco.jpg)

## Aula do Ultimato

Para a versão histórica da aula, use o [ZIP da aula](014-ULTIMATO/aula/Motion-Labs.zip), o [texto de ativação](014-ULTIMATO/aula/Ativar-Motion-Labs.txt) e o [material da aula](014-ULTIMATO/aula/Conteudo.md). A [capa da vitrine](014-ULTIMATO/aula/Labs-Vitrine.png) e a [cena editável](014-ULTIMATO/cena) também ficam salvas. O aluno pode usar o kit sem acesso a este repositório. Mantenha privados os arquivos de produção, as referências externas e os efeitos licenciados.
