process.chdir(__dirname);
const fs=require('fs');
const old=fs.readFileSync('check-v3-reader.cjs','utf8');
const prefix=old.slice(0,old.indexOf("await call('Runtime.enable')")).replaceAll('9246','9247').replaceAll('.v3-reader-browser','.v3-vertical-browser');
fs.writeFileSync('check-v3-scroll.cjs',prefix+fs.readFileSync('v3-project-scroll-check-body.txt','utf8'));
