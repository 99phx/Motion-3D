# Estúdio da aula

Copie assets/estudio para uma pasta livre. Execute os comandos dentro da cópia. Use Python 3, Node.js 20 ou superior, Chrome com WebGL 2 e FFmpeg com libx264. Para gerar apenas a prévia basta o Python.

```sh
python3 src/compilar.py
```

Abra filme/Abrir.html. A prévia é silenciosa. Depois de alterar a cena, compile novamente. O render lê os módulos diretamente. Se não houver Chrome, instale o Chromium do Playwright e defina MOTION_BROWSER=chromium no ambiente.

| Tempo | O que observar | Em filme/cena |
| --- | --- | --- |
| 0–3,86 s | O brilho encontra o cartão e os cinco metais se separam | produto.js, cor.js |
| 3,86–7,75 s | O cartão vira pixels e é recebido pelo aparelho | iphone.js, interface.js |
| 7,75–11,91 s | O ícone vira maquete, a rota se curva sobre o globo | atlas.js, terra.js |
| 11,91–14,62 s | O mapa volta ao aparelho e o app abre | pagamento.js, telas.js |
| 14,62–18,27 s | Contato, valor e confirmação | cursor.js, pagamento.js |
| 18,27–22,09 s | Os dígitos atravessam os aparelhos e viram notificação | formas.js, vidro.js |
| 22,09–24 s | O cartão cobre o visor e a marca se escreve | produto.js, lente.js |

Teste quatro poses e depois um segundo de movimento. Os limites contam quadros a partir de zero e excluem o último número. O último argumento controla a amostragem temporal mínima nos planos comuns.

```sh
npm install --ignore-scripts
node src/render.cjs poses 154,510,1060,1328 960 2 1
node src/render.cjs ensaio 1090:1150 960 2 1
```

O programa cria provas/ e render/. Use nomes novos para preservar renders anteriores. Para a versão de estudo completa, mantenha a duração e sincronize a pista de efeitos desde o quadro zero.

```sh
node src/render.cjs imagem 0:1440 1920 4 5
ffmpeg -n -i render/imagem.mp4 -i filme/som/Efeitos.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart render/filme.mp4
```

Se mudar a duração, remapeie os 49 contatos de filme/som/sincronia.csv. O arquivo filme/foco.csv documenta a câmera original. Para mudar o valor de €200, ajuste os estados do teclado, os dígitos em pagamento.js, telas.js e vidro.js e o texto de src/preparar.py. Gere novamente as formas com Python e fontTools. Para adaptar a outras proporções, ajuste também a projeção, a área visível e os alvos de toque.
