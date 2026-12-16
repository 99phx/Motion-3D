"""Validar a descoberta sem abrir uma conversa, carregar credenciais no log ou chamar um modelo."""
import json,subprocess,os,sys,select,time
from pathlib import Path
p=subprocess.Popen(['codex','app-server','--listen','stdio://'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,bufsize=1)
def send(req):p.stdin.write(json.dumps({'jsonrpc':'2.0',**req})+'\n');p.stdin.flush()
def ask(i,method,params):
 send(dict(id=i,method=method,params=params))
 end=time.monotonic()+22
 while time.monotonic()<end:
  if not select.select([p.stdout],[],[],1)[0]:continue
  raw=p.stdout.readline()
  if not raw:break
  obj=json.loads(raw)
  if obj.get('id')==i:
   if 'error'in obj:raise ValueError(str(obj['error'])[:300])
   return obj['result']
 raise RuntimeError('Sem resposta para '+method)
try:
 ask(1,'initialize',{'clientInfo':{'name':'labs_selftest','version':'1.0.0'},'capabilities':{'experimentalApi':True}})
 send(dict(method='initialized',params={}))
 docs=ask(2,'skills/list',{'cwds':[str(Path.cwd())],'forceReload':True})
 entry=docs['data'][0];rows=entry['skills']
 found=[{k:v for k,v in r.items()if k in ['name','scope','enabled','path','pluginId']}for r in rows if 'motion-labs'in str(r.get('path'))or 'motion-labs'in str(r.get('name'))]
 print(json.dumps(found,ensure_ascii=False,indent=1))
 for e in entry.get('errors',[]):
  if 'motion-labs' in str(e):print(str(e)[:240])
 if not found or not found[0].get('enabled',True):sys.exit(2)
finally:
 p.terminate()
 try:p.wait(timeout=2)
 except subprocess.TimeoutExpired:p.kill()
