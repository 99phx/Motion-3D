import {spline} from './curva.js'
// Tempo da edição em quadros a 60 fps, relógio interno e derivada por quadro.
export const beats=[[934,934,1],[1018,990,.52],[1154,1062,.48],[1238,1106,.58],[1296,1140,.65],[1375,1198,.77],[1485,1280,.74],[1622,1385,.87],[1650,1410,1]]
export function tempo(f){
 if(f<=934)return f
 if(f>=1650)return f-240
 let i=beats.findLastIndex(b=>b[0]<=f),[a,l,v]=beats[i],[b,r,w]=beats[i+1]
 let t=(f-a)/(b-a),s=1-t
 return (1+2*t)*s*s*l+(b-a)*t*s*s*v+t*t*(3-2*t)*r-(b-a)*t*t*s*w
}
export function frameFor(t){
 let a=0,b=2010
 for(let i=0;i<26;i++){let m=(a+b)/2;if(tempo(m)<t)a=m;else b=m}
 return Math.round((a+b)/2)
}
// Uma só spline para o percurso inteiro do início da avenida ao fundo do tubo.
export const rail=spline([[924,-38,.21,12,-8],[941,-28,-1.62,8,2],[958,-19,-1.4,9.6,7],[975,-11,0,9.4,-2],[994,1,1.3,6.7,-11],[1010,8,-1.43,3.46,-8],[1027,18,-.67,1.82,10],[1043,27,1.27,.95,17],[1058,37,1.65,1.37,4],[1077,50,-1.29,2.45,-13],[1094,61,-1.24,3.84,-16],[1110,73,1.17,1.25,6],[1127,88,.45,3.77,14],[1139,101.4,-.14,6.1,-2],[1147,109.2,-.12,6.1,-10],[1166,116.4,0,6.1,-26],[1196,124,0,6.1,-4],[1227,132,0,6.1,34],[1261,143,0,6.1,-8],[1298,154,0,6.1,-32],[1331,164.5,0,6.1,7],[1362,176.7,0,6.1,33],[1385,188.7,0,6.1,9],[1409,212,0,6.1,-22],[1435,242,0,6.1,-51]])
export const end=rail(1139)[0],axis=6.1
