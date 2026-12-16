import subprocess
from pathlib import Path
import shutil
before=Path('../008-PULSO/provas/Labs-Pulso')
now=Path('provas/Labs-Salto')
frames=[(now if i<608 else before)/('%04d.jpg'%i)for i in range(2010)]
assert all(f.stat().st_size>12000 for f in frames)
def encode(end,filename):
 cmd=['ffmpeg','-v','error','-n','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-','-frames:v',str(end),'-an','-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','13','-movflags','+faststart','-metadata','title=Labs • Salto','-metadata','comment=A320 Family / FlightGear. Adaptação do modelo e créditos no pacote do projeto. https://github.com/legoboyvdlp/A320-family',filename]
 with subprocess.Popen(cmd,stdin=subprocess.PIPE)as pipe:
  for p in frames[:end]:pipe.stdin.write(p.read_bytes())
  pipe.stdin.close()
  assert pipe.wait()==0
 print(filename,Path(filename).stat().st_size,flush=True)
encode(576,'Labs-Abertura.mp4')
encode(2010,'Labs-Salto.mp4')
shutil.copyfile('../008-PULSO/Labs-Final.mp4','Labs-Final.mp4')
