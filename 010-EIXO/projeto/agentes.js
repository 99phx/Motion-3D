import {T,ctx,tex,rect,glow,txt,spline,clamp,ss,mix,D,TAU,flat,group,pose,rand,v,mesh} from './base.js'
import {bot,colors,party} from './mascote.js'
export {bot,colors}
export const bounce=(t,rate=.3,loss=.13)=>t<0?0:1-Math.exp(-loss*t)*(Math.cos(rate*t)+loss/rate*Math.sin(rate*t))

// O ator salta para a lente, encara o espectador e mergulha até o vidro.
// O diâmetro projetado determina a profundidade. Os últimos quadros usam o
// ponto do vidro como destino, com velocidade diferente de zero no toque.
const jump=spline([[-9,544,1504,449,0,3,-6],[0,536,1234,490,0,2,-4],
 [8,527,985,514,1,-1,3],[19,531,820,641,1,-1,6],[30,542,784,819,0,0,1],
 [39,545,818,916,-1,0,-4],[48,544,884,861,0,1,-2],
 [58,541,935,727,1,1,2],[70,540,959,586,0,0,1],
 [78,540,960,493,0,0,0],[84,540,960,432,0,0,0],[91,540,960,367,0,0,0]])
// Os seis agentes emolduram a trajetória e ficam no plano de partida.
const ensemble=[
 [155,1025,178,-1],[292,695,201,-1],[746,651,195,1],
 [888,975,206,1],[819,1391,177,1],[224,1421,205,-1]
]
export function elenco(sc){
 const frame=group(sc),bots=colors.map((_,i)=>bot(frame,i,true)),hero=bots[0]
 const shade=ctx(400,200)
 glow(shade,200,100,200,100,'#092a72',.97)
 const shadowMap=tex(shade)
 const shadows=ensemble.map(()=>mesh(frame,new T.PlaneGeometry(1,1),flat(0xffffff,{map:shadowMap,transparent:true,depthWrite:false})))
 const radius=279
 function draw(c,u,fl){
   const t=u-79
   frame.visible=t<128
   if(!frame.visible)return
   const [x,y,w,yaw,pitch,bank]=jump(t)
   // A base parte comprimida e o centro já sobe no primeiro quadro.
   const crouch=1-ss(-3,5.4,t),stretch=ss(-1,7,t)-ss(7,20,t)
   const pulse=1-ss(0,36,t),push=ss(0,18,t)-ss(18,38,t)
   const travel=ss(10,62,t)
   c.save()
   c.globalAlpha=1-ss(16,53,t)
   glow(c,538,1452+12*push,472+81*push,62+54*push,'#1442b3',.23+.27*pulse)
   glow(c,539,1448,207+80*push,21+31*push,'#031837',.49*(1-ss(-3,10,t)))
   if(t<31){
     let r=1-(1-clamp((t+1)/32))**1.85
     c.save();c.translate(538,1456);c.scale(1,.26)
     for(let j=0;j<3;j++){
       c.strokeStyle='rgba(36,112,255,'+(.57*(1-r)*(1-j*.19))+')'
       c.lineWidth=6*(1-r)+1;c.beginPath();c.arc(0,0,62+r*(870-78*j),0,TAU);c.stroke()
     }
     c.restore()
   }
   for(let i=0;i<59;i++){
     const d=t+1.4-rand(i)*5.6,k=clamp(d/(21+rand(i+19)*17))
     if(k<=0||k>=1)continue
     const a=i*2.4,xx=527+Math.cos(a)*k*(320+rand(i)*356)
     const yy=1441-k*(1-k)*4*(69+rand(i+36)*299)+k*51
     const z=(3+10*rand(i+141))*Math.sin(k*Math.PI)
     rect(c,xx,yy,z,z,.8,party[i%7])
   }
   c.restore()
   // Mudança de paralaxe no mergulho. As partículas passam atrás do ator.
   if(t>=35&&t<84){
     c.save()
     for(let j=0;j<46;j++){
       const z=(t-35-24*rand(j+591))/(16+9*rand(j+253))
       if(z<0||z>1)continue
       const a=j*2.4,r=296+(1-z)**2*(479+279*rand(j+31))
       const len=14+60*(1-z)*(1-z)
       c.save()
       c.translate(540,960);c.rotate(a)
       c.globalAlpha=Math.sin(z*Math.PI)**2*.53
       rect(c,r,0,len,2.4+3*rand(j),3,j%3?'#6298ff':'#ffffff')
       c.restore()
     }
     c.restore()
   }
   // A câmera acompanha o salto. O pequeno atraso da reação difere por personagem.
   for(let j=0;j<ensemble.length;j++){
     const actor=bots[j+1],sh=shadows[j]
     const [a,b,size,side]=ensemble[j],p=t-j*1.12
     const spring=bounce(p,.282,.134)
     const phase=t*.035+j*TAU/6
     const leave=ss(19+j*.84,62+j*.68,t),room=ss(-2,26,t)
     const nearTop=j===1||j===2,nearBase=j>3
     const px=a+side*(room*(nearTop?137:42)+14*Math.sin(phase*2)+leave*(nearTop?416:430))
     const py=b+20*Math.sin(phase*2.5)+44*(1-spring)-27*Math.sin(p*.12)
                +(nearTop?-1:1)*(room*(nearBase?63:39)+leave*(nearTop?604:538))
     const sizePx=size*(1+.043*Math.sin(t*.193+j)+.06*spring+.165*travel+.36*leave)
     const depth=4560+532*Math.cos(j*.97+.023*t)-1423*travel
     actor.o.position.set((px-540)*depth/fl,(960-py)*depth/fl,-depth)
     actor.o.scale.setScalar(sizePx*depth/fl)
     actor.o.rotation.set(.055*Math.sin(phase),-.21*side-.094*Math.cos(phase),.185*Math.cos(j+p*.084))
     actor.o.visible=Math.abs(px-540)<540+sizePx*.85&&t<79
     actor.wink(t+17,0)
     sh.visible=actor.o.visible
     if(sh.visible){
       sh.position.set((px-540)*depth/fl,(960-py-sizePx*.59-12*Math.sin(phase))*depth/fl,-depth-52)
       sh.scale.set(sizePx*1.48*depth/fl,sizePx*.277*depth/fl,1)
       sh.material.opacity=.185*(1-leave)
     }
   }
   if(t<44){
     const title='Agentes de IA',width=125
     c.save()
     c.font='800 125px Display';c.letterSpacing='-3.75px'
     const first=540-c.measureText(title).width/2
     for(let i=0;i<title.length;i++){
       const h=t+4-i*.58,out=ss(15+i*.24,38+i*.24,t)
       const spring=bounce(h,.268,.162)
       c.globalAlpha=(.54+.46*ss(-3,9,h))*(1-out)
       const xx=first+c.measureText(title.slice(0,i)).width
       txt(c,title[i],xx,355+51*(1-spring)-403*out,width,800,i>=11?'#1a41ec':'#07123a','left',-.03)
     }
     c.restore()
   }
   hero.o.visible=t<108
   pose(hero.o,[x,y,w,yaw,pitch,bank],fl,2*radius)
   hero.o.scale.set(2*radius*(1+.18*crouch-.084*stretch),2*radius*(1-.214*crouch+.146*stretch),2*radius)
   // Os olhos estão na superfície. O eixo local aponta para a lente.
   oAim(hero.o,pitch,yaw,bank)
   const wink=ss(19,23,t)-ss(24,29,t)
   hero.wink(t+34,wink)
   hero.decay.value=(t-88)/18
   const d=hero.body.children[0].material.uniforms
   d.surprise.value=.83*(ss(-1,5,t)-ss(9,17,t))+.89*(ss(60,77,t)-ss(82,86,t))
   d.mood.value=.145*(ss(8,18,t)-ss(27,35,t))+.12*(ss(43,48,t)-ss(48,56,t))
   d.blink.value.set(0,wink)
   d.drift.value=.11*Math.sin(.169*t)
   // O impulso do corpo não tira os olhos da lente.
   hero.body.rotation.x*=.21;hero.body.rotation.y*=.11;hero.body.rotation.z*=.42
   hero.body.position.multiplyScalar(.36)
 }
 function oAim(o,pitch,yaw,bank){
   o.quaternion.setFromUnitVectors(v(0,0,1),o.position.clone().negate().normalize())
   o.rotateZ(-bank*D);o.rotateX(pitch*D);o.rotateY(yaw*D)
 }
 function touch(u,cell,fl){
   let t=u-79
   if(t<46||t>127)return
   const o=hero.o,[px,py,w]=jump(t)
   const squash=ss(84,87.7,t)-ss(87.7,94,t)
   const flat=ss(87,93,t)-ss(93,106,t)
   const nd=1-.82*squash-.55*flat
   const scale=2*radius-36*ss(94,110,t)
   const spot=cell.localToWorld(v(0,106,scale*.5*nd+1.35))
   const gap=Math.max(0,84-t),connect=ss(65,81,t)
   const depth=mix(fl*2*radius/w,-spot.z-61*gap,connect)
   const arrive=ss(58,80,t)
   const x=mix(px,540+spot.x*fl/-spot.z,arrive)
   const y=mix(py,960-spot.y*fl/-spot.z,arrive)
   o.position.set((x-540)*depth/fl,(960-y)*depth/fl,-depth)
   o.scale.set((1+.625*squash+.145*flat)*scale,(1+.461*squash+.117*flat)*scale,nd*scale)
   o.quaternion.slerp(cell.quaternion,ss(69,84,t))
   const t0=ss(58,79,t)
   hero.body.position.multiplyScalar(1-t0)
   hero.body.scale.lerp(v(1,1,1),t0)
   for(const a of ['x','y','z'])hero.body.rotation[a]*=1-t0
   const d=hero.body.children[0].material.uniforms
   if(t>63)d.blink.value.setScalar(ss(82.8,85.7,t)-ss(89,93,t))
 }
 return {draw,touch,agent:hero,focus:()=>-hero.o.position.z-.43*hero.o.scale.z}
}
