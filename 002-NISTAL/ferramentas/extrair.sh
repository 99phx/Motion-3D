#!/bin/sh
set -eu
mkdir -p midia/a midia/b midia/tiras
for id in A B;do
  if [ "$id" = A ];then dt=a;rows=15;wi=96;he=54;else dt=b;rows=10;wi=128;he=72;fi
  ffmpeg -v error -n -i midia/$id.mp4 -vf "scale=768:432:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=full" -fps_mode passthrough -q:v 2 -start_number 0 midia/$dt/%04d.jpg -vf "scale=$wi:$he:flags=area,tile=12x$rows:padding=1:color=0x818080" -fps_mode passthrough -q:v 2 -start_number 0 midia/tiras/$id%02d.jpg
done
