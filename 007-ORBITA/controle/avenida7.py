from pathlib import Path
exec(Path('../controle/nucleo.py').read_text().split("change('base.js'")[0])
change('percurso.js',[
 ('b=1740','b=2010'),
 ('[941,-28,-1.62,10,2],[958,-19,-1.4,12,4],[975,-11,0,11,-6],[994,1,1.1,7.6,-9],[1010,8,-1.35,3.46,-6],[1027,18,-.22,2.46,8],[1042,26,1.29,2.37,11],[1057,37,1,2.8,2],[1077,50,-1.63,3.43,-12],[1094,61,-.9,2.9,-9],[1110,73,1.03,2.07,8],[1127,88,.46,3.96,11]', '[941,-28,-1.62,8,2],[958,-19,-1.4,9.6,7],[975,-11,0,9.4,-2],[994,1,1.3,6.7,-11],[1010,8,-1.43,3.46,-8],[1027,18,-.67,1.82,10],[1043,27,1.27,.95,17],[1058,37,1.65,1.37,4],[1077,50,-1.29,2.45,-13],[1094,61,-1.24,3.84,-16],[1110,73,1.17,1.25,6],[1127,88,.45,3.77,14]')])
change('cidade.js',[
 ('(768,432,{colorSpace','(540,960,{colorSpace'),('42,16/9','42,W/H'),
 ('[0,','[0,') if False else ('(960,510,314,960,540,1130)','(540,893,317,540,960,1130)'),
 ('x=s*(5.86+.62*Math.sin(i*1.68+s))','x=s*(4.12+.48*Math.sin(i*1.68+s))'),
 ('y=3.23+1.22*Math.cos(i*1.51+s*.95)+(i%2?.53:-.53)','y=4.04+1.69*Math.cos(i*1.23+s*.86)+(s>0?.34:-.22)'),
 ('rig.rotation.y=-s*.31','rig.rotation.y=-s*.26'),
 ('k===0?3.5:3.05','k===0?3.56:3.13'),('b.rotation.y=.33*Math.sin(k*2.04+f*.079);b.rotation.x=-.22+.11*Math.cos(f*.076+k)','b.rotation.y=.36*Math.cos(k*2.04+f*.059);b.rotation.x=-.04+.19*Math.cos(f*.055+k)'),
 ('-.22+.09*Math.cos(.07*f),.55*Math.sin((f-1055)*.09),-.036*(f-1056)','-.04+.17*Math.cos(.07*f),.61*Math.sin((f-1056)*.072),-.031*(f-1056)'),
 ('logo.scale.setScalar(7.36)','logo.scale.setScalar(7.89)'),('4.12+10*ss(1070,1090,f)','4.87+10.6*ss(1072,1091,f)'),
 ('aura.scale.setScalar(13+4.2*surge)','aura.scale.setScalar(11.45+3.5*surge)'),
 ('(2.45+1.11*Math.sin(f*.095+2.431*i))','(2.29+1.08*Math.sin(f*.077+2.431*i))'),
 ('1.44+.72*Math.sin(f*.116+i*1.4)','1.15+.78*Math.sin(f*.097+i*1.4)'),
 ('Math.max(8.45,62-z)','Math.max(6.5,62-z)'),
 ('mix(11,12,link)','mix(8.5,10.5,link)'),
 ('mix(11.6+hero*3.1','mix(9.5+hero*1.6'),
 ('lens.position.copy(cam.position);','lens.projectionMatrix.copy(cam.projectionMatrix);lens.projectionMatrixInverse.copy(cam.projectionMatrixInverse);lens.position.copy(cam.position);'),
 ('vec3(.21,.59,1.),rnd)*(.038+.54*room)','vec3(.21,.59,1.),rnd)*(.043+.76*room)'),
 ('[998,1005,1016,1023,1034,1041,1046,1053,1060,1065,1077,1080,1088,1094,1100,1107,1111,1116]','[993,1001,1010,1016,1027,1034,1042,1049,1056,1061,1074,1077,1084,1089,1099,1104,1110,1116]')])
change('tubo.js',[('960,540,370,960,540,1135','540,960,356,540,960,1135'),('960+g.x*960,y0=540-g.y*540','540+g.x*540,y0=960-g.y*960'),
 ('(k%2?1:-1)*Math.PI/2+.56*Math.sin(k*1.7+.23)','(k%2?1:-1)*Math.PI/2+1.14*Math.sin(k*1.7+.23)'),('arc(a,3.17,z)','arc(a,2.92,z)'),
 ('cam.position.set(cx', '''// A câmera preserva os 18 mm na passagem. A abertura adicional nas bordas
   // permite mostrar a altura das fachadas e os emissores do piso.
   cam.zoom=.84-.087*ss(1002,1031,f)+.145*ss(1043,1067,f)-.102*ss(1069,1091,f)+.034*ss(1116,1144,f)
   cam.updateProjectionMatrix()
   cam.position.set(cx'''),
 ('2.29+2.12*(1-ss(992,1022,f))','3.38+1.16*(1-ss(992,1022,f))+.82*ss(1048,1070,f)'),
 ('(.28+.86*ss(1227,1296,f))','(.33+.92*ss(1227,1296,f))'),
 ('[[1140,18,-1,0],[1152,7.3,-.4,-.3],[1172,4.36,1.24,.49],[1198,3.47,-.46,.53],[1221,4.73,-1.43,-.17],[1247,3.64,.55,-.55],[1266,5.63,1.01,.45],[1284,8.35,.02,.07]','[[1140,18,-1,0],[1152,7.3,-.4,-.3],[1172,4.36,.87,1.26],[1198,3.22,-.3,.51],[1221,4.73,-.86,-1.01],[1247,3.53,.55,-.64],[1266,5.63,.97,.59],[1284,8.35,.02,.07]')])
change('relevo.js',[
 ('depth:.134,bevelSize:.003,bevelThickness:.01,bevelSegments:2','depth:.172,bevelSize:.0041,bevelThickness:.012,bevelSegments:3'),('0,-.067','0,-.086'),('smoothstep(.065,.077','smoothstep(.083,.097'),
 ('vec3 col=mix(side,face,bevel);','''// Esmalte sobre o perfil de metal. A gravação não desliza na superfície.
  vec2 surface=P.xy+.64*P.z;
  float cellSize=max(length(dFdx(surface)),length(dFdy(surface)));
  float air=1.-smoothstep(.001,.006,cellSize);
  float grain=(random(floor(surface*472.))-.5)*air;
  float ring=sin(718.*length(P.xy+vec2(.06,-.13)))*air;
  float seam=exp(-abs(P.z-.057)*354.)+.44*exp(-abs(P.z+.042)*420.);
  float travel=.64*sin(phase*.043+az*1.3);
  float rail=r.x+.41*r.y+.56*P.x+.21*P.y+travel;
  float box=exp(-pow(abs(rail-.47)*6.7,2.));
  float line=exp(-pow(abs(rail-.32)*59.,2.));
  float softbox=pow(max(0.,dot(r,normalize(vec3(.52,.54,.63)))),5.);
  float comb=abs(fract(P.z*192.)-.5);
  float hair=1.-smoothstep(.36,.49,comb);
  float lamella=.088*hair*(1.-smoothstep(.002,.006,fwidth(P.z)));
  vec3 frost=mix(vec3(.56,.81,1.),accent,.24);
  vec3 metal=side*.70+vec3(.034,.059,.133)*(.27+.98*light)+.167*frost*seam;
  metal+=warm*(lamella+.27*box)+.43*vec3(.69,.86,1.)*pow(max(0.,dot(r,normalize(vec3(-.41,.84,.46)))),16.);
  face*=.93+.17*P.y+.11*grain+.035*ring;
  float enamelGuide=exp(-abs(P.z-.093)*590.);
  face+=frost*(.105*box+.041*line+.09*softbox+.029*grain);
  vec3 col=mix(metal,face,bevel)+enamelGuide*frost*.16;
  col+=.15*warm*(1.-bevel)*smoothstep(.5,.9,-r.y);
  '''),
 ('u.cells.value=hero?36:23','u.cells.value=hero?38:29')])
change('../controle/contagem.cjs',[('480,270','270,480'),('width=480;buf.height=270','width=270;buf.height=480'),('f=1019','f=989')])
