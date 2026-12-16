from pathlib import Path
import csv,json,numpy as np
f=Path('analise')
rows=list(csv.DictReader((f/'velocidade.csv').open(encoding='utf-8-sig')))
cols=['p80_ref','p80_v02','p80_v03']
data=np.array([[float(r[k]) for k in cols] for r in rows if r['F']!='116' and all(r[k] for k in cols)])
error=np.abs(data[:,0:1]-data[:,1:])
a=np.loadtxt(f/'grafico-foco.csv',delimiter=',',skiprows=1)
summary={'comparacoes_validas':len(data),'limiar_px':.5,'trechos_lentos_quadro_contagem':(data<.5).sum(axis=0).tolist(),'ordem_contagem':cols,'mediana_erro_absoluto_orla02_e_orla03_px':np.median(error,axis=0).tolist(),'correlacao_y_foco_por_plano':[float(np.corrcoef(seg[:,2],seg[:,-1])[0,1])for seg in (a[:58],a[58:])]}
(f/'resumo.json').write_text(json.dumps(summary,indent=2)+'\n')
print(summary)
