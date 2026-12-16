from pathlib import Path
import hashlib,json,zipfile,sys
aqui=Path(__file__).resolve().parents[1]
raiz=aqui.parents[1]
proj=raiz/'013-IA/Arco'
instalado=Path.home()/'.codex/plugins/cache/labs-local/motion-labs/1.0.1/skills/pulso'
def resumo(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def ler(arvore):
    return {str(p.relative_to(arvore)):resumo(p) for p in sorted(arvore.rglob('*')) if p.is_file() and p.name!='.DS_Store' and '__pycache__' not in p.parts}
cena=ler(proj/'cena')
atlas=ler(instalado/'assets/atlas')
ajustes=json.loads((proj/'contrato.json').read_text())
iguais={k:next(s for s in atlas if atlas[s]==v) for k,v in cena.items() if v in atlas.values()}
diferentes=[k for k in cena if k not in iguais]
usadoDeExemplo=set(iguais.values())&{'abertura.js','agentes.js','ativacao.js','filme.js','mapa.js','partida.js','mascote.js','direcao.js'}
reg={'pedido':ajustes['pedido'],'modo':ajustes['modo'],'modelo':ajustes['modelo'],'base':ajustes['base'],'mesmos_bytes_do_plugin':iguais,'diferem_do_plugin':diferentes,'modulos_de_cena_do_exemplo_iguais':sorted(usadoDeExemplo),'hashes':cena}
if len(sys.argv)>1:
    with zipfile.ZipFile(sys.argv[1]) as pacote:
        assert pacote.testzip()==None
        mapa={hashlib.sha256(pacote.read(n)).hexdigest() for n in pacote.namelist() if not n.endswith('/')}
        reg['arquivos_da_cena_ausentes_no_zip']=[s for s,h in cena.items() if h not in mapa]
        print('Ausentes do zip',reg['arquivos_da_cena_ausentes_no_zip'])
print('Idênticos ao pacote',list(iguais),'\nCódigo e conteúdo distintos',diferentes,'\nCenas do exemplo com código idêntico',sorted(usadoDeExemplo))
(aqui/'provas/origem.json').write_text(json.dumps(reg,indent=2,ensure_ascii=False)+'\n')
