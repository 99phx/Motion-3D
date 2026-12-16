import {T,V,d,spline,soft,ease,gauss,mix,uniform,geoVS,front,studio,shader,objeto,plano3d,textura} from './base.js'

// O ponto de apoio é a extremidade esquerda do bico. Todas as posições estão em pontos do visor.
const eventos=[[7.748,248.5,412],[13.69,153.5,412],[14.624,62,449],[15.495,116,410],[16.57,201,438],[17,201,645],[17.41,201,645],[18.273,241,748]]
const mapa=spline([
 [7.012,714,1290,53,-27,1.48],[7.254,486,620,39,-17,1.34],[7.407,342,469,34,-13,1.16],
 [7.562,268,446,26,-1,1.05],[7.733,248,412,21,6,1.02],[7.847,275,433,26,-2,.99],
 [7.978,359,543,35,-18,.86],[8.163,662,804,52,-24,.68]
])
const conta=spline([
 [12.95,655,1332,48,-15,1.49],[13.17,431,806,35,-16,1.31],[13.354,298,535,33,-8,1.18],
 [13.507,190,434,24,3,1.06],[13.692,153.5,412,18,8,1.02],[13.854,205,501,24,-8,1.05],
 [14.052,208,517,28,-10,1.13],[14.294,129,496,25,1,1.17],[14.481,79,471,19,11,1.03],
 [14.623,61.8,449,16,7,1.02],[14.81,98,499,23,-6,1.12],[15.063,171,485,29,-3,1.16],
 [15.353,143,438,20,11,1.11],[15.495,116,410,16,9,1.04],[15.655,142,445,19,-6,1.12],
 [15.97,262,514,31,-12,1.21],[16.282,245,455,22,6,1.19],[16.57,201,438,16,5,1.1],
 [16.731,262,564,29,-13,1.21],[16.866,235,639,16,-7,1.16],[17.,201,645,15,4,1.09],
 [17.201,228,664,22,12,1.12],[17.417,201,645,18,6,1.15],[17.57,238,679,25,-4,1.22],
 [17.846,314,723,31,-11,1.32],[18.07,269,762,23,6,1.26],[18.274,241,748,18,11,1.20],
 [18.439,310,813,20,-5,1.11],[18.643,639,1084,49,-15,.98],[18.92,1143,1492,77,-27,.75]
])
function modelo(){
  // Haste e os dois ombros são uma só peça. Os cantos são arcos tangentes às faces vizinhas.
  const pts=[[0,0,.171],[.883,-.617,.122],[.507,-.663,.045],[.706,-1.09,.084],[.488,-1.191,.086],[.291,-.766,.051],[0,-1.035,.138]]
  const s=new T.Shape()
  for(let i=0;i<pts.length;i++){
    const [x,y,r]=pts[i],a=pts[(i+6)%7],b=pts[(i+1)%7]
    const point=p=>{const k=r/Math.hypot(p[0]-x,p[1]-y);return [mix(x,p[0],k),mix(y,p[1],k)]}
    if(i===0)s.moveTo(...point(a));else s.lineTo(...point(a))
    s.quadraticCurveTo(x,y,...point(b))
  }
  s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.104,curveSegments:15,bevelEnabled:true,bevelSize:.078,bevelThickness:.065,bevelSegments:9})
  // Continuidade das normais nas curvas do chanfro.
  const attr=g.getAttribute('position'),norm=g.getAttribute('normal'),cluster=new Map(),keys=[]
  for(let i=0;i<attr.count;i++){
    const p=V().fromBufferAttribute(attr,i)
    const k=p.toArray().map(a=>Math.round(a*10000)).join('_')
    keys.push(k);if(!cluster.has(k))cluster.set(k,V())
    cluster.get(k).add(V().fromBufferAttribute(norm,i))
  }
  for(let i=0;i<attr.count;i++){let n=cluster.get(keys[i]).normalize();norm.setXYZ(i,n.x,n.y,n.z)}
  // Máscara de sombra de contato. A textura nunca é usada para desenhar o ponteiro.
  const shade=textura((c,w,h)=>{
    c.translate(.5*w,.5*h);c.scale(w*.49,-h*.49);c.translate(-.42,.58)
    c.beginPath();for(const p of s.getPoints(14))c.lineTo(p.x,p.y);c.closePath()
    c.strokeStyle='white';c.fillStyle='white';c.lineJoin='round';c.lineWidth=.113
    c.fill();c.stroke()
  },512,512)
  return {g,shade}
}
const dados=`
uniform mat4 visor;
uniform sampler2D tela;
uniform float toque,altura,tempo;
vec3 ler(vec2 ponto){return texture2D(tela,clamp(vec2(.5)+ponto/vec2(2.,4.348),.003,.997)).rgb;}
`
const cristal=front+studio+dados+`
void main(){
  vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
  vec3 screenPoint=(visor*vec4(W,1.)).xyz;
  vec3 nd=normalize(mat3(visor)*n),vd=normalize(mat3(visor)*v);
  vec2 a=screenPoint.xy-(screenPoint.z-.001)*vd.xy/max(.23,vd.z);
  float f=abs(dot(n,v)),g=pow(1.-f,2.);
  vec2 lens=vec2(local.x-.36,local.y+.54);
  vec2 uv=a-nd.xy*.045-lens*.039;
  vec3 refracted=ler(uv)*.56+.11*(ler(uv+vec2(.014,0.))+ler(uv-vec2(.014,0.))+ler(uv+vec2(0.,.014))+ler(uv-vec2(0.,.014)));
  float top=sm(-1.02,-.13,local.y+.2*local.x);
  vec3 shell=mix(vec3(.019,.087,.586),vec3(.032,.527,.96),top);
  vec3 color=mix(shell,refracted*.81+.033,.425);
  float diagonal=local.y-.39*local.x;
  float band=diagonal+.426+.105*sin(tempo*4.3)+.053*toque;
  color+=vec3(.222,.375,.482)*ga(band,.121);
  color+=vec3(.132,.245,.327)*ga(band-.082,.027);
  color+=vec3(.123,.279,.408)*ga(diagonal+1.15,.159);
  float side=sm(.163,.117,local.z),rim=ga(local.z-.144,.012);
  vec3 internal=mix(vec3(.002,.03,.135),vec3(.02,.282,.638),top);
  color=mix(color,internal,side);
  color+=vec3(.785,.978,1.)*rim;
  color+=reflection(r,.052)*(.061+.251*side);
  color+=vec3(.599,.898,1.)*ga(local.z-.159,.0102)*.49;
  color+=vec3(.24,.599,1.)*pow(.5+.5*dot(n,normalize(vec3(-.74,.32,.55))),4.)*(1.-f);
  color+=vec3(.103,.176,.226)*toque*ga(length(local.xy),.378);
  color+=vec3(.103,.306,.648)*ga(local.z+.017,.023);
  color=mix(color,vec3(.012,.031,.172),sm(.39,.94,g)*.89);
  color*=1.-.38*ga(local.z-.089,.031);
  color+=vec3(.102,.321,.433)*ga(local.z-.115,.012);
  gl_FragColor=vec4(color,1.);
}`
const sombra=front+dados+`
uniform sampler2D matte;
void main(){
  vec2 p=(visor*vec4(W,1.)).xy;
  if(rect(p,vec2(1.,2.174),.274)>.0)discard;
  float a=0.;
  for(int i=0;i<20;i++){
    float j=float(i)+.5;
    vec2 d=vec2(cos(j*2.4),sin(j*2.4))*sqrt(j/20.);
    a+=texture2D(matte,vUv+d*(.063+.12*altura)).a*.05;
  }
  gl_FragColor=vec4(.003,.026,.121,a*(.31+.16*toque));
}`
const relevo=front+studio+`
uniform sampler2D icon;uniform float lift;
void main(){
  vec3 n=normalize(N),r=reflect(-normalize(V),n);
  vec3 c=texture2D(icon,.5+local.xy/64.).rgb;
  vec3 prism=mix(vec3(.044,.079,.268),vec3(.465,.638,.82),sm(-5.,5.,local.z))+.23*reflection(r,.043);
  prism+=ga(local.z+.91,1.8)*vec3(.212,.376,.565);
  c=mix(c,prism,sm(4.999,4.36,local.z)*sm(.023,.51,lift));
  c+=vec3(.762,.882,1.)*ga(local.z-4.12,.288)*.62*lift;
  gl_FragColor=vec4(c,1.);
}`
const sobTecla=front+`
uniform float lift;
void main(){
  float k=rect(local.xy-vec2(1.5,-4.),vec2(32.),15.3);
  float e=sm(15.,-8.,k);
  gl_FragColor=vec4(.014,.052,.176,lift*e*.715);
}`

export function guia(scene,phone){
  const grupo=new T.Group();scene.add(grupo)
  const {g,shade}=modelo()
  const visor=new T.Matrix4()
  const U=uniform({visor,tela:phone.view.texture,matte:shade,altura:0,toque:0,tempo:0})
  const objetoGuia=objeto(grupo,g,shader(geoVS,cristal,U)),penumbra=objeto(grupo,new T.PlaneGeometry(2.04,2.04),shader(geoVS,sombra,U,{transparent:true,depthWrite:false}))
  const badges=['maps','revolut'].map(id=>new T.Texture(phone.view.ic[id]))
  badges.forEach(k=>{k.anisotropy=8;k.needsUpdate=true})
  const K=uniform({lift:0,icon:badges[0]})
  const key=objeto(grupo,plano3d(64,64,15.55,10,3.58),shader(geoVS,relevo,K))
  const keyShade=objeto(grupo,new T.PlaneGeometry(108,108),shader(geoVS,sobTecla,K,{transparent:true,depthWrite:false}))
  const clean=()=>{grupo.visible=false}
  function update(t,z){
    const first=t<9
    grupo.visible=phone.phone.visible&&((t>7.012&&t<8.152)||(t>12.95&&t<18.92))
    if(!grupo.visible)return
    grupo.position.copy(phone.phone.position);grupo.quaternion.copy(phone.phone.quaternion)
    grupo.scale.setScalar(1/201)
    visor.copy(phone.phone.matrixWorld).invert()
    let [x,y,high,az,size]=(first?mapa:conta)(t)
    let pulse=0
    let nearest=10
    for(const [at,X,Y] of eventos){
      let delta=t-at,s=Math.abs(delta)
      if(s<nearest)nearest=s
      if(s>.224)continue
      let lock=1-ease(s,.008,at===7.748?.144:(at>=16.5&&at<17.5?.153:.198))
      x=mix(x,X,lock);y=mix(y,Y,lock)
      pulse+=gauss(delta,0.,delta<0?.063:.078)
    }
    const rosto=ease(t,14.26,14.544)*(1.-ease(t,14.685,14.931))
    x+=17.65*rosto;y-=3.42*rosto;size*=1.-.218*rosto
    const warm=first?soft(t,7.37,7.646):soft(t,13.31,13.571)
    const tap=first?gauss(z,12.265,.094):gauss(t,13.695,.072)
    const lift=warm*(first?1-soft(t,7.679,7.784):1-soft(t,13.619,13.738))
    key.visible=keyShade.visible=lift>.0001
    let extra=0
    if(key.visible){
      const k=first?0:1,sz=1-(first?.191:.18)*tap+.19*lift
      K.lift.value=lift;K.icon.value=badges[k]
      key.scale.set(sz,sz,Math.max(.014,lift))
      const center=first?248.5:153.5
      key.position.set(center-201,25+3.23*lift,.242+11.32*lift)
      key.rotation.set(-.147*lift,-.184*lift,.038*lift)
      keyShade.position.set(center-201,24,.207)
      keyShade.scale.set(sz,sz,1)
      extra=16.47*lift
    }
    const exit=first?1.:1.-ease(t,18.293,18.627)
    const elevation=.737*high*(1.-.974*pulse)+extra
    const sc=(.57+.43*exit)*size*43.5*(1.-.142*pulse+.046*gauss(nearest,.118,.058))
    const pointer=objetoGuia
    pointer.scale.setScalar(sc)
    pointer.rotation.set(d*(-14+7*pulse),d*(-6-6*pulse),az*d,'ZXY')
    // O hotspot usa a tangente do raio externo. A ponta só roça a base do
    // glifo ou do retrato, mantendo o número e os olhos visíveis no contato.
    const ler=soft(t,14.02,14.4)*(1.-soft(t,17.77,18.18))
    const tip=V(-.023-.099*ler,.009+.081*ler,-.061).multiplyScalar(sc).applyQuaternion(pointer.quaternion)
    pointer.position.set(x-201,437-y,.389+elevation).sub(tip)
    penumbra.rotation.z=az*d
    penumbra.scale.setScalar(sc*1.07)
    const dark=V(.42,-.58,0).multiplyScalar(sc).applyQuaternion(penumbra.quaternion)
    penumbra.position.set(pointer.position.x+.26*elevation+dark.x,pointer.position.y-.42*elevation+dark.y,.31)
    U.altura.value=Math.min(1.,elevation/36);U.toque.value=pulse;U.tempo.value=t
  }
  clean()
  return {update,clean}
}
