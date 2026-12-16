/**
 * Recebe uma entrada de biblioteca.json.curvas. O relógio t vai de 0 a 1.
 * Cada amostra contém t, centro X, centro Y, largura e altura relativos.
 * Interpolação linear entre vizinhos para respeitar a aceleração já registrada.
 */
export function ler(curva,t){
 const a=curva.amostras, u=Math.min(1,Math.max(0,t));
 if(!Number.isFinite(u))throw Error("Tempo inválido");
 let k=a.findIndex(row=>row[0]>=u);if(k<=0)return a[0].slice(1);
 const p=a[k-1],q=a[k],m=(u-p[0])/(q[0]-p[0]);
 return p.slice(1).map((v,i)=>v==null||q[i+1]==null?null:v+(q[i+1]-v)*m)
}
// Curva entre dois centros A e B em pixels. Preserva o desvio perpendicular
// no plano de referência, inclusive se a trajetória for quase vertical.
export function caminho(curva,t,A,B,arco=1){
 const org=ler(curva,0),end=ler(curva,1),v=ler(curva,t);
 const u=(end[0]-org[0])*1080,w=(end[1]-org[1])*1920,den=u*u+w*w;
 if(den<1)throw Error('Escolha uma curva com translação');
 const x=(v[0]-org[0])*1080,y=(v[1]-org[1])*1920;
 const a=(x*u+y*w)/den,b=(y*u-x*w)/den*arco;
 const dx=B[0]-A[0],dy=B[1]-A[1];
 return [A[0]+dx*a-dy*b,A[1]+dy*a+dx*b]
}
// Exemplo de contração. Passe a largura nova de partida e a altura de destino.
export function dimensao(curva,t,de,para,canal=2){
 const a=ler(curva,0)[canal],b=ler(curva,1)[canal],v=ler(curva,t)[canal];
 if(a==null||b==null||v==null||a===b)throw Error('Canal sem amplitude');
 return de+(para-de)*(v-a)/(b-a)
}
