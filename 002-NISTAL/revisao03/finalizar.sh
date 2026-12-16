set -eu
cd editavel
sh compor.sh Orla-03
cd ..
python3 analise/medir.py Orla-03-frente.mp4 v03
python3 analise/superficies.py Orla-03-frente.mp4 v03
ffmpeg -n -v error -i Orla-03-frente.mp4 -vf "scale=134:76,tile=12x10:padding=1:color=gray" -fps_mode passthrough -q:v 1 checagem/ciclo%01d.jpg
ffmpeg -n -v error -i Orla-03-frente.mp4 -vf "select='between(n,110,121)+between(n,157,168)',scale=295:166,tile=4x6:padding=2" -q:v 1 -frames:v 1 checagem/ligacoes.jpg
