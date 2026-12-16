# Labs · Ucrânia

[Filme](Labs-Ucrania.mp4) · [Revisão por cena](Revisar.html) · [Quadros de conferência](controle/checagem/sequencia.jpg) · [Ângulos e lente](controle/angulo.csv)

Versão de 17 segundos, 1920 × 1080, 60 fps, sem áudio. A faixa azul e amarela liga o nome do destino ao telefone. A câmera entra no gráfico, acompanha a alta da última vela, atravessa as nuvens e entra na janela de um A320. O passageiro rola o canal LABS até o início da página. A seta preta aciona o botão e o estado visual passa para Inscrito.

## Momentos de referência

| Quadros | Ação | Arquivo na pasta projeto |
|---|---|---|
| 0000–0057 | Labs surge com volume. Cada letra tem seu próprio fade, giro e mola amortecida. | materia.js, abertura.js |
| 0058–0144 | Ucrânia em azul e faixa bicolor com reflexo de luz. | materia.js |
| 0145–0269 | Telefone sobre branco, interface Labs e série simulada em movimento. | abertura.js, base.js |
| 0270–0371 | A câmera se aproxima das malhas do gráfico. O plano chega a 44,9° para trás em F0369. | grafico.js |
| 0372–0461 | Vela verde e partículas. A focal virtual chega a 11 mm em F0431. | grafico.js |
| 0462–0664 | A320 em voo, turbina e aproximação à janela. | voo.js, modelo/aviao.js |
| 0665–0695 | A vista da cabine já é renderizada através da janela. | voo.js, cabine.js |
| 0696–0836 | Passageiro, mão e celular em 3D. A página acompanha a rolagem do polegar. | cabine.js, canal.js |
| 0837–0949 | Aproximação do cabeçalho do canal e entrada da seta. | canal.js |
| 0950–1019 | Toque em Inscrever-se aos 15,83 s, resposta do botão, sino e saída da seta. | canal.js |

O gráfico usa uma série ilustrativa. O saldo e as velas não representam uma aplicação ou uma cotação real. Cada vela tem corpo, pavio, chanfro, material e sombra. Os mesmos objetos saem do enquadramento do telefone e passam para o close. O efeito de iluminação e o grão usam coordenadas da superfície. A câmera trabalha com sensor virtual de 36 mm de largura. Os quatro quadros claros perto de F0462 pertencem à passagem pela nuvem.

A cabine e o passageiro são uma interpretação estilizada, modelada em código. As nuvens são seis volumes pré-renderizados localmente por integração de densidade e luz, dispostos em camadas com paralaxe. A página é uma recriação animada em português. Nenhuma inscrição foi enviada ao YouTube.

## Ver e editar

Abra Revisar.html direto na pasta descompactada. As setas avançam ou recuam um quadro. Para reproduzir o projeto WebGL com os módulos e texturas, inicie um servidor local na raiz da pasta descompactada.

~~~sh
python3 -m http.server 8047 --bind 127.0.0.1
~~~

Abra [a cena editável](http://127.0.0.1:8047/projeto/index.html). A prévia em tempo real usa uma amostra e pode pular quadros em máquinas mais lentas. Para conferir exposição, velocidade e continuidade use o MP4. As curvas estão em curva.js e nos controles de cada cena. Os ângulos entre F0303 e F0461 e a lente até F0695 podem ser conferidos em controle/angulo.csv.

Para exportar uma cópia com outro nome, use Node 20 ou superior, Playwright com Chromium e FFmpeg com libx264. Na pasta projeto, instale as dependências se necessário e execute os comandos abaixo.

~~~sh
npm install --no-save playwright
npx playwright install chromium
sh exportar.sh Labs-R2
~~~

Os quadros ficam na pasta provas/Labs-R2 e o MP4 na raiz. O exportador retoma uma sequência interrompida. Ao alterar o código, escolha um nome novo para impedir o reaproveitamento de quadros antigos. A opção `sh exportar.sh Labs-R2 --compor` gera o MP4 a partir da sequência completa se o vídeo de destino ainda não existir.

## Ativos e créditos

- [Canal LABS](https://www.youtube.com/@canal-labs) de Paulo, identificado pelo vidIQ. O perfil, a quantidade de inscritos e de vídeos e as três miniaturas vieram da consulta de 15/12/2026. As referências e os títulos estão em arte/canal.json. O banner usa o arquivo banner4.png do acervo do canal, recortado para a área da interface. Números e miniaturas correspondem a essa consulta e podem mudar.
- [A320 Family para FlightGear](https://github.com/legoboyvdlp/A320-family/tree/098c98403c0ddd126681ecf3cb10c1761494153d/Models/Fuselage/res), revisão 098c98403c0ddd126681ecf3cb10c1761494153d. Autores conforme [aviso de direitos](projeto/modelo/README.copyright.md) e [GNU GPL v2](projeto/modelo/LICENSE). A pasta modelo contém a fuselagem e os motores CFM LEAP em AC3D, as texturas usadas, a conversão para malhas de render e a adaptação com materiais, pintura, janelas e movimento. A conversão de geometria gerou 65.897 triângulos antes da inclusão dos vidros. Nessa pasta, `python3 converter.py` com NumPy regenera jato.bin e jato.json. As adaptações do modelo ficam sob a mesma licença.
- Three.js, SVGLoader e RoundedBoxGeometry com os imports ajustados à pasta local. [Licença MIT](projeto/lib/LICENSE).
- Inter e Inter Tight. [Licença da Inter](projeto/arte/inter-LICENSE.txt) e [licença da Inter Tight](projeto/arte/inter-tight-LICENSE.txt). A geometria das palavras usa caminhos exportados por arte/letras.py com FontTools.
- As nuvens pré-renderizadas acompanham o projeto. natureza/nuvens.cpp e natureza/gerar.sh permitem refazê-las numa cópia sem as imagens anteriores.

A verificação técnica da exportação está em [conferencia.json](controle/conferencia.json). O [relatório por quadro](controle/medidas.csv) contém a média do brilho, o desvio e a diferença visual média entre quadros consecutivos. A decisão estética é de Paulo.
