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
 let g=new T.ExtrudeGeometry(solids.map(o=>o.s),{depth:.134,bevelSize:.003,bevelThickness:.01,bevelSegments:2,steps:1})
 g.translate(0,0,-.067);g.computeBoundingBox();return g
}
export function enamel(map){
 return new T.ShaderMaterial({uniforms:{ink:{value:map}},vertexShader:`
 varying vec3 N,E,P;void main(){N=normalMatrix*normal;P=position;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);}`,
 fragmentShader:`
 varying vec3 N,E,P;uniform sampler2D ink;
 void main(){
 vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);float rim=pow(1.-abs(dot(n,e)),2.);
 vec3 rgba=texture2D(ink,P.xy*.875+.5).rgb;
 float y=dot(rgba,vec3(.27,.62,.11));
 float diff=max(0.,dot(n,normalize(vec3(-.61,.78,.81))));
 float edge=smoothstep(.063,.078,abs(P.z));
 vec3 side=vec3(.002,.025,.24)+vec3(.025,.16,.71)*diff;
 vec3 milk=mix(vec3(.58,.8,1.),vec3(.014,.12,.62),clamp(y*.87,0.,1.));
 vec3 face=milk*(.48+.63*diff+.15*sin(6.*P.y-2.*P.x+1.5*r.y));
 vec3 col=mix(side,face,edge);
 col+=vec3(.35,.66,1.)*(.85*rim+.39*exp(-pow(abs(r.y+.45*r.x-.41)*10.,2.))+.21*exp(-pow(abs(r.x-.2*r.y+.48)*6.,2.)));
 col+=vec3(.25,.48,1.)*pow(max(0.,dot(r,normalize(vec3(-.4,.82,.27)))),16.);
 col=mix(col,vec3(.002,.024,.18),smoothstep(15.,55.,length(E)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
}
