set -eu
cd ajuste
mkdir -p checagem/depois
cp ../analise/ref.csv ../analise/v02.csv ../analise/grafico-foco.csv analise/
python3 ../analise/medir.py Orla-03-frente.mp4 v03
python3 ../analise/superficies.py Orla-03-frente.mp4 v03
python3 ../analise/comparar.py
ffmpeg -n -loglevel error -i Orla-03-frente.mp4 -vf scale=768:432 -start_number 0 -q:v 2 checagem/depois/%03d.jpg
ffmpeg -n -v error -i Orla-03-frente.mp4 -vf "scale=134:76,tile=12x10:padding=1:color=gray" -fps_mode passthrough -q:v 1 checagem/ciclo%01d.jpg
ffmpeg -n -v error -i Orla-03-frente.mp4 -vf "select='between(n,110,121)+between(n,157,168)',scale=295:166,tile=4x6:padding=2" -q:v 1 -frames:v 1 checagem/ligacoes.jpg
ffmpeg -n -v error -i Orla-03-frente.mp4 -vf "select='between(n,168,177)+between(n,213,227)',scale=320:180,tile=5x5:padding=2" -q:v 1 -frames:v 1 checagem/saida.jpg
ffmpeg -n -v error -i ../../prova/Orla-02.mp4 -i Orla-03-frente.mp4 -filter_complex '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack' -an -c:v libx264 -crf 15 -preset fast -movflags +faststart Orla-03-antes.mp4
python3 ../analise/validar.py
