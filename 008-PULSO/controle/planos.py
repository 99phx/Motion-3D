from pathlib import Path
import json
# Quadro inicial, capítulo, capas para o controle de foco e descrição do gesto.
items=[
 (0,'Saída do aro',[4,29,43],'O bot sai de um aro inclinado, amortece a queda e chama os agentes no rebote.'),
 (54,'Agentes de IA',[101,131],'A esfera ciano se afasta da órbita enquanto o telefone entra pela direita.'),
 (138,'Colisão no vidro',[144,158,163,166,176,193],'O bot ganha impulso e bate no vidro. O telefone recua e os pixels recompõem o rosto na tela.'),
 (200,'Ativação',[207,236],'Um pulso luminoso sai do sorriso e dispara a primeira vela.'),
 (258,'Giro do gráfico',[278,304,345],'A malha se expande com as velas. O fundo permanece quase preto.'),
 (354,'Disparo aos 6 s',[360,374,399],'A vela verde dispara aos 6 segundos. A lente abre para 11 mm na subida pelo céu.'),
 (540,'Avião',[576],'A última vela acompanha o voo em direção à asa.'),
 (596,'Impacto',[605,623],'A asa reage depois do contato. O clarão se espalha pela fuselagem.'),
 (683,'Janela',[727],'O reflexo do céu diminui com a aproximação e revela o passageiro.'),
 (736,'Passageiro',[748,782,798],'A reação à luz antecede a mudança de foco para a tela.'),
 (820,'Inscrever-se',[836,864,892],'Um rastro de pixels atravessa a superfície do botão antes da chegada da seta.'),
 (909,'Clique',[919,926,939],'A luz parte do ponto de contato. A confirmação fica legível e a face se abre por inteiro.'),
 (947,'Portal',[964,984,997],'As bordas do botão saem do campo. A avenida já está em movimento.'),
 (1004,'Avenida',[1024,1053,1095],'A câmera mergulha entre as estações. Os reflexos acompanham o giro de cada símbolo.'),
 (1119,'Marcas em relevo',[1155,1169,1182,1220],'O preenchimento luminoso percorre as marcas até revelar o acabamento do metal.'),
 (1252,'Entrada nos anéis',[1278,1295,1307],'A avenida e os anéis dividem o mesmo eixo de câmera.'),
 (1317,'Túnel',[1363,1409,1490,1544],'Nos monitores curvos, a varredura acompanha as capas enquanto os agentes passam pela lente.'),
 (1560,'Mudança de escala',[1575,1604,1627],'A câmera recua. A imagem do túnel acompanha a curvatura do vidro.'),
 (1645,'Órbita',[1666,1698,1735],'Os seis agentes voltam em órbita e o mascote reage com uma piscada.'),
 (1750,'Estrela',[1761,1786,1802],'O agente amarelo atravessa a objetiva e deixa uma trilha de partículas.'),
 (1811,'Pixel Glow',[1826,1849,1864],'A frente de luz transforma as partículas no relevo das letras.'),
 (1878,'Labs',[1920,1995],'O foco chega à assinatura. Os agentes continuam em movimento até o fim.')]
index=json.loads(Path('controle/de-para.json').read_text())
items=items[:6]+[(index[f],name,[index[x] for x in pics],note) for f,name,pics,note in items[6:]]
assert all(start<=min(pics) and max(pics)<(items[i+1][0]if i+1<len(items)else 2010) for i,(start,name,pics,note) in enumerate(items))
frames=[dict(nome=name,atual=f,base=f) for _,name,pics,_ in items for f in pics]
Path('controle/amostras.json').write_text(json.dumps(frames,indent=2,ensure_ascii=False))
Path('controle/planos.js').write_text('const chapters='+json.dumps(items,indent=1,ensure_ascii=False)+';\n')
print(len(items),'capítulos',len(frames),'amostras')
