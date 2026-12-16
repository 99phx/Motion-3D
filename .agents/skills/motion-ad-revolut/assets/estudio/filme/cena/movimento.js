// Unidades normalizadas em 1/60 s. Funções puras para render fora de ordem.
export {spline as trajetoria} from './curva.js'
export const quadro=(i,fps=60)=>i*60/fps
const sat=x=>Math.max(0,Math.min(1,x))
export function ease(a,b,x){let v=sat((x-a)/(b-a));return v*v*(3-2*v)}
export function mola(t,rate=.3,loss=.13){
 if(rate<=0||loss<0)throw Error('Parâmetros de mola inválidos')
 return t<=0?0:1-Math.exp(-loss*t)*(Math.cos(rate*t)+loss/rate*Math.sin(rate*t))
}
export function pulso(f,entrada,pico,fim){
 return ease(entrada,pico,f)-ease(pico,fim,f)
}
export function apoiar(base,diametro,altura){return base-.5*diametro*altura}
export function queda(f){
 const squash=pulso(f,24,29.7,37),rem=pulso(f,58,63,69),launch=pulso(f,30,38,47)
 return {squash,rem,launch,sx:1+.263*squash-.078*launch+.089*rem,sy:1-.343*squash+.168*launch-.112*rem}
}
export function contato(f,marca,destino,velocidade,curvatura=0){
 const restante=Math.max(0,marca-f)
 return destino-velocidade*restante+curvatura*restante*restante
}
export function escalonar(f,inicio,i,passo,rate,loss){
 return mola(f-inicio-i*passo,rate,loss)
}
// Hermite por trecho com velocidade explícita em cada nó. Impede inversão não pedida.
export function relogio(nos){
 if(nos.length<2||nos.some(p=>p.length!==3||!p.every(Number.isFinite)||p[2]<0))throw Error('Nó inválido')
 for(let i=1;i<nos.length;i++){
  const [l,a,v]=nos[i-1],[r,b,w]=nos[i],h=r-l,d=(b-a)/h
  if(h<=0||d<0||(d===0&&(v||w)))throw Error('Tempo inválido')
  const A=3*(v+w-2*d),B=6*d-4*v-2*w
  if(A>0){const t=sat(-B/(2*A));if(A*t*t+B*t+v < -1e-8)throw Error('A curva volta no tempo')}
 }
 return f=>{
  if(f<=nos[0][0])return nos[0][1]
  if(f>=nos.at(-1)[0])return nos.at(-1)[1]
  const i=nos.findLastIndex(p=>p[0]<=f)
  const [l,a,v]=nos[i],[r,b,w]=nos[i+1],h=r-l,t=(f-l)/h,q=1-t
  return (1+2*t)*q*q*a+h*t*q*q*v+t*t*(3-2*t)*b-h*t*t*q*w
 }
}
