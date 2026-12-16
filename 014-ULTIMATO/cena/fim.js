import {T,W,H,group,lens,comp,ss,clamp,v,rand,TAU,D,ctx,tex,mix,sun,glow,spline} from './base.js'
import {bot,party} from './mascote.js'
import {galaxy,orbit} from './cosmos.js'
import {signature} from './assinatura.js'
// A abertura do cilindro é uma reflexão viva no hemisfério de trás do mascote.
// O raio de tela é convertido para distância pela tangente da esfera.
const pull=spline([[1540,5100,540,960],[1560,3110,540,960],[1581,1820,540,960],[1595,951,543,957],[1607,573,534,947],[1619,461,525,938],[1638,326,511,947],[1657,225,526,963],[1671,197,556,981],[1690,279,572,978],[1706,314,544,941],[1722,234,501,921],[1742,195,490,884],[1765,267,559,910],[1780,421,577,976],[1791,385,549,974],[1806,210,508,837],[1820,147,530,633],[1833,134,550,592],[1853,155,544,704],[1876,128,515,666],[1905,143,553,664],[1945,141,554,635],[1972,136,532,681],[2018,147,549,648]])
const spin=spline([[1550,-180,0,0],[1602,-180,0,0],[1617,-175,2,-2],[1636,-103,14,11],[1649,-9,-12,-11],[1656,16,-7,-14],[1666,-6,11,6],[1681,-12,3,15],[1701,9,-5,-5],[1725,3,8,-8],[1742,8,4,-12],[1755,-16,3,13],[1777,-38,10,14],[1790,27,-8,-18],[1806,21,-31,-8],[1820,-11,15,9],[1845,9,15,14],[1872,-7,-3,-4],[1908,8,6,4],[1933,-3,6,-8],[1962,-11,-8,-3],[2010,8,7,8]])
function reflection(hero){
 const src=ctx(W,H),movie=tex(src,false),m=hero.body.children[0].material
 const ref={memory:{value:movie},shellRadius:{value:1},clock:{value:1560}}
 Object.assign(m.uniforms,ref)
 m.fragmentShader='uniform sampler2D memory;uniform float shellRadius,clock;\n'+m.fragmentShader.replace('gl_FragColor=vec4(rgb,1.);',`
  // A projeção do túnel acompanha a curvatura do vidro.
  float wake=smoothstep(1560.,1611.,clock);
  if(clock<1654. && P.z<.02){
    vec2 flatUV=(gl_FragCoord.xy-vec2(540.,960.))/vec2(1080.,1920.);
    vec2 bent=flatUV*max(1.,996./shellRadius);
    vec2 ll=vec2(-P.x,P.y)*vec2(.985,.554);
    float turn=smoothstep(1597.,1621.,clock);
    vec2 q=mix(bent,ll,turn);
    q*=1.+.46*wake*dot(q,q);
    float border=1.-smoothstep(.367,.521,max(abs(q.x),abs(q.y)));
    float cap=1.-smoothstep(.67,.976,length(P.xy));
    vec3 film=texture2D(memory,clamp(q+.5,.0,1.)).rgb;
    float amount=mix(1.,cap*border,wake)*(1.-smoothstep(1632.,1654.,clock));
    rgb=mix(rgb,film*(1.+.46*wake)+wake*(.25*rgb+vec3(.0,.008,.065)),amount);
    float radius=length(P.xy);
    rgb+=vec3(.038,.28,.93)*exp(-abs(radius-.816)*71.)*wake*(1.-smoothstep(1613.,1634.,clock));
  }
  float belt=exp(-abs(r.y+.117*r.x-.132)*55.)+.23*exp(-abs(r.y+.117*r.x-.19)*14.);
  rgb+=wake*(vec3(.015,.22,.99)*belt*.37*max(.0,n.x*n.x-.18)+vec3(.047,.33,.84)*pow(1.-V,4.)*.64);
  gl_FragColor=vec4(rgb,1.);`)
 return (frame,f,r)=>{
   if(frame&&f<1654){src.drawImage(frame,0,0);movie.needsUpdate=true}
   ref.shellRadius.value=r;ref.clock.value=f
 }
}
const trail=spline([[1698,821,1135,138,-1.1],[1726,794,916,189,.62],[1744,796,731,273,.35],[1754,509,547,338,.15],[1768,105,843,463,-.76],[1781,384,1036,1001,-.52],[1790,664,1071,1494,.12],[1797,1136,947,1088,.5],[1804,1533,547,653,1.26],[1815,1253,317,287,1.52],[1826,881,522,145,.72],[1845,681,767,100,.26],[1860,520,784,73,-.47],[1888,316,620,63,-1.12],[1960,537,668,46,-1.99]])
export async function build(rd){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,.01,260),fl=lens(cam,37)
 const planet=group(sc),hero=bot(planet),mirror=reflection(hero)
 hero.o.scale.setScalar(2)
 const sky=galaxy(sc),{disk,move}=orbit(planet)
 const satellites=Array.from({length:6},(_,i)=>bot(sc,i+1,true))
 const brand=signature(sc,fl)
 sc.add(new T.HemisphereLight(0xe5faff,0x251be8,1.34))
 sun(sc,0x96ebff,4.3,-6,8,-4);sun(sc,0x55a6ff,3.2,-1,3,6)
 function cast(f,s){
  const x=trail(f),[px,py,size,angle]=x,d=fl/size,depth=Math.hypot(.47,d)
  return v((px-540)*depth/fl,(960-py)*depth/fl,s-depth)
 }
 return (c,f,scene)=>{
   const [raio,x,y0]=pull(f),r=raio*.747,y=y0+158,[turn,nod,roll]=spin(f),rot=ss(1612,1647,f)
   const dist=Math.hypot(1,fl/r)
   cam.position.set(0,0,dist);cam.updateMatrixWorld()
   planet.position.set((x-540)*dist/fl,(960-y)*dist/fl,0)
   sky(f,cam);move(f)
   disk.visible=f>1583
   planet.updateMatrixWorld(true)
   const wink=(ss(1665,1671,f)-ss(1677,1684,f))+(ss(1913,1920,f)-ss(1926,1935,f))
   hero.o.rotation.set(nod*D,turn*D,roll*D,'ZXY');hero.wink(Math.max(0,f-1632),wink)
   hero.body.position.multiplyScalar(rot);hero.body.scale.lerp(v(1,1,1),1-rot)
   for(let k of ['x','y','z'])hero.body.rotation[k]*=rot
   mirror(scene,f,r)
   const thrust=ss(1726,1758,f)+1.2*ss(1772,1827,f)
   for(let i=0;i<6;i++){
     const b=satellites[i],a=(i-3)*TAU/6-.034*(f-1722)+.23-thrust
     const rad=1.87+.218*Math.sin(1.2*i+f*.032)
     const orbitPoint=disk.localToWorld(v(rad*Math.cos(a),rad*Math.sin(a),.267-.539*ss(1756,1796,f)+.059*Math.sin(i*2+f*.057)))
     b.o.position.copy(orbitPoint)
     b.o.rotation.set(-.16*Math.sin(a),-.23*Math.cos(a),.21*Math.sin(f*.071+i))
     const size=.39+.077*Math.cos(f*.082+i)
     b.o.scale.setScalar(size)
     if(i===3&&f>=1710&&f<=1884){
       const approach=ss(1710,1735,f)*(1-ss(1830,1884,f))
       b.o.position.lerp(cast(f,dist),approach)
       b.o.rotation.z=mix(b.o.rotation.z,trail(f)[3],approach)
       b.o.scale.setScalar(mix(size,1,approach))
     }
     b.o.visible=f>1586&&b.o.position.z<dist-.25
     b.wink(f-1560,i===3?ss(1744,1751,f)-ss(1754,1762,f):0)
   }
   brand(f,dist,trail)
   const nearStar=dist-satellites[3].o.position.z-.364
   const track=ss(1721,1745,f)*(1-ss(1794,1806,f))
   const front=Math.max(.12,mix(dist-.93,nearStar,track))
   const chapter=ss(1802,1833,f)
   const focus=mix(front,fl/270-.12,chapter)
   const lensPower=ss(1588,1630,f)
   comp(c,rd,sc,cam,{focus,aperture:mix(9.6+4*track,4.3,chapter)*lensPower,max:mix(6.7+3.8*track,4.2,chapter),clear:mix(.132,.22,chapter),ao:.49*lensPower,speed:.011*ss(1589,1614,f)*(1-ss(1650,1677,f))+.039*track})
   if(window.profundo)return
   brand.fx(c,f,cam)
 }
}
