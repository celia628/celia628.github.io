process.chdir(__dirname);
const fs=require('node:fs');const s=fs.readFileSync('check-v3.cjs','utf8').split("await call('Runtime.enable')")[0].replaceAll('9242','9243').replace('.v3-browser-check','.v3-still-browser');fs.writeFileSync('check-v3-still.cjs',s+fs.readFileSync('v3-still-body.txt','utf8'));
