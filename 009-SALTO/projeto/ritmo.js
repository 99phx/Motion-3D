// Edição 009. Colunas em quadros a 60 fps: saída, gesto da 007 e velocidade local.
// A segunda coluna é geométrica. A animação inteira é reavaliada a cada subquadro.
export const keys=[
 [0,79,1],[84,163,1],[110,189,.93],[134,207,.58],[157,219,.54],
 [174,230,.90],[199,259,1.32],[239,312,1.26],[289,373,1.29],
 [339,438,1.30],[360,465,1.18],[383,489,.96],[435,540,1],
 [554,659,1],[604,707,.89],[669,764,.89],[731,818,.89],[828,909,.90],
 [871,945,.79],[942,1002,.83],[1055,1100,.86],[1167,1195,.79],
 [1230,1240,.77],[1317,1317,1],[2010,2010,1]]
export function edit(f){
 if(f<=84)return f+79
 if(f>=1317)return f
 let i=keys.findLastIndex(b=>b[0]<=f)
 let [a,l,v]=keys[i],[b,r,w]=keys[i+1],t=(f-a)/(b-a),s=1-t
 return (1+2*t)*s*s*l+(b-a)*t*s*s*v+t*t*(3-2*t)*r-(b-a)*t*t*s*w
}
export function at(old){
 let lo=0,hi=2010
 for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(edit(mid)<old)lo=mid;else hi=mid}
 return Math.round((lo+hi)/2)
}
