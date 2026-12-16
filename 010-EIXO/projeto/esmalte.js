import {finish} from './materia.js'
export function coat(m){
 m.transparent=false
  m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(rgb,alpha);',`
    float bevel=smoothstep(7.2,8.35,abs(p.x))*smoothstep(5.9,6.9,abs(p.z));
    float polish=exp(-pow(abs(R.x+R.y*.21-.36)*13.,2.));
    vec3 led=mix(a,b,.79);
    rgb=rgb*(.81+.18*max(0.,N.y))+.158*led+.12*polish*led;
    rgb+=bevel*(vec3(.18,.22,.22)+.38*led);
    gl_FragColor=vec4(rgb,alpha);
  `)
 return m
}
export function greenCandle(){
 return coat(finish(0x008249,0x11ff82,.51,.047,.04))
}
