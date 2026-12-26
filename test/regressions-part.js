/* test/regressions.js one case at a time, so the cases can run side by side (it takes hours as one process and runs out of memory at the end). Same file, same checks.
     node test/regressions-part.js --count            how many cases
     node test/regressions-part.js <k>                case k: PART k ... n checks, m failed
     seq 0 <count-1> | DIST=. xargs -P 4 -n 1 node test/regressions-part.js */
const fs=require('fs'),path=require('path'),Module=require('module'), F=path.join(__dirname,'regressions.js'), L=fs.readFileSync(F,'utf8').split('\n');
/* the shared lines come first (up to case 1), then a case runs from its numbered comment to the next one; the last lines run the browser cases and print the verdict */
const at=[]; L.forEach((x,i)=>{ if(/^\/\* \d+[a-z]?\. /.test(x))at.push(i) }); const end=L.findIndex(x=>/^\(async\(\)=>\{ await tabsCheck/.test(x)); if(at.length<50||end<0)throw new Error('regressions.js has moved');
const head=L.slice(0,at[0]), cases=at.map((a,i)=>L.slice(a,i+1<at.length?at[i+1]:end)); if(head.length+cases.reduce((t,c)=>t+c.length,0)!==end)throw new Error('lines lost');
if(process.argv[2]==='--count'){ console.log(cases.length); process.exit(0) }
const k=+process.argv[2], src=head.concat(cases[k]).join('\n')+`\n(async()=>{ if(typeof tabsCheck==='function')await tabsCheck(); if(typeof slotCheck==='function')await slotCheck(); console.log('PART ${k} '+(bad?'MISMATCH ':'MATCH ')+checks+' checks, '+bad+' failed | ${cases[k][0].slice(3,70).replace(/[`'\\$]/g,'')}'); process.exit(bad?1:0) })();`;
const m=new Module(F,module); m.filename=F; m.paths=Module._nodeModulePaths(path.dirname(F)); m._compile(src,F);
