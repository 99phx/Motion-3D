from pathlib import Path
def change(name,items):
 p=Path(name);s=p.read_text()
 for a,b in items:
  assert a in s,(name,a)
  s=s.replace(a,b)
 p.write_text(s)
p=Path('filme.js')
s="import {edit,at} from './ritmo.js'\n"+p.read_text()
s=s.replace('const local=tempo(f)','const local=tempo(edit(f))').replace('u=tempo(sample)','u=tempo(edit(sample))').replace('stop(i);el(\'nav\')','stop(at(i));el(\'nav\')').replace('fast?5:3','fast||f<180||f>237&&f<439?5:3')
p.write_text(s)
change('index.html',[('Órbita','Pulso'),('Labs-Orbita.mp4','Labs-Pulso.mp4')])
change('render.cjs',[("Math.max(...list)<710","Math.max(...list)<608")])
change('exportar.sh',[('Orbita','Pulso'),('Órbita','Pulso'),('0-539','0-434'),('540-709','435-607'),('710-937','608-862'),('938-1559','863-1559')])
p=Path('grafico.js')
s=p.read_text();s=s[:s.index('const rows=')]+'''const rows=[1160,1118,1036,1075,1035,995,1014,928,975,993,917,864,904,875,806,833,899,850,871,808]
const interval=(451-231)/19
'''+s[s.index('function candle'):]
s=s.replace('i*7.4','i*interval').replace('i*29.2','i*(29.2*29/19)').replace('i===29','i===19').replace('ix===29','ix===19').replace('candle(29','candle(19').replace('length:30','length:20').replace('i<30','i<20').replace('/7.4,0,29','/interval,0,19')
s=s.replace('f-465','f-459').replace('ss(467,504,f)*421','ss(458,504,f)*421').replace('f-231-i*interval','f-231-i*interval').replace('bounce(time,.366,.133)','bounce(time,.265,.104)')
s=s.replace('1.68,-56,-17,3','1.72,-49,-17,2').replace('2.88,-56,-24,-12','2.67,-52,-22,-9').replace('3.43,-46,-31,-25','3.18,-48,-25,-15').replace('3.65,-48,-30,-24','3.43,-49,-26,-17').replace('4.07,-54,-28,-19','3.79,-52,-26,-18').replace('4.39,-57,-22,-14','3.83,-53,-26,-18').replace('3.6,-59,-19,-13','3.68,-51,-27,-17').replace('3.9,-48,-39,-16','3.72,-44,-32,-18').replace('4.76,-29,-45,-28','4.07,-31,-39,-22').replace('4.35,-21,-40,-24','4.21,-21,-37,-19')
p.write_text(s)
