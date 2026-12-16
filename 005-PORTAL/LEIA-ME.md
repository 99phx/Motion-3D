# Labs · Portal

[Assistir ao filme](Labs-Portal.mp4) · [Revisar por cena](Revisar.html) · [Comparar versões e profundidade](Foco.html) · [Guia de cor e foco](Direcao.md) · [Explorar o acervo](Acervo.html)

O filme dura 25 segundos. A exportação tem 1.500 quadros, 1920 × 1080, 60 fps, cor BT.709 e nenhuma faixa de áudio. A montagem segue o agente esférico desde a órbita até a tela. A vela verde assume a direção do movimento até a asa. A câmera percorre a janela, a cabine, o telefone e o botão antes de entrar na cidade. O anel no fim da avenida introduz o túnel, que termina na assinatura Labs.

Abra os três leitores diretamente na pasta descompactada. No leitor do filme, as setas percorrem os quadros, a barra de espaço pausa e o seletor alterna entre velocidade normal, metade e um quarto. No comparador, escolha entre o quadro da versão anterior e o mapa de profundidade. Arraste a linha na imagem para comparar com a versão atual. No acervo, os números ao lado de Cidade e Túnel abrem o filme naquele quadro.

## O que mudar em cada cena

| Quadros | Ação | Arquivos em projeto |
|---|---|---|
| 0000–0053 | O mascote cai, comprime a base e pisca durante o rebote. | mascote.js, agentes.js |
| 0054–0139 | Seis agentes surgem, orbitam o centro e passam por planos de foco diferentes. O título tem mola e fade por letra. | agentes.js |
| 0140–0224 | O agente de vidro preto escapa da órbita, salta e se desfaz em pixels no celular. A tela recompõe o rosto em uma matriz luminosa. | abertura.js |
| 0225–0454 | O gráfico cresce dentro do aparelho. As 30 velas passam a ocupar o ambiente escuro enquanto a câmera se desloca. | grafico.js |
| 0455–0539 | O pavio verde dispara entre faíscas e atravessa uma camada de nuvens. A lente chega a 11 mm. | grafico.js |
| 0540–0735 | A coluna verde encontra a asa em F0605–0606. A peça se solta. A luz da turbina atinge a fuselagem. O passageiro aparece atrás do vidro. | voo.js, choque.js, atmosfera.js, modelo/aviao.js |
| 0736–0829 | O foco sai dos olhos do passageiro e alcança o aparelho na mão. | cabine.js |
| 0830–0940 | O perfil do canal e os vídeos já estão carregados. A seta pressiona o botão em relevo em torno de F0917. A resposta Inscrito fica visível antes do portal. | canal.js, botao.js |
| 0941–0989 | O botão inteiro se transforma em uma janela para a rua. A câmera faz a borda sair do campo e a focal chega a 18 mm. | botao.js, cabine.js |
| 0990–1139 | Os agentes percorrem estações luminosas. O piso reflete os símbolos e os edifícios. As marcas mudam de branco para suas cores com pixels ascendentes. O Claude ocupa o centro e a Higgsfield ganha verde-lima à esquerda. | cidade.js, acervo.js, relevo.js |
| 1140–1409 | A câmera mantém 18 mm ao entrar nos anéis. A esfera pisca. A estrela passa pelos monitores curvos e a imagem abre para o branco. | tubo.js, monitores.js, aneis.js |
| 1410–1499 | As quatro letras de Labs sobem com atraso, ultrapassam o alvo e assentam. | fim.js, materia.js |

Os intervalos da tabela usam a numeração do MP4, começando em zero. filme.js remapeia o tempo local de voo.js e cabine.js. A câmera usa um sensor virtual de 36 mm de largura. Durante a aproximação, a trajetória do gráfico atinge 57,7° de giro lateral em F0383 e 43,2° de inclinação para trás em F0430. A lente chega a 11 mm em F0509. Consulte a [trajetória e a projeção da ponta](controle/trajetoria.csv).

## Como reproduzir a direção de arte

- **Luz e cor**. O azul royal da Labs é #1a41ec. O volume vai de #030c38 nas regiões profundas a #19b1f9 na luz de recorte. Na entrada há um piso de estúdio claro. Na cidade, a névoa depende da distância e o piso recebe uma segunda visão da câmera, refletida. As janelas mudam de brilho com a posição na fachada. Verde e vermelho indicam a direção das velas. O fogo ilumina a turbina e o avião em tons quentes.
- **Agentes**. A superfície preta e opaca recebe reflexos de estúdio e recortes azuis. O corpo inclina, comprime e volta a se estender a cada mudança de expressão. mascote.js modela esferas, triângulos arredondados e estrelas de quatro ou cinco pontas. O reflexo responde à curvatura e ao olhar da câmera. Para alterar a família, ajuste os perfis em volume e os valores de colors. Para alterar o salto, use fall e travel em agentes.js.
- **Profundidade**. lente.js lê o buffer de profundidade da câmera e converte as distâncias para calcular o desfoque em torno do alvo de cada plano. O raio do desfoque tem um limite para proteger a leitura. Uma segunda amostragem escurece pequenos contatos entre superfícies. O botão Ver profundidade na [cena editável](http://127.0.0.1:8047/projeto/index.html) exibe o mapa do quadro atual. Objetos próximos aparecem claros. A escala de cinza muda com cada distância de foco.
- **Composição**. O passe de profundidade mostra a geometria que grava distância. O ambiente de nuvens, as partículas transparentes, a composição da inscrição e os efeitos de luz têm camadas adicionais. O [comparador](Foco.html) alinha 26 mapas de câmera com os quadros decodificados do MP4. A amostra da profundidade usa o instante central da exposição. A imagem final integra três instantes nos trechos rápidos. Os PNGs de diagnóstico usam uma escala relativa e servem para inspeção visual.
- **Logotipos**. acervo.js carrega os 18 SVGs, relevo.js identifica os espaços internos e faz a extrusão dos contornos com chanfro. A luz branca de entrada dá lugar às cores do SVG ou à adaptação descrita no guia. O shader controla o avanço dos pixels e o brilho interno. Para trocar uma, atualize o vetor, a lista brands e o registro de fontes. Símbolos com fundos opacos podem exigir separar o fundo antes da extrusão. Confira vazios, traços estreitos e leitura lateral.
- **Monitores**. As 50 imagens são texturas em dez seções de cinco painéis curvos. monitores.js cria varredura, granulação, leve separação cromática, borda escura e redução de detalhe à distância. Os monitores de menor resolução ficam no último conjunto. A variação de cor percorre o perfil de 20 anéis renderizados. O agente fica em foco na primeira parte. Quando ele se afasta, o foco passa às paredes. A estrela passa à frente e conduz à abertura branca.
- **Continuidade**. curva.js usa splines cúbicas com o tempo também nos pontos de controle. Mantenha uma curva atravessando os marcos da ação. Separe compressão do corpo, impulso, distância e rotação. Para repetir o encaixe entre cidade e túnel, iguale o eixo óptico, a focal, o raio projetado e a velocidade dos três primeiros anéis. filme.js combina as duas câmeras na emenda F1140–1146.
- **Referência**. O trecho dos anéis por volta de 31 segundos no [anúncio de n1stal](https://x.com/n1stal/status/2131788398826258541) orientou o uso da mudança de escala, do foco no personagem e dos reflexos. Os [bastidores](https://x.com/n1stal/status/2131802939899396567) serviram para estudar o ritmo. Os agentes, as malhas, a câmera e o tratamento das telas desta peça foram desenvolvidos para a Labs. O pacote não inclui o vídeo de referência.

## Editar e exportar

Os arquivos são módulos JavaScript com Three.js e shaders GLSL. Para abrir a cena, execute na raiz da pasta descompactada e visite o [estúdio local](http://127.0.0.1:8047/projeto/index.html).

~~~sh
python3 -m http.server 8047 --bind 127.0.0.1
~~~

O estúdio mostra a cena quadro a quadro e permite alternar a profundidade. A taxa de reprodução depende da GPU. O MP4 é a referência de tempo. Para exportar uma nova versão, use Node 20 ou superior, Playwright com Chromium e FFmpeg com libx264. Dentro de projeto, rode os comandos abaixo.

~~~sh
npm install --no-save playwright
npx playwright install chromium
sh exportar.sh Portal-R2
~~~

A sequência fica em provas/Portal-R2 e o MP4 fica na raiz. O exportador retoma os quadros já feitos. Para testar uma modificação, escolha um nome novo. Se a sequência estiver completa e o MP4 de destino ainda não existir, use `sh exportar.sh Portal-R2 --compor`. Para gerar novamente os dados da trajetória, rode `node ../controle/calc.cjs` a partir de projeto.

## Acervo e verificação

O perfil, o avatar e as miniaturas são do [canal LABS](https://www.youtube.com/@canal-labs) de Paulo. O banner vem do arquivo banner4.png do acervo do canal. Os dados estão no [registro do canal](projeto/arte/canal.json) e no [catálogo de 50 vídeos](projeto/arte/thumbs/catalogo.json) da consulta ao vidIQ em 15/12/2026. Foram reaproveitadas três imagens da peça anterior e baixadas 47 adicionais. Há 47 arquivos de 1280 × 720 e três de 480 × 360. As quantidades de inscritos e vídeos refletem aquela consulta. O passageiro é um avatar estilizado. O gráfico é ilustrativo e o clique não altera nenhuma conta no YouTube.

Os 18 símbolos vieram do acervo local Brandkit Motion Design Canal Labs. O [registro de marcas](projeto/arte/marcas/fontes.json) relaciona cada arquivo à sua origem. Os vetores e as marcas pertencem aos respectivos titulares. Os materiais do canal e a interface desta simulação são independentes das licenças das bibliotecas de código.

O teste em [visibilidade.json](controle/visibilidade.json) atribui uma cor de identificação por objeto e mede os pixels após a oclusão em 480 × 270. A amostra usa os quadros ímpares de F0997 a F1131 e de F1149 a F1383. São 18 símbolos na cidade e 18 símbolos mais 50 capas no túnel. O mesmo símbolo repetido conta uma vez. A medição inclui aparições parciais antes do acabamento de luz. A velocidade não permite ler todos os títulos.

O [relatório do MP4](controle/conferencia.json) registra formato, duração e hash. A [tabela de 1.500 quadros](controle/medidas.csv) traz brilho médio, contraste e diferença para o quadro anterior. A [tira de revisão](controle/checagem/sequencia.jpg) resume as passagens. A abertura para o branco antes de Labs é intencional. As duas repetições encontradas em F1409 e F1410 ficam nesse branco. O trecho externo do avião e a assinatura final preservam os quadros da versão 004. A aprovação visual cabe a Paulo.

## Créditos técnicos

- [A320 Family para FlightGear](https://github.com/legoboyvdlp/A320-family/tree/098c98403c0ddd126681ecf3cb10c1761494153d/Models/Fuselage/res), revisão 098c98403c0ddd126681ecf3cb10c1761494153d. Autores conforme [aviso de direitos](projeto/modelo/README.copyright.md) e [GNU GPL v2](projeto/modelo/LICENSE). A pasta modelo contém a fuselagem e os motores CFM LEAP em AC3D, as texturas usadas, a conversão para malhas de render e a adaptação com materiais, pintura, janelas e movimento. A cena acrescenta separação da ponta da asa e iluminação local durante o impacto. A conversão de geometria gerou 65.897 triângulos antes da inclusão dos vidros. Nessa pasta, `python3 converter.py` com NumPy regenera jato.bin e jato.json. As adaptações do modelo ficam sob a mesma licença.
- Three.js, SVGLoader e RoundedBoxGeometry com os imports ajustados à pasta local. [Licença MIT](projeto/lib/LICENSE).
- Inter e Inter Tight. [Licença da Inter](projeto/arte/inter-LICENSE.txt) e [licença da Inter Tight](projeto/arte/inter-tight-LICENSE.txt). A geometria das palavras usa caminhos exportados por arte/letras.py com FontTools.
- As nuvens pré-renderizadas acompanham o projeto. natureza/nuvens.cpp e natureza/gerar.sh permitem refazê-las numa cópia sem as imagens anteriores.

