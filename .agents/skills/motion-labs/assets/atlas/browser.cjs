const {join}=require('node:path')
const {homedir}=require('node:os')
const {existsSync}=require('node:fs')
function localizar(){
 try{return require.resolve('playwright')}
 catch{
  const local=join(homedir(),'.codex','skills','motion','estudio','node_modules','playwright')
  if(existsSync(join(local,'package.json')))return require.resolve(local)
  throw Error('Falta Playwright. Com permissão, rode npm install e npx playwright install chromium dentro da cópia de cena.')
 }
}
module.exports=async()=>{
 const {chromium}=require(localizar())
 const metal=process.env.LABS_GPU==='metal'||(process.platform==='darwin'&&process.env.LABS_GPU!=='cpu')
 const args=metal?['--use-angle=metal','--use-gl=angle','--enable-gpu']:['--enable-unsafe-swiftshader']
 return chromium.launch({headless:true,channel:process.env.LABS_BROWSER||undefined,args:[...args,'--allow-file-access-from-files']})
}
