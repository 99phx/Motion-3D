// A mesma série alimenta a tela e o voo. Uma unidade de projeção equivale
// a 17,3 / 0,93 unidades do modelo original. A origem é o topo do último corpo.
import {spline} from './curva.js'
export const rows=[1160,1118,1036,1080,1056,1102,1035,995,1014,951,906,966,1012,1035,980,900,854,896,868,940,952,870,806,841,812,875,911,850,871,808]
export const unit=17.3/.93
// Tempo, posição projetada da ponta, escala em pixels, inclinação nos
// três eixos (Y, X, Z) e altura do corpo. A lente abre durante a ascensão.
export const air=spline([
 [463,714,858,88,-6,-18,-9,3.04],
 [469,697,748,87,-4,-14,-6,5.12],
 [475,659,628,84,2,-6,-1,8.51],
 [483,621,566,80,12,3,5,8.88],
 [496,629,586,74,19,7,5,7.52],
 [509,676,673,69,23,7,-2,6.66],
 [524,712,793,62,18,4,-9,6.1],
 [539,686,925,56,13,1,-10,5.95],
 [552,610,1017,49,17,0,-9,5.71],
 [566,523,1062,43,20,1,-10,5.44],
 [580,482,1110,36,22,3,-11,5.1],
 [596,460,1111,31,23,5,5,4.61]
])
export const fromFlight=f=>540+(f-462)*196/234
