// One-time import: Figma reference JSX -> static, scoped HTML/CSS. No runtime Tailwind.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..');
const esbuild = require(path.join(root, 'node_modules/esbuild'));
const React = require(path.join(root, 'node_modules/react'));
const { renderToStaticMarkup } = require('react-dom/server');
const dest = path.join(root, 'public/case-studies');
fs.mkdirSync(path.join(dest, 'panels'), { recursive: true });
fs.mkdirSync(path.join(dest, 'assets/source'), { recursive: true });
const styles = new Map(), assets = new Map(), unsupported = new Set();
const simple = {
  absolute:'position:absolute', relative:'position:relative', contents:'display:contents', flex:'display:flex', block:'display:block',
  'flex-col':'flex-direction:column','flex-none':'flex:none','shrink-0':'flex-shrink:0','content-stretch':'align-content:stretch',
  'items-center':'align-items:center','items-start':'align-items:flex-start','items-end':'align-items:flex-end','justify-between':'justify-content:space-between','justify-center':'justify-content:center',
  'overflow-clip':'overflow:clip','overflow-hidden':'overflow:hidden','pointer-events-none':'pointer-events:none','cursor-pointer':'cursor:pointer',
  'max-w-none':'max-width:none','object-cover':'object-fit:cover','object-bottom':'object-position:bottom','inset-0':'inset:0',
  'bg-white':'background-color:#fff','text-black':'color:#000','text-white':'color:#fff','border-black':'border-color:#000','border-white':'border-color:#fff',
  border:'border-width:1px','border-b':'border-bottom-width:1px','border-t':'border-top-width:1px','border-2':'border-width:2px','border-3':'border-width:3px',
  'border-solid':'border-style:solid','border-dashed':'border-style:dashed','font-black':'font-weight:900','font-extrabold':'font-weight:800','font-bold':'font-weight:700','font-semibold':'font-weight:600','font-medium':'font-weight:500','font-normal':'font-weight:400','font-light':'font-weight:300',
  'text-center':'text-align:center','text-right':'text-align:right','whitespace-nowrap':'white-space:nowrap','whitespace-pre':'white-space:pre','whitespace-pre-wrap':'white-space:pre-wrap',
  uppercase:'text-transform:uppercase',capitalize:'text-transform:capitalize',italic:'font-style:italic','not-italic':'font-style:normal',underline:'text-decoration-line:underline',
  'decoration-solid':'text-decoration-style:solid','decoration-from-font':'text-decoration-thickness:from-font','list-disc':'list-style-type:disc','list-decimal':'list-style-type:decimal',
  'mix-blend-luminosity':'mix-blend-mode:luminosity','mask-alpha':'mask-mode:alpha','mask-intersect':'mask-composite:intersect','mask-no-clip':'mask-clip:no-clip','mask-no-repeat':'mask-repeat:no-repeat',
  'bg-gradient-to-l':'background-image:linear-gradient(to left,var(--source-from,#fff),var(--source-to,transparent))','from-white':'--source-from:#fff'
};
function value(v) { if(v==='full')return '100%';if(v==='px')return '1px';if(v==='0')return '0';if(/^\d+\/\d+$/.test(v)){const [a,b]=v.split('/');return `${+a/+b*100}%`;}return /^-?\d+(\.\d+)?$/.test(v)?`${+v*4}px`:v; }
function decode(v){return v.replaceAll('\\/','/').replaceAll('_',' ')}
function declaration(c) {
  if(c==='border-6')return 'border-width:6px';
  if(c.startsWith('drop-shadow-['))return `filter:drop-shadow(${decode(c.slice(13,-1))})`;
  if(simple[c])return simple[c];
  if(c.startsWith('['))return decode(c.slice(1,-1));
  let m=c.match(/^([\w-]+)-\[(.*)\]$/), k=m?.[1], v=m?decode(m[2]):null;
  if(k==='font')return `font-family:${/Code|Mono/.test(v)?'Consolas,"Microsoft YaHei",monospace':'Arial,"Microsoft YaHei",sans-serif'}`;
  if(k==='text')return `${v.startsWith('color:')?'color':/^[-.\d]/.test(v)?'font-size':'color'}:${v.replace(/^color:/,'')}`;
  if(k==='border')return `${/^\d/.test(v)?'border-width':'border-color'}:${v}`;
  if(k==='bg')return `background:${v}`;
  if(k==='shadow')return `box-shadow:${v}`;
  if(k==='text-shadow')return `text-shadow:${v}`;
  if(k==='blur')return `filter:blur(${v})`;
  if(k==='to')return `--source-to:${v}`;
  if(!m){m=c.match(/^(-?)(opacity|rotate|scale-y|skew-x|translate-x)-(.*)$/);if(m){const [,sign,p,n]=m;const vv=sign==='-'?'-':'';if(p==='opacity')return `opacity:${+n/100}`;if(p==='rotate')return `rotate:${vv}${n}deg`;if(p==='scale-y')return `scale:1 ${vv}${+n/100}`;if(p==='skew-x')return `transform:skewX(${vv}${n}deg)`;return `translate:${vv}${value(n)} 0`;}
    m=c.match(/^(size|w|h|left|right|top|bottom|mb)-(.*)$/);if(m){k=m[1];v=value(m[2]);}}
  if(k==='size')return `width:${v};height:${v}`;
  const props={w:'width',h:'height',left:'left',right:'right',top:'top',bottom:'bottom',inset:'inset',gap:'gap',p:'padding',pt:'padding-top',pb:'padding-bottom',pl:'padding-left',pr:'padding-right',px:'padding-inline',py:'padding-block',mb:'margin-bottom',ms:'margin-inline-start',leading:'line-height',tracking:'letter-spacing',rounded:'border-radius','rounded-tl':'border-top-left-radius','rounded-tr':'border-top-right-radius','rounded-bl':'border-bottom-left-radius','rounded-br':'border-bottom-right-radius','mask-position':'mask-position','mask-size':'mask-size'};
  if(props[k])return `${props[k]}:${v}`;
  if(k==='rotate')return `rotate:${v}`;
  if(k==='skew-x')return `transform:skewX(${v})`;
  unsupported.add(c);return '';
}
for(const file of fs.readdirSync(path.join(__dirname,'figma-sources'))){
  let code=fs.readFileSync(path.join(__dirname,'figma-sources',file),'utf8').split('\n\nSUPER CRITICAL:')[0];
  if(!code.includes('export default function'))continue;
  code=code.replace(/https:\/\/www\.figma\.com\/api\/mcp\/asset\/[^"\s)]+/g,url=>{const name=url.split('/').pop();assets.set(name,url);return `/case-studies/assets/source/${name}`;});
  code=code.replace(/className="([^"]+)"/g,(_,classes)=>{const css=classes.split(/\s+/).map(declaration).filter(Boolean).join(';');if(!styles.has(css))styles.set(css,'s'+styles.size);return `className="${styles.get(css)}"`;});
  const compiled=esbuild.transformSync(code,{loader:'tsx',format:'cjs',jsx:'transform'}).code;
  const context={module:{exports:{}},React}; vm.runInNewContext(compiled,context);
  const html=renderToStaticMarkup(React.createElement(context.module.exports.default)).replace(/<link rel="preload"[^>]*\/>/g,'');
  fs.writeFileSync(path.join(dest,'panels',file.replace('.txt','.html')),html);
}
if(unsupported.size)throw Error('Unsupported styles: '+[...unsupported].join(', '));
fs.writeFileSync(path.join(dest,'css/source-panels.css'),'.source-canvas{position:relative;font-family:Arial,"Microsoft YaHei",sans-serif;line-height:1.5;color:#000;background:#fff}.source-canvas *{box-sizing:border-box;border-width:0;border-style:solid;border-color:currentColor}.source-canvas p,.source-canvas h1,.source-canvas h2,.source-canvas h3,.source-canvas ul,.source-canvas ol{margin:0;padding:0}.source-canvas img{display:block;max-width:100%;height:auto}.source-canvas li{margin:0}.source-canvas [data-name="Header"]{pointer-events:none}\n'+[...styles].map(([css,name])=>`.source-canvas .${name}{${css}}`).join('\n'));
fs.writeFileSync(path.join(__dirname,'source-assets.json'),JSON.stringify([...assets].map(([name,url])=>({name,url})),null,2));
console.log('Converted',styles.size,'style rules;',assets.size,'local source assets.');
