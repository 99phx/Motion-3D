#!/bin/sh
set -eu
nome="$1"
for view in frente lateral;do
 ffmpeg -n -loglevel error -framerate 60 -i "$nome/$view/%03d.jpg" -an -vf 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 14 -preset fast -movflags +faststart "../$nome-$view.mp4"
done
ffmpeg -n -loglevel error -i "../$nome-frente.mp4" -i "../$nome-lateral.mp4" -filter_complex '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack' -an -c:v libx264 -crf 15 -preset fast -movflags +faststart "../$nome-dupla.mp4"
