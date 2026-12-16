# Arco IA • Do traço ao 3D

A Arco é uma plataforma fictícia de design de produto. Uma caneta desenha um fone, toca em **Gerar em 3D** e o modelo ganha volume. Uma amostra tangerina sai da paleta e muda o acabamento da peça. No último movimento, o arco do fone se transforma no símbolo da plataforma.

## Abrir

- **Arco-Estudio.html** abre a cena em um navegador com WebGL 2. Use os botões de cena, as setas, a barra de espaço e o mapa de profundidade. O estúdio reproduz a imagem em tempo real com uma amostra por quadro, em silêncio. O MP4 tem cinco amostras por quadro.
- **Arco-Som/saidas/Arco-IA-Foley.mp4** contém os efeitos de objeto e movimento.
- **Arco/saidas/Arco-IA.mp4** contém a mesma imagem sem faixa de áudio.
- Os MP4 ficam ao lado dos editáveis na pasta de trabalho. O ZIP inclui o código, o estúdio, a direção e as pistas para renderizar de novo.

## Editar

O projeto foi criado em JavaScript e Three.js com o modo livre do Motion Labs. O modelo do fone, a caneta, os materiais, o desenho e a interface são gerados pelo código. A grade de tempo é de 60 quadros por segundo, de F0 a F899. A resolução é 1080 × 1920. O projeto tem 15 segundos.

| Parte | Arquivo | Controle principal |
| --- | --- | --- |
| Desenho | Arco/cena/desenho.js | Traçado, pressão, trajetória da caneta, botão e projeção sobre o papel |
| Câmera e ação | Arco/cena/cena.js | Posição do conjunto e da câmera, varredura, cor e distância de foco |
| Fone | Arco/cena/fone.js | Perfis, paleta, almofadas, arco, montagem e encaixes |
| Luz | Arco/cena/estudio.js | Materiais, verniz, tecido e refletores |
| Interface | Arco/cena/cor.js | Título, amostras de acabamento, trajetória do disco e ponto de contato |
| Desfecho | Arco/cena/desfecho.js | Coleção, símbolo, marca e assinatura |
| Óptica | Arco/cena/lente.js | Foco por profundidade e oclusão |
| Efeitos | Arco-Som/cena/efeitos.py | Atrito, ar, impulsos de contato e posição estéreo |

A cópia HTML é um visualizador para a cena completa. Para alterar o filme, edite os módulos e gere outra cópia do visualizador. O código-fonte inclui Three.js, Inter e Inter Tight com as respectivas licenças. Os MP4 destinados a edição são H.264 em Rec. 709.

## Renderizar

Rode a partir da pasta que contém este guia. Na produção foram usados Node 26, Playwright, Chromium com WebGL 2 e FFmpeg com libx264. O visualizador autônomo dispensa a instalação dessas ferramentas. Em outra máquina, instale as dependências do projeto da seguinte forma, se necessário.

~~~sh
cd Arco/cena
npm install
npx playwright install chromium
cd ../..
~~~

Para gerar o filme, as imagens de conferência e uma nova cópia do visualizador, escolha destinos ainda livres.

~~~sh
node Arco/cena/render.cjs nova-matriz.mp4 all 5 1
node Arco/cena/render.cjs amostras 0,130,184,296,437,709,848 3 1
node Arco/cena/render.cjs profundidade 130,184,296,437,709 z 1
python3 Arco/cena/medir.py nova-matriz.mp4.json
python3 Arco/cena/empacotar.py novo-estudio.html
~~~

O último parâmetro do render é a escala da imagem. Para estudar um trecho curto, use por exemplo `node Arco/cena/render.cjs trecho.mp4 418:459 3 0.5`. O medidor usa a amostra central da exposição e exige a sequência integral com quantidade ímpar de amostras. O estúdio também pode ser aberto com `python3 -m http.server 8047 --bind 127.0.0.1 --directory Arco/cena` e o endereço `http://127.0.0.1:8047/`.

## Som

As quatro pistas numeradas em **Arco-Som/Foley** são WAV de 48 kHz, ponto flutuante de 32 bits, estéreo. Todas partem do mesmo zero e duram 15 segundos. Use as quatro em ganho unitário para reconstruir a mixagem ou use Mix.wav sozinho. O Mapa.csv relaciona eventos, ganhos e posições em amostras. Os efeitos vêm de ruído filtrado, impulsos e respostas curtas gerados localmente. Sem música e sem voz.

Para reutilizar a mix com uma nova matriz de mesmo tempo, execute o comando abaixo. O segundo comando regenera as pistas em outra pasta caso edite o programa de som. Ele usa Python com NumPy e SciPy.

~~~sh
ffmpeg -n -i nova-matriz.mp4 -i Arco-Som/Foley/Mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart novo-filme.mp4
python3 Arco-Som/cena/efeitos.py novas-pistas
~~~

## Conferência da imagem entregue

- O teste dos 900 quadros encontrou cadência regular e nenhum congelamento. Os trechos com pouca variação ficam no fim da leitura da assinatura.
- A amostra central chega ao alvo da caneta em F130 e fica nele até F137. O disco toca o centro da concha em F437, aproximadamente em x 739 e y 934 na imagem. Acompanhei a acomodação no detalhe. O estudo anterior perdia a tampa por alguns quadros e foi substituído.
- A reprodução automática no Chrome informou 900 quadros no filme e nenhuma perda. Testei também quatro janelas a 0,5×. A conferência visual foi feita sobre tiras de quadros e detalhes extraídos do MP4.
- As duas saídas têm fluxo de imagem idêntico por SHA-256. O AAC estéreo do MP4 mede −18,3 LUFS integrados e pico verdadeiro de −1,7 dBTP. Ouvi as extrações do MP4 em mono e em trechos com dois canais. A soma mono da matriz WAV perde 0,23 dB RMS. A escuta ocorreu separada da reprodução visual.
