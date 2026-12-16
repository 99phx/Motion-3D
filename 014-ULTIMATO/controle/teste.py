from pathlib import Path
import sys,os,subprocess as sp,tempfile,shutil,zipfile,json,hashlib
raiz=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='verificacao-motion-') as temp:
    home=Path(temp).resolve()
    proj=home/'Aluno 01'
    proj.mkdir()
    stage=home/'Downloads/Motion-Labs'
    stage.mkdir(parents=True)
    env=dict(os.environ,HOME=str(home),CODEX_HOME=str(home/'.codex'),PYTHONDONTWRITEBYTECODE='1',PYTHONIOENCODING='utf-8')
    (home/'.codex').mkdir()
    def roda(*args,esperado=0):
        res=sp.run(list(map(str,args)),cwd=proj,env=env,text=True,capture_output=True,timeout=68)
        print(res.stdout.rstrip(),flush=True)
        assert res.returncode==esperado, (res.stderr[:300],args)
        return res.stdout
    with zipfile.ZipFile(raiz/'aula/Motion-Labs.zip')as z:
        assert not z.testzip()
        z.extractall(stage)
    src=stage/'motion-labs'
    cmd=[sys.executable,src/'scripts/instalar.py','--projeto',proj]
    dst=proj/'.agents/skills/motion-labs'
    roda(*cmd)
    roda(*cmd)
    roda(sys.executable,dst/'scripts/labs.py','status')
    found=json.loads(roda(sys.executable,raiz.parent/'012-MOTION-LABS/estudio/descoberta.py'))
    assert any(v.get('name')=='motion-labs'and Path(v['path']).resolve()==dst/'SKILL.md' and v['enabled'] for v in found)
    roda(sys.executable,dst/'scripts/labs.py','novo','Piloto','--pedido','Transformar um lembrete em calendário','--formato','1080:1920:60:600')
    assert (proj/'Piloto/cena/curva.js').is_file()
    roda(sys.executable,dst/'scripts/labs.py','novo','Viagem','--modelo','atlas','--pedido','Ver o exemplo do mapa')
    assert (proj/'Viagem/cena/index.html').is_file()
    (dst/'SKILL.md').write_text('versão do estudante')
    roda(*cmd,esperado=1)
    assert (dst/'SKILL.md').read_text()=='versão do estudante'
    print('OK. Instalação, segunda execução, descoberta a frio, projeto livre, modelo Atlas, proteção de versão local.')
