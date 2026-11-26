process.chdir(__dirname);
const fs=require('fs');
const old=fs.readFileSync('check-v3-mobile.cjs','utf8');
const prefix=old.slice(0,old.indexOf("await call('Runtime.enable')")).replaceAll('9244','9246').replaceAll('.v3-mobile-browser','.v3-reader-browser');
fs.writeFileSync('check-v3-reader.cjs',prefix+fs.readFileSync('v3-reader-check-body.txt','utf8'));
