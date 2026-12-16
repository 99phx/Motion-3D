import {ss,mix,rand,W,H,glow} from './base.js'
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

// Atravessamos franjas mais próximas que as velas. O pé da série permanece
// entre as nuvens, enquanto a extremidade acesa avança em direção à asa.
export function nevoa(c,clouds,t){
 if(t<477||t>642)return
 c.save()
 const fly=ss(477,513,t)*(1-ss(607,640,t))
 const bank=(i,x,y,w,a,theta)=>{
   if(a<=0)return
   c.save();c.translate(x,y);c.rotate(theta)
   c.globalAlpha=a;c.drawImage(clouds[i],-w*.5,-w*.25,w,w*.5)
   c.restore()
 }
 // O banco de vapor fica inclinado pelo vento aparente da câmera.
 const q=t-520,near=ss(542,601,t)
 bank(4,-199+1.24*q,1326+1.8*q+203*near,1450+2.5*q,.81*fly,.09)
 bank(1,1+2.71*q,1617+.26*q+127*near,1851+1.7*q,.99*fly,-.033)
 bank(2,875+3.6*q,1724+2.1*q,1730+q*1.36,.57*fly,.14)
 // Velocidades independentes impedem que a névoa pare junto com a câmera.
 for(const [i,f,x,y,w,p,r,life] of [
  [3,477,-225,646,1281,.8,.15,29],[1,486,1007,768,1153,.59,-.24,34],
  [5,500,81,803,1240,.9,.07,39],[0,512,1281,926,1657,.54,-.15,37],
  [4,532,-116,935,1113,.67,.12,47],[2,553,911,1207,1434,.58,-.11,54],
  [5,567,157,1082,928,.7,.16,61],[4,588,243,1348,1122,.6,-.14,51]
 ]){
   const u=(t-f)/life
   if(u<=0||u>=1)continue
   const z=1-.53*u
   bank(i,540+(x-540)/z+174*u,y+u*786/z,w/z,p*ss(0,.35,u)*(1-ss(.74,1,u)),r)
 }
 c.restore()
}

// A luz da ponta atravessa a névoa em primeiro plano. Faíscas curtas
// acompanham o movimento do ar sem cobrir o contorno da última vela.
export function centelha(c,x,y,t){
 if(t<489||t>601)return
 const k=ss(489,530,t)*(1-ss(578,601,t)),h=(1-.53*ss(525,591,t))
 c.save();c.translate(x,y);c.scale(h,h)
 c.globalCompositeOperation='screen';c.globalAlpha=k
 glow(c,0,8,158,139,'#00e695',.23)
 glow(c,0,0,92,4,'#a8ffe8',.73)
 glow(c,0,-1,9,11,'#baffed',.71)
 c.globalCompositeOperation='source-over'
 for(let i=0;i<36;i++){
   const z=((t-487)/(15+rand(i+87)*9)+rand(i+71))%1
   const vx=297*(rand(i+403)-.49),vy=62+87*rand(i+71)
   const trail=a=>[vx*a+.5*a*a*63,(vy-90)*a+232*a*a]
   c.globalAlpha=k*4*z*(1-z)*.86
   c.beginPath();c.moveTo(...trail(z));c.lineTo(...trail(z-.045))
   c.strokeStyle=i%4?'#13eca5':'#ffb52f'
   c.lineWidth=1+1.29*rand(i);c.lineCap='round';c.stroke()
 }
 c.restore()
}
