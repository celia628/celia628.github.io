const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'../portfolio-v2/pages/meituan.html'),'utf8');
const dest=path.join(root,'public/case-studies/prototype');fs.mkdirSync(dest,{recursive:true});
function div(id){const start=source.indexOf('<div id="'+id+'"');if(start<0)throw Error(id);const tail=source.slice(start);let depth=0;for(const m of tail.matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return tail.slice(0,m.index+m[0].length)}throw Error('Unclosed '+id)}
const config=source.slice(source.indexOf('tailwind.config ='),source.indexOf('</script>',source.indexOf('tailwind.config =')));
const js=source.slice(source.indexOf('function switchTab('),source.indexOf('// Scroll Progress Indicator'));
fs.writeFileSync(path.join(dest,'rider.js'),js+`\naddEventListener('keydown',e=>{if(e.key==='Escape'){const active=document.querySelector('#modal-voice-ai:not(.hidden),#modal-order-detail:not(.hidden)');if(active)active.classList.add('hidden');else parent.postMessage({type:'close-prototype'},location.origin);}});`);
const markup=div('app-phone-screen')+div('modal-order-detail')+div('modal-voice-ai');
const css='html,body{margin:0;height:100%;background:#ebe8e0}body{display:flex;align-items:center;justify-content:center;font-family:Arial,"Microsoft YaHei",sans-serif}#app-phone-screen{height:min(780px,100dvh);max-width:420px;margin:0;border-radius:22px;flex:initial;flex-shrink:0}#app-viewport{overscroll-behavior:contain}button{cursor:pointer}button:focus-visible{outline:2px solid #df9c00;outline-offset:3px}@media(max-width:480px){#app-phone-screen{height:100dvh;max-width:100%;border:0;border-radius:0}}';
fs.writeFileSync(path.join(dest,'rider.html'),'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MEDIATION APP 原型</title><link rel="stylesheet" href="./icons.css"><script src="./compile-css.js"></script><script>'+config+'</script><style>'+css+'</style></head><body>'+markup+'<div hidden class="p-3 rounded-xl text-xs font-mono font-bold shadow-lg transition-all transform translate-y-0 opacity-100 flex items-center justify-between bg-emerald-900 text-emerald-100 border border-emerald-700 bg-slate-900 text-white border-slate-700 opacity-0 -translate-y-2"></div><script src="./rider.js"></script></body></html>');
fs.writeFileSync(path.join(__dirname,'prototype-download.conf'),[
['https://cdn.tailwindcss.com/3.4.17','compile-css.js'],
['https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css','icons.css'],
['https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2','fa-solid-900.woff2'],
['https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-regular-400.woff2','fa-regular-400.woff2'],
['https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-brands-400.woff2','fa-brands-400.woff2']
].map(([url,name])=>'url = "'+url+'"\noutput = "'+path.join(dest,name).replaceAll('\\','/')+'"\n').join('\n'));
console.log('Extracted the existing rider app and its interaction functions.');
