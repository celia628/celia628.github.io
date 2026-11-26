process.chdir(require('node:path').join(__dirname, '..'));
const fs = require('fs');
const p='src/content/experience.ts';let s=fs.readFileSync(p,'utf8');const start=s.indexOf('  {\n    "company": {\n      "zh": "测绘院');
// Match independent of CRLF.
s=s.replace(/  \{\s*"company": \{\s*"zh": "测绘院[\s\S]*?\n  \},\r?\n/, '');fs.writeFileSync(p,s);
const readme='README.zh-CN.md';fs.writeFileSync(readme,fs.readFileSync(readme,'utf8').replace('4 段实习经历','3 段实习经历'));
