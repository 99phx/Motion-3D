# Contornos reais das letras em unidades do projeto.
import json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
f=TTFont('inter-tight800.ttf')
s=f.getGlyphSet();data={}
for a in 'LabsUcrânia':
 k=f.getBestCmap()[ord(a)]
 p=SVGPathPen(s);s[k].draw(p)
 data[a]=[s[k].width,p.getCommands()]
open('letras.js','w').write('export const fontScale='+str(f['head'].unitsPerEm)+', contours='+json.dumps(data)+';')
