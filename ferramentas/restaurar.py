"""Restaurar as mídias da release privada do AD Motion 3D nos caminhos originais."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile, BadZipFile

BASE = Path(__file__).resolve().parents[1]
REPO = "99phx/AD-Motion-3D"
INDEX = json.loads((BASE / "acervo.json").read_text(encoding="utf-8"))
ASSETS = INDEX["arquivos"]


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(2 ** 20), b""):
            h.update(block)
    return h.hexdigest()


def path_for(rel):
    path = PurePosixPath(rel)
    if path.is_absolute() or "\\" in rel or ":" in rel or not path.parts or str(path) != rel:
        raise ValueError("Caminho inválido " + rel)
    target = BASE
    for piece in path.parts:
        if piece.startswith(".") or piece in ("", "..", "node_modules"):
            raise ValueError("Caminho reservado " + rel)
        target = target / piece
        if target.is_symlink():
            raise ValueError("Link recusado " + rel)
    if BASE not in target.resolve().parents:
        raise ValueError("Destino inválido " + rel)
    return target


def matches(path, record):
    return path.is_file() and path.stat().st_size == record["bytes"] and digest(path) == record["sha256"]


def missing(record):
    path = path_for(record["caminho"])
    if not path.exists():
        return True
    if not matches(path, record):
        raise ValueError(f"Versão diferente em {record['caminho']}. Preserve-a e restaure em um clone limpo.")
    return False


def verify_remote():
    view = subprocess.check_output(["gh","repo","view",REPO,"--json","visibility,nameWithOwner"],text=True)
    info = json.loads(view)
    if info["visibility"] != "PRIVATE" or info["nameWithOwner"] != REPO:
        raise ValueError("Confira a conta e a privacidade do repositório antes de continuar.")


def restore(asset, pending):
    name = path_for(asset["caminho"]).name
    with tempfile.TemporaryDirectory(dir=BASE,prefix=".restauro-") as work:
        work = Path(work)
        incoming = work / name
        print(f"Baixando {name} • {asset['bytes']/1e6:.1f} MB",flush=True)
        subprocess.run(["gh","release","download",INDEX["tag"],"--repo",REPO,
                        "--pattern",name,"--dir",str(work)],check=True)
        if not matches(incoming, asset):
            raise ValueError("Falha no SHA-256 de " + name)
        if "conteudo" not in asset:
            target = path_for(asset["caminho"])
            target.parent.mkdir(parents=True,exist_ok=True)
            os.link(incoming,target)
            return
        with ZipFile(incoming) as archive:
            names = [r["caminho"] for r in asset["conteudo"]]
            if sorted(archive.namelist()) != sorted(names):
                raise ValueError("Conteúdo inesperado em " + name)
            for record in pending:
                rel = record["caminho"]
                target = path_for(rel)
                if archive.getinfo(rel).file_size != record["bytes"]:
                    raise ValueError("Tamanho divergente em " + rel)
                item = work / "extraido"
                with archive.open(rel) as src, item.open("xb") as dst:
                    shutil.copyfileobj(src,dst)
                if not matches(item,record):
                    raise ValueError("Hash divergente em " + rel)
                target.parent.mkdir(parents=True,exist_ok=True)
                os.link(item,target)
                item.unlink()


def main():
    groups = sorted({a["grupo"] for a in ASSETS})
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("grupo",nargs="?",choices=["tudo",*groups])
    parser.add_argument("--verificar",action="store_true",help="Conferir sem baixar")
    args = parser.parse_args()
    if INDEX["repo"] != REPO or INDEX["tag"] != "acervo-v1":
        raise ValueError("Índice de outra edição.")
    if not args.grupo and not args.verificar:
        for group in groups:
            print(f"{group:12} {sum(a['bytes'] for a in ASSETS if a['grupo']==group)/1e6:8.1f} MB")
        print("Use o nome de um grupo ou tudo para restaurar. --verificar apenas confere os arquivos.")
        return
    selected = [a for a in ASSETS if args.grupo in (None,"tudo",a["grupo"])]
    tasks, seen = [],set()
    for asset in selected:
        pending = []
        for item in asset.get("conteudo",[asset]):
            if item["caminho"] in seen:
                raise ValueError("Caminho duplicado no índice")
            seen.add(item["caminho"])
            if missing(item):
                pending.append(item)
        if pending:
            tasks.append((asset,pending))
    if tasks and args.verificar:
        for asset,pending in tasks:
            print(asset["caminho"],"• ausentes",len(pending))
        return 1
    if tasks:
        verify_remote()
        for asset,pending in tasks:
            restore(asset,pending)
            if any(missing(r) for r in pending):
                raise ValueError("Restauração incompleta")
    print(f"OK • {len(seen)} arquivos conferidos por SHA-256. Downloads nesta execução • {len(tasks)}.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, OSError, KeyError, BadZipFile, subprocess.CalledProcessError) as err:
        print(f"Interrompido • {err}",file=sys.stderr)
        sys.exit(1)
