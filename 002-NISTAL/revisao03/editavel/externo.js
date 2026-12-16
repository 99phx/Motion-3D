const m=document.querySelector('#mesa').getContext('2d');
function side(view){
 const {cam,dist,lens,objects,f}=view
 m.fillStyle=grad(m,500,0,1140,1320,'#071219','#13262f','#061117');m.fillRect(0,0,1920,1080)
 const origin=turn([0,0,dist],cam),P=([x,y,z])=>[1334+.26*x-.395*z,522+.475*y+.09*x+.043*z]
 function line(points,color,w=1,fill=''){m.beginPath();for(let [x,y] of points)m.lineTo(x,y);if(fill){m.closePath();m.fillStyle=fill;m.fill()}m.lineWidth=w;m.strokeStyle=color;m.stroke()}
 for(let x=-1800;x<=2100;x+=300)line([P([x,730,-600]),P([x,730,3200])],'#ffffff13')
 for(let z=-600;z<=3200;z+=300)line([P([-1800,730,z]),P([2100,730,z])],'#ffffff13')
 const cone=[[-960,-540],[960,-540],[960,540],[-960,540]].map(([x,y])=>P(turn([x*dist/lens,y*dist/lens,0],cam)))
 for(let point of cone)line([P(origin),point],'#ff9068a3',2)
 line(cone,'#ffb48a',3,'#ffa3770d')
 for(let o of objects){
  let coords=o.model.lines.map(face=>face.map(p=>P(turn(p,o.angle).map((k,i)=>k+o.pos[i]))))
  for(let ring of coords)line(ring,o.color,2.5,o.color+'42')
  for(let j=0;j<60;j+=15)line([coords[0][j],coords[1][j]],'white',1.5)
 }
 let [x,y]=P(origin);rect(m,x-108,y-39,93,78,10,'#ff845a');line([[x-16,y-18],[x+6,y-36],[x+6,y+36],[x-16,y+18]],'#ff845a',2,'#ff845a');txt(m,'A',x-62,y+15,41,750,'#152129','center')
 txt(m,'Orla   /   Vista lateral • 03',72,92,48,640,'white');txt(m,'F'+String(f).padStart(3,'0'),1848,92,40,620,'white','right')
 txt(m,'Câmera',x-65,y+86,32,560,'#ffba92','center')
 let values=[dist.toFixed(0)+' u',...cam.map(v=>v.toFixed(1)+'°')]
 for(let i=0;i<4;i++){txt(m,['DISTÂNCIA','PAN','TILT','ROLL'][i],78+449*i,949,25,600,'#a5bec7','left',.05);txt(m,values[i],78+449*i,1018,58,600,'white')}
}
function draw(f){const view=render(f);side(view);return view.objects.length}
