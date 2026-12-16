#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
src="${1:-Labs-Pulso-011.mp4}"
out="${2:-Labs-Pulso-Som.mp4}"
ffmpeg -nostdin -v error -n -i "$src" -i audio/Mix.wav -map 0:v:0 -map 1:a:0 -map_metadata 0 -metadata title="Labs · Pulso" -metadata:s:a:0 title="Pulso · efeitos e adaptação do BWV 846" -metadata:s:a:0 language=por -c:v copy -c:a aac -ar 48000 -b:a 320k -movflags +faststart "$out"
