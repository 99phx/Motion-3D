# Labs · Pulso 011

[Filme com som](Labs-Pulso-Som.mp4) · [Imagem sem áudio](Labs-Pulso-011.mp4) · [Primeiros 9,6 s](Labs-Abertura-Som.mp4) · [Painel de escuta](Revisar.html)

A base desta edição é **008 · Pulso**. O aro, a queda, a órbita e a saída do agente ciano voltam aos tempos e posições da 008. A sequência de 20 velas volta a disparar aos 6 s. O choque sob a asa ocorre em 8,33 s. A câmera, o passageiro, o botão, a avenida, o túnel e o final são os da 008.

O único retoque visual fica entre F423 e F452, de 7,05 s até o início de 7,55 s. O arquivo projeto/nevoa.js acrescenta textura móvel à passagem clara entre as nuvens. A ponta da vela permanece visível. Os 30 quadros foram renderizados a partir do projeto 008. A exportação reaproveita os pacotes originais de F0 a F403 e de F625 ao fim. Por causa da compressão H.264, os grupos de F404 a F624 foram recodificados com os mesmos quadros de origem fora do retoque. A [checagem da imagem](controle/video.json) separa os quadros alterados na cena dos que passaram pelo codificador.

## Como ouvir

Abra Revisar.html na pasta descompactada. Os quatro modos de escuta conservam o ponto atual do filme. O painel mostra os picos relativos dos efeitos em azul e da música em verde, com escala comprimida para enxergar os trechos suaves. Há 19 passagens marcadas. Para conferir o sincronismo de entrega, use o MP4 com som.

| Tempo do filme | Ação | Tratamento |
|---|---|---|
| 0,00–2,71 s | Aro, quique e agentes | Ventosa para a película do aro e as expressões. A queda ganha peso com o balão desacelerado. Tecido em estéreo para a órbita. |
| 2,72–3,84 s | Agente ciano no vidro | O contato combina massa e vidro. A dispersão digital acontece depois. Água invertida acompanha a recomposição do rosto. |
| 3,85–5,99 s | Investimentos | Vinte ataques acompanham o crescimento das velas. Trechos curtos de gelo e tecla distinguem as duas direções. |
| 6,00–8,32 s | Alta, nuvens e avião | O arco elétrico cresce com as faíscas e o ar se abre. O motor filtrado chega antes da imagem do avião. O nível recua antes do choque. |
| 8,33–10,44 s | Asa e turbina | A chapa recebe o impacto no quadro 500. A combustão ganha corpo no quadro 507 e o grave se desloca com a fuselagem. |
| 10,45–13,94 s | Cabine e telefone | A janela abafa o motor. O tecido, a lente e o apoio da mão aproximam a escuta do personagem. |
| 13,95–15,71 s | Inscrição e portal | Tecla e curso grave no quadro 837. A descarga corre pelo botão e o servo abre a passagem. |
| 15,72–21,57 s | Símbolos | A filtragem acompanha a carga de cor. A passagem sob Claude tem um movimento próprio. |
| 21,58–26,72 s | Túnel | O som do metrô fornece deslocamento. As reflexões cruzam o estéreo com os anéis. A água invertida marca a contração do túnel no reflexo. |
| 26,73–33,50 s | Órbita e assinatura | A ventosa da abertura responde à piscada. O tecido passa junto à estrela e os quatro encaixes de vidro acompanham as letras. |

## Fontes e edição

Há **16 gravações de efeitos**. Dez foram baixadas em WAV pela conta Artlist nesta edição. As outras seis vieram do acervo Artlist do projeto Astra e foram verificadas por SHA-256. O [inventário de origem](sessao/fontes.csv) contém créditos, links do catálogo, duração, canais, resolução temporal e hashes. Os WAVs brutos ficam na pasta privada artlist do projeto local, fora do ZIP. O pacote inclui as pistas tratadas para uso neste filme.

A trilha é uma adaptação instrumental do **Prelúdio em dó maior, BWV 846, de J. S. Bach**, com referência na [edição de Franz Kroll, Bach-Gesellschaft XIV, Breitkopf und Härtel, 1866](https://imslp.org/wiki/Prelude_and_Fugue_in_C_major%2C_BWV_846_%28Bach%2C_Johann_Sebastian%29). Usamos as figuras dos compassos 1 a 11, com cortes, repetições, sustentação de vozes, mudança de andamento e transposição de três semitons para baixo. A interpretação eletrônica foi renderizada para este filme. O [mapa da partitura](sessao/mapa-bach.csv) registra a ordem dos trechos. A [automação da música](sessao/automacao-musica.csv) está em quadros e decibéis.

- Os arquivos são estéreo, 48 kHz, 24 bits. Todos começam no zero e têm 1.608.000 amostras por canal. Cada quadro equivale a 800 amostras.
- Para ajustar a música sobre o desenho de som, alinhe [Musica.wav](audio/Musica.wav) e [Efeitos.wav](audio/Efeitos.wav) no zero. A soma em ganho unitário recompõe [Mix.wav](audio/Mix.wav).
- Para editar os grupos de efeitos em separado, substitua Efeitos.wav pelas pistas [Corpo](audio/Corpo.wav), [Interface](audio/Interface.wav), [Movimento](audio/Movimento.wav) e [Ambiente](audio/Ambiente.wav). Mantenha a referência Mix.wav silenciada nessa montagem.
- O [mapa de posições](controle/posicoes.csv) identifica entrada, contato e saída de cada uma das 149 camadas. A [tabela por quadro](controle/volumes.csv) mede os níveis eficazes de cada pista em dBFS e a redução de pico. O [mapa editável](sessao/gestos.csv) contém a região do arquivo, velocidade, variação de velocidade, filtros, panorama, sala e fades. Uma velocidade negativa indica reprodução invertida.
- Para refazer a mixagem local com os brutos disponíveis, faça uma cópia de trabalho e execute `python3 sessao/mixar.py` nessa cópia. O script usa Python, NumPy, SciPy e FFmpeg. Edite os ganhos em sessao/niveis.json e os recortes em sessao/gestos.csv. O arquivo gestos.py regenera o mapa inicial e substitui o CSV. Para mudar a interpretação musical, edite bach.py. Após renderizar, atualize o painel com `python3 sessao/indice.py` e crie uma nova cópia com `sh sessao/exportar.sh Labs-Pulso-011.mp4 Outra-mix.mp4`.
- O estúdio WebGL fica em projeto. Inicie `python3 -m http.server 8047 --bind 127.0.0.1` na raiz descompactada e abra o [estúdio 3D local](http://127.0.0.1:8047/projeto/index.html). A prévia de edição é muda. O script projeto/exportar.sh gera outra versão da imagem com Node, Playwright, Chromium e FFmpeg. Use um nome de saída novo a cada mudança.
- O executável de validação controle/final.py usa PyAV, NumPy, SciPy e FFmpeg. O [teste do arquivo](controle/entrega.json) verifica os tempos dos quadros, a soma das pistas, a identidade do vídeo nas duas cópias e o alinhamento do AAC em onze pontos. A [medição do player](controle/reproducao.json) registra separadamente o teste no Chromium.

## Materiais visuais

O passageiro é uma interpretação estilizada. O canal e o botão são interfaces encenadas. As cotações são ilustrativas. A edição preserva os 18 símbolos do Brandkit Motion Design Canal Labs e as 50 capas de @canal-labs usadas na versão 008. [Créditos de marcas](projeto/arte/marcas/fontes.json) · [Catálogo de capas](projeto/arte/thumbs/catalogo.json)


- [A320 Family para FlightGear](https://github.com/legoboyvdlp/A320-family/tree/098c98403c0ddd126681ecf3cb10c1761494153d/Models/Fuselage/res), revisão 098c98403c0ddd126681ecf3cb10c1761494153d. Autores conforme [aviso de direitos](projeto/modelo/README.copyright.md) e [GNU GPL v2](projeto/modelo/LICENSE). A pasta modelo contém a fuselagem e os motores CFM LEAP em AC3D, as texturas usadas, a conversão para malhas de render e a adaptação com materiais, pintura, janelas e movimento. A cena acrescenta separação da ponta da asa e iluminação local durante o impacto. A conversão de geometria gerou 65.897 triângulos antes da inclusão dos vidros. Nessa pasta, `python3 converter.py` com NumPy regenera jato.bin e jato.json. As adaptações do modelo ficam sob a mesma licença.
- Three.js, SVGLoader e RoundedBoxGeometry com os imports ajustados à pasta local. [Licença MIT](projeto/lib/LICENSE).
- Inter e Inter Tight. [Licença da Inter](projeto/arte/inter-LICENSE.txt) e [licença da Inter Tight](projeto/arte/inter-tight-LICENSE.txt). A geometria das palavras usa caminhos exportados por arte/letras.py com FontTools.
- As nuvens pré-renderizadas acompanham o projeto. natureza/nuvens.cpp e natureza/gerar.sh permitem refazê-las numa cópia sem as imagens anteriores.

