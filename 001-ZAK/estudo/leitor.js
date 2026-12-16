'use strict';
const $=id=>document.getElementById(id),{scene,beat,signals,pal,tracking,names,curves}=DATA;
const pad=n=>('00'+n).slice(-3),file=i=>'estudo/f/'+pad(i)+'.jpg',stamp=i=>(i/60).toFixed(3).replace('.',',')+' s',mm=n=>Math.round(n*10)/10,btn=(i,t)=>'<button class="pill" data-jump="'+i+'">'+t+'</button>',frame=i=>'<button data-source="'+i+'"><img loading="lazy" src="'+file(i)+'" alt="Quadro '+i+'">F'+pad(i)+'</button>';
const rail=$('rail'),vid=$('vid'),alt=$('altvid'),deck=$('deck'),seek=$('seek'),num=$('num'),cv=$('signal'),g=cv.getContext('2d');
let mode='study',f=0,sc=-1,k=-1,playing=false,loop=false,lo=0,hi=989,clockToken=0;
scene.forEach(([a,b,poster,name],j)=>rail.insertAdjacentHTML('beforeend','<button class="row" data-jump="'+a+'"><img src="'+file(poster)+'" alt=""><span><b>'+name+'</b><small>F'+pad(a)+'–'+pad(b)+' · '+((b-a+1)/60).toFixed(2).replace('.',',')+' s</small></span></button>'));
const rows=Array.from(rail.querySelectorAll('.row')),cards=[
 ['O preço não é decorativo',[177,349,398,441,477],'US$ 49 define o produto, vira pagamento e depois viaja até o gráfico. US$ 3.185 + US$ 49 = US$ 3.234. Os pedidos passam de 65 a 66. Membros permanece em 66.'],
 ['O caminho pelo verso',[213,222,235,252,260],'As passagens laterais ficam cerca de meio segundo uma da outra. O verso oferece tempo para reconhecer o aparelho e trocar a tela oculta. A volta completa acontece em menos de um segundo.'],
 ['O objeto que sobrevive',[843,865,885,906,952],'Primeiro um estado do produto. Depois, um objeto com espessura. Ao final a moldura desaparece e a marca fica. A assinatura é consequência da ação.']];
$('samples').innerHTML=cards.map(([t,fs,s])=>'<section><div class="strip">'+fs.map(frame).join('')+'</div><h3>'+t+'</h3><p>'+s+'</p></section>').join('');
$('flash').innerHTML=[261,262,263,264,591,592,593,594].map(frame).join('');
$('palette').innerHTML=pal.map(([s,i,x,y,xx,yy,m,col])=>'<button data-source="'+i+'" title="F'+i+' · x '+x+'–'+xx+' · y '+y+'–'+yy+'"><div style="background:'+col+'"></div>'+s+'<small>'+col+' · F'+pad(i)+'</small></button>').join('');
$('curves').innerHTML=curves.map(({id,nome,inicio,fim,amostras})=>{
 const z=({capsula:1,valor:1,saque:2,simbolo:1})[id]||3, values=amostras.map(r=>r[z]),a=Math.min(...values),b=Math.max(...values);
 const p=amostras.map(r=>[4+232*r[0],77-69*(r[z]-a)/(b-a)].join(',')).join(' ');
 return '<button data-source="'+inicio+'">'+nome+'<svg viewBox="0 0 240 86"><path d="M4 8H236 M4 42H236 M4 77H236" stroke="#dfdad5"/><polyline fill="none" stroke="#f24b16" stroke-width="3" points="'+p+'"/></svg><small>F'+pad(inicio)+'–'+fim+' · '+['','X','Y','Largura'][z]+'</small></button>'
}).join('');
function graph(){
 const w=cv.width,h=cv.height,step=w/(990-lo),x=i=>step*(i-lo+.5);
 g.clearRect(0,0,w,h);g.fillStyle='#393635';g.fillRect(0,0,w,h);
 g.fillStyle='#58443b';if(mode==='study')g.fillRect(x(scene[sc][0]),0,step*(scene[sc][1]+1-scene[sc][0]),h);
 g.lineWidth=2;g.strokeStyle='#dad4cb99';g.beginPath();
 for(let i=lo;i<=989;i++){g.fillStyle='#ff8452';g.fillRect(x(i),h,step,-Math.sqrt(signals[i][4]/181)*h);g.lineTo(x(i),h*(1-Math.max(0,1+signals[i][13]/62)*.92))}
 g.stroke();g.fillStyle='#eee8';scene.forEach(([a])=>g.fillRect(x(a),0,2,12));g.fillStyle='#fff';g.fillRect(x(f)-2,0,5,h)
}
function changeScene(j){
 sc=j;const [a,b,poster,name,d,h,u]=scene[sc];
 rows.forEach((el,i)=>el.classList.toggle('sel',i===j));const r=rows[j];
 if(mode==='study'){
  if(rail.scrollWidth>rail.clientWidth){if(r.offsetLeft<rail.scrollLeft||r.offsetLeft+r.offsetWidth>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=r.offsetLeft-28}
  else{const rr=r.getBoundingClientRect(),bb=rail.getBoundingClientRect();if(rr.bottom>bb.bottom||rr.top<bb.top)rail.scrollTop+=rr.top-bb.top-85}
 }
 const duo=mode==='compare';
 $('eyebrow').textContent=duo?'Whop × Orla  /  4,17 s':'Whop  /  '+String(j+1).padStart(2,'0')+' de 13  /  F'+pad(a)+'–'+pad(b);
 $('stitle').textContent=duo?'Da reserva à marca':name;
 $('desc').textContent=duo?'Os últimos 250 quadros do anúncio e um piloto independente para um app fictício de viagens. Os dois começam em momentos equivalentes. A coluna à esquerda mostra a Whop.':d;
 $('howTitle').textContent=duo?'O que foi testado':'Como reconstruir';
 $('adaptTitle').textContent=duo?'Onde o piloto difere':'Para outro produto';
 $('how').textContent=duo?'O botão de reserva sobe, confirma o voo, atravessa a onda e gira como peça 3D. O perfil da placa ocorre em F885 da referência e F146 do piloto, na posição equivalente a F886. Diferença de aproximadamente um quadro.':h;
 $('adapt').textContent=duo?'A interface, a geometria e o avião foram criados do zero. O check sobe mais alto para liberar o cartão de embarque. A assinatura usa uma frase no lugar do endereço. O teste não inclui o giro traseiro do telefone nem as cenas anteriores.':u;
 $('shortcuts').innerHTML=duo?[740,807,822,865,885,886,906,932,952].map(i=>btn(i,'F'+pad(i)+' / '+pad(i-740))).join(''):'';
 $('list').innerHTML=beat.filter(([i])=>duo?i>=740:i>=a&&i<=b).map(([i,t,msg])=>'<button data-jump="'+i+'"><small>F'+pad(i)+'</small>'+msg+'</button>').join('');
 if(!playing)$('notes').scrollTop=0;
}
function show(i,force=false){
 f=Math.max(lo,Math.min(989,Math.round(i)));const j=scene.findIndex(([a,b])=>a<=f&&f<=b),duo=mode==='compare';
 if(sc!==j||force)changeScene(j);
 k=beat.findIndex(([a,b])=>a<=f&&f<=b);
 const [a,b,msg]=beat[k];$('rng').textContent='F'+pad(a)+'–'+pad(b)+' · '+Math.round((b+1-a)/.06)+' ms';
 $('obs').textContent=msg;
 if(!duo)$('shortcuts').innerHTML=beat.filter(([i])=>i>=scene[j][0]&&i<=scene[j][1]).map(([i])=>btn(i,i===a?'● '+pad(i):pad(i))).join('');
 if(!playing){$('pic').src=file(f);if(duo)$('altpic').src='piloto/quadros/'+pad(f-740)+'.jpg'}
 $('orgTag').textContent='Whop · F'+pad(f);$('pilotTag').textContent='Orla · F'+pad(f-740);
 seek.value=f;if(document.activeElement!==num)num.value=f;
 $('clock').textContent=stamp(f);$('px').textContent='F'+pad(f);
 const [,,,l,d,m,p,col,hot,n,dx,dy,v,db]=signals[f];
 $('stats').innerHTML=[['Mudança de luz',mm(d)+' / 255'],['Área alterada',mm(m)+'%'],['Cor dominante','<i class="sw" style="background:'+col+'"></i>'+col],['Área quente',mm(p)+'%'],['Fluxo p90',v===null?'—':mm(v)+' px/q'],['Nível RMS',mm(db)+' dBFS']].map(([s,val])=>'<span>'+s+'<b>'+val+'</b></span>').join('');
 $('loc').innerHTML=tracking[f].map(([id,x,y,w,h])=>'<div><b>'+names[id]+'</b> · centro ('+Math.round(x)+', '+Math.round(y)+')'+(w?' · '+Math.round(w)+' × '+Math.round(h)+' px':'')+'</div>').join('');graph()
}
function pause(){clockToken++;playing=false;vid.pause();alt.pause();deck.classList.remove('playing');$('play').textContent='▶';show(f)}
function jump(i){pause();show(i);num.value=f}
function step(t){jump(f+t)}
function restart(){let a=mode==='compare'?740:scene[sc][0];jump(a);start()}
function start(){
 if(playing)return;
 if(f===989)show(lo);
 let stopAt=loop&&mode==='study'?scene[sc][1]:989;
 const token=++clockToken;
 playing=true;deck.classList.add('playing');$('play').textContent='Ⅱ';vid.playbackRate=+$('speed').value;alt.playbackRate=vid.playbackRate;
 vid.currentTime=f/60;if(mode==='compare'){alt.currentTime=(f-740)/60;alt.play().catch(()=>{})}
 vid.play().catch(()=>{if(token===clockToken)pause()});
 function tick(){
  if(!playing||token!==clockToken)return;
  let t=Math.floor(vid.currentTime*60+.00001);
  if(vid.ended||t>stopAt){show(stopAt);if(loop)restart();else pause();return}
  if(mode==='compare'&&Math.abs(alt.currentTime-(vid.currentTime-740/60))>.045)alt.currentTime=Math.max(0,vid.currentTime-740/60);
  if(t!==f)show(t);requestAnimationFrame(tick)
 }requestAnimationFrame(tick);
}
function toggle(){if(playing)pause();else start()}
function switchTo(m,i){
 const old=f;pause();mode=m;const duo=m==='compare';lo=duo?740:0;seek.min=num.min=lo;
 $('guide').hidden=m!=='guide';$('desk').hidden=m==='guide';$('desk').classList.toggle('duo',duo);
 document.querySelectorAll('nav button').forEach(el=>el.classList.toggle('on',el.dataset.mode===m));
 $('loop').textContent=duo?'↻ Teste':'↻ Cena';$('rate').textContent=duo?'60 fps':'9:16 · 60 fps';
 window.scrollTo(0,0);if(m!=='guide')show(i??(duo?740:old),true);
}
seek.oninput=()=>jump(+seek.value);num.onchange=()=>jump(+num.value);num.onkeydown=e=>{if(e.key==='Enter')num.blur()};
$('back').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('prevB').onclick=()=>jump(f>beat[k][0]?beat[k][0]:beat[Math.max(0,k-1)][0]);$('nextB').onclick=()=>jump(beat[Math.min(beat.length-1,k+1)][0]);
$('play').onclick=$('screen').onclick=toggle;
$('loop').onclick=()=>{loop=!loop;$('loop').classList.toggle('enabled',loop);$('loop').setAttribute('aria-pressed',loop);if(playing){pause();start()}};
$('speed').onchange=()=>vid.playbackRate=alt.playbackRate=+$('speed').value;
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const a=t.dataset;
 if(a.mode)switchTo(a.mode);else if(a.source)switchTo('study',+a.source);else if(a.jump)jump(+a.jump)
});
document.addEventListener('keydown',e=>{
 if(mode==='guide'||['INPUT','SELECT'].includes(e.target.tagName))return;
 if(['ArrowRight','ArrowLeft',' '].includes(e.key)){e.preventDefault();if(e.key===' ')toggle();else step((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:1))}
});
show(0,true)
