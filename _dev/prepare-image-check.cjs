const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'check-live.cjs');
let s=fs.readFileSync(file,'utf8').split('for(const width of [1440,390])')[0];
s+=`for(const width of [1440,390]){
await call('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width===390});
for(const page of ['pages/prosthetic.html','pages/events.html','pages/recall.html','legacy/pages/cbd.html','legacy/pages/village.html']){
await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/'+page});
await until('document.readyState==="complete"');
const broken=await run("Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(async i=>{i.loading='eager';try{await i.decode();return null}catch{return i.src}})).then(a=>a.filter(Boolean))");assert.deepEqual(broken,[]);
console.log(width,page,'images OK');
if(page.includes('prosthetic')||page.includes('cbd'))await shot('optimized-'+width+'-'+page.split('/').pop());
}}
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS optimized images on desktop/mobile');
}finally{ws?.close();browser.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});`;
fs.writeFileSync(path.join(__dirname,'check-images.cjs'),s);
