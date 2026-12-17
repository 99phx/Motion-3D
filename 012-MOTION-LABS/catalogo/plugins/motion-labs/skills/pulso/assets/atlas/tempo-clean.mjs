// Amostras em px de 448 × 252. As relações de tempo são editáveis. Consulte references/acabamento.md na skill.
export const movimentos = {
  anexo: {"gesto":"vestigio","medida":0,"fps":30.0,"propriedade":"largura","origem":"1-tecido.csv","amostras":[[149,16],[150,19],[151,22],[153,23],[155,24],[158,25],[160,25]],"base":16,"alvo":25,"uso":"Expansão local só após o corte. Não percorra o salto 148–149."},
  mensagem: {"gesto":"vestigio","medida":1,"fps":30.0,"propriedade":"topo","origem":"1-mensagem.csv","amostras":[[192,169],[193,126],[194,111],[196,100],[198,94],[200,92],[201,92]],"base":169,"alvo":92,"uso":"Use se o elemento já chega rápido e precisa frear."},
  face: {"gesto":"perfil","medida":0,"fps":60.0,"propriedade":"largura","origem":"2-perfil.csv","amostras":[[60,22],[61,27],[63,43],[64,53],[66,69],[68,78],[70,83],[72,87],[75,91],[80,93],[81,93]],"base":22,"alvo":93,"uso":"Largura visível da segunda face após o corte. Preserve a espessura por projeção. Nunca animar um PNG pela largura."},
  consequencia: {"gesto":"encaixe","medida":0,"fps":25.0,"propriedade":"topo","origem":"3-contato.csv","amostras":[[201,101],[203,99],[205,86],[207,71],[209,62],[211,56],[214,48],[216,41],[217,38]],"base":101,"alvo":38,"uso":"Topo laranja da loja depois do clique. A saída da amostra ainda está em movimento, faça a ligação com o plano seguinte."},
  borda: {"gesto":"desprender","medida":0,"fps":30.0,"propriedade":"largura","origem":"4-bolha.csv","amostras":[[0,38],[1,86],[2,120],[4,166],[6,189],[8,208],[10,217],[12,224],[16,226],[20,224],[24,222],[32,216],[40,212],[46,211]],"base":38,"alvo":212,"uso":"Uma única ultrapassagem no suporte. Omitido q5, contaminado pela mensagem. Não aplicar ao texto."},
  impulso: {"gesto":"desprender","medida":1,"fps":30.0,"propriedade":"topo","origem":"4-seta.csv","amostras":[[671,109],[674,111],[676,121],[679,145],[680,153],[682,144],[684,129],[685,107],[686,75],[687,35]],"base":109,"alvo":35,"uso":"Recua antes do disparo. A saída é veloz. Reserve área de recuo e continue ou saia de cena."},
  moldura: {"gesto":"convergir","medida":0,"fps":60.0,"propriedade":"largura","origem":"5-conversa.csv","amostras":[[1076,438],[1078,401],[1080,376],[1085,334],[1092,298],[1099,276],[1106,262],[1112,256],[1120,250],[1130,245]],"base":438,"alvo":245,"uso":"O entorno começa em movimento e vai cedendo espaço à leitura."},
  opcoes: {"gesto":"convergir","medida":1,"fps":60.0,"propriedade":"largura","origem":"5-leque.csv","amostras":[[2009,178],[2011,199],[2014,230],[2018,285],[2020,301],[2023,305],[2027,301],[2033,290],[2037,286],[2044,287],[2046,281],[2048,259],[2050,215],[2052,189],[2054,190]],"base":178,"alvo":305,"uso":"Largura total do grupo. O alvo é o máximo. No fim resta parte da abertura. Não aumentar o item central."},
}
// Hermite cúbica por trechos. Tangentes internas harmônicas limitadas, com zero no extremo local.
function preparar(d){
 const x=d.amostras.map(a=>a[0]),y=d.amostras.map(a=>(a[1]-d.base)/(d.alvo-d.base))
 const n=x.length-1,h=x.slice(1).map((v,i)=>v-x[i]),s=h.map((l,i)=>(y[i+1]-y[i])/l)
 const m=s.map((b,i)=>{
   if(!i)return b
   const a=s[i-1],u=2*h[i]+h[i-1],v=2*h[i-1]+h[i]
   return a*b<=0?0:(u+v)/(u/a+v/b)
 })
 m.push(s[n-1])
 return {x,y,h,m,n,duracao:(x[n]-x[0])/d.fps}
}
const curvas=new Map(Object.entries(movimentos).map(([id,d])=>[id,preparar(d)]))
export function medirGesto(id,t,inicio=0,duracao=curvas.get(id)?.duracao,de=0,alvo=1){
 const p=curvas.get(id)
 if(!p||![t,inicio,duracao,de,alvo].every(Number.isFinite)||duracao<=0)throw RangeError('Gesto ou intervalo inválido')
 const {x,y,h,m,n}=p,u=(t-inicio)/duracao,q=x[0]+Math.min(1,Math.max(0,u))*(x[n]-x[0])
 let i=0
 while(i<n-1&&x[i+1]<q)i++
 const v=(q-x[i])/h[i],s=m[i]*h[i],r=m[i+1]*h[i],e=y[i+1]-y[i]
 const a=3*e-2*s-r,b=s+r-2*e,f=y[i]+v*(s+v*(a+b*v))
 const velocidade=u<0||u>1?0:(alvo-de)*(s+v*(2*a+3*b*v))*(x[n]-x[0])/(duracao*h[i])
 return {posicao:de+(alvo-de)*f,velocidade}
}
