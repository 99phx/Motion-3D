from pathlib import Path
exec(Path('../controle/nucleo.py').read_text().split("change('base.js'")[0])
p=Path('botao.js')
s="import {stream} from './pulso.js'\n"+p.read_text()
s=s.replace(' function update(real){',''' // Células em relevo surgem sobre o chanfro e acompanham a pressão.
 const photon=ctx(96,96)
 glow(photon,48,48,48,48,'#195cff',.45)
 glow(photon,48,48,27,27,'#5ae5ff',.75)
 rect(photon,40,40,16,16,1,'#ffffff')
 const sparks=new T.InstancedMesh(new T.PlaneGeometry(1,1),flat(0xffffff,{map:tex(photon),depthWrite:false,transparent:true,blending:T.AdditiveBlending}),123)
 sparks.frustumCulled=false;sparks.renderOrder=4;r.add(sparks)
 const run=new T.Object3D()
 function update(real){''')
s=s.replace('  c.globalAlpha=1-ss(950,953,f);','''  c.globalAlpha=1;stream(c,real)
  const wave=ss(809,864,real),after=ss(925,959,real),rp=wave===1,ts=rp?after:wave
  sparks.visible=ts>0&&ts<1
  if(sparks.visible){
   for(let j=0;j<123;j++){
    const a=rand(329+j),x=rand(j+1394)-.5
    const d=rp?(Math.abs(x-.158)-ts*.95):(x+.64-ts*1.29)
    const z=ss(-.02,.095,-d)*(1-ss(.11,.29,-d))
    let size=(.023+.058*a)*z
    run.position.set(x*.84,(j%2?-1:1)*(.035+.013*a+.039*z),.004+.034*a*z)
    run.rotation.z=.51*a+ts*1.41
    run.scale.set(size,size,1);run.updateMatrix();sparks.setMatrixAt(j,run.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true
  }
  c.globalAlpha=1-ss(950,953,f);''')
p.write_text(s)
change('cidade.js',[
 ('x=s*(4.12+.48*Math.sin(i*1.68+s))','x=s*(4.12+.48*Math.sin(i*1.68+s)+(k===11?1.43:k===10?.45:0))'),
 ('+(s>0?.34:-.22)','+(s>0?.34:-.22)-(k===11?2.02:k===10?.46:0)'),
 ('4.87+10.6','5.38+10.6'),
 ('const sky=ctx','const sky=ctx'),
 ('buildings(sc)','buildings(sc)')])
change('relevo.js',[('mix(metal,face,bevel)+enamelGuide*frost*.16','mix(metal,face,bevel)+enamelGuide*frost*.32'),
('face*=.93+.17*P.y+.11*grain+.035*ring;','''float gloss=pow(max(0.,1.-abs(P.x+.48*P.y+travel-.14)),5.);
  float grazing=exp(-pow(abs(P.x+.48*P.y+travel+.14)*21.,2.));
  float tint=1.-.13*cos(6.9*P.y+3.4*P.x-.9*az);
  face*=tint*(.916+.27*P.y+.118*grain+.05*ring);
  face+=vec3(.26,.55,.98)*.11*gloss+vec3(.74,.79,.95)*(.071*grazing+.057*gloss);
  ''' )])
