# Labs · Eixo

[Filme completo](Labs-Eixo.mp4) · [Abertura de 9,6 s](Labs-Abertura.mp4) · [Comparativo a 0,5×](Labs-Comparar.mp4) · [Desfecho](Labs-Final.mp4) · [Reprodução e profundidade](Revisar.html) · [Acervo](Acervo.html) · [Direção de movimento](Direcao.md)

Esta é a versão 010 para tela vertical. O filme tem 33,5 segundos em 1080 × 1920, 60 fps, H.264, cor BT.709 e nenhuma faixa de áudio. A abertura cobre os primeiros 9,6 s. O desfecho separado começa em 25 s e dura 8,5 s. Os três cortes usam a mesma sequência de renderização.

O vídeo lado a lado mostra a 010 à esquerda e a 009 à direita. A montagem reúne o salto e a subida pelo céu em câmera lenta. Os trechos F0–131 e F342–533 foram sincronizados quadro a quadro a 30 fps. O relógio na imagem indica o instante no filme original.

## Rever uma passagem

Abra Revisar.html com o restante da pasta descompactada ao lado. Clique no nome da cena e escolha a velocidade. **Repetir cena** volta ao primeiro quadro do capítulo. A barra de espaço controla a reprodução, e as setas avançam ou voltam um quadro. As 22 cenas estão numeradas no [índice de navegação](controle/planos.js).

- Em **Profundidade**, arraste a linha que separa a imagem do mapa de câmera. Os botões de quadros acima da lista de cenas alternam as amostras. Há 63 pares, como [o rosto](Revisar.html#z-651), [o botão](Revisar.html#z-848) e [a mudança de escala](Revisar.html#z-1604).
- Em **Comparar com a 009**, arraste a linha para comparar as duas versões verticais no mesmo instante. A 010 fica à esquerda. Veja o [contato no vidro](Revisar.html#c-84) e [a passagem pelas nuvens](Revisar.html#c-434).
- O [acervo](Acervo.html) oferece busca por nome e título. Os links levam a quadros em que aquela superfície ocupa uma área grande na projeção. A velocidade e a curvatura dos painéis podem impedir a leitura de títulos inteiros durante o filme.

## Mapa do projeto

Os intervalos usam os números do MP4, com o primeiro quadro em zero. Os arquivos ficam em projeto. ritmo.js transforma o tempo da edição no tempo dos gestos, antes do relógio interno de cada cena. A [curva de avanço](controle/tempo.csv) registra o valor em cada quadro. A inclinação da curva se mantém positiva. A vela dispara em F360 e toca a asa em F500. Os quadros de F608 em diante usam as mesmas imagens de origem da 009, renderizadas na 008. Os tempos da cabine, do portal, do túnel e da assinatura permanecem iguais. O código para recriar o filme completo está incluído.

| Quadros | Ação | Onde editar |
|---|---|---|
| 0000–0072 | Salto frontal com os seis agentes em cena. O bot pisca e a câmera revela o celular atrás dele | agentes.js, mascote.js, abertura.js |
| 0073–0174 | Impulso, colisão no vidro, desintegração, recomposição na tela e pulso de abertura | abertura.js, ativacao.js, estudio.js |
| 0175–0434 | Giro lateral, 30 velas, disparo e passagem pelas nuvens | grafico.js, subida.js, esmalte.js, ceu.js, voo.js |
| 0435–0636 | Voo, contato sob a asa, reflexo na fuselagem e travessia da janela | subida.js, voo.js, choque.js, atmosfera.js, modelo/aviao.js |
| 0637–0732 | Expressão, postura, mãos, câmera da cabine e mudança de foco | cabine.js, passageiro.js |
| 0733–0873 | Canal, botão com relevo, ondas de pixels, clique e confirmação | canal.js, botao.js, pulso.js |
| 0874–0943 | A própria cápsula abre para a cidade | filme.js, botao.js, cabine.js |
| 0944–1244 | Câmera baixa na avenida, reflexos, símbolos chanfrados, pulsos aéreos e luz por cor | cidade.js, sinais.js, relevo.js, emissao.js, acervo.js |
| 1245–1559 | Aros, monitores de CCTV, mudanças de foco e de velocidade | percurso.js, tubo.js, aneis.js, monitores.js |
| 1560–1644 | A câmera recua e revela o túnel refletido na superfície do bot | filme.js, fim.js |
| 1645–1810 | Órbita de agentes e salto da estrela para a lente | fim.js, cosmos.js |
| 1811–2009 | Os pixels se encaixam em Labs. O olhar permanece ativo até a saída | assinatura.js, fim.js |

## Abrir e editar em 3D

O projeto usa módulos JavaScript, Three.js e shaders GLSL. Inclui os materiais, malhas, fontes e imagens locais. Na raiz da pasta descompactada, inicie um servidor local e abra o [estúdio 3D](http://127.0.0.1:8047/projeto/index.html).

~~~sh
python3 -m http.server 8047 --bind 127.0.0.1
~~~

No estúdio, use os atalhos para inspecionar um plano e **Ver profundidade** para localizar superfícies. A prévia mostra o instante central de cada quadro e depende da GPU. O MP4 integra três ou cinco instantes por quadro.

Para exportar outra versão, use Node 22 ou superior, Playwright, Chromium e FFmpeg com libx264. Num segundo terminal, entre na pasta projeto e execute os comandos abaixo.

~~~sh
cd projeto
npm install --no-save playwright
npx playwright install chromium
sh exportar.sh Eixo-R2
~~~

O exportador grava os arquivos de imagem em provas/Eixo-R2, retoma uma sequência interrompida e preserva o MP4 caso esse nome já exista. Ao mudar o código, escolha um nome novo. Para compor uma sequência pronta, use `sh exportar.sh Eixo-R2 --compor`. Em macOS o render usa o Metal. `LABS_GPU=cpu sh exportar.sh Eixo-CPU` usa a alternativa por software.

## Fontes e limites

- O [perfil](projeto/arte/canal.json), o avatar, o banner do canal e as [50 capas](projeto/arte/thumbs/catalogo.json) vieram do acervo utilizado na 006 para [@canal-labs](https://www.youtube.com/@canal-labs), com dados do vidIQ de 15/12/2026. São 47 imagens de 1280 × 720 e três de 480 × 360.
- O passageiro é uma interpretação estilizada da foto de Paulo. A interface é uma encenação feita com geometria, texto e os materiais do canal. O clique não faz uma inscrição real. Os valores do gráfico são ilustrativos.
- Os 18 símbolos vieram do Brandkit Motion Design Canal Labs. Os vetores e marcas pertencem aos respectivos titulares. O [registro de marcas](projeto/arte/marcas/fontes.json) relaciona cada ativo à origem. A licença das bibliotecas de código não se estende ao material do canal e às marcas.
- A direção de câmera retoma o estudo do [anúncio de n1stal](https://x.com/n1stal/status/2131788398826258541) e dos [bastidores](https://x.com/n1stal/status/2131802939899396567) usado nas versões anteriores. O pacote inclui a cena criada para Labs e dispensa os vídeos de referência.

## Controle de qualidade

O [relatório de arquivo](controle/conferencia.json) registra duração, resolução, contagem e SHA-256. Os [dados por quadro](controle/medidas.csv) medem brilho, contraste e diferença de cor em 270 × 480. Os 2.010 quadros da exportação deram imagens distintas nessa medição. Veja a [sequência de revisão](controle/checagem/sequencia.jpg) e o [teste do player](controle/reproducao.json).

A [medição da passagem](controle/ampliacao.csv) usa pontos acompanhados nos dois sentidos, com ajuste robusto de rotação, translação e escala na região dos anéis. Foram 43 pares consecutivos com expansão aparente positiva. A [medição de visibilidade](controle/visibilidade.json) usa uma cor por objeto na cena antes do acabamento de lente, do reflexo na esfera e da compressão. Contou 18 marcas na cidade e 18 marcas e 50 capas no túnel, incluindo aparições parciais.

O Chromium reproduziu o filme completo a 1× sem registrar descarte de quadros. A [verificação a 0,5×](controle/lenta.json) cobre os primeiros 9,6 segundos. Em 0,5× o registro do navegador passou de F1 a F3 numa notificação. Nesse intervalo o contador de apresentação avançou dois quadros, sem descarte registrado. A inspeção visual usou os recortes da ação e as amostras dos capítulos.

O [rastreamento dos olhos](controle/olhar.csv) usa o centro das áreas brancas de F0 até F84. O desvio horizontal máximo do ponto médio foi de 10,9 px em 1080 px. A distância entre os dois olhos chegou a 309,4 px em F40. No contato, o ponto médio ficou em x = 539,2 px.

A [medição da vela](controle/vela.csv) acompanha o corpo da vela verde nos 141 quadros de F360 a F500. A máscara por cor pode incluir reflexos e faíscas. Entre F434 e F435 o topo se desloca de (685, 920) para (681, 928) e a largura mediana passa de 68 para 66 px. A aceleração final leva o topo até a asa em F500.

Os [mapas de profundidade](controle/profundidade.csv) vêm da geometria que grava distância na câmera. A escala varia com o plano de foco. Em F1575 a esfera está tão próxima que a variação de cinza é pequena. O mapa mede a superfície refletora. Partículas transparentes, reflexos e efeitos de luz podem aparecer apenas na imagem final.

## Créditos técnicos

- [A320 Family para FlightGear](https://github.com/legoboyvdlp/A320-family/tree/098c98403c0ddd126681ecf3cb10c1761494153d/Models/Fuselage/res), revisão 098c98403c0ddd126681ecf3cb10c1761494153d. Autores conforme [aviso de direitos](projeto/modelo/README.copyright.md) e [GNU GPL v2](projeto/modelo/LICENSE). A pasta modelo contém a fuselagem e os motores CFM LEAP em AC3D, as texturas usadas, a conversão para malhas de render e a adaptação com materiais, pintura, janelas e movimento. A cena acrescenta separação da ponta da asa e iluminação local durante o impacto. A conversão de geometria gerou 65.897 triângulos antes da inclusão dos vidros. Nessa pasta, `python3 converter.py` com NumPy regenera jato.bin e jato.json. As adaptações do modelo ficam sob a mesma licença.
- Three.js, SVGLoader e RoundedBoxGeometry com os imports ajustados à pasta local. [Licença MIT](projeto/lib/LICENSE).
- Inter e Inter Tight. [Licença da Inter](projeto/arte/inter-LICENSE.txt) e [licença da Inter Tight](projeto/arte/inter-tight-LICENSE.txt). A geometria das palavras usa caminhos exportados por arte/letras.py com FontTools.
- As nuvens pré-renderizadas acompanham o projeto. natureza/nuvens.cpp e natureza/gerar.sh permitem refazê-las numa cópia sem as imagens anteriores.

