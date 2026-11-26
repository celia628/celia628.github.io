const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),builder=path.join(__dirname,'build-case-documents.cjs');
let script=fs.readFileSync(builder,'utf8');
if(script.includes('const cases={')){const start=script.indexOf('const cases={'),end=script.indexOf('\nconst esc=',start);const context={};vm.runInNewContext(script.slice(start,end)+'\nglobalThis.result=cases',context);fs.writeFileSync(path.join(root,'src/content/case-studies.json'),JSON.stringify(context.result,null,2)+'\n');script=script.slice(0,start)+"const cases=require('../src/content/case-studies.json');"+script.slice(end);fs.writeFileSync(builder,script);}
const prototype=path.join(root,'public/case-studies/prototype');
let html=fs.readFileSync(path.join(prototype,'rider.html'),'utf8').replace(/<div hidden class="[^"]*"><\/div>/,'');
fs.writeFileSync(path.join(prototype,'rider.html'),html);
let css=fs.readFileSync(path.join(prototype,'rider.css'),'utf8');css+='\n.font-mono{font-family:Consolas,"Microsoft YaHei",monospace}\n';fs.writeFileSync(path.join(prototype,'rider.css'),css);
