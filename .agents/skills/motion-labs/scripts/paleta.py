"""Amostragem de campos azuis e acentos quentes em vídeos locais."""
import argparse
import json
from pathlib import Path
import subprocess
import math
import cv2
import numpy as np

W, H = 256, 144
y, x = np.indices((H, W))
margem = (x < W*.115) | (x >= W*.885) | (y < H*.119) | (y >= H*.881)
v = np.arange(256, dtype=float)/255
linear = np.where(v <= .04045, v/12.92, ((v+.055)/1.055)**2.4)


def medir(img):
    matiz, sat, valor = cv2.cvtColor(img, cv2.COLOR_RGB2HSV).transpose(2, 0, 1)
    azul = (matiz >= 95) & (matiz <= 128) & (sat >= 107) & (valor > 43)
    if azul.mean() < .32 or azul[margem].mean() <= .60:
        return None
    laranja = (matiz >= 6) & (matiz <= 21) & (sat >= 171) & (valor >= 214)
    m = azul & margem
    lum = (linear[img[m]] * [.2126, .7152, .0722]).sum(axis=1)
    return float(np.median(matiz[m])*2), float(np.median(lum)), float(laranja.mean())


def analisar(arquivo, args):
    if not arquivo.is_file():
        raise ValueError(f"Arquivo local ausente: {arquivo}")
    cmd = ['ffmpeg','-nostdin','-hide_banner','-v','error','-xerror',
           '-ss',str(args.inicio),'-i',str(arquivo.resolve())]
    if args.duracao is not None:
        cmd += ['-t',str(args.duracao)]
    cmd += ['-map','0:v:0','-an','-sn','-vf',
            f'fps={args.fps},scale={W}:{H}:flags=area',
            '-pix_fmt','rgb24','-f','rawvideo','-']
    n = 0
    amostras, tempos = [], []
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        try:
            while True:
                data = proc.stdout.read(W*H*3)
                if not data:
                    break
                if len(data) != W*H*3:
                    raise ValueError("Quadro de análise incompleto")
                a = medir(np.frombuffer(data, dtype=np.uint8).reshape(H,W,3))
                if a is not None:
                    amostras.append(a)
                    if a[2] > .01:
                        tempos.append(round(args.inicio+n/args.fps, 3))
                n += 1
        finally:
            proc.stdout.close()
    if proc.returncode or not n:
        raise ValueError(f"Verifique o vídeo e o intervalo de {arquivo.name}")
    def mediana(j):
        return round(float(np.median([a[j] for a in amostras])), 5) if amostras else None
    return dict(arquivo=arquivo.name, amostras=n, campos_azuis=len(amostras),
                matiz_mediano_graus=mediana(0), luminancia_mediana_margens=mediana(1),
                com_laranja_acima_de_1_porcento=len(tempos), tempos_aproximados_s=tempos)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('videos', nargs='+', type=Path)
    parser.add_argument('--inicio', type=float, default=0)
    parser.add_argument('--duracao', type=float)
    parser.add_argument('--fps', type=float, default=2, help="Amostras por segundo")
    args = parser.parse_args()
    if not math.isfinite(args.inicio) or args.inicio < 0 or not 0 < args.fps <= 120:
        parser.error('Confira início e frequência de amostragem.')
    if args.duracao is not None and not 0 < args.duracao < math.inf:
        parser.error('A duração deve ser positiva e finita.')
    try:
        print(json.dumps([analisar(p, args) for p in args.videos], ensure_ascii=False, indent=2))
    except (OSError, ValueError) as erro:
        parser.error(str(erro))
