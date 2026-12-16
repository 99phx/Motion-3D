import {T,v,mesh,mat,flat,oval,ss,mix,clamp,group,rand,TAU,spline,ctx,tex} from './base.js'

// Superfícies paramétricas. Os gestos só mudam as posições dos vértices.
// Isso conserva a topologia das pálpebras, dos lábios e dos punhos na animação.
function patch(root,n,m,material,fn,col=false){
 const g=new T.BufferGeometry(),index=[],co=[],rgb=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    let k=j*(n+1)+i
    co.push(i/n,j/m);rgb.push(1,1,1)
    if(i&&j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(co,2))
 g.setAttribute('position',new T.Float32BufferAttribute(rgb,3))
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index)
 material.side=T.DoubleSide
 const a=mesh(root,g,material)
 a.updateGrid=cb=>{
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   let k=j*(n+1)+i,p=cb(i/n,j/m)
   if(!Number.isFinite(p[0]+p[1]+p[2]))throw Error("Vértices "+n+"x"+m+" "+p)
   g.attributes.position.setXYZ(k,p[0],p[1],p[2])
   if(col)g.attributes.color.setXYZ(k,p[3],p[4],p[5])
  }
  g.attributes.position.needsUpdate=true
  if(col)g.attributes.color.needsUpdate=true
  g.computeVertexNormals()
  // Une as normais ao fechar cada volta das mangas e das mechas.
  const pos=g.attributes.position,nor=g.attributes.normal
  for(let j=0;j<=m;j++){
    let l=j*(n+1),r=l+n
    if(Math.abs(pos.getX(l)-pos.getX(r))+Math.abs(pos.getY(l)-pos.getY(r))+Math.abs(pos.getZ(l)-pos.getZ(r))<1e-6){
      let x=nor.getX(l)+nor.getX(r),y=nor.getY(l)+nor.getY(r),z=nor.getZ(l)+nor.getZ(r)
      let d=Math.hypot(x,y,z)||1
      nor.setXYZ(l,x/d,y/d,z/d);nor.setXYZ(r,x/d,y/d,z/d)
    }
  }
  g.computeBoundingSphere()
 }
 if(fn)a.updateGrid(fn)
 return a
}
const skin=mat(0xf3bca5,{roughness:.55}),warm=mat(0xd2836b,{roughness:.65}),wax=mat(0xf8c3aa,{roughness:.54}),nail=mat(0xf1bfac,{roughness:.52}),dark=mat(0x201716),steel=mat(0xa9b5c7,{metalness:.55,roughness:.3}),black=mat(0x121624,{roughness:.47}),band=mat(0x202939,{roughness:.52})
const ell=(r,x,y,z,a,b,c,m)=>oval(r,a,b,c,m,x,y,z)
const gauss=(t,w)=>Math.exp(-((t/w)**2))
const field=(x,y,h,k,u,w)=>gauss(x-h,u)*gauss(y-k,w)
const cubic=(a,b,c,d,t)=>b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)-a+d)))
function sample(table,t){
 let j=Math.min(table.length-2,Math.floor(t*(table.length-1))),k=t*(table.length-1)-j
 return table[j].map((a,i)=>cubic(table[Math.max(j-1,0)][i],a,table[j+1][i],table[Math.min(table.length-1,j+2)][i],k))
}
// Perfil longitudinal elíptico orientado pela curvatura do gesto.
function sweep(root,table,m,up=[0,0,1],n=16,segments=32,wave=null){
 let o=patch(root,n,segments,m)
 o.sweep=points=>{
   points=points.map(a=>a.length===4?[...a,a[3]]:a)
   const steps=[]
   let last
   for(let j=0;j<=segments;j++){
     const t=j/segments,u=sample(points,t),p=v(u[0],u[1],u[2])
     const dir=v(...sample(points,Math.min(1,t+.002)).slice(0,3)).sub(v(...sample(points,Math.max(0,t-.002)).slice(0,3))).normalize()
     let side=v(...up).cross(dir)
     if(side.length()<.01)side=last?.clone()||v(1,0,0)
     side.normalize()
     if(last&&side.dot(last)<0)side.negate()
     last=side
     let deep=dir.clone().cross(side).normalize()
     steps.push({p,side,deep,r:Math.max(.00005,u[3]),h:Math.max(.00005,u[4]??u[3])})
   }
   o.updateGrid((s,t)=>{
     const {p,side,deep,r,h}=steps[Math.round(t*segments)]
     const a=TAU*s,k=wave?wave(a,t):1
     const d=Math.sin(a)*k*r,z=Math.cos(a)*k*h
     return [p.x+side.x*d+deep.x*z,p.y+side.y*d+deep.y*z,p.z+side.z*d+deep.z*z]
   })
 }
 if(table)o.sweep(table)
 return o
}
// Linha dos olhos em y=0. A relação entre a distância interpupilar, a boca,
// o queixo e a largura das têmporas foi obtida da imagem em arte/canal.jpg.
const skull=[
 [-.291,.004,.012,.128],[-.282,.044,.055,.144],[-.272,.066,.086,.131],
 [-.255,.087,.12,.105],[-.236,.108,.145,.082],[-.208,.134,.171,.053],
 [-.151,.158,.197,.026],[-.098,.172,.208,.012],[-.055,.181,.215,.005],
 [-.018,.186,.222,.001],[.027,.187,.224,-.004],[.091,.19,.216,-.007],
 [.145,.187,.199,-.01],[.202,.169,.191,-.011],[.267,.109,.125,-.011],[.301,.004,.004,-.006]]
function profile(y){
 let i=0
 while(i+2<skull.length&&skull[i+1][0]<y)i++
 const t=clamp((y-skull[i][0])/(skull[i+1][0]-skull[i][0]))
 return sample(skull,(i+t)/(skull.length-1))
}
function relief(x,y){
 const a=Math.abs(x)
 let d=0
 // O mesmo relevo contínuo forma o septo, o contorno dos lábios e os arcos das órbitas.
 d-=.017*field(a,y,.079,.004,.046,.039)
 d+=.011*field(a,y,.092,.042,.056,.023)
 d+=.011*field(a,y,.121,-.061,.055,.048)
 d-=.0018*field(a,y,.116,-.132,.031,.052)
 d+=.006*field(a,y,.058,-.136,.046,.027)
 d+=.016*field(a,y,0,-.151,.103,.036)
 d+=.012*field(a,y,0,-.22,.06,.036)
 d+=.022*field(a,y,0,-.043,.026,.09)
 d+=.036*field(a,y,0,-.095,.036,.032)
 d+=.016*field(a,y,.034,-.094,.02,.018)
 d-=.008*field(a,y,.029,-.106,.013,.008)
 d-=.005*field(a,y,0,-.136,.008,.018)
 d-=.004*field(a,y,.081,-.153,.008,.013)
 d-=.0025*field(a,y,.05+.7*Math.max(0,-y-.108),-.123,.012,.031)
 return d
}
function front(x,y){
 const [,r,d,z]=profile(y)
 return z+d*Math.pow(Math.max(0,1-(x/r)**2),.42)+relief(x,y)
}
function portrait(h){
 const enamel=skin.clone();enamel.vertexColors=true
 enamel.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 surfacePt;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nsurfacePt=position;')
  shader.fragmentShader='varying vec3 surfacePt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec2 region=vec2(abs(surfacePt.x),surfacePt.y);
   float line=smoothstep(.126,.214,-region.y+.052*smoothstep(.11,.19,region.x));
   float philtrum=smoothstep(.095,.123,-region.y)*(1.-smoothstep(.121,.156,-region.y))*(1.-smoothstep(.06,.095,region.x));
   float dots=fract(sin(dot(floor((surfacePt.xy+.31*surfacePt.z)*620.),vec2(47.193,17.381)))*4284.729);
   diffuseColor.rgb*=1.-vec3(.24,.16,.093)*clamp(line+philtrum*.39,0.,1.)*(.55+dots*.69);
   diffuseColor.rgb*=.984+.025*dots;
   `)
 }
 patch(h,192,134,enamel,(u,t)=>{
    const y=mix(-.291,.301,t),[,r,d,z]=profile(y),s=(u-.5)*TAU,a=Math.sin(s)*r,b=Math.cos(s)
    let q=ss(.06,.55,b)
    const x=Math.abs(a),nose=field(x,y,0,-.083,.06,.039),blush=field(x,y,.13,-.075,.064,.052)
    const socket=field(x,y,.079,.009,.064,.054),lip=field(x,y,.006,-.17,.083,.042)
    const chin=ss(.131,.248,-y)*.093
    const ao=.995-.23*ss(.07,.177,y)-.12*ss(.19,.28,-y)-.103*ss(.146,.186,x)
    const val=ao-q*(.29*socket+.1*lip+chin+.123*field(x,y,0,-.113,.046,.013))
    const flush=q*(blush*.209+nose*.193+lip*.092)
    return [a,y,z+d*Math.sign(b)*Math.pow(Math.abs(b),b>0?.84:1)+relief(a,y)*q,val+.39*flush,val-.65*flush,val-.44*flush]
 },true)
 for(let side of [-1,1]){
   const x=.028*side
   const no=ell(h,x,-.105,front(x,-.105)+.0002,.0087,.0022,.0031,mat(0x78352e))
   no.rotation.set(.31,.51*side,.21*side)
   const ear=group(h,side*.18,-.048,-.014);ear.rotation.set(-.18,side*.69,.082*side)
   ell(ear,0,0,0,.033,.063,.024,skin)
   ell(ear,.006*side,.004,.018,.021,.042,.008,warm)
   sweep(ear,[[-.016*side,-.019,.018,.004],[.014*side,-.048,.012,.007],[.027*side,-.02,.019,.007],[.028*side,.028,.016,.007],[.006*side,.052,.012,.008],[-.019*side,.038,.015,.007],[-.018*side,.029,.014,.001]],skin)
   sweep(ear,[[side*.014,-.016,.024,.001],[side*.014,.007,.024,.004],[0,.023,.025,.005],[-.004*side,.014,.027,.001]],skin)
   ell(ear,-.006*side,-.01,.024,.008,.011,.004,skin)
 }
}
function eyesAndBrows(h){
 const outer=mat(0x2c1713),crease=mat(0xc37d6a),lower=mat(0xe79c86),brow=mat(0x281918,{roughness:.88})
 const parts=[]
 for(const side of [-1,1]){
  const uniforms={iris:{value:new T.Vector2()},open:{value:1},r:{value:.021},center:{value:.079*side}}
  const cornea=new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 P;
   varying vec2 U;
   void main(){P=position;U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
   varying vec3 P;varying vec2 U;
   uniform vec2 iris;uniform float open,r,center;
   void main(){
    vec2 p=(P.xy-vec2(center,.001)-iris)/r;
    float d=length(p),a=atan(p.x,p.y);
    float e=smoothstep(.015,.38,U.y)*(1.-smoothstep(.82,1.,U.y));
    float limbus=1.-smoothstep(.91,1.02,d);
    float spokes=.035*sin(a*34.+d*4.)+.038*sin(a*63.-d*7.);
    vec3 ring=mix(vec3(.014,.006,.005),vec3(.193,.071,.021),clamp(.54-.57*p.y+spokes*2.6,0.,1.));
    ring*=1.-.77*smoothstep(.67,.98,d);
    vec3 rgb=mix(vec3(.82,.741,.71),ring,limbus);
    rgb=mix(rgb,vec3(.003,.002,.005),1.-smoothstep(.54,.61,d));
    rgb*=.38+.62*e;
    rgb*=.7+.3*pow(max(.0,sin(U.x*3.14159)),.21);
    rgb+=vec3(.082,.132,.187)*smoothstep(.22,.78,p.y)*limbus;
    rgb+=vec3(1.)*(1.-smoothstep(.123,.17,length(p-vec2(-.29,.37))));
    rgb+=vec3(.49,.69,1.)*(1.-smoothstep(.048,.096,length(p-vec2(.25,.21))));
    rgb+=vec3(.15,.082,.04)*(1.-smoothstep(.08,.24,length(p-vec2(.26,-.68))));
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`})
  const eye=patch(h,42,16,cornea)
  const line=sweep(h,null,outer,[0,0,1],9,26)
  const lid=sweep(h,null,lower,[0,0,1],9,23)
  const creaseLine=sweep(h,null,crease,[0,0,1],9,19)
  const hair=sweep(h,null,brow,[0,0,1],18,29)
  const wisps=Array.from({length:11},()=>sweep(h,null,outer,[0,0,1],5,7))
  const under=sweep(h,null,mat(0xe0a28e),[0,0,1],7,21)
  const skinFold=sweep(h,null,skin,[0,0,1],9,23)
  parts.push((panic,blink,glance,look,settle)=>{
    const lift=panic+.045*Math.sin(side*2+look*.06)
    const top=(.016+.0128*panic)*blink,base=(.012+.0071*panic)*blink
    const yaw=(.009-.007*settle)*glance-.0012*side+.006*(1-glance)*Math.sin((look-660)*.071)
    uniforms.iris.value.set(yaw,.004*(1-glance)-.0067*glance)
    uniforms.r.value=.0201+.0011*settle
    const xy=(u,t,offset=0)=>{
      let k=u*2-1,x=side*(.079+.048*k),arc=Math.pow(Math.max(0,1-k*k),.83)
      const y=-.002+.0016*k+arc*mix(-base,top,t)-.009*(1-blink)+offset
      return [x,y,front(x,y)]
    }
    eye.updateGrid((u,t)=>{
      const [x,y,z]=xy(u,t),k=u*2-1
      return [x,y,z+.003+Math.max(0,1-k*k)*(.0041+.0089*Math.sin(Math.PI*t))]
    })
    const a=[],b=[],c=[],d=[],e=[],g=[]
    for(let j=0;j<=12;j++){
      const u=j/12,k=2*u-1,l=Math.max(0,1-k*k)
      let [x,y,z]=xy(u,1)
      a.push([x,y,z+.003+l*.0041,.0005+.0025*l**.46,.002+.002*l])
      ;[x,y,z]=xy(u,0)
      b.push([x,y-.001,z+.003+l*.0041,.0006+.0025*l,.002+l*.002])
      e.push([x,y-.004-l*.004,front(x,y-.004-l*.004)-.0003,.0003+.003*l,.001+.001*l])
      ;[x,y,z]=xy(u,1,.002+l*.002)
      g.push([x,y,z+.0017+l*.0028,.0002+l*.0036,.0011+l*.0013])
      ;[x,y,z]=xy(u,1,.005+l*.005)
      c.push([x,y,z+.0007,.0002+.0012*l])
      x=side*(.02+.133*u)
      y=.036+.014*Math.sin(u*Math.PI*.98)+.027*lift*(1-u*.67)+.0036*side*(1-settle)-.017*u
      d.push([x,y,front(x,y)+.004,.0006+.0116*Math.sin(Math.PI*u)**.32*(1.38-u*.87),.0008+.006*Math.sin(Math.PI*u)**.35])
    }
    line.sweep(a);lid.sweep(b);creaseLine.sweep(c);hair.sweep(d);under.sweep(e);skinFold.sweep(g)
    wisps.forEach((w,i)=>{
      const t=(i+1)/13,[x,y,z,dy,dz]=sample(d,t)
      const tip=y+dy*(.83+.46*rand(i)),tilt=side*(.002+.015*t)
      w.sweep([[x,y-dy*.6,z+dz*.7,.00045],[x+tilt*.37,y,z+dz,.0013],[x+tilt*.81,tip,front(x+tilt*.81,tip)+.005,.00016]])
    })
  })
 }
 return (...args)=>parts.forEach(run=>run(...args))
}
function lips(h){
 const mouthOpen={value:0}
 const cavity=patch(h,42,20,new T.ShaderMaterial({uniforms:{mouthOpen},vertexShader:`
   varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
   varying vec2 U;uniform float mouthOpen;
   void main(){
    float a=abs(U.x*2.-1.);
    vec3 c=mix(vec3(.018,.003,.006),vec3(.11,.013,.019),a*.45);
    c=mix(c,vec3(.61,.092,.128),1.-smoothstep(.79,.85,length(vec2(a,(U.y+.08)*2.2))));
    float gum=smoothstep(.69,.78,U.y-.14*a*a)*(1.-smoothstep(.68,.91,a))*mouthOpen;
    c=mix(c,vec3(.874,.745,.64)*(.49+.51*(1.-a))*(1.-.23*smoothstep(.85,.99,U.y)),gum);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 const upper=sweep(h,null,mat(0xb26a5b),[0,0,1],12,34)
 const lower=sweep(h,null,mat(0xd98672),[0,0,1],12,34)
 return (panic,breath)=>{
  mouthOpen.value=ss(.11,.49,panic)
  let width=.075-.017*panic+.002*breath
  const xy=(u,t)=>{
    let k=u*2-1,x=width*k,l=Math.max(0,1-k*k)**.76
    const height=.0009+panic*.026
    let y=-.161+.007*k*k*(1-1.83*panic)-.004*panic+(2*t-1)*height*l-.0011*Math.cos(k*7)*l+.002*k
    return [x,y,front(x,y)+.0035]
  }
  cavity.updateGrid(xy)
  for(const [p,sign] of [[upper,1],[lower,-1]]){
   const rows=[]
   for(let i=0;i<=16;i++){
    const [x,y,z]=xy(i/16,sign>0?1:0),a=Math.sin(Math.PI*i/16)**.62
    rows.push([x,y+sign*.004*a,z-.0004,.0005+(sign===1?.0036:.0056)*a,.0005+.005*a])
   }
   p.sweep(rows)
  }
 }
}
function coiffure(h){
 const root=group(h),base=mat(0x120f0e,{roughness:.67})
 const shades=[0x17100e,0x211813,0x110f0d,0x181412,0x2b2018].map(color=>{
  const m=mat(color,{roughness:.57})
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 fibre;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfibre=uv;')
   shader.fragmentShader='varying vec2 fibre;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     float a=6.283185*fibre.x+.16*sin(7.*fibre.y);
     float stripe=sin(23.*a)*.11+sin(61.*a)*.055+sin(11.*a)*.164;
     diffuseColor.rgb*=(.8+stripe)*(.52+.62*sin(3.14159*fibre.y));`)
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+stripe*.46+.064*cos(48.*a),.36,.86);`)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      outgoingLight+=rim*vec3(.023,.032,.049)*max(.0,.57+stripe);
      #include <opaque_fragment>`)
  }
  return m
 })
 ell(root,0,.122,-.052,.196,.179,.204,base)
 ell(root,0,-.002,-.124,.197,.158,.121,base)
 let idx=0
 function curl(path,axis=[0,0,1],scale=.68){
   const n=idx++
   const pos=path.map(([x,y,z,r])=>[x,y,z,r,r*scale])
   sweep(root,pos,shades[n%shades.length],axis,25,39,(a,t)=>1+.062*Math.cos(a*5+t*2)+.022*Math.cos(11*a-t*4))
   if(n>25)return
   for(let j=0;j<5;j++){
    let p=[]
    for(let k=0;k<10;k++){
     let t=.05+.88*k/9,s=sample(pos,t),d=v(...sample(pos,t+.021).slice(0,3)).sub(v(...sample(pos,t-.021).slice(0,3))).normalize()
     let a=v(...axis).cross(d).normalize(),b=d.clone().cross(a),o=v(...s.slice(0,3))
     let c=(j-2)*.32+.19*Math.sin(7*t+n+j*.424)
     o.addScaledVector(a,s[3]*Math.sin(c)).addScaledVector(b,s[4]*Math.cos(c)*(1.009+.063*Math.sin(8*t+j*3)))
     p.push([...o.toArray(),(.0001+.00108*Math.sin(k*Math.PI/9))])
    }
    sweep(root,p,shades[(n+j+1)%shades.length],axis,5,23)
   }
 }
 // Ondas cruzadas sobre a testa, com uma mecha que se afasta do rosto na têmpora.
 curl([[.169,.161,.081,.006],[.11,.227,.144,.062],[.073,.28,.184,.063],[-.01,.29,.181,.067],[-.106,.257,.157,.073],[-.153,.18,.218,.056],[-.184,.152,.211,.021],[-.212,.159,.193,.001]])
 curl([[.098,.191,.138,.012],[.07,.226,.208,.052],[.031,.199,.23,.061],[-.056,.19,.231,.048],[-.104,.133,.239,.041],[-.191,.114,.181,.028],[-.233,.14,.131,.002]])
 curl([[.111,.239,.138,.01],[.092,.191,.179,.035],[.069,.156,.216,.042],[.016,.13,.228,.036],[-.046,.134,.234,.021],[-.061,.152,.234,.001]])
 curl([[.144,.227,.098,.004],[.145,.187,.145,.037],[.12,.135,.181,.032],[.077,.093,.206,.022],[.041,.091,.224,.008],[.021,.103,.22,.001]])
 curl([[.088,.157,.147,.004],[.057,.131,.18,.029],[.011,.108,.21,.031],[-.045,.097,.216,.021],[-.087,.11,.225,.007],[-.122,.126,.221,.001]])
 curl([[.152,.21,.109,.008],[.166,.168,.141,.03],[.152,.112,.157,.024],[.133,.089,.161,.004],[.111,.082,.156,.001]])
 curl([[.106,.221,.163,.006],[.082,.252,.214,.029],[.016,.244,.232,.034],[-.04,.22,.228,.016],[-.077,.226,.245,.002]])
 curl([[-.011,.252,.159,.003],[-.068,.245,.195,.043],[-.104,.198,.212,.054],[-.155,.146,.189,.049],[-.206,.144,.145,.028],[-.242,.167,.1,.001]])
 curl([[-.045,.267,.128,.001],[-.117,.268,.173,.046],[-.163,.219,.166,.058],[-.165,.17,.166,.043],[-.21,.118,.147,.037],[-.251,.12,.082,.003]])
 for(let j=0;j<5;j++){
   const z=.133-.064*j,o=.018*Math.sin(1.98*j)
   curl([[.158,.122,z-.035,.002],[.163,.236,z-.028,.056],[.105,.267+o,z+.005,.056],[.03,.285-o*.65,z+.008,.066],[-.052,.302+o*.31,z,.056],[-.134,.267+o*.44,z+.017,.043],[-.209,.174,z-.021,.008]],[0,.87,.42])
 }
 for(let s of [-1,1])for(let i=0;i<5;i++){
   let z=.115-.048*i,l=.012*Math.sin(1.23*i+s)
   curl([[.098*s,.221,z-.018,.006],[.157*s,.203,z,.046],[(.193+l)*s,.161,z-.019,.047],[.207*s,.113+l,z-.022,.047],[(.196+l*1.21)*s,.055,z+.023,.039],[.207*s,.027+l,z+.023,.018],[.226*s,.021+l,z+.001,.001]],[s,.031,.071])
 }
 for(let s of [-1,1]){
   curl([[.161*s,.177,.057,.005],[.193*s,.139,.103,.044],[.211*s,.076,.116,.039],[.193*s,.045,.119,.018],[.184*s,.023,.101,.002]])
   curl([[.157*s,.072,.052,.003],[.188*s,.058,.062,.022],[.186*s,.021,.044,.018],[.179*s,-.023,.052,.009],[.181*s,-.038,.038,.001]])
   curl([[.178*s,.065,-.043,.008],[.196*s,-.019,-.089,.025],[.175*s,-.099,-.081,.022],[.158*s,-.145,-.059,.002]])
   for(let j=0;j<3;j++){
    const k=.023*j
    curl([[.16*s,.095+k,.083,.001],[.18*s,.11+k,.108,.008],[.212*s,.091+k*.7,.092,.009],[.25*s,.086+k*.48,.053,.003],[.259*s,.09+k*.52,.035,.0004]])
   }
 }
 for(let i=0;i<8;i++){
   let s=i%3===1?-1:1,t=.024*Math.sin(i*3.52)
   curl([[.02,.278,.088,.001],[.065*s,.328+t,.037+i*.01,.006],[.118*s,.289+t,.021,.008],[.147*s,.24,.007,.001]])
 }
 return root
}
// Lã de microtextura diagonal. O material acompanha as parametrizações das mangas
// e os cortes da lapela, independentemente da câmera.
function wool(color,stitch=false){
 const m=mat(color,{roughness:stitch?.64:.86})
 const sample=ctx(128,128)
 for(let i=0;i<128;i++)for(let j=0;j<128;j++){
   const a=(i+j*.56)*TAU/5,b=(j-.74*i)*TAU/6
   const l=Math.round(224+11*Math.sin(a)+8*Math.sin(b)+11*rand(i+239*j))
   sample.fillStyle='rgb('+l+','+l+','+l+')';sample.fillRect(i,j,1,1)
 }
 const woven=tex(sample);woven.wrapS=woven.wrapT=T.RepeatWrapping;woven.repeat.set(6,3.6)
 m.map=woven;m.bumpMap=woven;m.bumpScale=.0014
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float nap=pow(1.-max(.001,dot(normal,normalize(vViewPosition))),3.);
   outgoingLight+=vec3(.032,.046,.077)*nap;
   #include <opaque_fragment>`)
 }
 return m
}
function tailoring(body){
 const cloth=wool(0x131720),hood=wool(0x1e232d,true),rib=wool(0x0d1016)
 const shirt=wool(0x0b0c11),thread=mat(0x262f39,{roughness:.76}),trousers=wool(0x191e28)
 const torso=[[-.437,.081,.102,.079],[-.375,.236,.286,.124],[-.267,.284,.31,.122],[-.158,.284,.306,.103],[.038,.263,.32,.08],[.15,.237,.331,.063],[.211,.199,.302,.047],[.271,.151,.216,.026],[.31,.103,.133,.023],[.33,.053,.077,.023]]
 function bodyAt(y,a){
   let i=0
   while(i<torso.length-2&&torso[i+1][0]<y)i++
   let t=(i+clamp((y-torso[i][0])/(torso[i+1][0]-torso[i][0])))/(torso.length-1)
   let [,rx,rz,c]=sample(torso,t)
   let r=.003*Math.sin(a*7+t*3)+.003*Math.cos(a*3+t*9)
   r+=.009*Math.sin(y*48+2.33*Math.cos(2*a)+.53*Math.sin(a*6))*gauss(y+.225,.115)
   return [c+(rx+r)*Math.cos(a),y,(rz+r)*Math.sin(a)]
 }
 function surface(y,z,offset=0){
   let radius=bodyAt(y,Math.PI/2)[2]
   let [x]=bodyAt(y,Math.asin(clamp(z/radius,-.99,.99)))
   return [x+offset,y,z]
 }
 // Camiseta preta de gola canelada sob um blazer aberto.
 patch(body,92,84,shirt,(u,t)=>bodyAt(mix(-.435,.329,t),u*TAU))
 sweep(body,[[.035,.211,.015,.111,.115],[.044,.301,.013,.106,.106],[.073,.37,.016,.094,.094],[.094,.518,.016,.104,.11]],skin,[0,0,1],44,39)
 patch(body,90,16,rib,(u,t)=>{
  const a=u*TAU,r=.102+.067*t
  return [.052+r*Math.cos(a),.324-.05*t-.015*Math.cos(a)+.008*Math.sin(t*Math.PI),r*Math.sin(a)+.013]
 })
 for(let s of [-1,1]){
   const gap=y=>.022+.106*ss(-.257,.286,y)
   patch(body,86,76,cloth,(u,t)=>{
     const y=mix(-.381,.287,t)
     const start=Math.asin(clamp(gap(y)/bodyAt(y,Math.PI/2)[2],0,1))
     const a=mix(start,Math.PI,u),p=bodyAt(y,a)
     const d=.008+.006*Math.sin(12*y+2*u)+.008*gauss(u-.047,.066)
     return [p[0]+d*Math.cos(a),y,s*(p[2]+d*Math.sin(a))]
   })
   // Os dois recortes encontram-se no pequeno entalhe do paletó.
   const lapel=[[-.29,.015,.018],[-.17,.038,.059],[-.05,.065,.103],[.054,.085,.15],[.136,.106,.198],[.174,.114,.222],[.193,.117,.17],[.251,.116,.143],[.296,.092,.128]]
   const collar=[[.19,.117,.163],[.211,.118,.191],[.239,.114,.161],[.276,.106,.136],[.301,.091,.123],[.325,.064,.087]]
   const piece=(table,alt)=>{
    const point=(u,t)=>{
     let [y,a,b]=sample(table,t),z=s*mix(a,b,u)
     y+=alt?u*.008:u*.019*ss(.13,.197,y)
     let raised=(alt?.037:.019)+.017*Math.sin(u*Math.PI)*Math.sin(Math.PI*t)+.006*(1-u)+.009*gauss(t-.87,.13)
     if(y>.263)raised+=.025*ss(.263,.326,y)
     return surface(y,z,raised)
    }
    patch(body,14,42,alt?cloth:hood,point)
    const edge=[]
    for(let k=0;k<=18;k++){const p=point(.97,k/18);edge.push([...p,.0019])}
    sweep(body,edge,thread,[1,0,0],6,29)
    patch(body,4,42,rib,(u,t)=>{let p=point(1,t);p[0]-=u*.022;return p})
    patch(body,4,42,rib,(u,t)=>{let p=point(0,t);p[0]-=u*.028;return p})
   }
   piece(lapel,false);piece(collar,true)
   if(s===1){
     const trim=[]
     for(let i=0;i<8;i++){
       let z=.134+i*.005
       const pt=surface(.149+.15*(z-.13),z,.05)
       trim.push([...pt,.0028])
     }
     sweep(body,trim,rib,[1,0,0],8,14)
   }
   // A câmera vertical vê os joelhos por baixo do telefone.
   const legs=[[.078,-.461,.146*s,.098,.119],[.206,-.442,.151*s,.154,.148],[.474,-.428,.169*s,.157,.141],[.701,-.45,.177*s,.146,.133],[.794,-.503,.182*s,.119,.121],[.802,-.682,.182*s,.117,.113],[.75,-.973,.182*s,.092,.096],[.728,-1.093,.186*s,.077,.096]]
   sweep(body,legs,trousers,[0,0,1],28,49,(a,t)=>1+.047*Math.sin(3*a+47*t)*gauss(t-.53,.148))
   ell(body,.82,-1.174,s*.189,.203,.089,.106,black)
 }
 // Costura do cinto afivelado sobre a cintura e um pequeno fecho de metal.
 const waist=(u,t)=>{
   const a=mix(-1.195,1.195,t),y=-.214+.039*u-.022*Math.sin(a)
   const p=bodyAt(y,a)
   return [p[0]+.037*Math.cos(a),y,p[2]+.037*Math.sin(a)]
 }
 patch(body,8,56,rib,waist)
 const latch=group(body,...waist(.5,.56));latch.rotation.y=-.14
 const clasp=mesh(latch,new T.BoxGeometry(.014,.044,.069),steel)
 mesh(latch,new T.BoxGeometry(.006,.028,.04),band,.009,0,.009)
 return {cloth,hood,rib}
}
export function traveller(sc){
 const person=group(sc,-.49,0,0),h=group(person,.032,.642,.016)
 const {cloth,rib,hood}=tailoring(person)
 portrait(h)
 const gaze=eyesAndBrows(h),speech=lips(h),hair=coiffure(h)
 const arms=[]
 for(let s of [-1,1]){
   const elbow=v(-.128,-.161,.012+s*.325)
   ell(sc,elbow.x-.028,elbow.y+.005,elbow.z,.121,.115,.103,cloth)
   sweep(sc,[[-.425,.208,s*.224,.068,.09],[-.384,.144,s*.263,.115,.126],[-.303,.021,s*.289,.109,.109],[-.242,-.071,s*.302,.104,.112],[-.193,-.151,s*.318,.111,.108],[...elbow.toArray(),.105]],cloth,[0,0,1],29,46,(a,t)=>1+.029*Math.sin(a*3-t*4)+.055*Math.cos(a*4+t*32)*gauss(t-.74,.18))
   const arm=sweep(sc,null,cloth,[0,0,1],31,36,(a,t)=>1+.017*Math.sin(4*a+t*2)+.052*Math.sin(2*a+t*33)*gauss(t-.7,.27))
   const cuff=sweep(sc,null,rib,[0,0,1],48,18,(a,t)=>1+.024*Math.cos(a*23))
   const palm=sweep(sc,null,skin,[0,0,1],19,17)
   arms.push((phone)=>{
     const B=phone.localToWorld(v(s*.136,-.143,-.047))
     const start=elbow.clone()
     function p(t,r,b=1){
       const a=start.clone().lerp(B,t)
       a.y-=.059*Math.sin(Math.PI*t)
       a.z+=s*.018*Math.sin(Math.PI*t)
       return [...a.toArray(),r,b*r]
     }
     arm.sweep([p(-.13,.047),p(-.062,.097),p(.046,.113),p(.23,.103),p(.528,.093),p(.64,.092),p(.715,.087),p(.82,.08),p(.854,.077),p(.87,.062)])
     cuff.sweep([p(.819,.062),p(.852,.074),p(.873,.075),p(.899,.065),p(.897,.058),p(.894,.044)])
     palm.sweep([p(.849,.046),p(.883,.049),p(.949,.045,.9),p(1,.044,.92),p(1.033,.036,.91)])
   })
 }
 const move=spline([[653,.65,.16,-.096,.668],[671,.57,.067,.036,.699],[684,.442,.058,.046,.703],[708,.654,.142,-.024,.659],[727,.446,.046,-.086,.68],[738,.621,.149,.078,.698],[750,.979,.368,.018,.648],[767,1.211,.438,.071,.628],[786,1.202,.467,.027,.616],[825,1.279,.51,-.028,.625],[1019,1.31,.53,.037,.629]])
 const out=(f,held)=>{
   f=Math.min(838,f)
   for(let arm of arms)arm(held)
   const [yaw,pitch,roll,y]=move(f)
   const reaction=1-ss(728,765,f),startle=(.8+.147*Math.sin(.17*f))*reaction
   const blink=1-.988*(ss(731,735,f)-ss(735,740,f))
   const glance=ss(726,741,f),settle=ss(742,767,f),bounce=Math.sin(f*.545)*reaction
   h.rotation.set(pitch+.027*bounce,yaw+.019*bounce,roll+.021*bounce,'YXZ')
   h.position.set(.112+.028*settle,y-.028+.008*bounce,.027-.015*reaction)
   h.scale.set(1.04,.969,.975)
   hair.rotation.z=.014*bounce;hair.rotation.x=-.024*bounce;hair.scale.set(.971,.987,.967)
   gaze(startle,blink,glance,f,settle)
   speech(startle,Math.sin(.067*f))
 }
 out.eye=()=>h.localToWorld(v(0,.002,.223))
 return out
}
export function grip(p){
 const thumbs=[]
 for(const s of [-1,1]){
   const hand=group(p);hand.scale.x=s
   // Metacarpos e região tenar. A volta dos quatro dedos segue a borda do aparelho.
   sweep(hand,[[.133,-.19,-.059,.02,.02],[.127,-.162,-.054,.037,.034],[.137,-.107,-.047,.043,.041],[.135,-.071,-.05,.039,.033],[.136,-.044,-.056,.029,.025],[.13,-.038,-.048,.015,.014],[.129,-.033,-.046,.003,.003]],skin,[0,0,1],35,44)
   for(let j=0;j<4;j++){
     const y=.018-j*.038-(s===1?.018:0),x=.141-j*.0007,r=.0187-j*.00089
     const ax=.036+j*.004+(s<0?.012:0)
     sweep(hand,[[x+.004,y-.054,-.04,.013],[x+.012,y-.023,-.032,r*1.08],[x+.005,y-.006,-.025,r*1.09],[x-.004,y+.0001,-.027,r],[.122,y+.002,-.041,r],[.098,y,-.051,r*.98],[.078,y-.002,-.054,r*.95],[ax+.013,y-.005,-.05,r*.82],[ax,y-.008,-.05,.002]],skin,[0,1,0],25,37)
   }
   const pad=skin.clone()
   pad.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 finger;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfinger=uv;')
    shader.fragmentShader='varying vec2 finger;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      float a=finger.y+.007*cos(finger.x*12.56);
      float crease=exp(-pow(abs(a-.62)*145.,2.))+.45*exp(-pow(abs(a-.651)*188.,2.));
      diffuseColor.rgb*=vec3(1.,.985,.963)-vec3(.051,.121,.135)*crease;
      diffuseColor.rgb+=vec3(.045,-.018,-.01)*smoothstep(.45,.98,a);`)
   }
   const thumb=patch(hand,50,64,pad)
   const cap=patch(hand,18,22,nail)
   const lunula=patch(hand,18,4,wax)
   const ridge=sweep(hand,null,warm,[0,0,1],7,23)
   thumbs.push(f=>{
     // Leve apoio, breve aproximação durante o susto e recuo para liberar a tela.
     const support=ss(679,728,f)-ss(751,816,f),hold=s===1?support:0
     const tip=v(.134-.023*hold,(s>0?-.064:-.036)+.046*hold,.022+.003*support)
     // O perfil é monotônico em altura até a polpa. A unha usa a mesma
     // curvatura do dedo, inclusive na flexão, com uma espessura própria.
     const start=-.179,top=tip.y+.0222
     const path=[
       [.128,-.053,.016,.015],
       [.135,-.025,.032,.029],
       [.141,-.006,.035,.032],
       [.146,.007,.031,.029],
       [mix(.151,tip.x,.25),tip.z-.004,.026,.024],
       [mix(.15,tip.x,.63),tip.z-.001,.0235,.0216],
       [mix(.151,tip.x,.93),tip.z,.0229,.021],
       [tip.x,tip.z,.022,.0198],
       [tip.x-.003,tip.z-.002,.021,.0187]
     ]
     const section=t=>{
       const [x,z,r,d]=sample(path,clamp(t))
       const y=mix(start,top,t)
       const k=Math.sqrt(Math.max(.000001,1-clamp((y-tip.y)/.0222)**2))
       return [x,y,z,r*k,d*k]
     }
     thumb.updateGrid((u,t)=>{
       let [x,y,z,r,d]=section(t)
       return [x+r*Math.sin(u*TAU),y,z+d*Math.cos(u*TAU)]
     })
     const aperture=(u,t)=>{
       const x=u*2-1,crown=Math.sqrt(Math.max(0,1-x*x))
       const y=tip.y+mix(-.0098-.0066*crown,.0051+.0073*crown,t)
       const q=(y-start)/(top-start),[X,Y,Z,R,D]=section(q)
       const dx=.0128*x*(.91+.09*Math.sin(t*Math.PI))
       const z=Z+D*Math.sqrt(Math.max(0,1-(dx/R)**2))
       return [X+dx,Y,z+.00048+.0011*crown*Math.sin(Math.PI*t)]
     }
     cap.updateGrid(aperture)
     lunula.updateGrid((u,t)=>{const a=aperture(u,.855+t*.11);a[2]+=.0003;return a})
     const arc=[]
     for(let j=0;j<=9;j++){const a=aperture(j/9,0);arc.push([...a,.00046])}
     ridge.sweep(arc)
   })
 }
 return f=>thumbs.forEach(t=>t(f))
}
