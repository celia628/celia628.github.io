// Rebuild V3 case documents from the saved Figma panels, leaving V1/V2 untouched.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..'),dest=path.join(root,'public/case-studies');
const compiled=esbuild.transformSync(fs.readFileSync(path.join(root,'src/content/projects.ts'),'utf8'),{loader:'ts',format:'cjs'}).code;
const context={module:{exports:{}}};vm.runInNewContext(compiled,context);const projects=context.module.exports.allProjects;
const cases=require('../src/content/case-studies.json');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
for(const [id,c]of Object.entries(cases)){
  const p=projects.find(p=>p.id===id);if(!p)throw Error(id);
  const chapters=c.chapters.map(([node,title,note,extra],i)=>{
    const w=c.light?1684:1920,h=node==='394-8598'?1198:node==='342-4742'?1081:c.light?594:1080;
    const half=c.half!==undefined,viewW=half?960:w,top=c.light?0:82,viewH=h-top;
    const panel=fs.readFileSync(path.join(dest,'panels',node+'.html'),'utf8');
    return `<section class="chapter" id="chapter-${i+1}"><header class="chapter-heading"><span class="chapter-number">${String(i+1).padStart(2,'0')}</span><div><h2>${title}</h2><p>${note}</p>${extra?`<p>${extra}</p>`:''}</div></header><figure class="source-panel" data-width="${viewW}" data-height="${viewH}"><div class="panel-viewport"><div class="panel-scale" style="width:${viewW}px;height:${viewH}px"><div class="source-canvas" style="width:${w}px;height:${h}px;left:${half?-960*c.half:0}px;top:-${top}px">${panel}</div></div></div><figcaption><span>${title}</span><button class="enlarge" type="button" aria-label="放大阅读：${title}">放大阅读 ↗</button></figcaption></figure></section>`;
  }).join('');
  const actions=p.site?`<a class="primary" href="${esc(p.site)}" target="_blank" rel="noreferrer">访问网站 ↗</a>`:'';
  const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${p.title} · Celia</title><link rel="stylesheet" href="../css/source-panels.css"><link rel="stylesheet" href="../css/case-document.css"></head><body class="${c.light?'light':'dark'}"><header class="case-top"><a class="case-back" href="/projects" data-case-back>← Back</a><a class="case-title" href="#">${p.title}</a><span class="case-category">${c.category}</span></header><main><section class="case-hero"><div class="hero-copy"><p class="eyebrow">${c.subtitle}</p><h1>${p.title}</h1><p class="intro">${c.intro}</p><ul class="tags">${p.stack.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="hero-actions">${actions}<a href="#chapter-1">向下阅读 ↓</a></div></div>${id==='bubblucc'?"<video class=\"hero-video\" controls playsinline preload=\"metadata\" aria-label=\"Bubblucc：网球意外短片\"><source src=\"/case-studies/assets/bubblucc/tennis-nov05.mp4\" type=\"video/mp4\">你的浏览器暂不支持视频播放。</video>":id==='mediation'?'<iframe class="hero-prototype" title="MEDIATION 可交互骑手 APP" src="../prototype/rider.html"></iframe>':`<img class="hero-cover" src="${p.cover.src}" alt="${esc(p.cover.alt)}">`}</section><nav class="chapter-nav" aria-label="案例章节">${c.chapters.map((x,i)=>`<a href="#chapter-${i+1}"><span>${String(i+1).padStart(2,'0')}</span> ${x[1]}</a>`).join('')}</nav>${chapters}<footer class="case-end"><span>${p.title}</span><a href="#">回到顶部 ↑</a></footer></main><dialog class="panel-reader" aria-label="放大阅读"><header><span class="reader-title"></span><div><button data-zoom="fit">适应宽度</button><button data-zoom="1">100%</button><button data-close>关闭 ×</button></div></header><div class="reader-scroll"></div></dialog><script src="../js/case-document.js"></script></body></html>`;
  fs.writeFileSync(path.join(dest,'pages',id+'.html'),html);
}
const missing=JSON.parse(fs.readFileSync(path.join(__dirname,'source-assets.json'),'utf8')).filter(a=>!fs.existsSync(path.join(dest,'assets/source',a.name))||!fs.statSync(path.join(dest,'assets/source',a.name)).size);
fs.writeFileSync(path.join(__dirname,'source-download.conf'),missing.map(a=>`url = "${a.url}"\noutput = "${path.join(dest,'assets/source',a.name).replaceAll('\\','/')}"`).join('\n'));
console.log('Built',Object.keys(cases).length,'case documents;',missing.length,'assets to download');
