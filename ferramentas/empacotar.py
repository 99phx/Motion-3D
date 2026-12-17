"""Recria o ZIP atual a partir de uma lista explícita. Os pacotes históricos ficam intactos."""
from hashlib import sha256
import json
from pathlib import Path
import zipfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT/".agents/skills/motion-labs"
PUB = ROOT/"012-MOTION-LABS/distribuicao"


def enviar(z, nome, dados):
    item = zipfile.ZipInfo(nome, (2026, 12, 17, 0, 0, 0))
    item.create_system = 3
    item.external_attr = 0o100644 << 16
    z.writestr(item, dados, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def main():
    inventario = SKILL/"arquivos.json"
    nomes = sorted(json.loads(inventario.read_text(encoding="utf-8")))
    arquivos = {}
    for nome in nomes:
        fonte = SKILL/nome
        if (not fonte.resolve().is_relative_to(SKILL) or fonte.is_symlink()
                or any(x.startswith(".") for x in nome.split("/"))
                or nome=="arquivos.json" or fonte.suffix not in
                {".md",".yaml",".py",".json",".js",".cjs",".mjs",".ttf",".txt",".html",".mp4"}
                and fonte.name!="LICENSE"):
            raise ValueError(nome)
        if fonte.suffix==".mp4" and nome not in {f"assets/comparar/{i:03d}.mp4" for i in range(8,12)}:
            raise ValueError(nome)
        arquivos[nome] = fonte.read_bytes()
    hashes = {nome:sha256(data).hexdigest() for nome,data in arquivos.items()}
    dados = (json.dumps(hashes,indent=2,ensure_ascii=False)+"\n").encode()
    with tempfile.TemporaryDirectory(dir=PUB) as temp:
        path = Path(temp)/"Motion-Labs.zip"
        with zipfile.ZipFile(path,"w") as z:
            for nome in ("ATIVAR.html","ATIVAR.txt"):
                enviar(z,nome,(PUB/nome).read_bytes())
            for nome,data in arquivos.items():
                enviar(z,"motion-labs/"+nome,data)
            enviar(z,"motion-labs/arquivos.json",dados)
        with zipfile.ZipFile(path) as z:
            if z.testzip() is not None:
                raise ValueError("Erro de CRC no novo pacote")
        inventario.write_bytes(dados)
        path.replace(PUB/path.name)
    print("Motion-Labs.zip",len(arquivos),"arquivos indexados",sha256((PUB/"Motion-Labs.zip").read_bytes()).hexdigest())


if __name__=="__main__":
    main()
