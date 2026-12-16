const screen=document.querySelector('#film'),c=screen.getContext('2d',{alpha:false}),stage=canvas(1920,1080),draw3d=studio()
function back(ctx,x,y,w,h,inner,outer){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);
 let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function render(f,ctx=c){
 const v=scene(f),day=f>=115.5
 ctx.fillStyle=day?'#e5e9ee':'#010204';ctx.fillRect(0,0,1920,1080);
 if(!day){
  const glow=s(20,66,f),[tx,ty,tw]=headline(f),[sx,sy,sw]=tagline(f)
  back(ctx,970+f*3,550,1200,980,'#152125','#111d2300')
  back(ctx,1510+115*Math.sin(f*.029),1150-60*glow,1090,740,glow>.001?'rgba(0,112,60,'+(.27+.34*glow)+')':'#0050384b','#00bc7100')
  ctx.save();ctx.globalAlpha=s(13,24,f);txt(ctx,marca.destino,tx,ty,tw,670,'#f9faf8')
  ctx.globalAlpha=s(44,58,f);ctx.translate(sx,sy);ctx.scale(1,sw/115);txt(ctx,'num só passe.',0,0,115,665,marca.cor);ctx.restore()
 }else{
  back(ctx,900,500,1400,840,'#ffffff','#f4f7fb00')
  back(ctx,1595,1040,1080,710,'#d6f4f888','#ffffff00')
  const [x,y,a]=phrase(f)
  ctx.save();ctx.translate(x,y);ctx.rotate(a*rad);ctx.globalAlpha=s(122,133,f);txt(ctx,'Sua viagem',0,0,125,650)
  ctx.globalAlpha=s(125,139,f);txt(ctx,'em quatro passos.',0,142+62*(1-s(121,139,f)),93,655,marca.escura)
  ctx.restore()
 }
 ctx.drawImage(draw3d(v),0,0);return v
}
// Exposição temporal. Não há amostragem do plano adjacente no corte 115/116.
function exposure(f,quality){
 if(!quality){const v=render(f);side(v);return}
 const fast=f<21||(f>=44&&f<67)||(f>99&&f<131)||(f>154&&f<180)||f>214
 const n=f>218?15:fast?9:3,span=f>155&&f<180?.50:fast?.39:.26
 for(let i=0;i<n;i++){
   let t=f+span*((i+.5)/n-.5);let v=render(t,stage)
   c.globalAlpha=1/(i+1);c.drawImage(stage.canvas,0,0)
   if(i===(n-1)/2)side(v)
 }
 c.globalAlpha=1
}
