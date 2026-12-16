import {T,mesh,group} from './base.js'
// Traça a silhueta renderizada do vetor, inclusive máscaras e contraformas.
// Os pontos discretos servem apenas para extrair os perfis da extrusão.
export function outline(canvas){
 const w=canvas.width,N=w+1,d=canvas.getContext('2d').getImageData(0,0,w,w).data
 const edges=new Map(),A=i=>d[4*i+3]>102
 function add(x,y){if(!edges.has(x))edges.set(x,[]);edges.get(x).push(y)}
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const k=i+j*w,a=i+j*N
  if(!A(k))continue
  if(j===0||!A(k-w))add(a,a+1)
  if(i===w-1||!A(k+1))add(a+1,a+1+N)
  if(j===w-1||!A(k+w))add(a+1+N,a+N)
  if(i===0||!A(k-1))add(a+N,a)
 }
 const rings=[]
 while(edges.size){
  let k=edges.keys().next().value,first=k,path=[]
  do{
    path.push(new T.Vector2(k%N,Math.floor(k/N)))
    let out=edges.get(k),p=out.pop()
    if(!out.length)edges.delete(k);k=p
  }while(first!==k)
  if(path.length<13)continue
  let q=[]
  for(let j=0;j<path.length;j+=3){
   let b=path[j].clone().multiplyScalar(2)
   for(let i of [-2,-1,1,2])b.add(path[(j+i+path.length)%path.length])
   b.multiplyScalar(1/6)
   q.push(new T.Vector2((b.x-w/2)/350,(w/2-b.y)/350))
  }
  if(q.length>3)rings.push(q)
 }
 let solids=rings.filter(r=>T.ShapeUtils.isClockWise(r)).map(r=>({s:new T.Shape(r),q:r,a:Math.abs(T.ShapeUtils.area(r))})).sort((a,b)=>a.a-b.a)
 function contains(q,p){let yes=false;for(let i=0,j=q.length-1;i<q.length;j=i++){
  let a=q[i],b=q[j]
  if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)yes=!yes
 }return yes}
 for(let h of rings.filter(r=>!T.ShapeUtils.isClockWise(r))){
  const out=solids.find(o=>contains(o.q,h[0]));if(out)out.s.holes.push(new T.Path(h))
 }
 if(!solids.length)throw Error('Símbolo sem contorno')
 let g=new T.ExtrudeGeometry(solids.map(o=>o.s),{depth:.172,bevelSize:.0041,bevelThickness:.012,bevelSegments:3,steps:1})
 g.translate(0,0,-.086);g.computeBoundingBox();return g
}
// A cor de destaque acompanha a frente de pixels. As marcas multicoloridas
// usam a própria textura SVG. A silhueta da Higgsfield recebe o lima do fundo.
export const tones={
 claude:0xff6231,chatgpt:0xc7eeff,gemini:0x46a0ff,lovable:0xff5188,
 minimax:0xff3a68,deepseek:0x4d6bfe,perplexity:0x22c2ca,n8n:0xea4b71,
 cursor:0xffffff,kling:0x7de8ff,higgsfield:0xd1fe17,runway:0xf8fbff,
 mistral:0xff8300,codex:0x536bff,'copilot-microsoft':0xffc837,
 qwen:0x295bff,notion:0xf7faff,make:0xd416f6
}
export function enamel(map){
 const ink=new T.Color(tones[map.name])
 const bb=map.solid.boundingBox
 const dark=['chatgpt','runway','kling','notion'].includes(map.name)
 const uniforms={emitMask:{value:0},eyeDepth:{value:null},ink:{value:map},accent:{value:ink},progress:{value:0},phase:{value:0},
  mono:{value:dark?1:map.name==='higgsfield'?2:map.name==='claude'?3:0},
  bounds:{value:new T.Vector2(bb.max.x-bb.min.x,bb.max.y-bb.min.y)},az:{value:0},cells:{value:32}}
 return new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec3 N,E,P;void main(){N=normalMatrix*normal;P=position;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);}`,
 fragmentShader:`
 varying vec3 N,E,P;uniform sampler2D ink,eyeDepth;uniform float emitMask;
 uniform vec3 accent;uniform vec2 bounds;
 uniform float phase,progress,mono,az,cells;
 float random(vec2 r){vec3 q=fract(r.xyx*vec3(.1013,.111,.1031));q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z);}
 void main(){
  vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);
  float rim=pow(1.-abs(dot(n,e)),2.4);
  vec4 paint=texture2D(ink,P.xy*.875+.5);
  vec3 original=paint.rgb;
  float black=1.-smoothstep(.01,.075,max(original.x,max(original.y,original.z)));
  if(mono==1.) original=vec3(.002,.003,.007);
  if(mono==2.) original=accent;
  if(mono==3.) original=mix(original,accent,.73);
  if(mono>1.)black=0.;
  // Projeção da altura no eixo vertical do ícone, compensando o giro em Z.
  float a=cos(az),b=sin(az);
  vec2 uv=vec2(a*P.x-b*P.y,b*P.x+a*P.y);
  float extent=max(.13,length(vec2(b,a)*bounds));
  vec2 co=uv*cells,id=floor(co),q=abs(fract(co)-.5);
  float seed=random(id+vec2(13.,4.));
  float noise=.58*random(vec2(id.x,3.))+.42*seed-.5;
  float y=(id.y+.5)/cells/extent+.5;
  float delta=progress*1.42-.21-y+.243*noise;
  float done=smoothstep(-.009,.016,delta);
  float band=1.-smoothstep(.015,.123,abs(delta));
  float grid=1.-smoothstep(.36,.49,max(q.x,q.y));
  float hot=band*grid*(.51+.49*sin(seed*83.+phase*.43));
  if(emitMask>.5){
    float sceneZ=texture2D(eyeDepth,gl_FragCoord.xy/vec2(432.,768.)).r;
    if(gl_FragCoord.z>sceneZ+.00004)discard;
    float beam=hot*1.5+band*.39;
    gl_FragColor=vec4(accent*beam+.044*band,1.);
    return;
  }
  vec3 white=vec3(.81,.902,1.);
  vec3 enamel=mix(white,original,done);
  vec3 warm=mix(vec3(.04,.23,.93),accent,done);
  float light=clamp(dot(n,normalize(vec3(-.57,.83,.92))),0.,1.);
  float bevel=smoothstep(.083,.097,abs(P.z));
  float strip=exp(-pow(abs(r.y+.44*r.x-.47)*13.,2.));
  float reflection=exp(-pow(abs(r.x-.23*r.y+.44)*8.,2.));
  float polish=.42+.41*light+.17*P.y+.06*sin(3.5*P.y-2.*P.x+1.6*r.y);
  vec3 face=enamel*(polish+.28*done);
  vec3 side=mix(vec3(.001,.018,.133),original*.32,done)+.085*warm+.136*warm*light;
  // Esmalte sobre o perfil de metal. A gravação não desliza na superfície.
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
  float gloss=pow(max(0.,1.-abs(P.x+.48*P.y+travel-.14)),5.);
  float grazing=exp(-pow(abs(P.x+.48*P.y+travel+.14)*21.,2.));
  float tint=1.-.13*cos(6.9*P.y+3.4*P.x-.9*az);
  face*=tint*(.916+.27*P.y+.118*grain+.05*ring);
  face+=vec3(.26,.55,.98)*.11*gloss+vec3(.74,.79,.95)*(.071*grazing+.057*gloss);
  
  float enamelGuide=exp(-abs(P.z-.093)*590.);
  face+=frost*(.105*box+.041*line+.09*softbox+.029*grain);
  vec3 col=mix(metal,face,bevel)+enamelGuide*frost*.32;
  col+=.15*warm*(1.-bevel)*smoothstep(.5,.9,-r.y);
  
  col+=mix(vec3(.57,.8,1.),accent,.5*done)*(.65*rim+.23*strip+.11*reflection)*(.95-.69*done*black);
  col+=vec3(.62,.82,1.)*done*black*(.66*(1.-bevel)+.85*rim+.04*strip);
  col+=warm*max(0.,1.-abs(P.z)*13.)*.28;
  col=mix(col,accent*.48+original*.16,band*.68);
  col+=accent*(.39*band+1.58*hot)+vec3(.84,.96,1.)*hot*hot*.96;
  col+=accent*pow(max(0.,1.-abs(delta)*3.25),4.)*.12;
  col=mix(col,vec3(.001,.029,.307),smoothstep(17.,54.,length(E)));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
}
export function charge(icon,f,start,finish,roll=0,hero=false){
 const obj=icon.isMesh?icon:icon.children[0],u=obj.material.uniforms
 const p=Math.max(0,Math.min(1,(f-start)/(finish-start)))
 u.phase.value=f;u.progress.value=p;u.az.value=icon.rotation.z-roll
 u.cells.value=hero?38:29
 return p
}
