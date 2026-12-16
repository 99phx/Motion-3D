#!/usr/bin/env python3
"""Copia uma única skill para o projeto Codex escolhido, sem rede e sem substituir conteúdo."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path
import sys

SKILL = Path(__file__).resolve().parents[1]
INDICE = "arquivos.json"

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def conferir(p):
    lista = json.loads((SKILL / INDICE).read_text(encoding="utf-8"))
    if p.is_symlink() or not p.is_dir():
        raise ValueError("Escolha uma pasta normal de projeto.")
    if not {"SKILL.md", "scripts/labs.py", "references/movimentos.md", "assets/atlas/movimento.js"} <= lista.keys():
        raise ValueError("Índice incompleto.")
    if (p/INDICE).is_symlink() or digest(p/INDICE) != digest(SKILL/INDICE):
        raise ValueError("Há uma versão diferente no destino.")
    for nome, esperado in lista.items():
        partes = nome.split("/")
        if any(x in ("", ".", "..") for x in partes) or "\\" in nome or ":" in nome:
            raise ValueError("Caminho de distribuição inválido.")
        arquivo = p
        for parte in partes:
            arquivo = arquivo / parte
            if arquivo.is_symlink():
                raise ValueError("Link inesperado no kit.")
        if not arquivo.is_file() or digest(arquivo) != esperado:
            raise ValueError("Arquivo ausente ou diferente em " + nome)
    return lista

def instalar(projeto):
    origem = conferir(SKILL)
    base = Path(projeto).expanduser().resolve(strict=True)
    if not base.is_dir() or base == SKILL or SKILL in base.parents or base == Path(base.anchor):
        raise ValueError("Indique uma pasta existente do seu projeto.")
    pasta = base
    for parte in (".agents", "skills"):
        pasta = pasta / parte
        if pasta.is_symlink():
            raise ValueError("Diretório de instalação redirecionado. Preserve a configuração existente.")
        pasta.mkdir(exist_ok=True)
    alvo = pasta / "motion-labs"
    if alvo.exists() or alvo.is_symlink():
        conferir(alvo)
        print("Motion Labs já está neste projeto. Nenhum arquivo foi substituído.")
    else:
        alvo.mkdir()
        for nome in [*origem, INDICE]:
            novo = alvo / nome
            novo.parent.mkdir(parents=True,exist_ok=True)
            if not novo.resolve().is_relative_to(alvo):
                raise ValueError("Caminho fora do projeto.")
            with (SKILL / nome).open("rb") as src, novo.open("xb") as dest:
                shutil.copyfileobj(src,dest)
        conferir(alvo)
        print("Motion Labs instalada neste projeto.")
    print(alvo / "SKILL.md")
    print("Abra SKILL.md para usar agora. Na próxima conversa deste projeto, procure $motion-labs.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--projeto",required=True,help="Pasta existente do projeto de destino")
    args=parser.parse_args()
    try:
        instalar(args.projeto)
    except (OSError, ValueError, TypeError) as err:
        print("Instalação interrompida. Preserve a cópia anterior e confira o pacote.",err,file=sys.stderr)
        sys.exit(1)
