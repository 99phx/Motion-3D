import {T,ctx,tex,rect,glow,txt,spline,clamp,ss,mix,D,TAU,flat,group,pose,rand,v,mesh} from './base.js'
import {bot,colors,party} from './mascote.js'
export {bot,colors}
export const bounce=(t,rate=.3,loss=.13)=>t<0?0:1-Math.exp(-loss*t)*(Math.cos(rate*t)+loss/rate*Math.sin(rate*t))

// Salto único. O ator é o primeiro objeto da família desde o chão até a tela.
// A curva controla a projeção lateral, a altura, o diâmetro e a atitude do corpo.
const jump=spline([[-8,562,1440,515,-5,3,-10],[0,532,1234,497,-2,1,-6],
 [8,505,995,469,2,-3,2],[20,449,818,495,7,-7,10],[32,353,679,475,12,-3,14],
 [47,241,684,399,21,6,7],[57,213,727,355,24,6,-3],
 [67,272,782,347,25,4,-8],[75,376,818,362,18,2,-11],
 [84,620,919,375,1,-1,0],[93,931,1105,395,-12,3,5]])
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
   const travel=ss(26,68,t)
   c.save()
   c.globalAlpha=1-ss(16,53,t)
   glow(c,522-359*travel,1452+12*push,472+81*push,62+54*push,'#1442b3',.23+.27*pulse)
   glow(c,523-359*travel,1448,207+80*push,21+31*push,'#031837',.49*(1-ss(-3,10,t)))
   if(t<31){
     let r=1-(1-clamp((t+1)/32))**1.85
     c.save();c.translate(522-359*travel,1456);c.scale(1,.26)
     for(let j=0;j<3;j++){
       c.strokeStyle='rgba(36,112,255,'+(.57*(1-r)*(1-j*.19))+')'
       c.lineWidth=6*(1-r)+1;c.beginPath();c.arc(0,0,62+r*(870-78*j),0,TAU);c.stroke()
     }
     c.restore()
   }
   for(let i=0;i<59;i++){
     const d=t+1.4-rand(i)*5.6,k=clamp(d/(21+rand(i+19)*17))
     if(k<=0||k>=1)continue
     const a=i*2.4,xx=527+Math.cos(a)*k*(320+rand(i)*356)-341*travel
     const yy=1441-k*(1-k)*4*(69+rand(i+36)*299)+k*51
     const z=(3+10*rand(i+141))*Math.sin(k*Math.PI)
     rect(c,xx,yy,z,z,.8,party[i%7])
   }
   c.restore()
   // A câmera acompanha o salto. O pequeno atraso da reação difere por personagem.
   for(let j=0;j<ensemble.length;j++){
     const actor=bots[j+1],sh=shadows[j]
     const [a,b,size,side]=ensemble[j],p=t-j*1.12
     const spring=bounce(p,.282,.134)
     const phase=t*.035+j*TAU/6
     const leave=ss(22+j*1.42,74+j,t),room=ss(3,21,t)
     const aside=ss(1,23,t)
     const px=a-(j===1?163*aside+182*ss(17,33,t):0)+side*(room*24+21*Math.sin(phase*2))-.47*travel*(a-508)-1040*leave
     const py=b+(j===2?189*ss(27,47,t):j===3?93*ss(29,47,t):0)+29*Math.sin(phase*2.5)+45*(1-spring)-32*Math.sin(p*.12)+travel*(265+27*j)
     const sizePx=size*(1+.047*Math.sin(t*.193+j)+.052*spring-.39*travel)
     const depth=4960+611*Math.cos(j*.97+.023*t)+1521*travel
     actor.o.position.set((px-540)*depth/fl,(960-py)*depth/fl,-depth)
     actor.o.scale.setScalar(sizePx*depth/fl)
     actor.o.rotation.set(.055*Math.sin(phase),-.21*side-.094*Math.cos(phase),.185*Math.cos(j+p*.084))
     actor.o.visible=px+sizePx*.8>0&&t<83
     actor.wink(t+17,0)
     sh.visible=actor.o.visible
     if(sh.visible){
       sh.position.set((px-540)*depth/fl,(960-py-sizePx*.59-12*Math.sin(phase))*depth/fl,-depth-52)
       sh.scale.set(sizePx*1.48*depth/fl,sizePx*.277*depth/fl,1)
       sh.material.opacity=.185*(1-leave)
     }
   }
   if(t<57){
     const title='Agentes de IA',width=125
     c.save()
     c.font='800 125px Display';c.letterSpacing='-3.75px'
     const first=540-c.measureText(title).width/2
     for(let i=0;i<title.length;i++){
       const h=t+4-i*.58,out=ss(29+i*.39,50+i*.39,t)
       const spring=bounce(h,.268,.162)
       c.globalAlpha=(.54+.46*ss(-3,9,h))*(1-out)
       const xx=first+c.measureText(title.slice(0,i)).width-770*out
       txt(c,title[i],xx,355+51*(1-spring)-111*out,width,800,i>=11?'#1a41ec':'#07123a','left',-.03)
     }
     c.restore()
   }
   hero.o.visible=t<108
   pose(hero.o,[x,y,w,yaw,pitch,bank],fl,2*radius)
   hero.o.scale.set(2*radius*(1+.18*crouch-.084*stretch),2*radius*(1-.214*crouch+.146*stretch),2*radius)
   hero.wink(t+34,ss(24,29,t)-ss(31,37,t))
   hero.decay.value=(t-88)/18
   const d=hero.body.children[0].material.uniforms
   d.surprise.value=ss(0,6,t)-ss(9,17,t)+ss(65,76,t)-ss(81,86,t)
   d.mood.value=(ss(12,18,t)-ss(20,27,t)+ss(32,40,t)-ss(55,63,t))*.87
   d.drift.value=.36*Math.sin(t*.123)+1.65*ss(24,52,t)-1.31*ss(68,81,t)
 }
 function touch(u,cell,fl){
   let t=u-79
   if(t<45||t>127)return
   const o=hero.o,[px,py,w]=jump(t)
   const dart=ss(55,78,t)-ss(82,85,t)
   const squash=ss(84,87.2,t)-ss(87.2,94,t)
   const flat=ss(87,92,t)-ss(92,107,t)
   const nd=Math.max(.10,1-.86*squash-.69*flat)
   const scale=2*radius-47*ss(94,110,t)
   const spot=cell.localToWorld(v(0,106,scale*.5*nd+1.15))
   const connect=ss(64,84,t),depth=mix(fl*(2*radius)/w,-spot.z,connect)
   const arrive=ss(69,81,t),gap=Math.max(0,84-t)
   const x=mix(px,540+spot.x*fl/-spot.z-36*gap+.738*gap*gap,arrive)
   const y=mix(py,960-spot.y*fl/-spot.z-12*gap+.256*gap*gap,arrive)
   o.position.set((x-540)*depth/fl,(960-y)*depth/fl,-depth)
   o.scale.set((1+.13*dart-.325*squash+.329*flat)*scale,(1-.119*dart+.333*squash+.093*flat)*scale,nd*scale)
   o.quaternion.slerp(cell.quaternion,ss(74,84,t))
   const t0=ss(68,83,t)
   hero.body.position.multiplyScalar(1-t0)
   hero.body.scale.lerp(v(1,1,1),t0)
   for(const a of ['x','y','z'])hero.body.rotation[a]*=1-t0
   const d=hero.body.children[0].material.uniforms
   if(t>63)d.blink.value.setScalar(ss(82,85,t)-ss(89,94,t))
 }
 return {draw,touch,agent:hero,focus:()=>-hero.o.position.z-.43*hero.o.scale.z}
}
