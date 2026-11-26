const fs=require('node:fs'),path=require('node:path');const root=path.join(__dirname,'..');
function edit(file,fn){const p=path.join(root,file),s=fs.readFileSync(p,'utf8'),next=fn(s);if(s===next)throw Error('No change '+file);fs.writeFileSync(p,next)}
edit('src/content/projects.ts',s=>s.replace('export const projects: Project[] = [','export const allProjects: Project[] = [')+`\n// Internship cases stay available to the typewriter without duplicate project trays.\nconst projectOrder = ['kinx', 'recall', 'mediation', 'bubblucc', 'events', 'relocation', 'jingshan']\nexport const projects: Project[] = projectOrder.map(id => allProjects.find(p => p.id === id)!)\n`);
edit('src/App.tsx',s=>s.replace("import { projects }", "import { allProjects, projects }").replace('p={projects.find(p => `/projects/${p.id}` === jobProject)!}', 'p={allProjects.find(p => `/projects/${p.id}` === jobProject)!}'));
edit('_dev/build-case-documents.cjs',s=>s.replace('context.module.exports.projects','context.module.exports.allProjects'));
edit('src/pages/Projects.tsx',s=>s.replace("'events', 'vita', 'bubblucc'])","'events', 'vita', 'bubblucc', 'jingshan'])").replace('src={`/case-studies/pages/${p.id}.html`}',"src={p.id === 'relocation' ? '/case-studies/legacy/pages/village.html' : p.id === 'jingshan' ? '/case-studies/legacy/pages/cbd.html' : `/case-studies/pages/${p.id}.html`}"));
edit('src/content/case-studies.json',s=>{const data=JSON.parse(s);data.bubblucc.category='AIGC视频制作';return JSON.stringify(data,null,2)+'\n'});
edit('public/case-studies/css/case-document.css',s=>s.replace('height:600px;justify-self:center','height:780px;justify-self:center').replace('.hero-prototype{height:580px;border-radius:16px}', '.hero-prototype{height:780px;border-radius:16px}'));
edit('public/case-studies/prototype/rider.html',s=>s.replace('height:min(780px,100dvh)','height:780px').replace('height:100dvh;max-width:100%','height:780px;max-width:100%'));
const legacy=path.join(root,'public/case-studies/legacy'),v1=path.join(root,'../portfolio-v1');fs.mkdirSync(path.join(legacy,'pages'),{recursive:true});fs.mkdirSync(path.join(legacy,'vendor'),{recursive:true});
for(const id of ['village','cbd']){
let html=fs.readFileSync(path.join(v1,'pages',id+'.html'),'utf8').replace('https://cdn.tailwindcss.com','../vendor/tailwind.js').replace('https://cdn.jsdelivr.net/npm/chart.js','../vendor/chart.js').replace('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css','../../prototype/icons.css').replace(/<link[^>]*href="https:\/\/fonts\.[^>]*>/g,'');
html=html.replace('</head>','<link rel="stylesheet" href="../reader.css"></head>').replace('</body>','<script src="../reader.js"></script></body>');
fs.writeFileSync(path.join(legacy,'pages',id+'.html'),html);
const assets=path.join(legacy,'assets/images/projects',id);fs.mkdirSync(assets,{recursive:true});for(const file of fs.readdirSync(path.join(v1,'assets/images/projects',id)))fs.copyFileSync(path.join(v1,'assets/images/projects',id,file),path.join(assets,file));
}
fs.copyFileSync(path.join(__dirname,'prototype-css-compiler.js'),path.join(legacy,'vendor/tailwind.js'));
console.log('Selected 7 projects; retained internship data; imported V1 cases and original images.');
