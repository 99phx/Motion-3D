#!/usr/bin/env python3
"""Copia uma única skill para o projeto Codex escolhido, sem rede, com atualização opcional e cópia de segurança."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path
import sys
import tempfile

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

# Inventários dos pacotes originais de aula e de distribuição. Outras cópias ficam intactas.
ANTERIORES = {
    "a3e9fef64c1a5d6962131a8017f85818481e968bbdd36b08fb788f474864885b": "1.0.1",
    "be0ba7f0755fc2bb6f22cbaa29f4f363ff760da24b31d034b1633916542875a9": "1.0.2",
}

def copiar(origem, alvo):
    alvo.mkdir()
    for nome in [*origem, INDICE]:
        novo = alvo / nome
        novo.parent.mkdir(parents=True,exist_ok=True)
        if not novo.resolve().is_relative_to(alvo):
            raise ValueError("Caminho fora do projeto.")
        with (SKILL / nome).open("rb") as src, novo.open("xb") as dest:
            shutil.copyfileobj(src,dest)
    conferir(alvo)

def atualizar_original(base, alvo, origem):
    indice = alvo / INDICE
    if alvo.is_symlink() or indice.is_symlink() or not indice.is_file():
        raise ValueError("Destino sem inventário confiável.")
    versao = ANTERIORES.get(digest(indice))
    if not versao:
        raise ValueError("Versão diferente. Preserve seu projeto e use a nova skill em uma pasta separada.")
    lista = json.loads(indice.read_text(encoding="utf-8"))
    for arquivo in alvo.rglob("*"):
        if arquivo.is_symlink() or (not arquivo.is_dir() and arquivo.name not in {INDICE, ".DS_Store"}
                and arquivo.relative_to(alvo).as_posix() not in lista):
            raise ValueError("Há conteúdo extra na instalação. A versão atual foi preservada.")
    for nome, esperado in lista.items():
        if digest(alvo/nome) != esperado:
            raise ValueError("Arquivo personalizado preservado em " + nome)
    reserva = Path(tempfile.mkdtemp(prefix=".motion-labs-reserva-"+versao+"-",dir=base))
    nova = reserva/"nova"
    copiar(origem,nova)
    anterior = reserva/"anterior"
    alvo.rename(anterior)
    try:
        nova.rename(alvo)
    except OSError:
        anterior.rename(alvo)
        raise
    print("Motion Labs atualizada. Versão anterior preservada em",anterior)

def instalar(projeto, atualizar=False):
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
    if atualizar and alvo.is_dir() and not alvo.is_symlink() and not (alvo/INDICE).is_symlink() and digest(alvo/INDICE)!=digest(SKILL/INDICE):
        atualizar_original(base, alvo, origem)
    elif alvo.exists() or alvo.is_symlink():
        conferir(alvo)
        print("Motion Labs já está neste projeto. Nenhum arquivo foi substituído.")
    else:
        copiar(origem,alvo)
        print("Motion Labs instalada neste projeto.")
    print(alvo / "SKILL.md")
    print("Abra SKILL.md para usar agora. Na próxima conversa deste projeto, procure $motion-labs.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--projeto",required=True,help="Pasta existente do projeto de destino")
    parser.add_argument("--atualizar",action="store_true",help="Migrar 1.0.1 ou 1.0.2 intacta, guardando uma cópia no projeto")
    args=parser.parse_args()
    try:
        instalar(args.projeto,args.atualizar)
    except (OSError, ValueError, TypeError) as err:
        print("Instalação interrompida. Preserve a cópia anterior e confira o pacote.",err,file=sys.stderr)
        sys.exit(1)
