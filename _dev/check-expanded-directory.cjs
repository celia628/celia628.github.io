process.chdir(__dirname);
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=path.join(root,'design','web-review');fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--remote-debugging-port=9257','--user-data-dir='+path.join(__dirname,'.expanded-directory-browser'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try{let targets;for(let i=0;i<30;i++){try{targets=await fetch('http://127.0.0.1:9257/json').then(r=>r.json());break}catch{await wait(300)}}if(!targets)throw Error('Browser unavailable');
const target=await fetch('http://127.0.0.1:9257/json/new?about:blank',{method:'PUT'}).then(r=>r.json());ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const q=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params);if(m.id){q.get(m.id)?.(m);q.delete(m.id)}};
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

const read=()=>document.querySelector('.kinx-document');
await until("!!document.querySelector('.kinx-document')?.contentDocument?.querySelector('[data-case-expand]')");
await run("window.originalFrame=document.querySelector('.kinx-document');window.originalDoc=originalFrame.contentDocument;originalFrame.contentWindow.scrollTo(0,280);originalDoc.querySelector('[data-case-expand]').click()");
await until("document.querySelector('.expanded-project-trays').matches(':popover-open')");
assert.equal(await run("document.querySelectorAll('.expanded-project-trays button').length"),7);
const layout=await run("(()=>{const n=document.querySelector('.expanded-project-trays').getBoundingClientRect(),f=document.querySelector('.kinx-document').getBoundingClientRect();return {navBottom:n.bottom,frameTop:f.top,frameBottom:f.bottom,same:originalDoc===originalFrame.contentDocument,hit:document.elementFromPoint(n.left+10,n.top+15)?.closest('nav')?.className}})()");
assert(layout.navBottom<=layout.frameTop);assert(layout.frameBottom<=height);assert(layout.same);assert.equal(layout.hit,'expanded-project-trays');
await shot('expanded-directory-'+width);
for(const [i,name] of [[4,'events'],[2,'mediation'],[6,'cbd']]) {
await run('document.querySelectorAll(".expanded-project-trays button")['+i+'].click()');
await until("document.querySelector('.kinx-document')?.src.endsWith('/"+name+".html') && document.querySelector('.kinx-document').matches(':popover-open') && !!document.querySelector('.kinx-document').contentDocument?.querySelector('[data-case-expand]')");
assert.equal(await run("[...document.querySelectorAll('.expanded-project-trays button')].findIndex(b=>b.hasAttribute('aria-current'))"),i);
assert(await run("document.querySelector('.expanded-project-trays').matches(':popover-open')"));
await run("document.querySelector('.kinx-document').contentWindow.scrollTo(0,600)");
assert.equal(await run("document.querySelector('.expanded-project-trays').getBoundingClientRect().top"),width===390?0:16);
}
await run("document.querySelector('.kinx-document').contentDocument.querySelector('[data-case-expand]').click()");
await until("!document.querySelector('.expanded-project-trays').matches(':popover-open')");
assert(await run("!document.querySelector('.kinx-document').matches(':popover-open')"));
await run("document.querySelector('.kinx-document').contentDocument.querySelector('[data-case-expand]').click()");
await until("document.querySelector('.expanded-project-trays').matches(':popover-open')");
await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
await until("!document.querySelector('.expanded-project-trays').matches(':popover-open')");
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS: expanded directory visible, unobstructed, switches 3 case types while expanded, collapses/reopens/Escape.',width);
}finally{ws?.close();browser.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
