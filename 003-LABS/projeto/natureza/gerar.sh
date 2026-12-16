set -eu
clang++ -O3 -std=c++17 -ffast-math natureza/nuvens.cpp -o ../controle/nuvens
for a in 0 1 2 3 4 5; do
 ../controle/nuvens 896 "$a" | ffmpeg -v error -n -f rawvideo -s 896x448 -pix_fmt rgba -i - -frames:v 1 "arte/nuvem$a.png" &
 if [ "$a" = 2 ]; then wait; fi
done
wait
