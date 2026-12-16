import {ss,mix,rand,W,H} from './base.js'
// Nuvens em profundidades diferentes. A lente avança entre as camadas.
// O vão fica sobre a ponta da vela. O avião já voa atrás da última nuvem.
export function climb(c,clouds,f){
 if(f<=386||f>505)return
 c.save()
 const lift=ss(386,423,f)
 // z inicial, velocidade, x e y em relação ao eixo, tamanho, textura.
 const banks=[
  [1.24,.0073,-.46,-.89,1.81,0],[1.24,.0082,.42,-.74,1.91,2],
  [1,.0096,-.07,-.24,2.01,1],[.91,.0102,.68,.27,1.77,3],
  [.94,.0104,-.69,.21,1.93,2],[1.21,.011,.27,-1.02,1.95,4],
  [.84,.0112,.54,-.83,1.99,5],[.78,.0117,-.54,-.93,1.75,3],
  [.66,.012,-.59,-.86,1.63,1],[.86,.013,.62,-.99,1.59,0]
 ]
 for(const [i,[d,s,off,x,w,k]] of banks.entries()){
   const t=f-390
   const z=d-s*t
   if(z<.11)continue
   const width=1000*w/z
   const cx=540+1000*(off+.021*Math.cos(.07*t+i))/z
   const cy=960+1000*(x+.0119*t+.1*Math.sin(.041*t+i))/z
   if(cy-width*.25>H||cy+width*.25<0||cx-width*.5>W||cx+width*.5<0)continue
   c.globalAlpha=lift*(.81+.18*rand(i+27))*ss(.13,.29,z)
   c.drawImage(clouds[k],cx-width*.5,cy-width*.25,width,width*.5)
 }
 c.restore()
}
// Mechas no primeiro plano passam mais rápido e deslocam as laterais
// antes de o avião aparecer. Conservam uma abertura para a barra verde.
export function edges(c,clouds,f){
 if(f<463||f>538)return
 c.save()
 for(let j=0;j<8;j++){
   const dir=j%2?1:-1,t=(f-463-j*4.73)/39
   if(t<=0||t>=1)continue
   const z=1.4-1.14*t
   const w=(1930+440*rand(j+21))/z
   const x=540+dir*(693+194*rand(j+51)+531*t)/z
   const y=115+(1870*t-138)/z
   c.globalAlpha=ss(0,.53,t)*(1-ss(.77,1,t))*.94
   c.drawImage(clouds[(j+1)%6],x-w/2,y-w*.25,w,w*.5)
 }
 c.restore()
}
