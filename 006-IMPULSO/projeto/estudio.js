import {T,group,mesh,ss,mix,TAU,D,grad,glow,rand,W,H} from './base.js'
// Duas curvas de vidro extrudado com estrias em relevo. O telefone está na frente
// do cenário. O reflexo acompanha o giro da lente e a ativação do agente.
export function studio(sc){
 const root=group(sc),clock={value:0},night={value:0},energy={value:0}
 const shapes=[]
 for(let j=0;j<2;j++){
   let geo=new T.PlaneGeometry(1,1,184,88)
   let {position:p,uv}=geo.attributes
   for(let k=0;k<p.count;k++){
     const u=uv.getX(k),v=uv.getY(k),a=(u-.5)*3.85,sgn=j?1:-1
     const r=.84+1.54*v,g=TAU*v*11
     const x=sgn*(r-.32*Math.cos(1.75*a+v*1.45+j*1.53)+a*(j?.27:-.21))
     p.setXYZ(k,x+.017*Math.sin(g),1.86*a,.16*Math.sin(a*1.11+v*2.1)+.18*v+.028*Math.sin(g+.42))
   }
   geo.computeVertexNormals();geo.computeBoundingSphere()
   let m=new T.ShaderMaterial({uniforms:{clock,night,energy,no:{value:j}},side:T.DoubleSide,
    vertexShader:`
     varying vec3 N,E;varying vec2 U;
     void main(){U=uv;N=normalMatrix*normal;E=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(-E,1.);}
    `,fragmentShader:`
    varying vec3 N,E;varying vec2 U;uniform float clock,night,energy,no;
    float pulse(float v,float w){return exp(-v*v/(w*w));}
    void main(){
      vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);
      float edge=pow(1.-abs(dot(e,n)),3.);
      float vein=pulse(fract(U.y*11.)-.5,.068);
      float light=.5+.5*sin(4.8*U.x-2.46*U.y+clock*.027+no*.72);
      float path=pulse(U.x-(.48+.37*sin(clock*.019+no*1.75)),.075);
      float strip=pulse(r.y+.25*r.x-.57,.17)+.51*pulse(r.x+.64,.076);
      vec3 a=mix(vec3(.006,.064,.64),vec3(.41,.73,1.),light*light);
      vec3 color=mix(a,vec3(.84,.955,1.),.012+.16*edge+.06*n.z*n.z+.17*pow(1.-U.y,3.));
      color+=vec3(.53,.64,.77)*(.117*vein+.42*strip+.11*pow(light,5.));
      color+=vec3(.07,.69,1.)*energy*(.15+.51*path);
      vec3 low=vec3(.001,.002,.006)+vec3(.002,.022,.145)*(.12+strip+.81*light+.37*vein);
      float sheen=pulse(U.y-.12-.11*sin(U.x*8.+clock*.022),.081);
      color*=.69+.31*pulse(U.y,.34);
      color+=vec3(.24,.36,.54)*sheen;
      color=mix(color,low,1.-(1.-night)*(1.-night));
      color=mix(color,vec3(.00062,.0012,.0036),smoothstep(269.,310.,clock));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`})
   shapes.push(mesh(root,geo,m))
 }
 return function draw(c,f,fl){
   clock.value=f;night.value=ss(203,275,f);energy.value=ss(159,198,f)*(1-ss(203,232,f))
   const launch=ss(112,184,f),exit=ss(237,311,f)
   root.visible=f>112&&f<314
   if(!root.visible)return
   const t=(f-160)/76
   for(const [j,o] of shapes.entries()){
     const d=7940+j*2840
     const s=(747+37*j+64*t)*d/fl
     const dir=j?1:-1,slide=(2100*(1-launch)+exit*1140)
     o.position.set((dir*(slide-106+68*Math.sin(.042*f+j))+132*Math.cos(t*1.84))*d/fl,(-74+123*j-158*t)*d/fl,-d)
     o.rotation.set((7+2*j+2*t)*D,(j?1:-1)*(.063+.13*Math.sin(t+.9)),(.171+.23*Math.sin(t*1.2+j)),'ZXY')
     o.scale.setScalar(s)
   }
 }
}
export function sky(c,f){
 const dark=ss(201,277,f)
 c.fillStyle=grad(c,0,0,0,H,'#9ebdfb','#fbfdff','#ffffff','#d5e9ff','#a9cafe')
 c.fillRect(0,0,W,H)
 c.save()
 if(f<169){
   c.globalAlpha=1-ss(104,169,f)
   c.fillStyle=grad(c,0,0,0,H,'#7499ff','#cbe3ff','#eff7ff','#f8fbff','#c5dcff','#6191ff')
   c.fillRect(0,0,W,H);glow(c,960,440,985,589,'#ffffff',.85)
   glow(c,132,1102,1470,312,'#1a41ec',.71)
   glow(c,1680,1084,1115,281,'#1052ff',.72)
 }
 c.globalAlpha=dark;c.fillStyle='#020309';c.fillRect(0,0,W,H)
 const iris=1-ss(239,329,f)
 glow(c,1066,487,1280,930,'#113ee2',.83*iris+.041)
 glow(c,1211,430,570,742,'#028ebf',.56*iris)
 c.restore()
}
