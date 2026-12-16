from pathlib import Path
exec(Path('../controle/nucleo.py').read_text().split("change('base.js'")[0])
change('agentes.js',[('rad=368*k','rad=365*Math.min(k,1.064)'),('140,','140,') if False else ('[130,807,668,208,-8,8,-11]','[130,737,785,204,-8,8,-10]'),('-.098*', '-.098*') if False else ('ss(117,136,f)','ss(114,135,f)'),('i===1&&f>=117','i===1&&f>=114'),('k*.17','k*.17') if False else ('ss(145,170,f)','ss(139,166,f)')])
change('ativacao.js',[('ss(222,242,f)','ss(220,233,f)'),('1-.12*release','1-.53*release')])
change('abertura.js',[('ss(222,242,f)','ss(227,241,f)'),('ss(227,245,f)','ss(229,245,f)'),('198)','114)')])
# Desprendimento progressivo da última vela na passagem pelas nuvens.
change('grafico.js',[('mid=1050-(open+close)/2','collapse=i===29?ss(508,538,f):0, shorten=collapse*(h-63),mid=1050-(open+close-shorten)/2'),('body.scale.set(w,h/34,w)','body.scale.set(w,(h-shorten)/34,w)'),('1050-(bot+top)/2,7);wick.scale.set(w,(bot-top)*w,w)','1050-(bot+top-shorten)/2,7);wick.scale.set(w,(bot-top-shorten)*w,w)'),('(-953+715*k)-w*.025','(-1140+949*k)-w*.025')])
change('mascote.js',[('if(accent>.5){','''// Faixa de luz quase tangente e microgrão no esmalte, presos à superfície.
  float satin=fract(dot(fract(floor((P.xy+.325*P.z)*354.)*vec2(.2464,.19538)),vec2(81.92,93.71)))-.5;
  rgb*=1.+satin*.044;
  float edgeGlow=shine(r,vec3(-.92,.38,-.49),49.);
  rgb+=vec3(.23,.54,1.)*(.094*edgeGlow+.18*strip(r.z+.667,.019,.023)*max(0.,r.x*.7-r.y*.34));
  if(accent>.5){''')])
change('filme.js',[('let n=q?(fast?3:1):1','let n=q?(fast?5:3):1'),('(id===4?.37:.38)','(id===4?.48:.57)')])
