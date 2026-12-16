const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=rel=>fs.readFileSync(path.resolve(__dirname,rel),'utf8');
const pagina=read('../pacote/ATIVAR.html');
const fonte=pagina.split('<script>')[1].split('</script>')[0];
async function testar(modo){
 let alvo='',area={open:false},dados={},bts=[]
 for(const id of ['ativacao','exemplo']){
  let html=pagina.split('id="'+id+'"')[1].split('</textarea>')[0].split('>').slice(1).join('>');
  assert.equal(html,read(id+'.txt').trim())
  dados[id]={id,value:html,closest:()=>area,select:()=>{alvo=html},setSelectionRange(){},focus(){}}
  dados[id+'-estado']={textContent:''}
  bts.push({dataset:{copy:id},addEventListener(k,fn){this.click=fn},focus(){}})
 }
 const d={querySelectorAll:()=>bts,getElementById:k=>dados[k],execCommand:cmd=>cmd==='copy'&&modo==='antigo'}
 const n=modo==='nativo'?{clipboard:{writeText:async s=>{alvo=s}}}:{}
 vm.runInNewContext(fonte,{document:d,navigator:n},{timeout:500})
 for(const bt of bts){
   area.open=false
   await bt.click()
   const id=bt.dataset.copy
   assert.equal(alvo,read(id+'.txt').trim())
   assert.match(dados[id+'-estado'].textContent,modo==='manual'?/Texto selecionado/:/copiado/i)
 }
 console.log('OK',modo,'ativação e exemplo')
}
;(async()=>{for(const m of ['nativo','antigo','manual'])await testar(m)})()
