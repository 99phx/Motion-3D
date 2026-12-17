"""Auditoria local da cópia de distribuição e dos arquivos prioritários."""
import html,re,tempfile
import argparse, hashlib, json, subprocess, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / ".agents/skills/motion-labs"
PLUGIN = ROOT / "012-MOTION-LABS/catalogo/plugins/motion-labs/skills/pulso"
KIT = ROOT / "014-ULTIMATO"
def read(path):
    return json.loads(path.read_text(encoding="utf-8"))
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def need(condition,name):
    if not condition:
        raise ValueError(str(name))
def run(cmd):
    subprocess.run([sys.executable,"-B",*map(str,cmd)],cwd=ROOT,check=True)

def check():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--testes",action="store_true",help="Rodar os testes de movimento do projeto e do plugin")
    parser.add_argument("--midias",action="store_true",help="Validar também as mídias baixadas da release")
    args=parser.parse_args()
    for line in (KIT/"provas/publicacao.txt").read_text().splitlines():
        value,rel=line.split(maxsplit=1)
        need(sha(KIT/rel)==value,rel)
    skill_index=read(SKILL/"arquivos.json")
    with zipfile.ZipFile(KIT/"aula/Motion-Labs.zip") as publicado:
        need(publicado.testzip() is None, "Falha de integridade no ZIP do Ultimato")
        for name,signature in json.loads(publicado.read("motion-labs/arquivos.json")).items():
            need(hashlib.sha256(publicado.read("motion-labs/"+name)).hexdigest()==signature,name)
        for name in ["ATIVAR.html","ATIVAR.txt"]:
            need(publicado.read(name)==(KIT/"pacote"/name).read_bytes(),name)
    with zipfile.ZipFile(KIT/"aula/Motion-AD-Revolut.zip") as rev:
        need(rev.testzip() is None, "Falha de integridade no ZIP da Revolut")
        pasta=SKILL.parent/"motion-ad-revolut"
        need((pasta/"SKILL.md").is_file(),"Skill Revolut ausente")
        for arq in pasta.rglob("*"):
            if arq.is_file() and arq.name!=".DS_Store" and "__pycache__" not in arq.parts:
                need(rev.read(arq.relative_to(SKILL.parent).as_posix())==arq.read_bytes(),arq)
    with zipfile.ZipFile(ROOT/"012-MOTION-LABS/distribuicao/Motion-Labs.zip") as z:
        need(z.testzip() is None,"Falha de integridade da skill atual")
        for name,signature in skill_index.items():
            need(sha(SKILL/name)==signature,name)
        for name in [*skill_index,"arquivos.json"]:
            need(z.read("motion-labs/"+name)==(SKILL/name).read_bytes(),name)
        for name in ["ATIVAR.html","ATIVAR.txt"]:
            need(z.read(name)==(ROOT/"012-MOTION-LABS/distribuicao"/name).read_bytes(),name)
        ativacao=re.search(r'<textarea id="ativacao"[^>]*>(.*?)</textarea>',z.read("ATIVAR.html").decode(),re.S)
        need(ativacao and html.unescape(ativacao.group(1)).strip()==z.read("ATIVAR.txt").decode().strip(),"Ativação divergente")
        nomes={"ATIVAR.html","ATIVAR.txt","motion-labs/arquivos.json",*("motion-labs/"+n for n in skill_index)}
        need(len(nomes)==len(z.namelist()) and set(z.namelist())==nomes,"Objeto ausente ou extra no ZIP")
    adicionais=[n for n in skill_index if n.startswith(("assets/producao/","assets/atlas/"))]
    need(read(PLUGIN.parents[1]/".codex-plugin/plugin.json")["version"]=="1.1.0","Versão incorreta")
    for name in ["references/paleta.md","scripts/paleta.py","scripts/gesto.py","references/acabamento.md",*adicionais]:
        need((SKILL/name).read_bytes()==(PLUGIN/name).read_bytes(),name)
    print("OK • pacotes do Ultimato, Revolut, ativação, render e curvas da versão atual",flush=True)
    videos={e["caminho"]:e for e in read(ROOT/"acervo.json")["arquivos"]}
    for kit in (SKILL,PLUGIN):
        db=read(kit/"references/versoes.json")
        need(set(db)=={"008","009","010","011"},"Versões ausentes")
        for version,entry in db.items():
            need(entry["sha256"]==videos[entry["arquivo"]]["sha256"],entry["arquivo"])
            need(sha(kit/"assets/comparar"/(version+".mp4"))==entry["amostra"],version)
        for name in ["SKILL.md","references/movimentos.md","assets/atlas/curva.js","assets/atlas/movimento.js"]:
            need((kit/name).is_file(),name)
    print("OK • quatro versões nas duas instalações e no índice das matrizes",flush=True)
    for folder in ["008-PULSO","011-SOM"]:
        scene=ROOT/folder/"projeto"
        art=scene/"arte"
        covers=read(art/"thumbs/catalogo.json")
        need(len(covers)==50 and len(list((art/"marcas").glob("*.svg")))==18,folder)
        for cover in covers:
            name=cover["arquivo"]
            need((art/"thumbs"/name).is_file() or (art/name).is_file(),name)
        for rel in ["modelo/jato.bin","lib/three.module.min.js","render.cjs","index.html"]:
            need((scene/rel).is_file(),rel)
    print("OK • 18 símbolos, 50 capas, modelo 3D e renderizadores de 008 e 011",flush=True)
    for index in range(250):
        image = ROOT / "001-ZAK/piloto/quadros" / f"{index:03d}.jpg"
        need(image.is_file() and image.stat().st_size > 0, image)
    for archive in ["001-ZAK/Kit-Motion-01.zip","002-NISTAL/Kit-Motion-02.zip","002-NISTAL/revisao03/Orla-03-editavel.zip"]:
        with zipfile.ZipFile(ROOT/archive) as kit:
            need(kit.testzip() is None, archive)
    print("OK • 250 quadros de comparação e três kits de estudo",flush=True)
    if args.testes:
        for kit in (SKILL,PLUGIN):
            run([kit/"scripts/labs.py","status"])
            run([kit/"scripts/testar.py"])
            testes=sorted((kit/"assets/atlas").glob("*.test.mjs"))
            need(len(testes)>=3,"Testes de movimento ausentes")
            subprocess.run(["node","--test",*map(str,testes)],check=True)
        with tempfile.TemporaryDirectory() as pasta:
            work=Path(pasta)
            with zipfile.ZipFile(ROOT/"012-MOTION-LABS/distribuicao/Motion-Labs.zip") as z:
                z.extractall(work/"pacote")
            instalar=work/"pacote/motion-labs/scripts/instalar.py"
            projeto=work/"projeto"
            projeto.mkdir()
            for i in range(2):
                run([instalar,"--projeto",projeto])
            anterior=work/"antigo/.agents/skills"
            with zipfile.ZipFile(KIT/"aula/Motion-Labs.zip") as z:
                z.extractall(anterior,[n for n in z.namelist() if n.startswith("motion-labs/")])
            run([instalar,"--projeto",work/"antigo","--atualizar"])
            need(sha(anterior/"motion-labs/SKILL.md")==sha(SKILL/"SKILL.md"),"Migração incompleta")
            need(len(list((work/"antigo").glob(".motion-labs-reserva-*/anterior/SKILL.md")))==1,"Backup ausente")
    if args.midias:
        run([ROOT/"ferramentas/restaurar.py","tudo","--verificar"])
    print("Integridade técnica conferida.")

if __name__=="__main__":
    try:
        check()
    except (OSError,ValueError,KeyError,zipfile.BadZipFile,subprocess.CalledProcessError) as error:
        print(f"Falha • {error}",file=sys.stderr)
        sys.exit(1)
