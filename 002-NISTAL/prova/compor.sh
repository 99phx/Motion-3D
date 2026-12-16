set -e
v=${1:--02}
ffmpeg -n -v error -framerate 60 -i "laterais$v/%03d.jpg" -an -vf 'scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 16 -movflags +faststart "Lateral$v.mp4"
ffmpeg -n -v error -i "Orla$v.mp4" -i "Lateral$v.mp4" -filter_complex "[0:v]scale=960:540[f];[1:v]scale=960:540[b];[f][b]hstack" -c:v libx264 -crf 15 -preset fast -movflags +faststart "Orla-dupla$v.mp4"
