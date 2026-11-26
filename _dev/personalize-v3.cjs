process.chdir(__dirname);
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),v2=path.join(__dirname,'../../portfolio-v2');
const write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const copy=(from,to)=>{const source=path.join(v2,from),dest=path.join(root,'public',to);if(fs.statSync(source).isDirectory()){fs.mkdirSync(dest,{recursive:true});for(const child of fs.readdirSync(source))copy(path.join(from,child),path.join(to,child));}else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,fs.readFileSync(source));}};
const bi=(zh,en)=>({zh,en});
write('src/content/site.ts',`import type { Text } from '../lang'\nexport const site: { name: string; caption: Text; place: Text; email: string; links: { label: string; href: string }[] } = ${JSON.stringify({name:'Celia Chen',caption:bi('产品 · 交互 · AI','Product · Interaction · AI'),place:bi('从想法，到真实体验','From ideas to real experiences'),email:'1637243262@qq.com',links:[{label:'GitHub',href:'https://github.com/celia628'},{label:'Figma · Portfolio',href:'https://www.figma.com/design/UyIoe3k5mbVK0zufJkgS3V/Celia-portfolio'}]},null,2)}\n`);
const rows=[
 ['kinx','KINX','hardware.png','可穿戴硬件','Wearable hardware','从出行困难出发，探索失衡感知与膝关节辅助。','Exploring instability sensing and knee assistance through a wearable prosthesis.',['用户研究','传感交互','硬件原型']],
 ['recall','RECALL','recall.png','AI 产品','AI product','将学习资料、知识点、有来源的自测与学习反馈串起来。','Connect learning materials, knowledge points, source-based self-tests and feedback.',['AI','产品设计']],
 ['mediation','MEDIATION','systems.png','BISM 测绘院','BISM','骑手经验、AI 语音与地理信息共同参与配送决策。','Bringing rider experience, AI voice interaction and geographic information into delivery decisions.',['用户研究','交互设计','AI']],
 ['youdao','暑假先学30天再说','growth.png','网易有道','NetEase Youdao','围绕暑期会员打卡活动，参与 KOC 调研、活动策划与运营复盘。','KOC research, campaign planning and review for a summer learning check-in campaign.',['用户增长','活动策划']],
 ['xpeng','小鹏 · 小P','ai.png','小鹏汽车','XPENG','智能语音助手小P：模型评测与选型、多轮对话策略。','Model evaluation and selection, and multi-turn dialogue strategy for the Xiao P voice assistant.',['AI','模型评测']],
 ['relocation','迁居适应','relocation.png','数据研究','Data research','通过数据分析，理解迁居、社交圈变化与适应过程。','Using data analysis to understand relocation, changes in social circles and adaptation.',['数据分析','用户研究']],
 ['events','品牌周年线下活动','growth.png','活动策划','Event planning','从招募、社群沟通到物料与现场组织，完成活动执行与复盘。','Recruitment, community communication, materials and on-site coordination for a brand anniversary event.',['活动策划','运营']],
 ['vita','Vita Mahjong','growth.png','乐信圣文','Vita Studio','TikTok 与 Instagram 海外达人筛选、脚本合作及内容效果复盘。','Creator selection, script collaboration and content review on TikTok and Instagram.',['海外运营','社媒']],
 ['bubblucc','Bubblucc','bubblucc.png','原创角色','Original character','微缩角色 CC 的脚本、分镜、AI 生成与内容实验。','Scripts, storyboards, AI generation and content experiments for miniature character CC.',['AI','角色创作']],
 ['jingshan','景山历史街区更新','jingshan.png','空间设计','Spatial design','围绕城市文化与公共空间，探索历史街区的更新策略。','Exploring historic district renewal through urban culture and public space.',['空间设计','设计研究']],
];
for(const name of ['hardware.png','recall.png','systems.png','growth.png','ai.png','rider-route.png','rider-voice.png','rider-orders.png','celia.png'])copy('assets/portfolio-2d/'+name,'celia/'+name);
copy('assets/images/projects/village/1.png','celia/relocation.png');copy('assets/images/projects/cbd/1.png','celia/jingshan.png');
copy('design/concepts/celia-character-v5.png','celia/bubblucc.png');copy('design/concepts/room-concept-v4.png','celia/room.png');
const projects=rows.map(([id,title,img,zhorg,enorg,zh,en,stack])=>({id,title,org:zhorg,period:'',pitch:bi(zh,en),cover:{src:'/celia/'+img,alt:title},slides:[],metrics:[],stack,details:[{heading:bi('项目概览','Overview'),body:[bi(zh,en)]}],links:[]}));
projects[0].slides=[{src:'/case-studies/assets/kinx/hero-prosthesis-cutout-v1.png',alt:'KINX 义肢造型',title:bi('让每一次出发，多一点信心','More confidence in every journey'),body:bi('从用户对跌倒的担忧出发，将身体姿态感知、足底压力检测与膝关节辅助连接起来。','Starting with concerns about falling, connect body posture sensing, plantar pressure detection and knee assistance.')}];
projects[0].links=[{label:bi('阅读完整 KINX 案例','Read the full KINX case study'),href:'/case-studies/pages/prosthetic.html'}];
projects[1].site='https://recall-learning-agent.jaxxi628.workers.dev/';
projects[2].slides=['rider-route.png','rider-voice.png','rider-orders.png'].map((img,i)=>({src:'/celia/'+img,alt:'MEDIATION '+(i+1),title:[bi('路线与空间','Routes and space'),bi('语音交互','Voice interaction'),bi('配送协作','Delivery coordination')][i],body:projects[2].pitch}));
projects[4].links=[{label:bi('查看作品集原稿','View portfolio source'),href:'https://www.figma.com/design/UyIoe3k5mbVK0zufJkgS3V/Celia-portfolio?node-id=163-133'}];
const original=fs.readFileSync(path.join(root,'src/content/projects.ts'),'utf8');
write('src/content/projects.ts',original.slice(0,original.indexOf('export const projects: Project[]')).replace("const MEDIA = 'https://media.tianqiz.me'",'')+'export const projects: Project[] = '+JSON.stringify(projects,null,2)+'\n');
const jobs=[
 ['小鹏汽车','XPENG','智能语音助手小P','Xiao P voice assistant','/projects/xpeng','参与模型评测与选型、多轮对话策略。','Worked on model evaluation and selection, and multi-turn dialogue strategy.'],
 ['测绘院 · 大数据中心','BISM · Big Data Center','项目实习','Project internship','/projects/mediation','探索骑手体验、配送协作与系统概念设计。','Explored rider experience, delivery coordination and system concept design.'],
 ['网易有道','NetEase Youdao','活动策划与用户增长','Campaign planning and user growth','/projects/youdao','参与 KOC 调研、暑期打卡活动策划与运营复盘。','Contributed to KOC research, summer check-in campaign planning and operational review.'],
 ['乐信圣文','Vita Studio','海外运营实习','International operations internship','/projects/vita','参与 Vita Mahjong 海外达人合作与内容效果复盘。','Worked on international creator collaboration and content review for Vita Mahjong.'],
].map(([zh,en,rolezh,roleen,url,bzh,ben])=>({company:bi(zh,en),url,role:bi(rolezh,roleen),place:'',start:'',end:'',bullets:[bi(bzh,ben)]}));
const exp=fs.readFileSync(path.join(root,'src/content/experience.ts'),'utf8');
write('src/content/experience.ts',exp.slice(0,exp.indexOf('export const experience'))+'export const experience: Job[] = '+JSON.stringify(jobs,null,2)+`\nexport type School = { school: Text; degree: Text; start: string; end: string }\nexport const education: School[] = []\n`);
write('src/content/notes.ts',`import type { Text } from '../lang'\nexport type Note = { date: string; title: Text; body: Text }\nexport const portrait = {src:'/celia/celia.png',alt:'Celia Chen'}\nexport const notes: Note[] = ${JSON.stringify([{date:'2026-11-20',title:bi('你好，我是 Celia','Hi, I’m Celia'),body:bi('你好，我是陈思含。我关注 AI 产品、用户体验、可穿戴硬件，以及产品如何进入市场、被真实的人使用。\n\n我喜欢从一个具体的问题开始，把调研、设计与动手实践连接起来。也在持续尝试摄影、角色创作和 AI 内容实验。\n\n这张书桌收录了我的项目、实习经历与创作。欢迎翻翻笔记本，或打开投影仪看看作品。\n\n微信：fourxeshisan-_23','I’m Celia Chen. My interests span AI products, user experience, wearable hardware, and how products reach the people who use them.\n\nI like starting with a specific problem and connecting research, design and hands-on work. I also explore photography, character design and AI content creation.\n\nThis desk holds my projects, internships and creative work. Open the projector to explore the projects, or browse this notebook.\n\nWeChat: fourxeshisan-_23')}],null,2)}\n`);
write('src/content/board.ts',`export type Photo = { src?: string; full?: string; caption?: string }\nexport const photos: Photo[] = ${JSON.stringify([['celia.png','Celia'],['bubblucc.png','Character study'],['room.png','A room for ideas'],['jingshan.png','Spatial design'],['hardware.png','KINX'],['systems.png','MEDIATION']].map(([img,caption])=>({src:'/celia/'+img,full:'/celia/'+img,caption})),null,2)}\n`);
copy('assets/kinx','case-studies/assets/kinx');copy('css/kinx.css','case-studies/css/kinx.css');copy('js/kinx.js','case-studies/js/kinx.js');copy('pages/prosthetic.html','case-studies/pages/prosthetic.html');
const kinx=path.join(root,'public/case-studies/pages/prosthetic.html');fs.writeFileSync(kinx,fs.readFileSync(kinx,'utf8').replaceAll('../projects.html','/projects/kinx'));
const edit=(file,fn)=>write(file,fn(fs.readFileSync(path.join(root,file),'utf8')));
edit('src/pages/Pages.tsx',s=>s.replace('{t(job.role, lang)} · {t(job.place, lang)}',"{[t(job.role, lang), t(job.place, lang)].filter(Boolean).join(' · ')}").replace('{job.start} – {job.end}',"{[job.start, job.end].filter(Boolean).join(' – ')}"));
edit('src/lang.ts',s=>s.replace("let lang: Lang = 'en'","let lang: Lang = 'zh'").replace('every visit starts in English','every visit starts in Chinese'));
edit('index.html',s=>s.replace('<html lang="en">','<html lang="zh-CN">').replaceAll('Your Name','Celia Chen').replace("Celia Chen's studio: projects, experience and notes, laid out on one desk.",'Celia Chen 的作品集：AI 产品、交互设计、可穿戴硬件与创作。'));
edit('src/App.tsx',s=>s.replace('Click anywhere to begin','点击任意位置，走近书桌'));
edit('src/Intro.tsx',s=>s.replace('Turn on the lights\n','打开灯光 · Turn on the lights\n'));
console.log('V3 personalized with 10 projects, 4 experiences, bilingual notebook, six board images, and standalone KINX.');
