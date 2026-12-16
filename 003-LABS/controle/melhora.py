from pathlib import Path
s=Path('../controle/voo1.js').read_text().replace('25,9,18,-11','20,26,-4,-15').replace('39,13,22,-4','31,28,-5,-10').replace('50,11,19,0','47,22,-6,-7').replace('52,6,12,5','57,14,-3,-4').replace('49,-3,2,7','54,1,2,3')
s=s.replace('function jet(scene){','''function cockpit(root,rows,sign){
  const path=new T.CatmullRomCurve3(rows.map(a=>v(...a))).getPoints(460)
  function dim(x){
    const j=path.findIndex(q=>q.x>=x),a=path[j-1],b=path[j],t=(x-a.x)/(b.x-a.x)
    return [mix(a.y,b.y,t)+.021,mix(a.z,b.z,t)]
  }
  function pos(x,a){let [r,y]=dim(x);return [x,y+Math.sin(a)*r,sign*Math.cos(a)*r]}
  const bounds=[[.18,12.84,13.37],[.38,12.94,13.77],[.65,13.14,14.69],[.98,13.42,15.64],[1.571,13.61,15.88]]
  for(let i=0;i<bounds.length-1;i++){
    let [angle,L,R]=bounds[i],[ang,l,r]=bounds[i+1]
    const pts=[],idx=[],uv=[]
    for(let a=0;a<=12;a++)for(let b=0;b<=18;b++){
      let t=.025+.95*a/12,p=.02+b/18*.96,aa=mix(angle,ang,t)
      pts.push(...pos(mix(mix(L,l,t),mix(R,r,t),p),aa));uv.push(p,t)
      let k=pts.length/3-1;if(a&&b)idx.push(k-20,k-1,k,k-20,k,k-19)
    }
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
    mesh(root,g,mat(0x0c2342,{roughness:.26,metalness:.37,side:T.DoubleSide}))
  }
}
function jet(scene){''').replace('const r=group(scene)','const r=group(scene),fans=[]')
s=s.replace('shell(r,[[-18','const body=[[-18').replace('[17.57,.001,-.42]],paint)','[17.57,.001,-.42]];shell(r,body,paint)')
s=s.replace('for(let j=0;j<22;j++){let a=TAU*j/22,b=box(eng','let rotor=group(eng);fans.push(rotor);for(let j=0;j<22;j++){let a=TAU*j/22,b=box(rotor')
s=s.replace('return {r,portal}', 'return {r,portal,fans}').replace('let {r,portal}=jet(sc)','let {r,portal,fans}=jet(sc)')
s=s[:s.index('  for(let i=0;i<5;i++){')]+'''  cockpit(r,body,s)
'''+s[s.index('  let lettering='):]
s=s.replace('r.rotation.x=-bank*D','fans.forEach(q=>q.rotation.x=f*.598);r.rotation.x=-bank*D')
s=s.replace("let inside=ctx(1360,2040),texin=tex(inside,false),view=ctx(1920,1080),cabin", "let view=ctx(1920,1080),texin=tex(view,false),cabin").replace("let inner=flat(0xffffff,{map:texin})","""let inner=new T.ShaderMaterial({uniforms:{im:{value:texin},k:{value:0}},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D im;uniform float k;void main(){
   vec2 uv=gl_FragCoord.xy/vec2(1920.,1080.);
   vec3 rgb=texture2D(im,uv).rgb;
   gl_FragColor=vec4(mix(vec3(.004,.03,.107),rgb,k),1.);
   #include <colorspace_fragment>
 }`})""")
s=s[:s.index('    let q=ss(664')]+'''    inner.uniforms.k.value=ss(665,684,f)
'''+s[s.index('    texin.needsUpdate'):]
Path('voo.js').write_text(s)
