process.chdir(__dirname);
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=path.join(root,'design','web-review');fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--remote-debugging-port=9254','--user-data-dir='+path.join(__dirname,'.selection-review-browser-2'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try{let targets;for(let i=0;i<30;i++){try{targets=await fetch('http://127.0.0.1:9254/json').then(r=>r.json());break}catch{await wait(300)}}if(!targets)throw Error('Browser unavailable');
const target=await fetch('http://127.0.0.1:9254/json/new?about:blank',{method:'PUT'}).then(r=>r.json());ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const q=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params);if(m.id){q.get(m.id)?.(m);q.delete(m.id)}};
const call=(method,params={})=>new Promise((resolve,reject)=>{q.set(++id,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const nav=async file=>{await call('Page.navigate',{url:'file:///'+root.replaceAll('\\','/')+'/'+file});await wait(1000)};
const shot=async name=>{await wait(350);const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
await call('Runtime.enable');await call('Page.bringToFront');
const width=process.argv.includes('--mobile')?390:1440,height=width===390?844:900;
await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const until=async expr=>{for(let n=0;n<180;n++){if(await run(expr))return;await wait(500)}throw Error('Timeout: '+expr)};



for(const page of (process.argv.includes('--scene-only')?[]:['village','cbd'])){
await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/legacy/pages/'+page+'.html'});
await until("document.readyState==='complete' && typeof Chart!=='undefined' && Object.keys(Chart.instances).length>0 && !!document.querySelector('.legacy-title-row')");await wait(700);
assert.deepEqual(await run("[...document.images].filter(i=>i.getAttribute('src') && (!i.complete || !i.naturalWidth)).map(i=>i.src)"),[]);
assert(await run('document.documentElement.scrollWidth<=innerWidth'),'Overflow '+page);
await shot('v1-'+page+'-'+width);
await run("document.querySelector('#langToggleBtn').click();document.querySelector('#langToggleBtn').click()");
await run("scrollTo({top:1000,behavior:'instant'})");await wait(300);assert(await run("Math.abs(document.querySelector('.legacy-header').getBoundingClientRect().top)<1"));
}
await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/pages/mediation.html'});
await until("!!document.querySelector('.hero-prototype')?.contentDocument?.querySelector('#app-phone-screen')");
assert.equal(await run("document.querySelector('.hero-prototype').getBoundingClientRect().height"),780);
assert.equal(await run("document.querySelector('.hero-prototype').contentDocument.querySelector('#app-phone-screen').getBoundingClientRect().height"),780);
await shot('app-original-height-'+width);
await call('Page.navigate',{url:'http://127.0.0.1:5173/projects/mediation?r=selection'});
await until("!!document.querySelector('.stage--ready') && document.querySelectorAll('.trays button').length===7");await until("Number(getComputedStyle(document.querySelector('.trays')).opacity)>.99");
const labels=await run("[...document.querySelectorAll('.trays button')].map(b=>b.textContent)");
for(const [i,title]of ['KINX','RECALL','MEDIATION','Bubblucc','品牌周年','迁居','景山'].entries())assert(labels[i].includes(title),JSON.stringify(labels));
await wait(20000);await shot('project-selection-'+width);
for(const [index,file]of [[5,'village'],[6,'cbd']]){
await run('document.querySelectorAll(".trays button")['+index+'].click()');await until("document.querySelector('.kinx-document')?.getAttribute('src')==='/case-studies/legacy/pages/"+file+".html'");await until("!!document.querySelector('.kinx-document').contentDocument?.querySelector('.legacy-header')");
}
assert(await run("document.querySelector('[aria-label=\"下一个项目\"]').disabled"));
await run("document.querySelectorAll('.trays button')[3].click()");await until("document.querySelector('.kinx-document')?.contentDocument?.querySelector('.case-category')?.textContent==='AIGC视频制作'");
await run("document.querySelector('.nav__links a[href=\"/experience\"]').click()");await until("document.querySelectorAll('.job h2 a').length===3");
for(const [i,id]of ['xpeng','youdao','vita'].entries()){
await run('document.querySelectorAll(".job h2 a")['+i+'].click()');await until("document.querySelector('.case-reader iframe')?.getAttribute('src')==='/case-studies/pages/"+id+".html'");await until("document.querySelector('.case-reader iframe').contentDocument?.readyState==='complete' && !!document.querySelector('.case-reader iframe').contentDocument?.querySelector('[data-case-back]')");
await run("document.querySelector('.case-reader iframe').contentDocument.querySelector('[data-case-back]').click()");await until("!document.querySelector('.case-reader')");assert.equal(await run('location.pathname'),'/experience');
}
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS: original APP height, V1 cases/images/charts, 7 ordered projects, all internship readers, category.',width);
}finally{ws?.close();browser.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
