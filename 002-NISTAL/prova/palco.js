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
function studio(){
 let cv=document.createElement('canvas');cv.width=1920;cv.height=1080;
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
 void main(){uv=map;P=view(local(pos)+offset);N=view(local(norm));float depth=dist-P.z;gl_Position=vec4(P.xy*lens/vec2(960.,-540.),depth*1.0168-100.84,depth);}`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 uv;in vec3 N;in vec3 P;out vec4 result;
 uniform sampler2D art;uniform float dist,material;
 float stripe(float t,float width){return exp(-t*t/(width*width));}
 void main(){vec3 n=normalize(N);vec3 R=reflect(normalize(P-vec3(0,0,dist)),n);
 vec3 rgb=texture(art,uv.xy).rgb;
 float x=R.x+.38*R.y;
 float light=stripe(x-.32,.13)+.8*stripe(x+.74,.17)+.7*stripe(R.y-.65,.07);
 if(uv.z<.998){
 float f=.51+.28*sin(11.*x+R.y*4.)+.46*light;
 rgb=mix(vec3(.08,.085,.108),vec3(1.,.982,.96),clamp(f,0.,1.));
 if(material==2.)rgb*=.47;
 if(material==3.)rgb=mix(rgb,vec3(.74,.83,.94),.33);
 }else if(material==1.){
 vec3 oil=.5+.5*cos(4.*R.x+uv.x*5.+uv.y*1.7+vec3(.7,2.85,4.85));
 rgb*=.84+.16*oil;rgb+=.078*light;
 }else if(material==2.)rgb+=vec3(.08,.13,.16)*light;else rgb+=.053*light;
 result=vec4(rgb,1.);}`)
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
   gl.drawArrays(gl.TRIANGLES,0,ob.model.data.length/9)
  }return cv;
 }
}
