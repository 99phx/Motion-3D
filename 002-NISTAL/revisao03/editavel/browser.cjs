const path=require('path')
let pw;
pw=require('playwright')
module.exports=async()=>pw.chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
