process.chdir(__dirname);
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=path.join(root,'design','web-review');fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--remote-debugging-port=9243','--user-data-dir='+path.join(__dirname,'.v3-still-browser'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try{let targets;for(let i=0;i<30;i++){try{targets=await fetch('http://127.0.0.1:9243/json').then(r=>r.json());break}catch{await wait(300)}}if(!targets)throw Error('Browser unavailable');
const target=await fetch('http://127.0.0.1:9243/json/new?about:blank',{method:'PUT'}).then(r=>r.json());ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const q=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params);if(m.id){q.get(m.id)?.(m);q.delete(m.id)}};
const call=(method,params={})=>new Promise((resolve,reject)=>{q.set(++id,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const nav=async file=>{await call('Page.navigate',{url:'file:///'+root.replaceAll('\\','/')+'/'+file});await wait(1000)};
const shot=async name=>{await wait(350);const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
await call('Runtime.enable');await call('Page.bringToFront');await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
for(const [width,height,name] of [[1440,900,'v3-projects-settled'],[390,844,'v3-projects-mobile-settled']]){
await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<720});await call('Page.navigate',{url:'http://127.0.0.1:5173/projects/kinx?r='+width});
for(let n=0;n<45;n++){if(await run("!!document.querySelector('.intro__go')"))break;await wait(1000)}await run("document.querySelector('.intro__go').click()");await wait(2000);
for(let n=0;n<30;n++){if(await run("Number(getComputedStyle(document.querySelector('.project-scroll')||document.querySelector('.trays')).opacity)>.99"))break;await wait(1000)}
await shot(name);console.log(await run("({w:innerWidth,opacity:getComputedStyle(document.querySelector('.project-scroll')||document.querySelector('.trays')).opacity,overflow:document.documentElement.scrollWidth>innerWidth})"));
}
assert.equal(errors.length,0,JSON.stringify(errors));console.log('Settled desktop/mobile views captured.');
}finally{ws?.close();browser.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
