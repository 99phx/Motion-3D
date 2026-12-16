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
const skin=mat(0xf3b195,{roughness:.55}),warm=mat(0xd2836b,{roughness:.65}),wax=mat(0xf8c3aa,{roughness:.54}),nail=mat(0xf7c1b1,{roughness:.38}),dark=mat(0x201716),steel=mat(0xa9b5c7,{metalness:.55,roughness:.3}),black=mat(0x121624,{roughness:.47}),band=mat(0x202939,{roughness:.52})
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
const skull=[[-.281,.009,.012,.117],[-.269,.068,.069,.126],[-.248,.12,.12,.096],[-.21,.155,.161,.068],[-.152,.184,.194,.036],[-.086,.205,.212,.015],[-.029,.213,.226,.003],[.035,.216,.229,0],[.101,.215,.226,-.004],[.172,.204,.204,-.014],[.231,.167,.178,-.014],[.278,.085,.104,-.012],[.297,.004,.004,-.008]]
function profile(y){
 let i=0
 while(i+2<skull.length&&skull[i+1][0]<y)i++
 const t=clamp((y-skull[i][0])/(skull[i+1][0]-skull[i][0]))
 return sample(skull,(i+t)/(skull.length-1))
}
function relief(x,y){
 const a=Math.abs(x)
 let d=0
 // Órbitas, maçãs do rosto, arco supraciliar, narinas, filtrum e queixo.
 d-=.022*field(a,y,.088,.001,.062,.043)
 d+=.011*field(a,y,.092,.058,.062,.026)
 d+=.018*field(a,y,.126,-.076,.062,.047)
 d+=.015*field(a,y,0,-.157,.096,.038)
 d+=.012*field(a,y,0,-.222,.062,.029)
 d+=.023*field(a,y,0,-.038,.029,.076)
 d+=.036*field(a,y,0,-.083,.038,.037)
 d+=.017*field(a,y,.036,-.092,.021,.021)
 d-=.006*field(a,y,.026,-.107,.014,.01)
 d-=.005*field(a,y,0,-.134,.007,.019)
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
   diffuseColor.rgb*=1.-vec3(.18,.111,.059)*clamp(line+philtrum*.66,0.,1.)*(.55+dots*.69);
   diffuseColor.rgb*=.984+.025*dots;
   `)
 }
 patch(h,180,121,enamel,(u,t)=>{
    const y=mix(-.281,.297,t),[,r,d,z]=profile(y),s=(u-.5)*TAU,a=Math.sin(s)*r,b=Math.cos(s)
    let q=ss(.06,.55,b)
    const x=Math.abs(a),nose=field(x,y,0,-.083,.06,.039),blush=field(x,y,.13,-.075,.064,.052)
    const socket=field(x,y,.089,.012,.069,.058),lip=field(x,y,.006,-.17,.083,.042)
    const chin=ss(.131,.248,-y)*.093
    const ao=.995-.23*ss(.07,.177,y)-.16*ss(.19,.28,-y)-.105*ss(.17,.22,x)
    const val=ao-q*(.23*socket+.1*lip+chin+.17*field(x,y,0,-.113,.046,.013))
    const flush=q*(blush*.156+nose*.169+lip*.071)
    return [a,y,z+d*Math.sign(b)*Math.pow(Math.abs(b),b>0?.84:1)+relief(a,y)*q,val+.28*flush,val-.75*flush,val-.58*flush]
 },true)
 for(let side of [-1,1]){
   const x=.026*side
   const no=ell(h,x,-.105,front(x,-.105)+.0007,.0082,.0029,.0035,mat(0x78352e))
   no.rotation.set(.31,.51*side,.21*side)
   const ear=group(h,side*.209,-.054,.002)
   ell(ear,0,0,0,.044,.071,.03,skin);ell(ear,.008*side,.001,.023,.025,.045,.01,warm)
   sweep(ear,[[side*.016,-.03,.035,.004],[side*.017,.014,.035,.007],[0,.024,.035,.003]],skin)
 }
}
function eyesAndBrows(h){
 const outer=mat(0x2c1713),crease=mat(0xc37d6a),lower=mat(0xe79c86),brow=mat(0x281918,{roughness:.88})
 const parts=[]
 for(const side of [-1,1]){
  const uniforms={iris:{value:new T.Vector2()},open:{value:1},r:{value:.029},center:{value:.086*side}}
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
    vec3 ring=mix(vec3(.014,.006,.005),vec3(.29,.097,.022),clamp(.54-.57*p.y+spokes*2.6,0.,1.));
    ring*=1.-.77*smoothstep(.67,.98,d);
    vec3 rgb=mix(vec3(.95,.83,.77),ring,limbus);
    rgb=mix(rgb,vec3(.003,.002,.005),1.-smoothstep(.54,.61,d));
    rgb*=.43+.57*e;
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
  const hair=sweep(h,null,brow,[0,0,1],12,24)
  parts.push((panic,blink,glance,look,settle)=>{
    const lift=panic+.045*Math.sin(side*2+look*.06)
    const top=(.026+.014*panic)*blink,base=(.019+.009*panic)*blink
    const yaw=.008*glance-.002*side+.006*(1-glance)*Math.cos((look-699)*.071)
    uniforms.iris.value.set(yaw,.003*(1-glance)-.0048*glance)
    uniforms.r.value=.0273+.003*settle
    const xy=(u,t,offset=0)=>{
      let k=u*2-1,x=side*(.086+.058*k),arc=Math.pow(Math.max(0,1-k*k),.71)
      const y=.0003+.0036*k+arc*mix(-base,top,t)-.009*(1-blink)+offset
      return [x,y,front(x,y)]
    }
    eye.updateGrid((u,t)=>{
      const [x,y,z]=xy(u,t),k=u*2-1
      return [x,y,z+.003+Math.max(0,1-k*k)*(.006+.012*Math.sin(Math.PI*t))]
    })
    const a=[],b=[],c=[],d=[]
    for(let j=0;j<=12;j++){
      const u=j/12,k=2*u-1,l=Math.max(0,1-k*k)
      let [x,y,z]=xy(u,1)
      a.push([x,y,z+.003+l*.006,.0005+.0035*l**.46,.002+.002*l])
      ;[x,y,z]=xy(u,0)
      b.push([x,y-.002,z+.003+l*.005,.001+.0034*l,.002+l*.002])
      ;[x,y,z]=xy(u,1,.008+l*.007)
      c.push([x,y,z+.0007,.0002+.0012*l])
      x=side*(.026+.139*u)
      y=.052+.016*Math.sin(u*Math.PI*.98)+.033*lift*(1-u*.57)+.005*side*(1-settle)-.011*u
      d.push([x,y,front(x,y)+.004,.0018+.013*Math.sin(Math.PI*u)**.28*(1.33-u*.85),.001+.007*Math.sin(Math.PI*u)**.35])
    }
    line.sweep(a);lid.sweep(b);creaseLine.sweep(c);hair.sweep(d)
  })
 }
 return (...args)=>parts.forEach(run=>run(...args))
}
function lips(h){
 const cavity=patch(h,42,20,new T.ShaderMaterial({vertexShader:`
   varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
   varying vec2 U;
   void main(){
    float a=abs(U.x*2.-1.);
    vec3 c=mix(vec3(.018,.003,.006),vec3(.11,.013,.019),a*.45);
    c=mix(c,vec3(.61,.092,.128),1.-smoothstep(.79,.85,length(vec2(a,(U.y+.08)*2.2))));
    float gum=smoothstep(.744,.78,U.y-.124*a*a)*(1.-smoothstep(.75,.94,a));
    c=mix(c,vec3(.96,.79,.63)*(.65+.35*(1.-a)),gum);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 const upper=sweep(h,null,mat(0xb06c60),[0,0,1],12,34)
 const lower=sweep(h,null,mat(0xdf9581),[0,0,1],12,34)
 return (panic,breath)=>{
  let width=.071+.001*panic+.003*breath
  const xy=(u,t)=>{
    let k=u*2-1,x=width*k,l=Math.max(0,1-k*k)**.76
    const height=.0021+panic*.031
    let y=-.16+.012*k*k*(1-2*panic)-.006*panic+(2*t-1)*height*l+.0016*Math.cos(k*7)*l
    return [x,y,front(x,y)+.0035]
  }
  cavity.updateGrid(xy)
  for(const [p,sign] of [[upper,1],[lower,-1]]){
   const rows=[]
   for(let i=0;i<=16;i++){
    const [x,y,z]=xy(i/16,sign>0?1:0),a=Math.sin(Math.PI*i/16)**.62
    rows.push([x,y+sign*.004*a,z-.0004,.0005+(sign===1?.0034:.005)*a,.0005+.005*a])
   }
   p.sweep(rows)
  }
 }
}
function coiffure(h){
 const root=group(h),base=mat(0x191617,{roughness:.64})
 const shades=[0x201816,0x261d19,0x1a1617,0x201b1b,0x27201c].map(color=>{
  const m=mat(color,{roughness:.46})
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 fibre;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfibre=uv;')
   shader.fragmentShader='varying vec2 fibre;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     float a=6.283185*fibre.x+.16*sin(7.*fibre.y);
     float stripe=sin(23.*a)*.11+sin(61.*a)*.055+sin(11.*a)*.164;
     diffuseColor.rgb*=(.85+stripe)*(.62+.65*sin(3.14159*fibre.y));`)
  }
  return m
 })
 ell(root,0,.124,-.052,.236,.193,.225,base)
 ell(root,0,-.008,-.131,.219,.183,.133,base)
 let idx=0
 function curl(path,axis=[0,0,1],scale=.68){
   const n=idx++
   const pos=path.map(([x,y,z,r])=>[x,y,z,r,r*scale])
   sweep(root,pos,shades[n%shades.length],axis,25,39,(a,t)=>1+.062*Math.cos(a*5+t*2)+.022*Math.cos(11*a-t*4))
   if(n>18)return
   for(let j=0;j<3;j++){
    let p=[]
    for(let k=0;k<10;k++){
     let t=.05+.88*k/9,s=sample(pos,t),d=v(...sample(pos,t+.021).slice(0,3)).sub(v(...sample(pos,t-.021).slice(0,3))).normalize()
     let a=v(...axis).cross(d).normalize(),b=d.clone().cross(a),o=v(...s.slice(0,3))
     let c=(j-1)*.48+.26*Math.sin(5*t+n)
     o.addScaledVector(a,s[3]*Math.sin(c)).addScaledVector(b,s[4]*Math.cos(c))
     p.push([...o.toArray(),(.0001+.00168*Math.sin(k*Math.PI/9))])
    }
    sweep(root,p,shades[(n+j+1)%shades.length],axis,5,23)
   }
 }
 // Franja assimétrica em camadas. As pontas têm tangentes diferentes.
 curl([[.16,.189,.063,.012],[.118,.256,.104,.077],[.065,.277,.178,.081],[-.08,.228,.221,.089],[-.184,.185,.197,.072],[-.267,.2,.121,.006]])
 curl([[.126,.283,.082,.009],[.067,.33,.147,.053],[-.064,.295,.19,.082],[-.19,.218,.143,.079],[-.252,.124,.049,.049],[-.248,.071,.036,.002]])
 curl([[.158,.206,.077,.014],[.118,.233,.173,.053],[.078,.205,.223,.064],[-.018,.151,.25,.043],[-.121,.154,.251,.003]])
 curl([[.167,.19,.114,.016],[.143,.258,.149,.047],[.052,.25,.226,.057],[-.031,.211,.249,.04],[-.074,.189,.269,.004]])
 curl([[.186,.206,.066,.004],[.17,.194,.155,.038],[.145,.15,.209,.034],[.088,.112,.227,.022],[.028,.118,.235,.002]])
 curl([[.134,.256,.05,.013],[.189,.224,.096,.041],[.198,.169,.155,.046],[.177,.12,.189,.02],[.159,.088,.178,.002]])
 curl([[.089,.243,.094,.008],[.04,.202,.171,.042],[-.03,.16,.203,.05],[-.143,.149,.218,.056],[-.221,.186,.185,.015],[-.238,.218,.135,.002]])
 curl([[.078,.166,.157,.019],[.003,.143,.196,.038],[-.086,.125,.213,.029],[-.162,.128,.188,.011],[-.206,.178,.195,.002]])
 for(let j=0;j<5;j++){
  let z=.122-j*.056,o=.027*Math.sin(.86*j)
  curl([[.197,.132,z-.026,.005],[.149,.245,z-.034,.075],[.048,.298+o,z-.013,.065],[-.072,.313+o,z+.021,.069],[-.184,.253,z+.021,.056],[-.246,.131,z+.016,.006]],[0,.92,.4])
 }
 for(let s of [-1,1])for(let i=0;i<5;i++){
   let z=.126-.054*i
   curl([[.12*s,.22,z-.034,.007],[.189*s,.201,z,.057],[.23*s,.148,z-.03,.055],[.236*s,.082,z-.022,.044],[(.216+(i%2)*.032)*s,.03,z+.018,.014],[.221*s,.003,z+.016,.002]],[s,.01,.07])
 }
 for(let i=0;i<3;i++){
  let s=i===1?-1:1
  curl([[.016,.294,.042,.001],[.09*s,.356,.037+i*.016,.007],[.158*s,.309,.009,.008],[.196*s,.244,-.002,.001]])
 }
 return root
}
function headphone(h){
 const pad=mat(0x0f141f,{roughness:.74}),alloy=mat(0x546274,{roughness:.28,metalness:.48})
 let arc=[]
 for(let i=0;i<=16;i++){
   let a=Math.PI*i/16
   arc.push([.274*Math.cos(a),.407*Math.sin(a)-.041,-.065,.014,.046])
 }
 sweep(h,arc,pad)
 for(let side of [-1,1]){
  const part=group(h,.242*side,-.049,-.009);part.rotation.set(.01,side*.06,side*.06)
  ell(part,0,0,0,.052,.112,.105,pad)
  for(let [r,x,w,m] of [[.096,.037,.026,alloy],[.095,.046,.024,black],[.083,.064,.021,band]]){
    const cover=mesh(part,new T.CylinderGeometry(r,r,w,64),m,x*side,0,0);cover.rotation.z=Math.PI/2;cover.scale.x=1.08
  }
  ell(part,.07*side,0,0,.016,.087,.08,band)
  for(let [r,x] of [[.093,.052],[.078,.073]]){
   let o=mesh(part,new T.TorusGeometry(r,.0034,8,64),alloy,side*x,0,0);o.rotation.y=Math.PI/2;o.scale.y=1.07
  }
  sweep(part,[[side*.016,.002,-.099,.009],[side*.043,.058,-.079,.008],[side*.042,.105,-.029,.01],[side*.019,.121,-.043,.007]],steel)
  ell(part,side*.088,-.033,0,.0016,.004,.004,flat(0x60acff))
 }
}
function garment(cloth,hood,rib){
 const swatch=ctx(128,128)
 for(let i=0;i<128;i++)for(let j=0;j<128;j++){
   let l=Math.round(231+10*Math.sin(j*TAU/4+.8*Math.sin(i*TAU/4))+11*rand(i*137+j))
   swatch.fillStyle='rgb('+l+','+l+','+l+')';swatch.fillRect(i,j,1,1)
 }
 const woven=tex(swatch);woven.wrapS=woven.wrapT=T.RepeatWrapping;woven.repeat.set(7,4)
 for(let m of [cloth,hood,rib]){m.map=woven;m.bumpMap=woven;m.bumpScale=.00086}
}
function hoodie(body){
 const cloth=mat(0x191e29,{roughness:.86}),hood=mat(0x1a2232,{roughness:.81}),rib=mat(0x101720,{roughness:.95})
 const string=mat(0x8996a3,{roughness:.68})
 garment(cloth,hood,rib)
 const torso=[[-.437,.081,.102,.079],[-.375,.236,.286,.124],[-.267,.298,.31,.122],[-.158,.295,.313,.103],[.038,.279,.314,.08],[.15,.243,.307,.063],[.211,.218,.273,.047],[.271,.151,.22,.024],[.31,.095,.133,.02]]
 patch(body,96,78,cloth,(u,t)=>{
   let [y,rx,rz,c]=sample(torso,t),a=u*TAU
   let r=.007*Math.sin(a*7+t*3)+.004*Math.cos(a*3+t*9)
   r+=.016*Math.sin(y*52+2.33*Math.cos(2*a)+.53*Math.sin(a*6))*gauss(y+.232,.131)
   return [c+(rx+r)*Math.cos(a),y,(rz+r)*Math.sin(a)]
 })
 for(let s of [-1,1]){
   const k=group(body,0,0,0)
   ell(k,.388,-.455,s*.141,.459,.171,.144,mat(0x172139,{roughness:.91}))
   sweep(body,[[-.137,.25,s*.016,.098,.165],[-.167,.316,s*.152,.094,.086],[-.109,.303,s*.235,.087,.07],[.003,.281,s*.235,.082,.065],[.142,.235,s*.17,.082,.053],[.239,.178,s*.055,.036,.038],[.253,.159,s*.012,.012]],hood,[0,1,0],23,33,(a,t)=>1+.048*Math.cos(a*5+6*t))
   sweep(body,[[-.135,.381,s*.056,.008],[-.064,.363,s*.168,.009],[.039,.324,s*.188,.009],[.168,.265,s*.141,.008],[.24,.195,s*.056,.008]],cloth,[0,1,0])
   const y=s<0?.01:-.035
   const ring=mesh(body,new T.TorusGeometry(.012,.003,7,20),steel,.242,.219,s*.082)
   ring.rotation.y=1.19;ring.rotation.z=.3*s
   sweep(body,[[.245,.222,s*.082,.005],[.286,.171,s*.083,.006],[.339,.102,s*.075,.0057],[.367,.037,s*.078,.005],[.377,y,s*.075,.005]],string)
   sweep(body,[[.377,y,s*.075,.006],[.381,y-.028,s*.075,.006]],steel)
 }
 sweep(body,[[.035,.211,.01,.131,.126],[.033,.301,.013,.11,.111],[.048,.365,.016,.107,.101],[.069,.522,.016,.108,.109]],skin,[0,0,1],42,35)
 patch(body,86,16,rib,(u,t)=>{
  const a=u*TAU
  const r=.106+.065*t
  return [.041+r*Math.cos(a),.319-.048*t-.013*Math.cos(a)+.007*Math.sin(t*Math.PI),r*Math.sin(a)+.014]
 })
 return {cloth,hood,rib}
}
export function traveller(sc){
 const person=group(sc,-.49,0,0),h=group(person,.032,.642,.016)
 const {cloth,rib,hood}=hoodie(person)
 portrait(h)
 const gaze=eyesAndBrows(h),speech=lips(h),hair=coiffure(h)
 headphone(h)
 const arms=[]
 for(let s of [-1,1]){
   const elbow=v(-.126,-.169,.018+s*.333)
   sweep(sc,[[-.394,.149,s*.223,.089,.108],[-.365,.123,s*.272,.124,.13],[-.295,.019,s*.303,.109,.114],[-.245,-.067,s*.317,.121,.123],[-.193,-.151,s*.325,.123,.126],[...elbow.toArray(),.105]],cloth,[0,0,1],29,46,(a,t)=>1+.048*Math.sin(a*3-t*4)+.071*Math.cos(a*4+t*33)*gauss(t-.74,.18))
   const arm=sweep(sc,null,cloth,[0,0,1],31,36,(a,t)=>1+.038*Math.sin(4*a+t*2)+.089*Math.sin(2*a+t*34)*gauss(t-.7,.27))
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
     arm.sweep([p(-.13,.047),p(-.062,.097),p(.046,.121),p(.23,.112),p(.528,.092),p(.64,.1),p(.715,.089),p(.77,.072),p(.81,.062)])
     cuff.sweep([p(.74,.071),p(.756,.084),p(.78,.085),p(.869,.072),p(.896,.062),p(.891,.043)])
     palm.sweep([p(.849,.046),p(.883,.049),p(.949,.045,.9),p(1,.044,.92),p(1.033,.036,.91)])
   })
 }
 const move=spline([[653,.65,.16,-.096,.668],[671,.57,.067,.036,.699],[684,.442,.058,.046,.703],[708,.654,.142,-.024,.659],[727,.446,.046,-.086,.68],[738,.621,.149,.078,.698],[750,.979,.368,.018,.648],[767,1.211,.438,.071,.628],[786,1.202,.467,.027,.616],[825,1.279,.51,-.028,.625],[1019,1.31,.53,.037,.629]])
 const out=(f,held)=>{
   f=Math.min(838,f)
   for(let arm of arms)arm(held)
   const [yaw,pitch,roll,y]=move(f)
   const reaction=1-ss(724,768,f),startle=(.84+.14*Math.sin(.22*f))*reaction
   const blink=1-.988*(ss(733,737,f)-ss(737,741,f))
   const glance=ss(726,741,f),settle=ss(742,767,f),bounce=Math.sin(f*.545)*reaction
   h.rotation.set(pitch+.027*bounce,yaw+.019*bounce,roll+.021*bounce,'YXZ')
   h.position.set(.083+.018*settle,y+.009*bounce,.034-.013*reaction)
   h.scale.setScalar(.982)
   hair.rotation.z=.018*bounce;hair.rotation.x=-.021*bounce
   gaze(startle,blink,glance,f,settle)
   speech(startle,Math.sin(.067*f))
 }
 out.eye=()=>h.localToWorld(v(0,.002,.223))
 return out
}
export function grip(p){
 let thumbs=[]
 for(let s of [-1,1]){
  const hand=group(p);hand.scale.x=s
  sweep(hand,[[.134,-.189,-.063,.025,.024],[.136,-.161,-.06,.039,.036],[.146,-.106,-.047,.042,.049],[.145,-.079,-.043,.039,.047],[.137,-.043,-.049,.035,.035],[.13,-.019,-.053,.008,.021]],skin,[0,0,1],32,36)
  for(let j=0;j<4;j++){
   let y=.015-j*.038-(s===1?.026:0),x=.142-.001*j,r=.0185-j*.00081
   const ax=.035+j*.004+(s<0?.009:0)
   sweep(hand,[[x+.016,y-.046,-.037,.008],[x+.008,y-.008,-.026,r],[x,y+.001,-.028,r*1.04],[.123,y+.003,-.05,r],[.09,y,-.057,r*.96],[.072,y-.002,-.058,r*.94],[ax+.012,y-.006,-.054,r*.83],[ax,y-.008,-.051,.003]],skin,[0,1,0],23,32)
  }
  const thumb=group(hand,.147,-.123,-.018)
  sweep(thumb,[[.003,-.058,-.035,.019,.019],[.005,-.029,-.012,.034,.032],[.001,.011,.024,.029,.026],[-.005,.032,.037,.024,.022],[-.012,.056,.047,.022,.022],[-.015,.068,.048,.023,.021],[-.019,.081,.047,.024,.022],[-.021,.098,.045,.021,.019],[-.022,.11,.045,.014,.012],[-.023,.114,.045,.001,.001]],skin,[0,0,1],36,46)
  const cap=ell(thumb,-.018,.09,.0651,.0142,.018,.0047,nail)
  cap.rotation.set(-.163,.179,.213)
  thumbs.push(f=>{
    let k=ss(682,724,f)-ss(757,810,f),hold=s===1?k:0
    thumb.rotation.z=(s===1?.042:.039)+.27*hold+.26*hold*(1-ss(729,782,f))
    thumb.rotation.x=-.016-.065*hold
    thumb.position.y=s===1?-.143+.05*hold-.026*ss(736,790,f)+.012*ss(790,825,f):-.125
  })
 }
 return f=>thumbs.forEach(t=>t(f))
}
