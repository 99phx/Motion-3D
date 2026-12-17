#!/usr/bin/env python3
"""Mede a trajetória projetada pelo próprio render. Coordenadas em pixels, origem superior esquerda."""
import argparse
import csv
import json
from math import hypot, isfinite
from pathlib import Path
from statistics import median


def medir(caminho, intervalo=None, tolerancia=.15):
    if tolerancia < 0 or not isfinite(tolerancia):
        raise ValueError("Tolerância inválida")
    amostras = {}
    with caminho.open(encoding="utf-8-sig", newline="") as stream:
        tabela = csv.DictReader(stream)
        colunas = set(tabela.fieldnames or ())
        if not {"quadro", "ponta_x", "ponta_y"} <= colunas:
            raise ValueError("Use quadro,ponta_x,ponta_y e opcionalmente alvo_x,alvo_y")
        for row in tabela:
            i = int(row["quadro"])
            if i < 0 or i in amostras:
                raise ValueError(f"Quadro inválido ou repetido em F{i}")
            def ponto(nome):
                x,y = row.get(nome+"_x"),row.get(nome+"_y")
                if not x and not y:
                    return None
                if not x or not y or not all(isfinite(float(v)) for v in [x,y]):
                    raise ValueError(f"Revise {nome} em F{i}")
                return float(x),float(y)
            amostras[i] = ponto("ponta"), ponto("alvo")
    if not amostras:
        raise ValueError("CSV vazio")
    a,b = intervalo or (min(amostras),max(amostras))
    if a < 0 or b < a or b-a > 1000000:
        raise ValueError("Intervalo inválido")
    anterior = sentido = None
    inversoes, lacunas, passos, erros, paradas = [], [], [], [], []
    for i in range(a,b+1):
        ponto,alvo = amostras.get(i,(None,None))
        if ponto is None:
            lacunas.append(i)
            anterior = sentido = None
            continue
        x,y = ponto
        if alvo:
            dx,dy = x-alvo[0],y-alvo[1]
            erros.append((i,dx,hypot(dx,dy)))
        if anterior:
            dx,dy = x-anterior[0],y-anterior[1]
            distancia = hypot(dx,dy)
            passos.append(distancia)
            if distancia <= tolerancia:
                paradas.append(i)
            if abs(dx)>tolerancia:
                if sentido and sentido*dx<0:
                    inversoes.append(i)
                sentido = dx
        anterior = ponto
    if len(lacunas)==b-a+1:
        raise ValueError("Nenhum ponto no intervalo")
    r = {"intervalo":[a,b],"quadros_sem_ponto":len(lacunas),"primeiras_lacunas":lacunas[:12],
         "percurso_visivel_px":round(sum(passos),3),"passos_medidos":len(passos),
         "pico_px_quadro":round(max(passos),3) if passos else None,
         "mediana_px_quadro":round(median(passos),3) if passos else None,
         "passos_abaixo_da_tolerancia":len(paradas),"inversoes_x":inversoes}
    if erros:
        r.update(quadros_com_alvo=len(erros),maximo_a_direita_px=round(max(0,max(dx for _,dx,_ in erros)),3),
                 distancia_final_ao_alvo_px=round(erros[-1][2],3) if erros[-1][0]==b else None)
    return r


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv",type=Path)
    parser.add_argument("--trecho",help="Início:fim inclusivo")
    parser.add_argument("--tolerancia",type=float,default=.15,help="Deslocamento mínimo em px por quadro para mudar a direção")
    args = parser.parse_args()
    try:
        janela = tuple(map(int,args.trecho.split(":"))) if args.trecho else None
        print(json.dumps(medir(args.csv,janela,args.tolerancia),ensure_ascii=False,indent=2))
    except (ValueError, TypeError, OSError, csv.Error) as erro:
        parser.error(str(erro))
