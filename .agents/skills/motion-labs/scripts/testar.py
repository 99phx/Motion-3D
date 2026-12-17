"""Testes de regressão dos gestos, da revisão e do histórico. Só escreve em pasta temporária própria."""
import json,sys,tempfile,shutil,subprocess as sp
from pathlib import Path
sys.dont_write_bytecode=True
from pulso import PONTOS,detectar,testar
from video import sha
import cv2
root=Path(__file__).resolve().parent.parent
samples=root/'assets/comparar'
info=json.loads((root/'references/versoes.json').read_text())
def invoke(rc,*args):
 t=sp.run([sys.executable,str(root/'scripts/labs.py'),*map(str,args)],capture_output=True,text=True)
 if t.returncode!=rc:raise AssertionError((args,t.returncode,t.stdout[:500],t.stderr[:500]))
 return t.stdout + (t.stderr if rc else "")
def pose(p):
 c=cv2.VideoCapture(str(p));seq={}
 for i in range(164):
  ok,fr=c.read()
  if not ok:raise ValueError('Amostra interrompida')
  if i in PONTOS:seq[i]=detectar(fr)
 c.release()
 return testar(seq)
with tempfile.TemporaryDirectory(prefix='teste-pulso-')as name:
 temp=Path(name);src={}
 from gesto import medir
 p=temp/'produto'
 invoke(0,'novo',p,'--pedido','Anúncio de uma câmera')
 contrato=json.loads((p/'contrato.json').read_text())
 assert contrato['formato']=={'largura':1920,'altura':1080,'fps':'60'}
 assert contrato['qualidade']['perfil']=='alta' and contrato['qualidade']['crf']==13
 for arq in ['qualidade.js','fluidez.mjs','tempo-clean.mjs','produto.js','config.js','render.cjs','lib/LICENSE']:
  assert (p/'cena'/arq).is_file()
 invoke(1,'novo',p,'--pedido','Preservar')
 invoke(1,'novo',temp/'impar','--pedido','Formato inválido','--formato','721:1280:60:600')
 f=temp/'gesto.csv'
 f.write_text('quadro,ponta_x,ponta_y,alvo_x,alvo_y\n0,0,0,4,3\n1,4,3,4,3\n2,3,3,4,3\n4,9,8,4,3\n')
 r=medir(f)
 assert r['percurso_visivel_px']==6 and r['inversoes_x']==[2] and r['quadros_sem_ponto']==1
 assert r['maximo_a_direita_px']==5 and medir(f,(0,1))['distancia_final_ao_alvo_px']==0
 print('OK • perfil alto, projeto livre e análise de trajetória',flush=True)
 for k in info:
  dest=temp/('revisao-'+str(700+int(k))+'.mp4')
  shutil.copyfile(samples/(k+'.mp4'),dest);src[k]=dest
  assert sha(dest)==info[k]['amostra']
  misses=pose(dest)
  assert bool(misses)==(k in ('009','010')),(k,misses)
  print('Poses',k,len(misses),'alertas',flush=True)
  if k in ('009','010'):
   assert 'substituída' in invoke(1,'refinar',temp/('test-'+k),'--base',dest,'--pedido','Teste de detecção de cópia renomeada')
 p=temp/'estudo'
 invoke(0,'refinar',p,'--base',src['008'],'--editar','423:452','--pedido','Teste isolado da textura da névoa')
 contract=json.loads((p/'contrato.json').read_text())
 assert contract['base']['origem']=='008' and contract['base']['amostra'] and 84 in contract['pontos']
 for k in ('010','011'):
  invoke(2 if k=='010'else 0,'avaliar',p,'r'+k,src[k])
  report=json.loads((p/'ensaios'/('r'+k)/'resultado.json').read_text())
  print('Fora do trecho',k,report['fora_total'],flush=True)
  assert (report['fora_total']>300 if k=='010' else report['fora_total']==0)
  assert report['veredito_do_autor']=='pendente'
 assert 'Amostra' in invoke(1,'entregar',p,'r011')
 # Vídeos sintéticos de teste, sem uso como referência de gosto.
 def clip(filename,fil):
  sp.run(['ffmpeg','-v','error','-n','-f','lavfi','-i','testsrc2=size=270x480:rate=60:duration=0.6','-vf',fil,'-c:v','libx264','-crf','12',str(filename)],check=True)
 good=temp/'mov.mp4';bad=temp/'parada.mp4'
 clip(good,'null')
 clip(bad,'trim=end_frame=25,tpad=stop_mode=clone:stop=11')
 n=temp/'novo'
 invoke(0,'novo',n,'--pedido','Teste sintético','--formato','270:480:60:36')
 invoke(2,'avaliar',n,'parado',bad)
 assert json.loads((n/'ensaios/parado/resultado.json').read_text())['congelamentos']
 allowed=temp/'pausa-intencional'
 invoke(0,'novo',allowed,'--pedido','Pausa declarada','--formato','270:480:60:36','--pausa','24:35')
 invoke(0,'avaliar',allowed,'retencao',bad)
 invoke(0,'avaliar',n,'suave',good)
 assert invoke(0,'base',n).strip()=='null'
 assert 'pendente' in invoke(1,'entregar',n,'suave')
 invoke(1,'avaliar',n,'suave',good)
 # Simula decisões apenas em arquivos temporários de teste.
 invoke(0,'registrar',n,'suave','escolhida','--fala','TESTE SIMULADO A')
 assert json.loads(invoke(0,'base',n))['sha256']==sha(good)
 invoke(0,'registrar',n,'suave','descartada','--fala','TESTE SIMULADO B')
 assert invoke(0,'base',n).strip()=='null'
 shutil.copyfile(bad,good)
 assert 'mudou' in invoke(1,'entregar',n,'suave')
 print('OK • versões, geometria, recortes, escopo, travada, duplicação, histórico e troca do arquivo')
