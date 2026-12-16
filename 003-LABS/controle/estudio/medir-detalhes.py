"""Compare áreas de uma referência local sem exportar imagens nem áudio."""
import argparse
import csv
import json
from pathlib import Path

import cv2 as cv
import numpy as np


def janela(area, q):
    """Interpola bordas de uma região marcada em coordenadas de 1280 × 720."""
    chaves = np.asarray(area["regiao"], dtype=float)
    if (chaves.ndim != 2 or chaves.shape[1] != 5 or len(chaves) == 0 or
            not np.isfinite(chaves).all() or not np.all(np.diff(chaves[:, 0]) > 0)):
        raise ValueError("Use [quadro, x, y, largura, altura] em ordem crescente.")
    x, y, w, h = [round(np.interp(q, chaves[:, 0], coluna)) for coluna in chaves.T[1:]]
    if x < 0 or y < 0 or w < 8 or h < 8 or x+w > 1280 or y+h > 720:
        raise ValueError("Região fora do palco ou menor que 8 px.")
    return x, y, w, h


def observar(cor, anterior, faixa):
    imagem = cv.cvtColor(cor, cv.COLOR_BGR2GRAY)
    # Compare a mesma região com e sem desfoque. Uma nova letra ou um
    # contorno também podem mudar o contraste. Verifique visualmente o pico.
    energia = float(cv.Laplacian(imagem, cv.CV_32F).var())
    n = 0
    if faixa is not None:
        limites = np.array(faixa)
        if limites.shape != (2, 3) or not np.all((limites >= 0) & (limites <= 255)):
            raise ValueError("Use dois trios RGB entre 0 e 255.")
        n = cv.countNonZero(cv.inRange(cor, *limites[:, ::-1].astype(np.uint8).copy()))
    mudanca = ""
    if anterior is not None:
        tamanho = (imagem.shape[1], imagem.shape[0])
        mudanca = round(float(cv.absdiff(imagem, cv.resize(anterior, tamanho)).mean()), 3)
    return imagem, [round(float(imagem.mean()), 3), round(energia, 3),
                    mudanca, n if faixa is not None else "", round(n/imagem.size, 5) if faixa is not None else ""]


def medir(video, config):
    if not video.is_file():
        raise ValueError("Escolha um vídeo local.")
    cap = cv.VideoCapture(str(video))
    inicio, fim = config["inicio"], config["fim"]
    try:
        if not cap.isOpened() or not 0 <= inicio < fim <= int(cap.get(cv.CAP_PROP_FRAME_COUNT)):
            raise ValueError("Confira os quadros de início e fim.")
        if abs(cap.get(cv.CAP_PROP_FPS)-config["fps"]) > .01:
            raise ValueError("Confira a cadência da cópia local.")
        if abs(cap.get(3)/max(cap.get(4), 1) - 16/9) > .01:
            raise ValueError("Use uma cópia de estudo em 16:9.")
        cap.set(cv.CAP_PROP_POS_FRAMES, inicio)
        prev = {}
        linhas = []
        for q in range(fim-inicio):
            ok, frame = cap.read()
            if not ok:
                raise ValueError(f"Falha de leitura em {inicio+q}.")
            if q in config.get("cortes", []):
                prev.clear()
            frame = cv.resize(frame, (1280, 720), interpolation=cv.INTER_AREA)
            for nome, area in config["areas"].items():
                x, y, w, h = janela(area, q)
                prev[nome], valores = observar(frame[y:y+h, x:x+w], prev.get(nome), area.get("rgb"))
                linhas.append([nome, q, q+inicio, x, y, w, h] + valores)
        return linhas
    finally:
        cap.release()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    for nome in ["video", "config", "saida"]:
        ap.add_argument(nome, type=Path)
    args = ap.parse_args()
    linhas = medir(args.video, json.loads(args.config.read_text(encoding="utf8")))
    with args.saida.open("x", newline="", encoding="utf-8-sig") as f:
        tabela = csv.writer(f, delimiter=";")
        tabela.writerow(["area", "q", "fonte", "x", "y", "largura", "altura", "luma",
                         "variancia_laplaciano", "delta_medio", "pixels_rgb", "fracao_rgb"])
        tabela.writerows(linhas)
    print(len(linhas), "leituras de regiões.")
