#!/usr/bin/env python3
"""Mapas de edição e triagem local. Somente leitura de mídias. Requer Python 3.9+."""
import argparse
import csv
import json
import math
import re
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

TABELAS = {
    "cenas": "id inicio_q fim_q assunto fala palavra_q acao evidencia passagem som revisao autor",
    "efeitos": "id inicio_q fim_q gesto contato_q fontes arquivo origem alvo_provisorio_q",
    "musica": "id inicio_q fim_q trecho fonte funcao volume",
}
def salvar_csv(arquivo, nome, linhas):
    with arquivo.open("x", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=TABELAS[nome].split(), delimiter=";")
        w.writeheader()
        w.writerows(linhas)

def ler_csv(arquivo, nome):
    with arquivo.open(encoding="utf-8-sig", newline="") as f:
        tabela = csv.DictReader(f, delimiter=";")
        campos = set(TABELAS[nome].split()) - {"alvo_provisorio_q"}
        faltam = campos - set(tabela.fieldnames or [])
        if faltam:
            raise ValueError(f"{nome}.csv sem {', '.join(sorted(faltam))}")
        for n,row in enumerate(tabela,2):
            if None in row or any(v is None for v in row.values()):
                raise ValueError(f"{nome}.csv linha {n} com colunas desalinhadas")
            yield {k:v.strip() for k,v in row.items()}

def verificar_taxa(fps,n):
    fps = Fraction(str(fps))
    if fps <= 0 or not isinstance(n,int) or isinstance(n,bool) or n < 1:
        raise ValueError("Use fps positivo e número de quadros inteiro positivo.")
    return fps

def iniciar(pasta,fps,n):
    fps=verificar_taxa(fps,n)
    if pasta.exists():
        raise FileExistsError(f"{pasta} já existe. Escolha uma pasta nova para preservar o mapa.")
    pasta.mkdir(parents=True)
    (pasta/"projeto.json").write_text(json.dumps(
        {"fps":str(fps),"quadros":n,"corte":"","identidade":"","referencia":"","preservar":"","mudar":""},
        ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    for nome in TABELAS:
        linhas=[dict(id="C001",inicio_q=0,fim_q=n)] if nome=="cenas" else []
        salvar_csv(pasta/(nome+".csv"),nome,linhas)
    return {"projeto":str(pasta),"fps":str(fps),"quadros":n,"estado":"Rascunho. Desdobre a linha inicial em cenas."}

def executar(args):
    r=subprocess.run(args,capture_output=True,text=True,errors="replace")
    if r.returncode:
        raise ValueError(f"{args[0]} falhou. {r.stderr.strip()[-450:]}")
    return r

def arquivo(p):
    p=Path(p).expanduser().resolve()
    if not p.is_file():raise ValueError(f"Arquivo local não encontrado em {p}")
    return str(p)

def sondar(p):
    return json.loads(executar(["ffprobe","-v","error","-show_entries",
        "stream=codec_type,codec_name,width,height,sample_rate,start_time,duration,avg_frame_rate,r_frame_rate,nb_frames",
        "-of","json",arquivo(p)]).stdout)["streams"]

def silencio(p,limiar=-45,minimo=.30):
    if not (math.isfinite(minimo) and minimo>0 and -150<=limiar<0):
        raise ValueError("Confira o limiar em dBFS e a duração mínima em segundos.")
    cmd=["ffmpeg","-nostdin","-hide_banner","-nostats","-v","info","-i",arquivo(p),"-vn",
         "-map","0:a:0","-af",f"asetpts=PTS-STARTPTS,silencedetect=n={limiar}dB:d={minimo}","-f","null","-"]
    pausas=[]
    for fim,d in re.findall(r"silence_end:\s*([0-9.e+-]+)\s*\|\s*silence_duration:\s*([0-9.e+-]+)",executar(cmd).stderr):
        inicio=max(0.,float(fim)-float(d))
        pausas.append({"inicio_s":round(inicio,6),"fim_s":float(fim),"duracao_s":float(d),
                       "ouvir_desde_s":round(max(0,inicio-1.5),3)})
    return pausas

def validar_linhas(nome,linhas,n,fps,pasta,erros,avisos):
    fim=0
    ids=set()
    for j,row in enumerate(linhas,2):
        i=row["id"]
        ref=f"{nome}.csv linha {j} ({i})"
        if not i or i in ids:erros.append(f"{ref} ID ausente ou repetido")
        ids.add(i)
        try:
            a,b=int(row["inicio_q"]),int(row["fim_q"])
            if not 0<=a<b<=n:erros.append(f"{ref} intervalo fora da montagem [{a}, {b})")
            if nome=="cenas":
                if a!=fim:
                    tipo="lacuna" if a>fim else "sobreposição ou ordem incorreta"
                    erros.append(f"{ref} {tipo} entre {fim} e {a}")
                fim=b
                vazios=[k for k in ("assunto","acao","evidencia","passagem") if not row[k]]
                if vazios:avisos.append(f"{ref} completar {', '.join(vazios)}")
            for campo in ("palavra_q","contato_q","alvo_provisorio_q"):
                if row.get(campo) and not a<=int(row[campo])<b:
                    erros.append(f"{ref} {campo} fora do intervalo [{a}, {b})")
            if nome=="efeitos":
                if not row["contato_q"]:
                    if row.get("alvo_provisorio_q"):avisos.append(f"{ref} alvo provisório em {row['alvo_provisorio_q']}. Confirmar com a gravação.")
                    else:avisos.append(f"{ref} confirme o contato ouvindo o gesto")
                if not row["fontes"]:avisos.append(f"{ref} fonte do som ausente")
                if row["arquivo"] and not (pasta/row["arquivo"]).is_file():
                    erros.append(f"{ref} mídia local ausente {row['arquivo']}")
            if nome=="musica" and not row["fonte"]:
                avisos.append(f"{ref} informe a origem do trecho")
        except ValueError:
            erros.append(f"{ref} use números inteiros nos quadros")
    if nome=="cenas" and fim!=n:
        erros.append(f"Fim do mapa em {fim}, duração prevista de {n} quadros")
    if nome=="cenas" and not linhas:erros.append("Mapa de cenas vazio")

def conferir(pasta,video=None,voz=None,exigir_audio=False,decodificar=False):
    cfg=json.loads((pasta/"projeto.json").read_text(encoding="utf-8-sig"))
    n=cfg["quadros"]
    fps=verificar_taxa(cfg["fps"],n)
    dur=float(n/fps)
    tol=float(1/fps)+1e-6
    erros,avisos=[],[]
    r={"fps":str(fps),"quadros":n,"segundos":round(dur,6),"erros":erros,"revisar":avisos,
       "escopo":"A triagem não certifica clareza, sincronia perceptiva, autoria ou aprovação."}
    for nome in TABELAS:
        f=pasta/(nome+".csv")
        if not f.exists() and nome!="cenas":
            avisos.append(f"Mapa opcional ausente {nome}.csv")
            continue
        linhas=list(ler_csv(f,nome))
        r[nome]=len(linhas)
        validar_linhas(nome,linhas,n,fps,pasta,erros,avisos)
    def duracao(s,alvo,tolerancia):
        d=s.get("duration")
        if d in (None,"N/A"):avisos.append(f"Duração não disponível em {alvo}")
        elif abs(float(d)-dur)>tolerancia:erros.append(f"Duração divergente em {alvo}, {d} s para {dur:.6f} s")
    if (exigir_audio or decodificar) and not video:raise ValueError("Forneça --video para validar a exportação.")
    if video:
        streams=sondar(video)
        vs=[s for s in streams if s["codec_type"]=="video"]
        aud=[s for s in streams if s["codec_type"]=="audio"]
        if not vs:erros.append("Sem pista de vídeo")
        else:
            v=vs[0]
            r["imagem"]=v
            duracao(v,"vídeo",tol)
            if v.get("nb_frames","N/A")!="N/A":
                if int(v["nb_frames"])!=n:erros.append(f"Contagem de quadros divergente, arquivo com {v['nb_frames']}")
            else:avisos.append("Sem contagem declarada de quadros. Confira os tempos de apresentação.")
            taxa=v.get("avg_frame_rate")
            if taxa not in ("0/0",None,"N/A") and Fraction(taxa)!=fps:
                avisos.append(f"Taxa média {taxa} difere do mapa. Confira VFR e os tempos de apresentação.")
            if aud:
                a=aud[0]
                r["audio"]=a
                duracao(a,"áudio do filme",tol)
                if all(s.get("start_time") not in (None,"N/A") for s in (a,v)):
                    if abs(float(a["start_time"])-float(v["start_time"]))>tol:
                        erros.append("Áudio e vídeo começam com mais de um quadro de diferença")
                else:avisos.append("Origem das pistas não disponível no contêiner")
            elif exigir_audio:erros.append("Vídeo sem áudio. Esperava uma montagem sonorizada.")
        if decodificar:
            executar(["ffmpeg","-v","error","-xerror","-nostdin","-i",arquivo(video),
                      "-map","0:v:0?","-map","0:a:0?","-f","null","-"])
            r["decodificacao"]="concluída"
    if voz:
        s=next((s for s in sondar(voz) if s["codec_type"]=="audio"),None)
        if not s:raise ValueError("O arquivo indicado em --voz não tem pista de áudio")
        duracao(s,"voz isolada",1.1/float(s.get("sample_rate",48000)) if s["codec_name"].startswith("pcm_") else tol)
        r["pausas_para_ouvir"]=silencio(voz)
    r["estado"]="corrigir" if erros else "triagem concluída"
    return r

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest="acao",required=True)
    novo=sub.add_parser("iniciar",help="criar mapas sem sobrescrever arquivos")
    novo.add_argument("pasta",type=Path)
    novo.add_argument("--fps",required=True,help="taxa do render, por exemplo 50 ou 30000/1001")
    novo.add_argument("--quadros",dest="n",type=int,required=True)
    chk=sub.add_parser("conferir",help="verificar intervalos e mídias locais")
    chk.add_argument("pasta",type=Path)
    chk.add_argument("--video",type=Path)
    chk.add_argument("--voz",type=Path)
    chk.add_argument("--exigir-audio",action="store_true")
    chk.add_argument("--decodificar",action="store_true")
    pausas=sub.add_parser("pausas",help="localizar silêncios na voz isolada")
    pausas.add_argument("voz",type=Path)
    pausas.add_argument("--limiar",type=float,default=-45)
    pausas.add_argument("--minimo",type=float,default=.30)
    a=vars(p.parse_args())
    acao=a.pop("acao")
    try:
        if acao=="pausas":r={"pausas_para_ouvir":silencio(a["voz"],a["limiar"],a["minimo"])}
        elif acao=="iniciar":r=iniciar(**a)
        else:r=conferir(**a)
        print(json.dumps(r,ensure_ascii=False,indent=2))
        return 1 if r.get("erros") else 0
    except (OSError,ValueError,KeyError,TypeError,ZeroDivisionError) as exc:
        p.error(str(exc))
if __name__=="__main__":
    sys.exit(main())
