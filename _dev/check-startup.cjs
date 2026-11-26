const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=9267','--user-data-dir='+path.join(__dirname,'.video-check-browser'),'about:blank'],{windowsHide:true,stdio:'ignore'});let ws;
try {
let target;for(let i=0;i<40;i++){try{target=await fetch('http://127.0.0.1:9267/json/new?about:blank',{method:'PUT'}).then(r=>r.json());break}catch{await wait(300)}}
ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){pending.get(m.id)(m);pending.delete(m.id)}};
const call=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const until=async expression=>{for(let i=0;i<80;i++){if(await run(expression))return;await wait(250)}throw Error('Timeout '+expression)};

await call('Network.enable');await call('Network.setCacheDisabled',{cacheDisabled:true});
if(process.argv.includes('--slow-env')) {
 await call('Fetch.enable',{patterns:[{urlPattern:'*studio_small_08.hdr*'}]});
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Fetch.requestPaused')setTimeout(()=>call('Fetch.continueRequest',{requestId:m.params.requestId}),10000)});
}
await call('Page.bringToFront');
const width=process.argv.includes('--mobile')?390:1440;
await call('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width===390});
await call('Page.navigate',{url:'http://127.0.0.1:5173/'});
await wait(15000);
assert(await run("performance.getEntriesByName('desk-first-frame').length===1 && !document.querySelector('.begin').disabled"));
if(process.argv.includes('--slow-env')) assert(await run("performance.getEntriesByName('desk-first-frame')[0].startTime < performance.getEntriesByType('resource').find(r=>r.name.endsWith('studio_small_08.hdr')).responseEnd"));
console.log(JSON.stringify(await run("({ready:document.querySelector('.begin')?.disabled,marks:performance.getEntriesByType('mark').map(m=>({name:m.name,time:m.startTime})),resources:performance.getEntriesByType('resource').filter(r=>r.duration>500).map(r=>({url:r.name,duration:r.duration,start:r.startTime})),now:performance.now()})"),null,2));
const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'../design/web-review/startup-'+width+'.png'),Buffer.from(shot.data,'base64'));
await call('Page.navigate',{url:'http://127.0.0.1:5173/projects/kinx'});await wait(12000);
const hero=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'../design/web-review/kinx-new-hero-'+width+'.png'),Buffer.from(hero.data,'base64'));
}finally{ws?.close();browser.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
