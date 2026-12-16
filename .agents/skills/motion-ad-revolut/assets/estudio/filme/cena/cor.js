import {T,soft,clamp} from './base.js'
// Instante, fundo, meio-tom, caixa de luz, reflexo lateral. Cores visíveis em sRGB.
const pal=[
 [0,    'DAE7FF','F4F7FC','F6FBFF','77B5FF'],
 [1.48, 'ABC9FA','F8FBFF','FEFEFF','79B6FC'],
 [2.73, '6099F0','E8F3FF','FFFFFF','3979EA'],
 [3.67, '1C49C4','638FE8','BBD7FF','2356DD'],
 [5.30, 'C5DBFF','F6F9FF','FFFFFF','8DB4FF'],
 [7.88, 'DDE8FE','FCFCFF','F7FBFF','94C7FF'],
 [11.8, 'ADCFFF','F5FBFF','FFFFFF','6599FE'],
 [13.31,'DCE9FF','F8FBFF','FEFEFF','8BAEFA'],
 [15.62,'E6EEFF','FAFAFB','FFFFFF','9BC8FF'],
 [17.91,'D8E9FF','FCFFFF','FFFFFF','7BAFFF'],
 [19.47,'B4CDFB','FAFAFF','FEFEFF','759DF6'],
 [20.80,'CBEAFF','F6FBFF','FCFEFF','8AE4E5'],
 [22.04,'DFEBFF','FCFDFF','FFFFFF','95BFFE'],
 [22.40,'030D24','0A225B','1758CD','275CEA'],
 [23.38,'020717','071843','125ABE','204FEB'],
 [24.56,'020717','061236','073D98','145ADC']
].map(([t,...colors])=>[t,...colors.map(x=>new T.Vector3(...x.match(/../g).map(y=>parseInt(y,16)/255)))])
export function iluminar(uniforms,t){
 let i=0;while(i<pal.length-2&&pal[i+1][0]<t)i++
 const a=pal[i],b=pal[i+1],q=soft(t,a[0],b[0])
 for(let [j,key] of ['deep','mid','high','accent'].entries())uniforms[key].value.lerpVectors(a[j+1],b[j+1],q)
 uniforms.wall.value=t
}
