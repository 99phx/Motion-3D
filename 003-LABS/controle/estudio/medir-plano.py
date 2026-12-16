"""Rastreia uma face num clipe local. Coordenadas no palco de 1280 x 720."""
import argparse
import json
import math
from pathlib import Path

import cv2 as cv
import numpy as np

TAMANHO = (1280, 720)


def quadrilatero(p):
    p = np.asarray(p, np.float32).reshape(4, 2)
    if not np.isfinite(p).all() or not cv.isContourConvex(p) or cv.contourArea(p, oriented=True) < 100:
        raise ValueError("Forneça quatro cantos em sentido horário, a partir do superior esquerdo.")
    return p


def segmentos(chaves, erro=1.5):
    """Reduz amostras com limite de desvio linear por vértice, sem cruzar lacunas."""
    if not chaves:
        return []
    indices = {0, len(chaves) - 1}
    pilha = [(0, len(chaves) - 1)]
    while pilha:
        a, b = pilha.pop()
        if b - a < 2:
            continue
        p = np.asarray(chaves[a:b + 1], dtype=float)
        t = (p[:, 0] - p[0, 0]) / (p[-1, 0] - p[0, 0])
        estimativa = p[0, 1:] + (p[-1, 1:] - p[0, 1:]) * t[:, None]
        delta = (p[:, 1:] - estimativa).reshape(-1, 4, 2)
        desvios = np.max(np.linalg.norm(delta, axis=2), axis=1)
        i = int(np.argmax(desvios))
        if desvios[i] > erro and 0 < i < b - a:
            indices.add(a + i)
            pilha.extend([(a, a + i), (a + i, b)])
    return [chaves[i] for i in sorted(indices)]


def acompanhar(prev, cinza, cantos, excluir):
    mascara = np.zeros_like(cinza)
    cv.fillConvexPoly(mascara, np.rint(cantos).astype(np.int32), 255)
    for x, y, w, h in excluir:
        cv.rectangle(mascara, (x, y), (x + w, y + h), 0, -1)
    origem = cv.goodFeaturesToTrack(prev, 300, .009, 6, mask=mascara, blockSize=5)
    if origem is None or len(origem) < 8:
        raise ValueError("Faltam pontos com contraste.")
    parametros = dict(winSize=(25, 25), maxLevel=4,
                      criteria=(cv.TERM_CRITERIA_COUNT | cv.TERM_CRITERIA_EPS, 28, .01))
    destino, ok, erro = cv.calcOpticalFlowPyrLK(prev, cinza, origem, None, **parametros)
    volta, ok2, _ = cv.calcOpticalFlowPyrLK(cinza, prev, destino, None, **parametros)
    bons = ((ok & ok2).ravel() == 1) & (np.linalg.norm(origem - volta, axis=2).ravel() < 1.2)
    bons &= erro.ravel() < 22
    a, b = origem[bons], destino[bons]
    if len(a) < 8:
        raise ValueError("Baixa correspondência na ida e volta.")
    H, aceitos = cv.findHomography(a, b, cv.RANSAC, 1.65)
    if H is None or aceitos.sum() < max(8, .62 * len(a)):
        raise ValueError("Há mais de um movimento ou uma oclusão.")
    a, b = a[aceitos.ravel() > 0], b[aceitos.ravel() > 0]
    cobertura = cv.contourArea(cv.convexHull(a)) / cv.contourArea(cantos)
    if cobertura < .1:
        raise ValueError("Marcos concentrados demais em uma região.")
    res = np.linalg.norm(cv.perspectiveTransform(a, H) - b, axis=2)
    novo = quadrilatero(cv.perspectiveTransform(cantos[None], H))
    razao = cv.contourArea(novo) / cv.contourArea(cantos)
    if not .57 < razao < 1.76 or np.max(np.linalg.norm(novo - cantos, axis=1)) > 230:
        raise ValueError("Salto de enquadramento. Confira se existe um corte.")
    return novo, dict(pontos=len(a), residuo_mediano_px=round(float(np.median(res)), 3),
                      cobertura=round(cobertura, 3))


def ajustar_bordas(imagem, estimativa, raio):
    """Ajuste opcional para faces com contorno contrastante e pouco ocluído."""
    if not 2 <= raio <= 40:
        raise ValueError("Use um raio de borda de 2 a 40 px.")
    linhas = []
    for p, fim in zip(estimativa, np.roll(estimativa, -1, axis=0)):
        tangente = (fim - p) / np.linalg.norm(fim - p)
        normal = np.array([-tangente[1], tangente[0]], dtype=np.float32)
        base = np.linspace(.14, .86, 56)[:, None] * (fim - p) + p
        fatia = base[:, None, :] + np.arange(-raio, raio + 1)[None, :, None] * normal
        perfil = cv.remap(imagem, fatia.astype(np.float32), None, cv.INTER_LINEAR,
                          borderMode=cv.BORDER_REPLICATE).astype(np.float32)
        grad = np.abs(perfil[:, 2:] - perfil[:, :-2])
        bons = grad.max(axis=1) > 24
        if bons.sum() < .6 * len(base):
            raise ValueError("Borda sem contraste ou fora da tela.")
        pico = grad.argmax(axis=1)
        janela = np.abs(np.arange(grad.shape[1]) - pico[:, None]) <= 2
        peso = grad * janela
        desloc = (peso * np.arange(1-raio, raio)).sum(1) / np.maximum(peso.sum(1), .001)
        amostras = (base + desloc[:, None] * normal)[bons]
        dx, dy, x, y = cv.fitLine(np.float32(amostras), cv.DIST_HUBER, 0, .01, .01).ravel()
        linhas.append(np.array([-dy, dx, dy*x-dx*y]))
    cantos = []
    for i, l in enumerate(linhas):
        x, y, z = np.cross(linhas[i-1], l)
        if abs(z) < .01:
            raise ValueError("As bordas não determinam um canto estável.")
        cantos.append([x/z, y/z])
    novo = quadrilatero(cantos)
    if np.max(np.linalg.norm(novo-estimativa, axis=1)) > 2*raio:
        raise ValueError("Correção de borda excessiva. Confira os pontos.")
    return novo



def descrever(q, p, anterior, vel_anterior):
    sup = p[1] - p[0]
    inf = p[2] - p[3]
    item = dict(q=q, cantos=p.round(2).astype(float).round(2).ravel().tolist(),
                inclinacao_graus=[round(math.degrees(math.atan2(y, x)), 3) for x, y in (sup, inf)])
    vel = None
    if anterior is not None:
        vel = (p - anterior).mean(0)
        item["movimento_px"] = np.round(vel.astype(float), 3).tolist()
        if vel_anterior is not None:
            item["aceleracao_px"] = np.round((vel - vel_anterior).astype(float), 3).tolist()
    return item, vel


def medir(video, plano):
    if not Path(video).is_file():
        raise ValueError("Escolha uma cópia local do vídeo.")
    cap = cv.VideoCapture(str(video))
    try:
        inicio, fim = plano["inicio"], plano["fim"]
        fps = cap.get(cv.CAP_PROP_FPS)
        if not cap.isOpened() or not 0 <= inicio < fim <= int(cap.get(cv.CAP_PROP_FRAME_COUNT)):
            raise ValueError("Intervalo fora do vídeo.")
        if abs(fps - plano["fps"]) > .01:
            raise ValueError("A cadência da cópia difere do plano.")
        if abs(cap.get(3) / max(1, cap.get(4)) - 16 / 9) > .01:
            raise ValueError("Use uma cópia de trabalho 16:9 com a área de referência preservada.")
        ancoras = {m[0]: quadrilatero(m[1:]) for m in plano["ancoras"]}
        if 0 not in ancoras or not all(0 <= i < fim - inicio for i in ancoras):
            raise ValueError("Confira a âncora inicial e os índices relativos.")
        cortes = set(plano.get("cortes", []))
        if not cortes.issubset(ancoras):
            raise ValueError("Inclua uma âncora no primeiro quadro após cada corte.")
        quadros, blocos, pendentes = [], [], []
        cap.set(cv.CAP_PROP_POS_FRAMES, inicio)
        ult = vel = prev = None
        for q in range(fim - inicio):
            ok, frame = cap.read()
            if not ok:
                raise ValueError(f"Falha de leitura no quadro {inicio+q}.")
            cinza = cv.cvtColor(cv.resize(frame, TAMANHO, interpolation=cv.INTER_AREA), cv.COLOR_BGR2GRAY)
            if q in cortes:
                ult = vel = None
            if q in ancoras:
                p, dados = ancoras[q], {"manual": True}
            elif ult is not None:
                try:
                    p, dados = acompanhar(prev, cinza, ult, plano.get("excluir", []))
                    if plano.get("bordas_px"):
                        ajustado = ajustar_bordas(cinza, p, plano["bordas_px"])
                        dados["ajuste_px"] = round(float(np.linalg.norm(ajustado-p, axis=1).max()), 3)
                        p = ajustado
                except (cv.error, ValueError) as erro:
                    pendentes.append({"q": q, "motivo": str(erro)})
                    ult = vel = None
                    continue
            else:
                continue
            if ult is None:
                blocos.append([])
            item, vel = descrever(q, p, ult, vel)
            quadros.append({**item, **dados})
            blocos[-1].append([q, *item["cantos"]])
            prev, ult = cinza, p
        trilhas = [segmentos(b, plano.get("tolerancia_px", 1.5)) for b in blocos]
        return dict(fps=fps, inicio=inicio, fim=fim, escala=TAMANHO, validos=len(quadros),
                    pendentes=pendentes, trilhas=trilhas, quadros=quadros)
    finally:
        cap.release()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("video", type=Path)
    ap.add_argument("plano", type=Path)
    ap.add_argument("saida", type=Path)
    args = ap.parse_args()
    resultado = medir(args.video, json.loads(args.plano.read_text(encoding="utf8")))
    with args.saida.open("x", encoding="utf8") as f:
        json.dump(resultado, f, ensure_ascii=False, indent=2, allow_nan=False)
        f.write("\n")
    print(resultado["validos"], "quadros com pose.")
    if resultado["pendentes"]:
        raise SystemExit("Rastreio incompleto. Reancore nos quadros indicados em pendentes.")
