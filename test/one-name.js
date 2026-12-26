/* No function of the page is written twice under one name: the later one quietly takes the place of the first (26 December 2026: a new m3Keep, a copy of the picture, replaced the goalkeepers' m3Keep, and soccer lost its 3D
   every time one dived; nothing else said so).   node test/one-name.js [dist folder] */
const fs=require('fs'),path=require('path'), D=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')); let bad=0;
const OLD=['gameScript','gameLine','firstReadTip'];   /* doubled since the autumn: the last one written is the one the game was built on, and the first is never called */
for(const p of ['football-coach','football-coach-pro','basketball-coach','basketball-coach-pro','hockey-coach-pro','soccer-coach','baseball-coach-pro']){ const f=path.join(D,p+'.html'); if(!fs.existsSync(f)){ console.log('  FAIL '+p+' is not there'); bad++; continue }
  const n={}, s=fs.readFileSync(f,'utf8'); let c=0; for(const m of s.matchAll(/^function\s+([A-Za-z_$][\w$]*)\s*\(/gm)){ c++; n[m[1]]=(n[m[1]]||0)+1 } const d=Object.keys(n).filter(k=>n[k]>1&&OLD.indexOf(k)<0), ok=c>1000&&!d.length; if(!ok)bad++; console.log((ok?'  ok   ':'  FAIL ')+p+': '+c+' functions'+(d.length?', written twice: '+d.join(', '):'')) }
console.log(bad?'MISMATCH '+bad:'MATCH every function has a name of its own'); process.exit(bad?1:0);
