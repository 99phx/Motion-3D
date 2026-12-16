// Geometria em pixels do palco. Frente e verso têm UVs próprias. Um anel de vértices por seção do chanfro.
function studio(W,H){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,alpha:true});
 if(!gl) throw Error('O editor requer WebGL 2. Abra o MP4 para ver o render.');
 const program=gl.createProgram();
 function shader(type,s){const h=gl.createShader(type);gl.shaderSource(h,'#version 300 es\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(program,h)}
 shader(gl.VERTEX_SHADER,`precision highp float;
 layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;
 out vec3 N;out vec3 L;out vec3 P;
 uniform vec3 angles;uniform vec2 origin;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 turn(vec3 v){v.xz=rot(angles.y)*v.xz;v.yz=rot(angles.x)*v.yz;v.xy=rot(angles.z)*v.xy;return v;}
 void main(){P=turn(pos);L=pos;N=turn(normal);
 float w=1.-P.z/2800.;
 vec2 s=((origin-vec2(540.,960.))*w+P.xy)/vec2(540.,-960.);
 gl_Position=vec4(s,-P.z/1500.,w);}`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 N;in vec3 L;in vec3 P;out vec4 col;
 uniform vec3 whd;uniform sampler2D tex;
 uniform float phone, fade;uniform vec3 coral;
 float stripe(float x,float c,float w){return exp(-pow(abs(x-c)/w,2.));}
 void main(){
 vec3 n=normalize(N),v=normalize(vec3(-P.xy,2800.-P.z)),r=reflect(-v,n);
 float a=r.x+.32*r.y, fres=pow(1.-abs(dot(n,v)),3.);
 float studioLight=.76*stripe(a,-.5,.18)+.55*stripe(a,.74,.09)+.36*stripe(r.y,-.58,.2);
 float edge=.5+.5*dot(n,normalize(vec3(-.4,-.8,1.)));
 float bevel=abs(L.z)/(whd.z*.5);
 vec2 uv=L.xy/whd.xy+.5;
 if(L.z<0.)uv.x=1.-uv.x;
 vec4 art=texture(tex,uv);
 vec3 rgb;
 float alpha=1.;
 if(phone>.5){
  float shine=.39+.36*sin(5.*a+3.*r.y)+.28*stripe(r.y,-.7,.3)+studioLight;
  rgb=vec3(1.,.945,.895)*clamp(shine,.11,1.);
  if(bevel>.999 && L.z>0.)rgb=art.rgb;
  else if(bevel>.94)rgb=mix(vec3(.043,.035,.046),rgb,.23);
  if(abs(L.x)>whd.x*.494 && abs(abs(L.y)-whd.y*.39)<3.) rgb*=.44;
 }else{
  vec3 cream=vec3(1.,.987,.957);
  float face=step(0.,L.z);
  vec3 base=mix(cream,mix(coral,vec3(1.,.55,.17),clamp(.37-uv.y*.53+uv.x*.19,0.,1.)),face);
  float spec=studioLight*.32+.045*stripe(a,0.,.6);
  rgb=base*(.86+.16*edge)+vec3(spec,spec*.9,spec*.65);
  if(bevel<.999){
    vec3 side=mix(vec3(.98,.67,.49),coral,smoothstep(-.72,.42,L.z/(whd.z*.5)));
    rgb=mix(side,base,smoothstep(.48,.999,bevel))*(.61+.39*edge)+vec3(.74,.72,.68)*studioLight+vec3(.31,.3,.26)*fres;
    rgb+=.16*stripe(bevel,.42,.08);
    alpha=1.-fade;
  }else{
    rgb=mix(rgb,art.rgb,art.a);
    alpha=1.-fade*(1.-art.a);
  }
 }
 col=vec4(clamp(rgb,0.,1.)*alpha,alpha);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(let a=0;a<2;a++){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,a*12)}
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 return function({x,y,w,h,d,r,b,ax=0,ay=0,az=0,phone=0,fade=0,art,tint}){
  const mesh=[],rings=[];
  function ring(z,dr,ns,nz){
   let p=[];for(let j=0;j<4;j++)for(let i=0;i<=24;i++){
    let t=(j+i/24)*Math.PI/2,dx=Math.cos(t),dy=Math.sin(t);
    p.push([(j==0||j==3?1:-1)*(w/2-r)+dx*(r-dr),(j<2?1:-1)*(h/2-r)+dy*(r-dr),z,dx*ns,dy*ns,nz])
   }return p
  }
  for(let s of [-1,1]){
   const seq=[];for(let i=0;i<=12;i++){
    let t=Math.PI*i/24;seq.push(ring(s*(d/2-b+b*Math.sin(t)),b*(1-Math.cos(t)),Math.cos(t),s*Math.sin(t)))
   }
   let last=seq.at(-1);for(let i=0;i<last.length;i++)mesh.push(0,0,s*d/2,0,0,s,...last[i],...last[(i+1)%last.length])
   rings.push(...(s<0?seq.reverse():seq))
  }
  for(let j=1;j<rings.length;j++){const a=rings[j-1],c=rings[j];for(let i=0;i<a.length;i++){const k=(i+1)%a.length;mesh.push(...a[i],...a[k],...c[i],...c[i],...a[k],...c[k])}}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STREAM_DRAW);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);gl.generateMipmap(gl.TEXTURE_2D);
  const loc=n=>gl.getUniformLocation(program,n);
  gl.uniform2f(loc('origin'),x,y);gl.uniform3f(loc('angles'),ax,ay,az);gl.uniform3f(loc('whd'),w,h,d);gl.uniform1f(loc('phone'),phone);gl.uniform1f(loc('fade'),fade);
  gl.uniform3fv(loc('coral'),tint.match(/\w\w/g).map(a=>parseInt(a,16)/255))
  gl.drawArrays(gl.TRIANGLES,0,mesh.length/6);return canvas
 }
}
