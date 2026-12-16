#!/bin/sh
set -eu
cd "$(dirname "$0")"
tag="${1:-Impulso-R2}"
case "$tag" in ''|*[!a-zA-Z0-9_-]*) echo "Nome inválido"; exit 1;; esac
if [ -e "../$tag.mp4" ]; then echo "Escolha outro nome para preservar a versão anterior."; exit 1; fi
if [ "${2:-}" != "--compor" ]; then
  node render.cjs "$tag" 0 0-539 1 3
  node render.cjs "$tag" 1 540-709 1 3
  node render.cjs "$tag" 12 710-937 1 3
  node render.cjs "$tag" 23 938-1649 1 3
  node render.cjs "$tag" 5 1650-1739 1 3
fi
for i in $(seq 0 1739);do
 a=$(printf "%04d" "$i")
 test -s "../provas/$tag/$a.jpg" || { echo "Quadro $a ausente"; exit 1; }
done
ffmpeg -n -loglevel error -framerate 60 -start_number 0 -i "../provas/$tag/%04d.jpg" -frames:v 1740 -an -vf 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 14 -movflags +faststart -metadata title='Labs • Impulso' -metadata comment='A320 Family / FlightGear. Adaptação do modelo e créditos no pacote do projeto. https://github.com/legoboyvdlp/A320-family' "../$tag.mp4"
