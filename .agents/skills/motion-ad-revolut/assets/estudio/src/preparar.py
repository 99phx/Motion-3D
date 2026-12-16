from pathlib import Path as P
import json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
alvo=P('filme/cena')
f=TTFont(str(alvo/'inter640.ttf'))
g=f.getGlyphSet();cmap=f.getBestCmap()
x=0;paths=[]
for letter in '€200':
 nm=cmap[ord(letter)];pen=SVGPathPen(g);g[nm].draw(TransformPen(pen,(1,0,0,-1,x,0)))
 paths.append(pen.getCommands());x+=g[nm].width-65
(alvo/'formas.js').write_text('export const letras='+json.dumps(paths)+'\n')
