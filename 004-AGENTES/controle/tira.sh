set -eu
cd projeto
node render.cjs "$1" "$2" "$3" 0 2
cd ..
python3 controle/prova.py "$1" "$4" "$5"
