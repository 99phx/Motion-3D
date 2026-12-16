"""Examinar as distâncias do quadro central no JSON que acompanha a exportação."""
import json,sys
from pathlib import Path
a={q['f']:q for q in json.loads(Path(sys.argv[1]).read_text())}
def report(member,contact,end):
 v={f:a[f][member]['gap'] for f in range(contact-4,end+1)}
 print(member,v)
 assert all(v[f]>v[f+1] for f in range(contact-4,contact))
 assert max(v[f] for f in range(contact,end+1))<1e-8
report('tip',130,137)
report('chip',437,448)
print('Ponto de chegada da cor no quadro 437 em px',a[437]['cap'])
