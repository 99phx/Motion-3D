"""Reusa os pacotes H.264 da Pulso até F403 e a partir de F625. Consolida dois grupos."""
import av,subprocess as sp, hashlib
from pathlib import Path
old=Path('../008-PULSO')
src=old/'Labs-Pulso.mp4'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='21af9c395edaf6327fa8bc66272cddab9bfb3e2693da74c8c594b545ee6f1bb5'
dst=Path('Labs-Pulso-011.mp4')
assert not dst.exists()
tmp=Path('provas/nuvem.mp4')
if not tmp.exists():
 cmd=['ffmpeg','-v','error','-n','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-','-frames:v','221','-an','-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','13','-movflags','+faststart',str(tmp)]
 with sp.Popen(cmd,stdin=sp.PIPE)as proc:
  for i in range(404,625):
   f=(Path('provas/bruma3')if 423<=i<=452 else old/'provas/Labs-Pulso')/f'{i:04d}.jpg'
   proc.stdin.write(f.read_bytes())
  proc.stdin.close();assert proc.wait()==0
with av.open(str(src))as a,av.open(str(tmp))as b:
 s=a.streams.video[0];u=b.streams.video[0]
 assert s.time_base==u.time_base
 assert s.codec_context.extradata==u.codec_context.extradata,(s.codec_context.extradata.hex(),u.codec_context.extradata.hex())
 with av.open(str(dst),'w',options={'movflags':'+faststart'})as out:
  video=out.add_stream_from_template(s)
  out.metadata['title']='Labs · Pulso 011'
  out.metadata['comment']=a.metadata.get('comment','A320 Family / FlightGear')
  frames=b.demux(video=0)
  for i,p in enumerate(a.demux(video=0)):
   if p.dts is None:continue
   if 404<=i<625:
    p=next(frames);p.pts+=404*256;p.dts+=404*256
   assert p.dts==(i-2)*256
   p.stream=video;out.mux(p)
print(dst,dst.stat().st_size)
