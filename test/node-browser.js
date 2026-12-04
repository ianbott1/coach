/* round 113: the browser plays the game the tests measure. Every calibration in this repo runs in node (test/harness.js),
   where `process` exists; a constant read from the environment that falls to the wrong value in a browser (baseball's
   BS26_ENV gave 0 for every engine 26 setting, so every starter came out after no pitches) is invisible to all of them.
   Here each game sims the same opening weeks from the same seed in node and in a real browser, computer games only,
   and every score must agree.   node test/node-browser.js [dist]   last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'), {load}=require('./harness.js');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
const G=[['football-coach.html','Boise State'],['football-coach-pro.html','Seattle'],['basketball-coach.html','Duke'],['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Vegas'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
const STEPS=+(process.env.NB_STEPS||12);
(async()=>{ let bad=0; const BR={};
  // the browser first: test/harness.js changes this process's globals for the page code, and a page opened after it closes
  const b=await chromium.launch();
  for(const [f,team] of G){ if(process.env.NB_DEBUG)console.error('browser',f);
    const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(300);
    const s=await p.evaluate(([team,STEPS])=>{ newDynasty(team,11,'T'); S.myTeam=null; for(let i=0;i<STEPS&&SEA.phase!=='done';i++){ SEA.userTeam=null; SEA.advance() }
      return JSON.stringify((SEA.weeks||[]).flatMap(W=>(W.games||[]).filter(g=>g.hp!=null).map(g=>[g.home,g.away,g.hp,g.ap]))) },[team,STEPS]);
    BR[f]={s,errs}; await p.close() }
  await b.close();
  for(const [f,team] of G){ if(process.env.NB_DEBUG)console.error('node',f);
    const A=load({file:path.join(DIST,f),expose:['newDynasty','SEA','S']}); A.newDynasty(team,11,'T'); A.S.myTeam=null;
    for(let i=0;i<STEPS&&A.SEA.phase!=='done';i++){ A.SEA.userTeam=null; A.SEA.advance() }
    const a=(A.SEA.weeks||[]).flatMap(W=>(W.games||[]).filter(g=>g.hp!=null).map(g=>[g.home,g.away,g.hp,g.ap])), c=JSON.parse(BR[f].s), errs=BR[f].errs;
    let diff=0, first=null; for(let i=0;i<Math.max(a.length,c.length);i++){ if(JSON.stringify(a[i])!==JSON.stringify(c[i])){ diff++; if(!first)first=[a[i],c[i]] } }
    const ok=a.length>0&&diff===0&&!errs.length; if(!ok)bad++;
    console.log(`${ok?'  ok  ':'  FAIL'} ${f}: ${a.length} games, ${diff} differ${first?` (first: node ${JSON.stringify(first[0])}, browser ${JSON.stringify(first[1])})`:''}${errs.length?' errors: '+errs[0]:''}`) }
  console.log(bad?`MISMATCH ${bad} of ${G.length} games play differently in the browser`:`MATCH all ${G.length} games play the same in node and the browser`) })();
