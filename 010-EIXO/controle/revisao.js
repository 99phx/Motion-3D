const $=id=>document.getElementById(id),v=$('v'),nav=document.querySelector('nav'),marks=document.querySelector('.marks')
const stamp=i=>(i/60).toFixed(2).padStart(5,'0').replace('.',',')+' s',label=i=>'F'+String(i).padStart(4,'0')
const idx=f=>chapters.findLastIndex(row=>row[0]<=f)
let f=0,current=-1,mode='movie',looping=false,start=0,limit=2010,rid
function ui(i,force=false){
 f=Math.max(0,Math.min(2009,i));$('range').value=f;$('time').value=label(f)+'   /   '+stamp(f)
 let k=idx(f)
 if(k===current&&!force)return
 current=k
 const [begin,name,pics,note]=chapters[k]
 $('label').textContent='Cena '+String(k+1).padStart(2,'0')+'   /   '+stamp(begin)
 document.querySelector('h1').textContent=name
 $('note').textContent=note
 Array.from(nav.children).forEach((btn,j)=>btn.setAttribute('aria-current',String(j===k)))
 const r=nav.children[k].getBoundingClientRect(),bounds=nav.getBoundingClientRect()
 if(r.top<bounds.top||r.bottom>bounds.bottom)nav.scrollTop+=r.top-bounds.top-bounds.height*.35
}
for(const [begin,name,pics] of chapters){
 const b=document.createElement('button')
 b.innerHTML='<img alt="" src="controle/capas/'+pics[0]+'.jpg"><span><small>'+stamp(begin)+'</small>'+name+'</span>'
 b.onclick=()=>mode==='movie'?jump(begin):inspect(pics[0])
 nav.appendChild(b)
}
function anchor(){
 start=chapters[current][0];limit=chapters[current+1]?.[0]??2010
}
function jump(i){
 v.pause();ui(i);if(looping)anchor()
 if(v.readyState)v.currentTime=(f+.12)/60
 else v.addEventListener('loadedmetadata',()=>v.currentTime=(f+.12)/60,{once:true})
}
function toggle(){
 if(!v.paused){v.pause();return}
 if(f===2009)jump(looping?start:0)
 v.play()
}
function tick(t,meta){
 if(v.paused||mode!=='movie')return
 const at=Math.round((meta?.mediaTime??v.currentTime)*60)
 if(looping&&at>=limit-1&&!v.seeking){v.currentTime=(start+.12)/60;ui(start)}
 else if(!v.seeking)ui(at)
 rid=v.requestVideoFrameCallback?v.requestVideoFrameCallback(tick):requestAnimationFrame(tick)
}
v.onpause=()=>$('play').textContent='Reproduzir'
v.onended=()=>{if(looping){jump(start);v.play()}else ui(2009)}
v.onplay=()=>{
 if(rid!==undefined){if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(rid);else cancelAnimationFrame(rid)}
 $('play').textContent='Pausar';tick()
}
$('loop').onclick=()=>{
 looping=!looping;$('loop').setAttribute('aria-pressed',String(looping));$('loop').textContent=looping?'Repetindo':'Repetir cena'
 if(looping){anchor();if(v.paused){jump(start);v.play()}}
}
$('prev').onclick=()=>jump(f-1);$('next').onclick=()=>jump(f+1)
$('range').oninput=e=>jump(+e.target.value);$('speed').onchange=e=>v.playbackRate=+e.target.value
v.onclick=$('play').onclick=toggle
function cut(){
 let pct=$('split').value
 $('map').style.clipPath='inset(0 0 0 '+pct+'%)'
 $('divider').style.left=pct+'%'
}
$('split').oninput=cut;cut()
function inspect(i){
 const pics=chapters[idx(i)][2],a=pics.reduce((min,n)=>Math.abs(n-i)<Math.abs(min-i)?n:min)
 ui(a,true)
 $('photo').src='controle/foco/'+a+'.jpg'
 marks.replaceChildren()
 for(const n of pics){
   let b=document.createElement('button');b.textContent=label(n)+' · '+stamp(n)
   b.setAttribute('aria-pressed',String(n===a));b.onclick=()=>inspect(n);marks.appendChild(b)
 }
 if(mode==='depth'){
   $('map').src='controle/foco/'+a+'.png'
   $('guide').textContent='Arraste a linha sobre o quadro. O lado direito mostra a profundidade relativa. Objetos mais próximos aparecem claros.'
 }else{
   const orig=a
   $('map').src='controle/anterior/'+orig+'.jpg'
   $('guide').textContent='Arraste a divisão. À esquerda, a nova 010. À direita, a 009 no mesmo instante.'
 }
}
function choose(key){
 v.pause();mode=key;document.body.dataset.mode=key
 for(let [id,name]of [['movie','movie'],['depth','depth'],['compareBtn','compare']])$(id).setAttribute('aria-pressed',String(key===name))
 v.hidden=$('controls').hidden=mode!=='movie';$('inspect').hidden=$('photo').hidden=mode==='movie'
 $('map').hidden=$('divider').hidden=$('split').hidden=mode==='movie'
 
 $('map').alt=mode==='depth'?'Mapa de profundidade':'Versão 009 no mesmo instante'
 if(mode==='movie'){jump(f);ui(f,true)}else inspect(f)
}
$('movie').onclick=()=>choose('movie');$('depth').onclick=()=>choose('depth');$('compareBtn').onclick=()=>choose('compare')
const frames=chapters.flatMap(ch=>ch[2])
document.onkeydown=e=>{
 if(e.target.tagName==='SELECT'||e.target===$('split'))return
 if(e.key===' '&&mode==='movie'){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();const step=e.key==='ArrowLeft'?-1:1
   if(mode==='movie')jump(f+step)
   else inspect(frames[Math.max(0,Math.min(frames.length-1,frames.indexOf(f)+step))])
 }
}
function openLink(){
const link=location.hash.match(/^#(?:(z|c)-)?(\d+)$/)
ui(link?Math.min(2009,+link[2]):0)
if(link)choose(link[1]==='z'?'depth':link[1]==='c'?'compare':'movie')
else if(mode!=='movie'||v.currentTime>0)choose('movie')
}
window.addEventListener('hashchange',openLink)
openLink()
