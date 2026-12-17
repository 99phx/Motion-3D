#!/usr/bin/env python3
"""Preparar projetos independentes e manter a escolha do autor separada do último render."""
import argparse,os,sys,shutil,datetime,subprocess,json,re,importlib.util
from pathlib import Path
from fractions import Fraction
sys.dont_write_bytecode=True
from video import analisar,probe,sha
SKILL=Path(__file__).resolve().parents[1]
ATLAS=SKILL/'assets/atlas'
def ler(p):return json.loads(Path(p).read_text(encoding='utf8'))
BIBLIOTECA=('curva.js','movimento.js','fluidez.mjs','tempo-clean.mjs','qualidade.js','browser.cjs','render.cjs','package.json',
            'lib/three.module.min.js','lib/three.core.min.js','lib/RoundedBoxGeometry.js','lib/LICENSE')
PRODUCAO=SKILL/'assets/producao'
DB=ler(SKILL/'references/versoes.json')
def gravar(path,data):
 with Path(path).open('x',encoding='utf8')as handle:json.dump(data,handle,ensure_ascii=False,indent=2);handle.write('\n')
def tem(texto):
 t=texto.strip()
 if not t:raise ValueError('Informe o conteúdo do pedido ou da revisão')
 return t
def nome(s):
 if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]{0,63}',s):raise ValueError('Use um identificador curto sem caminhos')
 return s
def pasta(s):return Path(s).expanduser().resolve()
def raiz():
 places=[os.environ.get('LABS_ACERVO')]
 for place in places:
  if place and (Path(place)/DB['008']['arquivo']).is_file():return Path(place)
 return None
def atual(p):
 c=ler(p/'contrato.json')
 pool=[c['base']]if c['base']else[]
 for dec in sorted((p/'escolhas').glob('*.json')):
  d=ler(dec)
  pool=[v for v in pool if v['sha256']!=d['sha256']]
  if d['decisao']=='escolhida':pool.append({'arquivo':d['video'],'sha256':d['sha256'],'origem':dec.name})
 return pool[-1]if pool else None
def obter(s):
 if s in DB:
  root=raiz()
  if not root:raise ValueError('Acervo ausente. Informe LABS_ACERVO ou o próprio MP4. As amostras compactas servem para estudo.')
  p=root/DB[s]['arquivo']; expected=DB[s]['sha256']
 elif pasta(s).is_dir():
  now=atual(pasta(s))
  if not now:raise ValueError('O projeto ainda não tem uma escolha registrada. Indique a versão pedida.')
  p=pasta(now['arquivo']);expected=now['sha256']
 else:p=pasta(s);expected=None
 digest=sha(p)
 if expected and expected!=digest:raise ValueError('Hash da referência divergente. Confira a versão antes de editar.')
 key=next((k for k,v in DB.items() if digest in (v['sha256'],v.get('amostra'))),'indicada')
 return {'arquivo':str(p),'sha256':digest,'origem':key,'amostra':key in DB and digest==DB[key].get('amostra')}
def janela(s,n,retangulo=True):
 a=s.split(':')
 if len(a)not in ((2,6)if retangulo else (2,)):raise ValueError('Use início:fim ou início:fim:x:y:x2:y2')
 i,j=map(int,a[:2]);q=list(map(float,a[2:]))
 if not 0<=i<=j<n or q and not(0<=q[0]<q[2]<=1 and 0<=q[1]<q[3]<=1):raise ValueError('Janela fora da tela ou da duração')
 return [i,j]+q
def definir(a):
 p=pasta(a.destino)
 if p.exists():raise ValueError('Preserve o trabalho anterior e escolha outra pasta.')
 m=a.modelo
 c={'modo':a.acao,'pedido':tem(a.pedido),'modelo':m,'historico':[x for d in DB.values() for x in [d['sha256'],d['amostra']]],'base':None,'edicao':[],'pausas':[],'pontos':[]}
 src=None
 if a.acao=='refinar':
  d=obter(a.base);k=d['origem']
  if k in ('009','010')and not a.retoma_experiencia:raise ValueError('Essa experiência foi substituída. Use --retoma-experiencia apenas se o pedido atual escolher essa versão.')
  info=probe(d['arquivo'])
  c.update(base=d,formato=info,edicao=[janela(v,info['quadros'])for v in a.editar],audio=a.audio or 'manter')
  if k in DB:
   c['pontos']=[i for i in (0,29,43,84,95,103,143,163,167,193,276,360,409,434,435,451,500,837,895,1295,1560,1786,1874) if i<info['quadros']]
   if d['amostra']:
    print('Recorte de estudo',k,'• serve para comparar a abertura. A montagem integral requer o arquivo integral.')
    if a.copiar_cena:raise ValueError('Use a edição integral para copiar os editáveis.')
   elif a.copiar_cena:src=Path(d['arquivo']).parent/'projeto'
  elif a.copiar_cena:
   if not (a.cena and pasta(a.cena).is_dir()):raise ValueError('Indique --cena com os editáveis da referência fornecida.')
   src=pasta(a.cena)
  if a.cena:src=pasta(a.cena)
  if src and (src==p or src in p.parents or not src.is_dir()):raise ValueError('A cópia deve ficar fora da origem.')
 else:
  c['qualidade']={'perfil':'alta','movimento':'Revolut R4','msaa':4,'amostras':[5,7,12,15,16,20],'crf':13,'cor':'bt709'}
  c['audio']=a.audio or 'livre'
  if m=='atlas':
   if a.formato and a.formato!='1080:1920:60:480':raise ValueError('Atlas é vertical e tem 480 quadros a 60 fps. Para outro formato, use o modelo livre.')
   src=ATLAS;c.update(formato={'largura':1080,'altura':1920,'quadros':480,'fps':'60'},pontos=[0,29,43,76,112,143,163,167,202,239,262,291,314,373,403,418,449,474])
  elif a.formato:
   w,h,fps,n=a.formato.split(':')
   if min(int(w),int(h),Fraction(fps),int(n))<=0 or int(w)%2 or int(h)%2:raise ValueError('Use dimensões pares, quadros e cadência positivos')
   c.update(formato={'largura':int(w),'altura':int(h),'fps':str(Fraction(fps)),'quadros':int(n)})
  else:c['formato']={'largura':1920,'altura':1080,'fps':'60'}
 c['abertura_pulso']=a.preservar_abertura
 if a.preservar_abertura:
  c['pontos']=sorted(set(c['pontos']+[0,29,43,95,124,143,154,163]))
 for v in a.pausa:c['pausas'].append(janela(v,c.get('formato',{}).get('quadros',10**9),False))
 p.mkdir(parents=True)
 for n in ['ensaios','escolhas','saidas']:(p/n).mkdir()
 gravar(p/'contrato.json',c)
 if src:
  shutil.copytree(src,p/'cena',ignore=shutil.ignore_patterns('node_modules','__pycache__','.git','.env*','.DS_Store','*.tmp'),symlinks=True)
 elif a.acao=='novo':
  cena=p/'cena'
  cena.mkdir()
  (cena/'lib').mkdir()
  for n in BIBLIOTECA:shutil.copy2(ATLAS/n,cena/n)
  for n in ('index.html','filme.js','produto.js'):shutil.copy2(PRODUCAO/n,cena/n)
  fmt={'quadros':180,**c['formato']}
  (cena/'config.js').write_text('export default '+json.dumps(fmt,indent=2)+'\n',encoding='utf8')
  print('Cena de calibração. Crie a ação do seu anúncio em produto.js e ajuste a duração em config.js.')
 if a.acao=='novo':print('Cor alta • MSAA 4× • amostragem temporal por trecho • CRF 13 • Rec.709')
 print('Projeto',str(p),'• base',c['base']['origem']if c['base']else m)
def rodar(a):
 if a.acao=='status':
  root=raiz()
  print('Motion Labs 1.1.0 • Ultimato')
  for rel in ['references/movimentos.md','assets/atlas/movimento.js','assets/atlas/curva.js','assets/atlas/index.html','assets/atlas/arte/inter400.ttf','assets/atlas/lib/three.module.min.js','scripts/video.py','scripts/pulso.py']:
   if not (SKILL/rel).is_file():raise ValueError('Arquivo ausente: '+rel)
  for k,v in DB.items():
   if sha(SKILL/'assets/comparar'/(k+'.mp4'))!=v['amostra']:raise ValueError('Amostra incorreta: '+k)
  print('Kit completo • quatro prévias conferidas • os filmes integrais são opcionais')
  if root:print('Acervo adicional fornecido:',root)
  for path in [*(ATLAS/n for n in BIBLIOTECA),*(PRODUCAO/n for n in ('index.html','filme.js','produto.js')),SKILL/'references/acabamento.md']:
   if not path.is_file():raise ValueError('Arquivo ausente: '+str(path))
  print('Novos anúncios • perfil alto • movimento Revolut R4 • livre 1920×1080 a 60 fps por padrão')
  print('Confira o primeiro quadro, navegador e encoder no projeto com node cena/render.cjs --verificar')
  print('Kit',SKILL)
  print('Ferramentas',{x:bool(shutil.which(x))for x in ['node','ffmpeg','ffprobe']}, {x:bool(importlib.util.find_spec(x))for x in ['numpy','cv2']})
  return 0
 if a.acao in ('novo','refinar'):definir(a);return 0
 p=pasta(a.pasta);contract=p/'contrato.json';c=ler(contract)
 if a.acao=='base':
  print(json.dumps(atual(p),ensure_ascii=False));return 0
 id=nome(a.id);out=p/'ensaios'/id;log=out/'resultado.json'
 if a.acao=='avaliar':
  if out.exists():raise ValueError('ID de ensaio já utilizado. Use outro.')
  arq=pasta(a.video)
  if not arq.is_file():raise ValueError('MP4 não encontrado')
  out.mkdir()
  r=analisar(c,arq,out)
  r.update(contrato=sha(contract),id=id)
  gravar(log,r)
  print(json.dumps({k:r[k]for k in ['tecnica','falhas','rever','fora_total','maior_desvio','congelamentos','estetica']},ensure_ascii=False)[:900]);print(out)
  return 2 if r['falhas']else 0
 r=ler(log)
 if sha(contract)!=r['contrato'] or sha(r['video'])!=r['sha256']:raise ValueError('Contrato ou render mudou desde o ensaio. Reavalie com ID novo.')
 if c['base']and sha(c['base']['arquivo'])!=c['base']['sha256']:raise ValueError('A referência foi modificada.')
 review=out/'revisao.json'
 if a.acao=='revisar':
  if r['falhas']:raise ValueError('Há falhas técnicas. Preserve esta tentativa e corrija em outra.')
  if r['formato']['audio']and not a.escuta:raise ValueError('Registre a escuta do arquivo ou mantenha a revisão pendente.')
  gravar(review,{'sha256':r['sha256'],'relatorio':sha(log),'passagem':tem(a.passagem),'foco':tem(a.foco),'fecho':tem(a.fecho),'escuta':tem(a.escuta)if a.escuta else 'mudo','parecer':a.parecer,'autor':'pendente'})
  print('Parecer técnico e visual registrado. Escolha do autor separada.');return 0
 if a.acao=='registrar':
  # Só a fala do autor altera o histórico. O registro jamais edita o filme.
  rec={'decisao':a.decisao,'fala':tem(a.fala),'id':id,'video':r['video'],'sha256':r['sha256'],'tecnica':r['tecnica']}
  stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
  gravar(p/'escolhas'/(stamp+'-'+id+'.json'),rec)
  print('Decisão registrada',a.decisao,id);return 0
 if a.acao=='entregar':
  if (c['base']or{}).get('amostra'):raise ValueError('Amostra de estudo. Para entregar o filme, rode a revisão com o arquivo integral.')
  if c['edicao']and c['base']and r['sha256']==c['base']['sha256']:raise ValueError('O arquivo é a base intacta. Confira o pedido de alteração.')
  if r['falhas']or not review.is_file():raise ValueError('Correção ou revisão pendente. A prévia continua acessível no ensaio.')
  rev=ler(review)
  if rev['relatorio']!=sha(log)or rev['sha256']!=r['sha256']or rev['parecer']!='pronto':raise ValueError('Parecer incompatível ou pedido de correção.')
  decisions=[ler(j)for j in sorted((p/'escolhas').glob('*.json'))]
  if [d['decisao']for d in decisions if d['sha256']==r['sha256']][-1:]==['descartada']:raise ValueError('Versão descartada pelo autor.')
  dest=p/'saidas'/(id+Path(r['video']).suffix)
  with open(r['video'],'rb')as f,open(dest,'xb')as w:shutil.copyfileobj(f,w)
  if sha(dest)!=r['sha256']:raise ValueError('Erro de cópia')
  print(dest);return 0
def main():
 p=argparse.ArgumentParser(description=__doc__)
 sub=p.add_subparsers(dest='acao',required=True)
 sub.add_parser('status')
 for mode in ['novo','refinar']:
  q=sub.add_parser(mode);q.add_argument('destino');q.add_argument('--pedido',required=True)
  q.add_argument('--audio',choices=['manter','mudo','presente','livre']if mode=='refinar'else['mudo','presente','livre'])
  q.add_argument('--pausa',action='append',default=[]);q.add_argument('--preservar-abertura',action='store_true',help='Apenas para a abertura Pulso original em 60 fps')
  if mode=='novo':
   q.add_argument('--modelo',choices=['livre','atlas'],default='livre');q.add_argument('--formato',help='largura:altura:fps:quadros')
  else:
   q.set_defaults(modelo='revisao');q.add_argument('--base',required=True)
   q.add_argument('--editar',action='append',default=[]);q.add_argument('--copiar-cena',action='store_true')
   q.add_argument('--retoma-experiencia',action='store_true');q.add_argument('--cena')
 for mode in ['base','avaliar','revisar','registrar','entregar']:
  q=sub.add_parser(mode);q.add_argument('pasta')
  if mode!='base':q.add_argument('id')
  if mode=='avaliar':q.add_argument('video')
  if mode=='revisar':
   for k in ('passagem','foco','fecho'):q.add_argument('--'+k,required=True)
   q.add_argument('--escuta');q.add_argument('--parecer',required=True,choices=['pronto','corrigir'])
  if mode=='registrar':q.add_argument('decisao',choices=['escolhida','descartada']);q.add_argument('--fala',required=True)
 return rodar(p.parse_args())
if __name__=='__main__':
 try:sys.exit(main())
 except (KeyError,ValueError,ZeroDivisionError,OSError,ImportError,subprocess.CalledProcessError)as e:
  print('Revisar:',e,file=sys.stderr);sys.exit(1)
