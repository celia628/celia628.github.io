process.chdir(__dirname);
const fs=require('node:fs');let s=fs.readFileSync('check-v3.cjs','utf8').split("await call('Runtime.enable')")[0];
s=s.replaceAll('portfolio-v2','portfolio-v3').replaceAll('9237','9242').replace('.portfolio-browser-check','.v3-browser-check').replace("'--disable-gpu'","'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'");
fs.writeFileSync('check-v3.cjs',s+fs.readFileSync('v3-check-body.txt','utf8'));
