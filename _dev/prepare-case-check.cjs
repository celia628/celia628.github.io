const fs=require('node:fs'),path=require('node:path');
let base=fs.readFileSync(path.join(__dirname,'check-v3-entry.cjs'),'utf8');base=base.slice(0,base.indexOf("await call('Page.navigate',{url:'http://127.0.0.1:5173/?r=direct-desk'});"));base=base.replaceAll('9248','9250').replaceAll('.v3-entry-browser','.case-review-browser');
const body=String.raw`
const ids=['mediation','recall','youdao','xpeng','relocation','events','vita','bubblucc'];
for(const id of ids){await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/pages/'+id+'.html'});await until("!!document.querySelector('.source-panel') && [...document.images].every(i=>i.complete)");
assert.deepEqual(await run("[...document.images].filter(i=>!i.naturalWidth && !i.naturalHeight).map(i=>i.src)"),[],'Broken images '+id);
assert(await run('document.documentElement.scrollWidth<=innerWidth'),'Overflow '+id);
if(id==='recall')assert(await run("!document.body.innerText.includes('项目详情') && !!document.querySelector('a[target=_blank]')"));
await shot('case-'+id+'-'+width);
await run("document.querySelector('.chapter').scrollIntoView({behavior:'instant'})");await shot('panel-'+id+'-'+width);
await run("document.querySelector('.enlarge').click()");assert(await run("document.querySelector('.panel-reader').open"));await run("document.querySelector('[data-close]').click()");
}
await call('Page.navigate',{url:'http://127.0.0.1:5173/case-studies/prototype/rider.html'});await until("!!document.querySelector('#nav-task')");await wait(800);
assert(await run("getComputedStyle(document.querySelector('#tab-delivery')).display==='none'"));
await run("document.querySelector('#nav-delivery').click()");assert(await run("getComputedStyle(document.querySelector('#tab-delivery')).display!=='none' && getComputedStyle(document.querySelector('#tab-task')).display==='none'"));
await run("document.querySelector('#nav-route').click()");assert(await run("getComputedStyle(document.querySelector('#tab-route')).display!=='none'"));
await run("document.querySelector('#nav-task').click();openOrderDetail('1')");assert(await run("!document.querySelector('#modal-order-detail').classList.contains('hidden')"));
await run("closeModal('modal-order-detail');toggleVoiceAI(true);simulateVoiceInput('前方道路施工')");await wait(1100);assert(await run("document.querySelector('#toast-container').innerText.includes('前方道路施工')"));
await run("grabOrder('测试店铺')");assert(await run("document.querySelector('#toast-container').innerText.includes('成功接单')"));
assert(await run("!document.querySelector('script[src*=compile-css]')"));await wait(3000);await shot('rider-app-'+width);
assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS: 8 full cases, local assets, vertical scroll, enlarging, no Recall details, prototype tabs/orders/voice feedback.',width);
}finally{ws?.close();browser.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
`;
fs.writeFileSync(path.join(__dirname,'check-case-documents.cjs'),base+body);
