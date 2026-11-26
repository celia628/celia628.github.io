process.chdir(__dirname);
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=path.join(root,'design','web-review');fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--remote-debugging-port=9253','--user-data-dir='+path.join(__dirname,'.inline-review-browser'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try{let targets;for(let i=0;i<30;i++){try{targets=await fetch('http://127.0.0.1:9253/json').then(r=>r.json());break}catch{await wait(300)}}if(!targets)throw Error('Browser unavailable');
const target=await fetch('http://127.0.0.1:9253/json/new?about:blank',{method:'PUT'}).then(r=>r.json());ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const q=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params);if(m.id){q.get(m.id)?.(m);q.delete(m.id)}};
const call=(method,params={})=>new Promise((resolve,reject)=>{q.set(++id,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const nav=async file=>{await call('Page.navigate',{url:'file:///'+root.replaceAll('\\','/')+'/'+file});await wait(1000)};
const shot=async name=>{await wait(350);const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
await call('Runtime.enable');await call('Page.bringToFront');
const width=process.argv.includes('--mobile')?390:1440,height=width===390?844:900;
await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const until=async expr=>{for(let n=0;n<180;n++){if(await run(expr))return;await wait(500)}throw Error('Timeout: '+expr)};


for(const [id,category] of (process.argv.includes('--scene-only')?[]:[['mediation','软件产品和交互设计'],['recall','AI产品'],['youdao','活动策划与用户增长'],['prosthetic','智能硬件']])){
await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/pages/'+id+'.html'});await until("document.readyState==='complete' && !!document.querySelector('.chapter-nav')");await wait(500);
assert.equal(await run("document.querySelector('.case-category').textContent"),category);
if(id==='mediation'){
await until("!!document.querySelector('.hero-prototype')?.contentDocument?.querySelector('#nav-route')");
assert(await run("!document.querySelector('[data-prototype]') && !document.querySelector('.hero-cover')"));
await run("document.querySelector('.hero-prototype').contentDocument.querySelector('#nav-route').click()");assert(await run("!document.querySelector('.hero-prototype').contentDocument.querySelector('#tab-route').classList.contains('hidden')"));
await run("document.querySelector('.hero-prototype').contentDocument.querySelector('#nav-task').click()");await shot('inline-app-'+width);
}
await run("scrollTo({top:1600,behavior:'instant'})");await wait(300);
const geometry=await run("(()=>{const h=document.querySelector('.case-top,.case-header').getBoundingClientRect(),n=document.querySelector('.chapter-nav').getBoundingClientRect();return {headerTop:h.top,headerBottom:h.bottom,navTop:n.top,navBottom:n.bottom}})()");
assert(Math.abs(geometry.headerTop)<1,JSON.stringify(geometry));assert(Math.abs(geometry.navTop-geometry.headerBottom)<2,JSON.stringify(geometry));
assert(await run('document.documentElement.scrollWidth<=innerWidth'));
if(id!=='prosthetic'){await run("document.querySelector('.chapter-nav a').click()");await wait(300);assert(await run("document.querySelector('.chapter-heading').getBoundingClientRect().top>=document.querySelector('.chapter-nav').getBoundingClientRect().bottom"),'Heading hidden by navigation');}
await shot('fixed-header-'+id+'-'+width);
}
await call('Page.navigate',{url:'http://127.0.0.1:5173/projects/mediation?r=inline'});
await until("!!document.querySelector('.stage--ready') && !!document.querySelector('.kinx-document')?.contentDocument?.querySelector('.hero-prototype')");await wait(20000);await shot('inline-scene-'+width);
await run("document.querySelector('.kinx-document').contentDocument.querySelector('[data-case-back]').click()");await until("location.pathname==='/'");
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS: inline interactive app, header categories, fixed header/nav, chapter offsets, Back and no overflow.',width);
}finally{ws?.close();browser.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
