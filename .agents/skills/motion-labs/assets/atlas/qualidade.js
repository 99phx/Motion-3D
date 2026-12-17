// Perfil de cor do estudo R4. As durações do obturador são frações de um quadro.
const perfis={
  leitura:[5,.55], rapido:[7,.74], macro:[15,.74], mergulho:[12,.90],
  fecho:[16,.59], ponta:[20,.405]
}
export function amostragem(f,tipo,alta=true){
  const perfil=perfis[tipo]
  if(!perfil||!Number.isFinite(f)) throw Error('Trecho de amostragem inválido')
  if(!alta)return [f]
  const [n,s]=perfil
  return Array.from({length:n},(_,i)=>f+((i+.5)/n-.5)*s)
}
// Altura aparente constante no plano de referência durante a troca de lente.
export function distancia(d,mmAntes,mmDepois){
  if(![d,mmAntes,mmDepois].every(v=>Number.isFinite(v)&&v>0))throw Error('Lente ou distância inválida')
  return d*mmDepois/mmAntes
}
// Posição em pixels, origem superior esquerda. Use a mesma âncora em duas câmeras.
export function ancorar(T,camera,x,y,largura,altura,profundidade){
  if(!camera.isPerspectiveCamera||!(profundidade>camera.near&&profundidade<camera.far))throw Error('Plano de foco inválido')
  camera.updateMatrixWorld(true)
  const raio=new T.Vector3(2*x/largura-1,1-2*y/altura,.5).applyMatrix4(camera.projectionMatrixInverse)
  return raio.multiplyScalar(-profundidade/raio.z).applyMatrix4(camera.matrixWorld)
}
// Remapeie o tempo por comprimento em tela. O relógio define a aceleração artística.
export function percurso(curva,passos=320){
  if(!Number.isInteger(passos)||passos<2)throw Error('Amostras insuficientes')
  const dist=[0]
  let [x,y]=curva(0)
  for(let i=1;i<=passos;i++){
    const [a,b]=curva(i/passos)
    dist.push(dist[i-1]+Math.hypot(a-x,b-y));x=a;y=b
  }
  if(!(dist.at(-1)>0&&Number.isFinite(dist.at(-1))))throw Error('Trajetória vazia ou inválida')
  return t=>{
    if(t<=0||t>=1)return curva(t<=0?0:1)
    const alvo=t*dist.at(-1)
    let l=0,h=passos
    while(h-l>1){const i=(h+l)>>1;if(dist[i]<alvo)l=i;else h=i}
    return curva((l+(alvo-dist[l])/(dist[h]-dist[l]))/passos)
  }
}
