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
for(const width of [1440,390]) {
await call('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width===390});
await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/pages/bubblucc.html?video=1'});
await until("document.querySelector('video')?.readyState>=2");
const info=await run("(()=>{const v=document.querySelector('video'),b=v.getBoundingClientRect();return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,paused:v.paused,controls:v.controls,ratio:b.width/b.height,oldImage:!!document.querySelector('.hero-cover')}})()");
assert(info.paused&&info.controls&&!info.oldImage);assert(Math.abs(info.ratio-info.width/info.height)<.01);console.log(width,info);
await call('Page.bringToFront');await run("document.querySelector('video').muted=true;document.querySelector('video').play()");await until("document.querySelector('video').currentTime>.2 && !document.querySelector('video').paused");
await run("document.querySelector('video').pause();document.querySelector('video').currentTime=5");await until("!document.querySelector('video').seeking && Math.abs(document.querySelector('video').currentTime-5)<.2");
assert(await run("document.querySelector('video').paused && !document.querySelector('video').error"));
await run("document.querySelector('video').scrollIntoView({block:'center',behavior:'instant'})");await wait(300);
const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'../design/web-review/bubblucc-video-'+width+'.png'),Buffer.from(shot.data,'base64'));
}
console.log('PASS: native controls, playback, pause, seek, original aspect ratio on desktop and mobile.');
}finally{ws?.close();browser.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
