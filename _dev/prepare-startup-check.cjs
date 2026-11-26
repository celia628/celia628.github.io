const fs=require('node:fs'),path=require('node:path');
const original=fs.readFileSync(path.join(__dirname,'check-bubblucc-video.cjs'),'utf8');
const setup=original.slice(0,original.indexOf('for(const width of [1440,390])'));
fs.writeFileSync(path.join(__dirname,'check-startup.cjs'),setup+`
await call('Network.enable');await call('Network.setCacheDisabled',{cacheDisabled:true});
await call('Page.bringToFront');
const width=process.argv.includes('--mobile')?390:1440;
await call('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width===390});
await call('Page.navigate',{url:'http://127.0.0.1:5173/'});
await wait(15000);
console.log(JSON.stringify(await run("({ready:document.querySelector('.begin')?.disabled,marks:performance.getEntriesByType('mark').map(m=>({name:m.name,time:m.startTime})),resources:performance.getEntriesByType('resource').filter(r=>r.duration>500).map(r=>({url:r.name,duration:r.duration,start:r.startTime})),now:performance.now()})"),null,2));
const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'../design/web-review/startup-'+width+'.png'),Buffer.from(shot.data,'base64'));
await call('Page.navigate',{url:'http://127.0.0.1:5173/projects/kinx'});await wait(12000);
const hero=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'../design/web-review/kinx-new-hero-'+width+'.png'),Buffer.from(hero.data,'base64'));
}finally{ws?.close();browser.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
`);
