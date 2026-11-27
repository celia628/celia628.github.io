const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const site='https://celia628.github.io',api='https://celia-portfolio-notes.jaxxi628.workers.dev/api/notes';
(async()=>{
const out=path.join(__dirname,'../design/web-review');fs.mkdirSync(out,{recursive:true});
const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-first-run','--proxy-server=http://127.0.0.1:12450','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=9273','--user-data-dir='+path.join(__dirname,'.live-check-browser'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try{
let target;for(let i=0;i<40;i++){try{target=await fetch('http://127.0.0.1:9273/json/new?about:blank',{method:'PUT'}).then(r=>r.json());break}catch{await wait(300)}}
ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map(),errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id)}};
const call=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const until=async expr=>{for(let i=0;i<120;i++){if(await run('Boolean('+expr+')'))return;await wait(500)}console.log('Timeout diagnostics',await run("({url:location.href,text:document.body.innerText.slice(0,500),marks:performance.getEntriesByType('mark').map(m=>m.name),resources:performance.getEntriesByType('resource').map(r=>({name:r.name,duration:r.duration}))})"),errors);await shot('live-timeout');throw Error('Timeout: '+expr)};
const shot=async name=>{const r=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
await call('Runtime.enable');await call('Network.enable');await call('Network.setCacheDisabled',{cacheDisabled:true});await call('Page.bringToFront');
for(const width of [1440,390]){
await call('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width===390});
await call('Page.navigate',{url:site+'/?release=v3&check='+Date.now()});
await until("performance.getEntriesByName('desk-first-frame').length===1 && document.querySelector('.begin')?.disabled===false");
console.log(width,'first scene ms',await run("performance.getEntriesByName('desk-first-frame')[0].startTime"));await wait(3000);await shot('live-home-'+width);
await call('Page.navigate',{url:site+'/projects/kinx/'});
await until("document.querySelector('.kinx-document')?.contentDocument?.querySelector('[data-case-expand]') && document.querySelectorAll('.trays button').length===7");
await wait(4000);
assert(await run("[...document.querySelector('.kinx-document').contentDocument.images].some(i=>i.src.includes('physical-prototyping') && i.naturalWidth>0)"));
await run("document.querySelector('.kinx-document').contentDocument.querySelector('[data-case-expand]').click()");
await until("document.querySelector('.expanded-project-trays')?.matches(':popover-open')");await shot('live-project-'+width);
await call('Page.navigate',{url:site+'/about/'});
await until("document.querySelector('.leave-note') && document.body.innerText.includes(\"Hi, i'm Celia\")");
const notes=await run(`fetch('${api}').then(async r=>({ok:r.ok,notes:(await r.json()).notes}))`);assert(notes.ok&&Array.isArray(notes.notes));
await run("document.querySelector('.leave-note').click()");await until("document.querySelector('.guestbook-dialog[open] .note-form')");
assert(!(await run("document.querySelector('[name=visibility]')!==null")));await shot('live-note-form-'+width);
}
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS live desktop/mobile: scene, project image, expanded directory, About, public note form and cross-origin notes read.');
}finally{ws?.close();browser.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
