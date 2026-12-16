(async()=>{
 const b=await require('../projeto/browser.cjs')()
 try{let p=await b.newPage();console.log(await p.evaluate(()=>{let ctx=document.createElement('canvas').getContext('webgl2'),e=ctx?.getExtension('WEBGL_debug_renderer_info');return e?ctx.getParameter(e.UNMASKED_RENDERER_WEBGL):'sem gpu'}))}
 finally{await b.close()}
})()
