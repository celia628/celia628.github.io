const fs=require('node:fs'),path=require('node:path');let base=fs.readFileSync(path.join(__dirname,'check-case-documents.cjs'),'utf8');base=base.slice(0,base.indexOf("const ids=['mediation'"));base=base.replaceAll('9250','9253').replaceAll('.case-review-browser','.inline-review-browser').replace('n<70','n<180');
base+=String.raw`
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
`;
fs.writeFileSync(path.join(__dirname,'check-inline-reader.cjs'),base);
