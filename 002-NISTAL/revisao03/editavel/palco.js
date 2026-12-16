// Coordenadas da cena em unidades de palco. Câmera orbita o alvo. O eixo Y cresce para baixo.
const tau=2*Math.PI,rad=Math.PI/180,rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
function turn([x,y,z],[p,t,r],invert=false){
 if(!invert){[x,z]=rot(x,z,p*rad);[y,z]=rot(y,z,t*rad);[x,y]=rot(x,y,r*rad)}
 else{[x,y]=rot(x,y,-r*rad);[y,z]=rot(y,z,-t*rad);[x,z]=rot(x,z,-p*rad)}
 return [x,y,z]
}
function slab(w,h,d,R,b){
 let v=[],lines=[],loops=[];
 for(let side of [-1,1]){
  let rings=[];
  for(let j=0;j<=6;j++){
   let a=Math.PI*j/12,r=R-b*(1-Math.cos(a)),z=side*(d/2-b+b*Math.sin(a)),loop=[];
   for(let k=0;k<4;k++)for(let i=0;i<=14;i++){
    let t=Math.PI*(k+i/14)/2,c=Math.cos(t),s=Math.sin(t),x=(k==0||k==3?1:-1)*(w/2-R)+r*c,y=(k<2?1:-1)*(h/2-R)+r*s;
    loop.push([x,y,z,c*Math.cos(a),s*Math.cos(a),side*Math.sin(a),.5+x/w,.5+y/h,j===6?1:0])
   }
   rings.push(loop)
  }
  let last=rings.at(-1);lines.push(last.map(v=>v.slice(0,3)));
  for(let i=0;i<last.length;i++)v.push(0,0,side*d/2,0,0,side,.5,.5,1,...last[i],...last[(i+1)%last.length])
  loops.push(...(side<0?rings.reverse():rings))
 }
 for(let j=1;j<loops.length;j++){let a=loops[j-1],b=loops[j];for(let i=0;i<a.length;i++){let k=(i+1)%a.length;v.push(...a[i],...b[i],...a[k],...a[k],...b[i],...b[k])}}
 return {data:new Float32Array(v),lines}
}
function studio(W=1920,H=1080){
 let cv=document.createElement('canvas');cv.width=W;cv.height=H;
 let gl=cv.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,antialias:true});if(!gl)throw Error('WebGL 2 indisponível')
 let prog=gl.createProgram();
 function shader(kind,src){const obj=gl.createShader(kind);gl.shaderSource(obj,'#version 300 es\n'+src);gl.compileShader(obj);if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));gl.attachShader(prog,obj)}
 shader(gl.VERTEX_SHADER,`precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 map;
 uniform vec3 offset,ang,cam;uniform float lens,dist;
 out vec3 uv;out vec3 N;out vec3 P;
 mat2 r(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 local(vec3 p){p.xz=r(ang.x)*p.xz;p.yz=r(ang.y)*p.yz;p.xy=r(ang.z)*p.xy;return p;}
 vec3 view(vec3 p){p.xy=r(-cam.z)*p.xy;p.yz=r(-cam.y)*p.yz;p.xz=r(-cam.x)*p.xz;return p;}
 void main(){uv=map;P=view(local(pos)+offset);N=view(local(norm));float depth=dist-P.z;gl_Position=vec4(P.xy*lens/vec2(960.,-540.),depth*1.004-40.08,depth);}`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 uv;in vec3 N;in vec3 P;out vec4 result;
 uniform sampler2D art;
 uniform float dist,material,now,raised;
 uniform vec3 cam;
 uniform vec3 ctr[3],axisX[3],axisY[3];uniform int layers;
 float g(float x,float w){return exp(-x*x/(w*w));}
 float cardSDF(vec2 v,vec2 hw,float radius){vec2 q=abs(v)-hw+radius;return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-radius;}
 float hash(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 // Luz de área. Projete cada silhueta entre a superfície e a fonte.
 float occlusion(vec3 ray,vec2 halfSize,float radius){
  float vis=1.;
  for(int j=0;j<3;j++){
   if(j>=layers)break;
   vec3 X=axisX[j],Y=axisY[j],n=cross(X,Y);
   float a=dot(n,ray);if(a<.115)continue;
   float h=dot(n,ctr[j]-P)/a;if(h<1.||h>560.)continue;
   vec3 offset=P+ray*h-ctr[j];
   float d=cardSDF(vec2(dot(offset,X),dot(offset,Y)),halfSize,radius);
   float pen=6.+h*.53;
   vis*=1.-(.57*exp(-h*.0042))*(1.-smoothstep(-pen,pen,d));
  }
  return vis;
 }
 void main(){
  vec3 normal=normalize(N),toEye=normalize(vec3(0.,0.,dist)-P);
  vec2 st=uv.xy;
  vec2 q=st-.5;
  float inkSide=uv.z;
  vec3 albedo=texture(art,st).rgb;
  float speckle=hash(floor(st*vec2(1480.,905.)))-.5;
  if(material==2.&&inkSide>.997){
    float d=cardSDF(q,vec2(.5),.28);
    float bulge=smoothstep(-.32,-.046,d);
    normal=normalize(normal+vec3(q*(.47+.56*bulge),0.));
  }
  vec3 r=reflect(-toEye,normal);
  float x=r.x+.33*r.y-.54*cam.x;
  float silver=1.-clamp(dot(normal,toEye),0.,1.);
  float fres=pow(silver,3.);
  float soft=g(x+.54,.29)+.6*g(x-.77,.16)+.43*g(r.y+.8,.094);
  float strip=g(x+.42,.028)+.78*g(x-.61,.05)+.65*g(r.y-.38,.05);
  vec3 rgb=albedo;
  if(inkSide<.999){
   float metal=.37+.15*r.y+.13*sin(r.x*13.+r.y*3.)+.082*sin(x*21.)+.29*soft+.47*strip;
   vec3 darkMetal=vec3(.72,.79,.88)*max(.07,metal)+.14*fres;
   vec3 paleMetal=vec3(.91,.935,1.)*max(.16,metal+.16)+.26*fres;
   rgb=(material==0.||material==2.)?darkMetal:paleMetal;
   if(material==0.)rgb*=.83;
   if(material==2.)rgb=rgb*vec3(.42,.54,.60)+vec3(.012,.4,.21)*g(r.y-.5,.42);
   if(material==3.||material==1.)rgb=mix(rgb,albedo,.28);
   rgb+=.4*g(inkSide-.74,.14)+.25*strip;
   rgb+=speckle*.026;
  }else if(material==2.){
   float broad=.44*g(r.x+.46,.24)*g(r.y+.32,.54);
   float line=.23*g(x+.82,.05)+.13*g(r.y+.48,.06);
   float luminous=smoothstep(.24,.63,albedo.g);
   rgb=albedo+vec3(.65,.79,.97)*(broad+line+.09*soft)*(1.-luminous*.71);
   rgb+=vec3(.0,.35,.19)*g(r.y-.68,.24)*g(r.x-.36,.47);
   rgb+=vec3(.4,.61,.69)*fres+speckle*.013;
  }else if(material==1.){
   float clean=smoothstep(.14,.55,albedo.g);
   float field=1.77*st.x+1.22*st.y+2.92*r.x-2.15*r.y+.51*sin(st.y*3.4+st.x*4.+r.y*4.);
   vec3 oil=.5+.5*cos(3.18*field+vec3(0.,2.1,4.2));
   vec3 foil=vec3(.59,.62,.66)+oil*vec3(.405,.368,.325);
   rgb=mix(albedo,mix(foil,albedo,.48),clean);
   float scan=dot(q,vec2(.93,.32))+.58*r.x-.45*r.y;
   float fine=sin(268.*length(st-vec2(.87,.74))+31.*r.x);
   rgb+=clean*(.074*g(scan+.14,.119)+.021*g(scan+.29,.016)+.030*soft+.009*fine+.036*speckle);
   float silk=smoothstep(.943,.995,min(albedo.r,min(albedo.g,albedo.b)));
   rgb+=.078*fres+silk*(.04+.072*g(scan+.06,.31));
   if(!gl_FrontFacing&&normal.z<0.)rgb=vec3(.26,.35,.35)+.13*oil+.17*soft;
  }else if(material==3.){
   float lum=smoothstep(.1,.48,albedo.g);
   float scan=q.x+.17*q.y+.89*r.x-.38*r.y;
   float diffuse=.9+.094*clamp(dot(normal,normalize(vec3(-.35,-.47,1.))),0.,1.);
   float vis=occlusion(vec3(.31,.49,1.),vec2(409.,250.),39.);
   rgb=(albedo*diffuse+lum*(.11*g(scan,.14)+.036*soft+.018*speckle))*vis;
   rgb+=.051*strip*lum+.045*fres;
  }else if(material==4.){
   float contour=cardSDF(q*vec2(776.,199.),vec2(388.,99.5),37.);
   rgb=mix(rgb,vec3(.025,.68,.38),raised*(1.-smoothstep(6.1,8.3,-contour)));
   rgb+=.022*soft;
  }else{
   float d=cardSDF(q*vec2(920.,1910.),vec2(460.,955.),141.);
   if(d>-14.)rgb=vec3(.018,.024,.027)+.08*soft+.21*strip;
   else{
    float k=occlusion(vec3(-.11,-.22,1.),vec2(388.,99.5),38.);
    float glass=.041*g(r.x+r.y*.65-.21,.15)+.09*fres;
    rgb=rgb*k+glass;
   }
  }
  result=vec4(clamp(rgb,0.,1.),1.);
 }`)
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const u=k=>gl.getUniformLocation(prog,k),cache=new Map();
 return function(scene){
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(u('cam'),scene.cam.map(x=>x*rad));gl.uniform1f(u('dist'),scene.dist);gl.uniform1f(u('lens'),scene.lens)
  for(let ob of scene.objects){
   if(!cache.has(ob.model)){
    let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,ob.model.data,gl.STATIC_DRAW)
    let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ob.tex);gl.generateMipmap(gl.TEXTURE_2D)
    cache.set(ob.model,{vb,tex})
   }
   let {vb,tex}=cache.get(ob.model);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindTexture(gl.TEXTURE_2D,tex)
   for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,36,j*12)}
   gl.uniform3fv(u('offset'),ob.pos);gl.uniform3fv(u('ang'),ob.angle.map(x=>x*rad));gl.uniform1f(u('material'),ob.mat)
   let layers=[]
   if(ob.mat===3)layers=scene.objects.filter(obj=>obj.mat===3&&obj.id>ob.id)
   if(ob.mat===0)layers=scene.objects.filter(obj=>obj.mat===4)
   gl.uniform1i(u('layers'),layers.length)
   gl.uniform1f(u('raised'),clamp(ob.reveal||0))
   for(let j=0;j<layers.length;j++){
    const a=layers[j],V=p=>turn(p,scene.cam,true);
    gl.uniform3fv(u('ctr['+j+']'),V(a.pos))
    gl.uniform3fv(u('axisX['+j+']'),V(turn([1,0,0],a.angle)))
    gl.uniform3fv(u('axisY['+j+']'),V(turn([0,1,0],a.angle)))
   }
   gl.drawArrays(gl.TRIANGLES,0,ob.model.data.length/9)
  }return cv;
 }
}
