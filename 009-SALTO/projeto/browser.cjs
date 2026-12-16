const path=require('path')
let pw;
pw=require('playwright')
module.exports=async()=>pw.chromium.launch({headless:true,args:[...(process.env.LABS_GPU==='metal'||(process.platform==='darwin'&&process.env.LABS_GPU!=='cpu')?['--use-angle=metal','--use-gl=angle','--enable-gpu']:['--enable-unsafe-swiftshader']),'--allow-file-access-from-files']})
