/* A foot that is down stays where it was put (26 December 2026): four games filmed for half a minute each (baseball two minutes), on their own clock, and judged (tools/measure/m3-judge.js). How far a foot on the ground travels, as a share of
   the man's own speed: 0 for a foot that holds, 100 for a skate. Round 178: soccer 10, football 8, basketball 7, baseball 11. Now 3 to 5.
     node test/feet-hold.js [dist folder]     needs a real graphics card; last line: MATCH or MISMATCH */
const {execFile}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const dist=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')), T=path.join(__dirname,'..','tools','measure'), run=(a,e)=>new Promise(r=>execFile(process.execPath,a,{env:Object.assign({},process.env,{DIST:dist},e||{}),maxBuffer:1e8},(x,o,g)=>r({x,o:(o||'')+(g||'')})));
(async()=>{ let bad=0; const L=[['soccer','soccer-coach','Arsenal'],['football','football-coach-pro','Denver'],['basketball','basketball-coach-pro','Boston'],['baseball','baseball-coach-pro','Boston',120]];   /* hardly anybody runs in half a minute of baseball */
  await Promise.all(L.map(async([k,pg,t,sec])=>{ const d=fs.mkdtempSync(path.join(os.tmpdir(),'feet-')); const c=await run([path.join(T,'m3-capture.js'),pg,t,d,String(sec||30),'11','60']), j=c.x?c:await run([path.join(T,'m3-judge.js'),k,d]);
    const p=/slides at (\d+)%/.exec(j.o), n=/(\d+)\s+feet slide over the ground/.exec(j.o), m=/(\d+) pictures/.exec(j.o); const g=!!p&&!!m&&+m[1]>=800&&+p[1]<=6; if(!g)bad++;
    console.log((g?'  ok   ':'  FAIL ')+k+': '+(p?`a foot on the ground slides at ${p[1]}% of the man's speed (at most 6), ${n?n[1]:0} slides in ${m&&m[1]} pictures`:'not filmed: '+c.o.slice(-300))); fs.rmSync(d,{recursive:true,force:true}) }));
  console.log(bad?'MISMATCH '+bad:'MATCH a foot that is down stays down'); process.exit(bad?1:0) })();
