set -eu
for i in $(seq 0 1019);do
 a=$(printf "%04d" "$i")
 test -s "provas/ucrania/$a.jpg" || { echo "Quadro $a ausente"; exit 1; }
done
ffmpeg -n -loglevel error -framerate 60 -start_number 0 -i "provas/ucrania/%04d.jpg" -frames:v 1020 -an -vf 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 14 -movflags +faststart -metadata title='Labs • Ucrânia' -metadata comment='A320 Family / FlightGear. Adaptação do modelo e créditos no pacote do projeto. https://github.com/legoboyvdlp/A320-family' "Labs-Ucrania.mp4"
python3 controle/validar.py
