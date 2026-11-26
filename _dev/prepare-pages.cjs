const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '../dist');
const html = fs.readFileSync(path.join(root, 'index.html'));
for (const route of ['projects','experience','about',...['kinx','recall','mediation','bubblucc','events','relocation','jingshan'].map(id=>'projects/'+id)]) {
  const dir = path.join(root, route); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
}
fs.writeFileSync(path.join(root, '404.html'), html);
fs.writeFileSync(path.join(root, '.nojekyll'), '');
fs.mkdirSync(path.join(root,'pages'),{recursive:true});
for(const [old,id] of Object.entries({prosthetic:'kinx',meituan:'mediation',cbd:'jingshan',village:'relocation'})) {
  fs.writeFileSync(path.join(root,'pages',old+'.html'),`<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/projects/${id}/"><a href="/projects/${id}/">打开项目</a>`);
}
