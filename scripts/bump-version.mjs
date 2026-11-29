// Updates every ?v=… cache tag (index.html and all module imports) in one step.
// Run after changing any file in css/ or js/:  npm run bump   (or: node scripts/bump-version.mjs my-label)
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const now=new Date();
const stamp=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('')+'-'+String(now.getHours()).padStart(2,'0')+String(now.getMinutes()).padStart(2,'0');
const version=process.argv[2]?`${stamp}-${process.argv[2].replace(/[^a-z0-9-]/gi,'')}`:stamp;
const files=['index.html',...readdirSync('js').filter(f=>f.endsWith('.js')).map(f=>'js/'+f)];
let changed=0;
for(const file of files){
 const before=readFileSync(file,'utf8');
 const after=before.replace(/(\.(?:js|css))\?v=[A-Za-z0-9._-]+/g,`$1?v=${version}`);
 if(after!==before){writeFileSync(file,after);changed++;}
}
console.log(`Cache tag set to ${version} in ${changed} file(s).`);
