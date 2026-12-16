"""Localize diferenças de ritmo entre uma tomada e um ou mais renders locais."""
import argparse
import csv
from pathlib import Path

import cv2 as cv
import numpy as np


def atividade(quadros):
    """Variação visual por intervalo, na escala RGB de 0 a 255."""
    valores, anterior = [], None
    for quadro in quadros:
        mini = cv.resize(quadro, (256, 144), interpolation=cv.INTER_AREA)
        atual = cv.GaussianBlur(mini, (9, 9), 2)[::2, ::2]
        if anterior is not None:
            valores.append(cv.absdiff(atual, anterior).mean())
        anterior = atual
    if not valores:
        raise ValueError("Selecione pelo menos dois quadros.")
    return np.array(valores)


def trechos(arquivo, inicio, quantidade, regiao):
    """Início e duração em base de 25 fps, inclusive para o arquivo de 50 fps."""
    if not arquivo.is_file():
        raise ValueError(f"Arquivo local ausente: {arquivo.name}")
    cap = cv.VideoCapture(str(arquivo))
    try:
        fps = cap.get(cv.CAP_PROP_FPS)
        passo = round(fps / 25)
        if not cap.isOpened() or passo not in (1, 2) or abs(fps - 25 * passo) > .01:
            raise ValueError("Use vídeos locais a 25 ou 50 fps constantes.")
        w, h = (int(cap.get(p)) for p in (cv.CAP_PROP_FRAME_WIDTH, cv.CAP_PROP_FRAME_HEIGHT))
        if h < 1 or abs(w/h - 16/9) > .01:
            raise ValueError("Use vídeos em 16:9.")
        if inicio < 0 or quantidade < 2 or (inicio + quantidade) * passo > cap.get(cv.CAP_PROP_FRAME_COUNT):
            raise ValueError(f"Trecho fora do vídeo {arquivo.name}.")
        x, y, largura, altura = regiao
        if min(x, y) < 0 or min(largura, altura) < 8 or x + largura > 1280 or y + altura > 720:
            raise ValueError("Região fora do palco de 1280 × 720 ou menor que 8 px.")
        x0, x1 = round(x*w/1280), round((x+largura)*w/1280)
        y0, y1 = round(y*h/720), round((y+altura)*h/720)
        if x0 == x1 or y0 == y1:
            raise ValueError("Amplie a região para a resolução deste arquivo.")
        cap.set(cv.CAP_PROP_POS_FRAMES, inicio * passo)
        for j in range(quantidade):
            if j and passo == 2 and not cap.grab():
                raise ValueError("Falha ao avançar o meio quadro.")
            ok, quadro = cap.read()
            if not ok:
                raise ValueError(f"Leitura interrompida em +{j}.")
            yield quadro[y0:y1, x0:x1]
    finally:
        cap.release()


def comparar(fonte, renders, inicio, montagem, quantidade, regiao):
    ref = atividade(trechos(fonte, inicio, quantidade, regiao))
    dados = []
    for render in renders:
        medido = atividade(trechos(render, montagem, quantidade, regiao))
        diferenca = np.abs(ref - medido)
        print(f"{render.name} · pico da fonte +{ref.argmax()+1} · pico do render +{medido.argmax()+1}"
              f" · maior desvio +{diferenca.argmax()+1} · desvio médio {diferenca.mean():.3f}")
        for q, (a, b, erro) in enumerate(zip(ref, medido, diferenca), 1):
            dados.append([render.name, q, inicio+q, montagem+q, round(a, 4), round(b, 4), round(erro, 4)])
    return dados


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("fonte", type=Path)
    p.add_argument("renders", type=Path, nargs="+")
    p.add_argument("--inicio", type=int, default=0, help="Primeiro quadro da fonte, em base 25.")
    p.add_argument("--montagem", type=int, default=0, help="Primeiro quadro dos renders, em base 25.")
    p.add_argument("--quadros", type=int, required=True, help="Duração, em base 25.")
    p.add_argument("--regiao", nargs=4, type=int, default=[0, 0, 1280, 720], metavar=("X", "Y", "L", "A"))
    p.add_argument("--saida", type=Path, required=True)
    args = p.parse_args()
    linhas = comparar(args.fonte, args.renders, args.inicio, args.montagem, args.quadros, args.regiao)
    with args.saida.open("x", newline="", encoding="utf-8-sig") as f:
        tabela = csv.writer(f, delimiter=";")
        tabela.writerow(["render", "q", "fonte_25", "montagem_25", "mudanca_fonte", "mudanca_render", "desvio"])
        tabela.writerows(linhas)
