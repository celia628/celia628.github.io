process.chdir(__dirname);
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=path.join(root,'design','web-review');fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--remote-debugging-port=9256','--user-data-dir='+path.join(__dirname,'.expand-review-browser'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try{let targets;for(let i=0;i<30;i++){try{targets=await fetch('http://127.0.0.1:9256/json').then(r=>r.json());break}catch{await wait(300)}}if(!targets)throw Error('Browser unavailable');
const target=await fetch('http://127.0.0.1:9256/json/new?about:blank',{method:'PUT'}).then(r=>r.json());ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const q=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params);if(m.id){q.get(m.id)?.(m);q.delete(m.id)}};
const call=(method,params={})=>new Promise((resolve,reject)=>{q.set(++id,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const nav=async file=>{await call('Page.navigate',{url:'file:///'+root.replaceAll('\\','/')+'/'+file});await wait(1000)};
const shot=async name=>{await wait(350);const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
await call('Runtime.enable');await call('Page.bringToFront');
const width=process.argv.includes('--mobile')?390:1440,height=width===390?844:900;
await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const until=async expr=>{for(let n=0;n<180;n++){if(await run(expr))return;await wait(500)}throw Error('Timeout: '+expr)};




await call('Page.navigate',{url:'http://127.0.0.1:5173/projects/kinx?r=expand'});
await until("!!document.querySelector('.stage--ready') && document.querySelectorAll('.trays button').length===7");
await until("Number(getComputedStyle(document.querySelector('.trays')).opacity)>.99");
await wait(12000);
for(const index of [0,4,2,5,6]) {
await run('document.querySelectorAll(".trays button")['+index+'].click()');await wait(900);
await until("!!document.querySelector('.kinx-document')?.contentDocument?.querySelector('[data-case-expand]')");
if(width===1440){
const transform=await run("getComputedStyle(document.querySelector('.project-document')).transform");
const nums=transform.slice(transform.indexOf('(')+1,-1).split(',').map(Number);
assert(nums.length===6 || (Math.abs(nums[3])<0.000001 && Math.abs(nums[7])<0.000001),'Perspective remains: '+transform);
}
await run("window.testFrame=document.querySelector('.kinx-document');window.testDoc=testFrame.contentDocument;testDoc.documentElement.style.scrollBehavior='auto';testFrame.contentWindow.scrollTo(0,350);testDoc.documentElement.dataset.sessionMarker='retained'");
const before=await run("({height:testFrame.getBoundingClientRect().height,scroll:testFrame.contentWindow.scrollY})");
await run("testDoc.querySelector('[data-case-expand]').click()");await wait(500);
const expanded=await run("({open:testFrame.matches(':popover-open'),width:testFrame.getBoundingClientRect().width,height:testFrame.getBoundingClientRect().height,scroll:testFrame.contentWindow.scrollY,same:testFrame.contentDocument===testDoc})");
assert(expanded.open && expanded.same);assert(expanded.height>before.height);assert.equal(expanded.width,width===390?390:1408);assert(Math.abs(expanded.scroll-before.scroll)<2,JSON.stringify({before,expanded}));
if(index===2) assert.equal(await run("testDoc.querySelector('.hero-prototype').getBoundingClientRect().height"),780);
await shot('expanded-'+index+'-'+width);
await run("testDoc.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))");await wait(300);
const closed=await run("({open:testFrame.matches(':popover-open'),same:testDoc===testFrame.contentDocument,marker:testDoc.documentElement.dataset.sessionMarker,dialogs:[...testDoc.querySelectorAll('dialog[open]')].map(d=>d.outerHTML.slice(0,200))})");console.log(index,closed);assert(!closed.open && closed.same && closed.marker==='retained',JSON.stringify(closed));
assert.equal(await run('location.pathname').then(p=>p.split('/')[1]),'projects');
if(index===4) {await run("testFrame.contentWindow.scrollTo(0,0)");await shot('rectangular-project-'+width);}
}
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS: rectangular projection, all 3 reader types expand/collapse, preserved document/scroll, APP height780.',width);
}finally{ws?.close();browser.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
