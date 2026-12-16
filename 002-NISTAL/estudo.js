'use strict'
const $=id=>document.getElementById(id),A=$('va'),B=$('vb'),rail=$('rail'),t=$('seek'),n=$('num'),frames=D.gestos,scenes=D.cenas;
const fmt=(i,z=4)=>String(i).padStart(z,'0'),src=(s,i)=>'midia/'+s+'/'+fmt(i)+'.jpg',time=i=>(i/60).toFixed(3).replace('.',',')+' s',go=(i,l)=>'<button data-go="'+i+'">'+l+'</button>'
let f=0,index=-1,idx=-1,mode='estudo',running=false,repeat=false,id=0
const sceneIndex=Array(2147),motionIndex=Array(2147),bindex=Array(1074);
scenes.forEach((s,j)=>{sceneIndex.fill(j,s.a,s.fim+1);bindex.fill(j,s.b,s.fimB+1);
rail.insertAdjacentHTML('beforeend',go(s.a,'<small>'+s.id+'</small><span><b>'+s.titulo+'</b><small>'+time(s.a)+' · '+(s.fim+1-s.a)+' q</small></span>'))})
frames.forEach(([i],j)=>motionIndex.fill(j,i,frames[j+1]?.[0]??2147))
const plots=[['Foco','#ff9268',' u'],['Pan','#73dfac','°'],['Tilt','#90bcff','°'],['Roll','#dca1ff','°']]
$('charts').innerHTML=plots.map(([name,color],j)=>'<div class="curve"><div><small>'+name+'</small><b style="color:'+color+'" id="v'+j+'"></b></div><canvas id="c'+j+'" width="600" height="128" aria-label="'+name+' na cena"></canvas></div>').join('')
const featured=[[210,'Fora do campo','Os cartões permanecem na vista lateral. A câmera final só mostra a escolha no telefone.'],[404,'A seleção abre espaço','Os itens descartados estão acima do limite. O preço usa o espaço liberado.'],[556,'A marca é o verso','O check se apresenta de perfil e revela a marca antes da mudança de luz.'],[1008,'O branco tem origem','A área branca é o interior da mensagem ampliada. Avance um quadro e observe a troca de aparelho.'],[1658,'Um limite tangível','O saldo, a caixa e o cadeado explicam a recusa. O ângulo e a luz reforçam o contato.'],[1902,'O túnel visto de lado','Aros em profundidades diferentes atravessam o campo. O rosto se aproxima mais que o cartão.']]
$('cases').innerHTML=featured.map(([i,a,b])=>'<div>'+go(i,'<img loading="lazy" src="'+src('b',i>>1)+'" alt="Vista lateral"><small class="key">A'+fmt(i)+' ↗</small><h3>'+a+'</h3>')+'<p>'+b+'</p></div>').join('')
$('pal').innerHTML=D.paleta.map(([label,i,hex])=>go(i,'<i style="background:'+hex+'"></i>'+label+'<small>'+hex+' · A'+fmt(i)+'</small>')).join('')
const bg=document.createElement('canvas');bg.width=2400;bg.height=100
const off=bg.getContext('2d'),wx=i=>i*2400/2147
off.fillStyle='#1a2023';off.fillRect(0,0,2400,100)
D.sinais.forEach(([d],i)=>{off.fillStyle='#7c918d';off.fillRect(wx(i),100,1.35,-Math.sqrt(d/145)*99)})
scenes.forEach(s=>{off.fillStyle='#dededeaa';off.fillRect(wx(s.a),0,2,16);off.font='18px monospace';off.fillText(s.id.slice(1),wx(s.a)+6,20)})
function drawGraphs(b){
 const sc=scenes[index];const w=$('wave').getContext('2d');w.drawImage(bg,0,0);w.fillStyle='#53ff9b31';w.fillRect(wx(sc.a),0,wx(sc.fim-sc.a+1),100);w.fillStyle='white';w.fillRect(wx(f)-1,0,4,100)
 plots.forEach(([,color,u],k)=>{
  const p=$('c'+k),c=p.getContext('2d'),m=D.camera.slice(sc.b,sc.fimB+1).map(r=>r[k]),hi=Math.max(...m),lo=Math.min(...m),x=i=>4+592*i/(m.length-1),y=a=>hi===lo?63:110-(a-lo)/(hi-lo)*92;
  c.clearRect(0,0,600,128);c.fillStyle='#3a4045';[18,64,110].forEach(v=>c.fillRect(0,v,600,1))
  c.lineWidth=3.7;c.strokeStyle=color;c.beginPath();m.forEach((v,i)=>c.lineTo(x(i),y(v)));c.stroke()
  if(b>=sc.b&&b<=sc.fimB){const px=x(b-sc.b);c.fillStyle='#fff9';c.fillRect(px-1,0,2,128);c.beginPath();c.arc(px,y(D.camera[b][k]),6,0,2*Math.PI);c.fillStyle='white';c.fill()}
  $('v'+k).textContent=D.camera[b][k].toFixed(k?1:0).replace('.',',')+u
  p.title='Mín. '+lo+u+' · Máx. '+hi+u
 })
}
plots.forEach((pl,k)=>{$('c'+k).onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),a=scenes[index];jump(2*Math.round(a.b+(e.clientX-r.left)/r.width*(a.fimB-a.b)))}})
function choose(j){
 index=j;const s=scenes[j];Array.from(rail.children).forEach((r,i)=>r.classList.toggle('sel',i===j))
 const r=rail.children[j],box=r.getBoundingClientRect(),rb=rail.getBoundingClientRect()
 if(rail.scrollWidth>rail.clientWidth){if(box.left<rb.left||box.right>rb.right)rail.scrollLeft+=box.left-rb.left}
 else if(box.top<rb.top||box.bottom>rb.bottom)rail.scrollTop+=box.top-rb.top-70
 $('code').textContent=s.id+' · '+s.nome+' / A'+fmt(s.a)+'–'+fmt(s.fim)
 $('title').textContent=s.titulo;$('obs').textContent=s.filme;$('lat').textContent=s.externo;$('how').textContent=s.receita
 $('buttons').innerHTML=s.indices.map(z=>go(frames[z][0],fmt(frames[z][0]))).join('')
 $('moves').innerHTML=s.indices.map(z=>'<li>'+go(frames[z][0],'<small>'+time(frames[z][0])+'</small><span>'+frames[z][1]+'</span>')+'</li>').join('')
}
function show(q){
 f=Math.max(0,Math.min(2146,Math.round(q)));const b=f>>1;const j=sceneIndex[f]
 if(j!==index)choose(j)
 const k=motionIndex[f];if(idx!==k){
  idx=k;const end=(frames[k+1]?.[0]??2147)-1;$('act').textContent=frames[k][1];$('range').textContent='A'+fmt(frames[k][0])+'–'+fmt(end)+' · '+Math.round((end-frames[k][0]+1)*1000/60)+' ms'
  Array.from($('buttons').children).forEach((v,l)=>v.classList.toggle('sel',scenes[index].indices[l]===k))
 }
 if(!running){$('ia').src=src('a',f);$('ib').src=src('b',b)}
 $('infoA').textContent='A'+fmt(f)+' · 1080p / 60 fps';$('infoB').textContent='B'+fmt(b)+' · 720p / 30 fps'
 $('stamp').textContent=time(f)+' / 35,783 s';t.value=f;if(document.activeElement!==n)n.value=f
 const origin=D.camera[b][4]
 $('origin').textContent=origin==='manual'?'Leitura manual':origin==='ocr'?'Leitura automática':'Revisão parcial'
 $('off').textContent=bindex[b]!==index?'O corte de A chegou 1 quadro antes de B. Avance uma vez para ver a nova câmera.':f%2?'B repete a leitura anterior, 16,7 ms antes.':'Inícios dos quadros coincidentes.'
 const [d,m,g,r,col,v,db]=D.sinais[f]
 $('signals').innerHTML='<i class="badge" style="background:'+col+'"></i>'+col+' dominante em A · '+m+'% da área mudou · '+(v==null?'fluxo insuficiente':v+' px/q no percentil 90')+' · '+(db==null?'sem amostra':db+' dBFS')
 if(!running||f%2===0||Math.abs(b-Number($('hud').dataset.b))>0){$('hud').src=src('hud',b);$('hud').dataset.b=b}
 drawGraphs(b)
}
function pause(){id++;running=false;A.pause();B.pause();$('duo').classList.remove('running');$('play').textContent='▶';show(f)}
function jump(q){pause();show(q);n.value=f}
function play(){
 if(running)return
 if(f===2146)show(repeat?scenes[index].a:0)
 let token=++id,end=repeat?scenes[index].fim:2146,first=scenes[index].a
 running=true;$('duo').classList.add('running');$('play').textContent='Ⅱ'
 A.currentTime=f/60;B.currentTime=f/60;A.playbackRate=B.playbackRate=+$('speed').value
 Promise.all([A.play(),B.play()]).catch(()=>{if(id===token)pause()})
 function tick(){if(!running||id!==token)return
  const frame=Math.floor(A.currentTime*60+.00001)
  if(A.ended||frame>end){if(repeat){jump(first);play()}else{jump(end)}return}
  if(!B.seeking&&!A.seeking&&Math.abs(B.currentTime-A.currentTime)>.048)B.currentTime=A.currentTime
  if(frame!==f)show(frame);requestAnimationFrame(tick)
 }requestAnimationFrame(tick)
}
function toggle(){running?pause():play()}
function tab(key){pause();$('pilot').pause();mode=key;for(let id of ['guia','estudo','piloto'])$(id).hidden=key!==id
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('sel',b.dataset.tab===key));window.scrollTo(0,0)}
document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;if(btn.dataset.tab)tab(btn.dataset.tab);if(btn.dataset.go!=null){if(mode!=='estudo')tab('estudo');jump(+btn.dataset.go)}})
$('play').onclick=toggle;document.querySelectorAll('.pane').forEach(p=>p.onclick=toggle)
$('speed').onchange=()=>A.playbackRate=B.playbackRate=+$('speed').value
$('loop').onclick=()=>{repeat=!repeat;$('loop').classList.toggle('on',repeat);$('loop').setAttribute('aria-pressed',repeat);if(running){pause();play()}}
$('back').onclick=()=>jump(f-1);$('next').onclick=()=>jump(f+1)
$('prev').onclick=()=>jump(frames[f>frames[idx][0]?idx:Math.max(0,idx-1)][0]);$('post').onclick=()=>jump(frames[Math.min(frames.length-1,idx+1)][0])
n.onchange=()=>jump(+n.value);n.onkeydown=e=>{if(e.key==='Enter')n.blur()};t.oninput=()=>jump(+t.value)
document.addEventListener('keydown',e=>{if(mode!=='estudo'||[n,$('speed')].includes(e.target))return
 if(e.key===' '||['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.key===' ')toggle();else jump(f+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?10:1))}})
show(+location.hash.slice(1)||0)
