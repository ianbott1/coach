/* A suspended man is fit, and the squad screen has to say so (round 137; Grokbot, soccer: "the injured player was
   labelled suspended"). A red card used to put the word "suspended" into k, which is the position chip the engine
   fills with the man's position (20_engine.js:300, k:pl.p), so the row lost his position and read as an injury with
   a severity: "Injury report | suspended | Clement Roux | out 1 more match | rated 84 | Minor".
     node test/susp-row.js      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
let bad=0; const ran={susp:0,inj:0,red:0}; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; if(bad<=8)console.log('  FAIL '+m)}};
const A=load({file:path.join(DIST,'soccer-coach.html'),
  expose:['S','SEA','NAMES','newDynasty','injuryHTML','stepWord','POS','scRedSuspend']});
A.newDynasty(A.NAMES[0],3,'T');
/* a suspension, as scRedSuspend builds one, and an injury of the same size for comparison */
const susp={m:-11.3,w:1,k:'CB',idx:7,who:'A Defender',rating:84,susp:true};
const hurt={m:-11.3,w:1,k:'CB',idx:7,who:'A Defender',rating:84};
const sr=strip(A.injuryHTML([susp])), ir=strip(A.injuryHTML([hurt]));
ok('susp',/\bCB\b/.test(sr),`the suspension row has lost the man's position ("${sr.slice(0,90)}")`);
ok('susp',/suspended for 1 more/.test(sr),`the suspension row does not say he is suspended ("${sr.slice(0,90)}")`);
ok('susp',!/\bout 1 more/.test(sr),`the suspension row says he is "out", as an injury would ("${sr.slice(0,90)}")`);
ok('susp',!/Minor|Real loss|Big loss/.test(sr),`the suspension row carries an injury severity ("${sr.slice(0,90)}")`);
ok('susp',/Suspended/.test(sr),`the suspension row has no suspended mark ("${sr.slice(0,90)}")`);
ok('susp',/Injuries and suspensions/.test(sr),`the heading still calls a suspension an injury ("${sr.slice(0,60)}")`);
/* and an injury is untouched: it keeps "out", its severity, and the plain heading */
ok('inj',/\bout 1 more/.test(ir),`an injury no longer reads "out" ("${ir.slice(0,90)}")`);
ok('inj',/Minor/.test(ir),`an injury has lost its severity ("${ir.slice(0,90)}")`);
ok('inj',/Injury report/.test(ir)&&!/suspensions/.test(ir),`an injury alone gets the suspensions heading ("${ir.slice(0,60)}")`);
ok('inj',!/suspended/.test(ir),`an injury reads as a suspension ("${ir.slice(0,90)}")`);
/* and the red card itself: scRedSuspend must put the man's position in k, not the reason. Called straight with one
   drive carrying a red card, so this does not depend on finding one in play (a red is rare: 10 careers to see two). */
let g=0; while(A.SEA.phase==='week'&&g++<2)A.SEA.advance();
{ const my=A.S.myTeam, R=A.SEA.roster&&A.SEA.roster[my], opp=A.NAMES.find(t=>t!==my);
  if(R&&R[5]){ const man=R[5].n;
    (A.SEA.talent.inj[my]||[]).length=0;
    A.scRedSuspend(A.SEA,my,opp,[{ev:[{k:'red',side:'home',m:50,nm:man}]}]);
    const e=(A.SEA.talent.inj[my]||[]).find(x=>x&&x.who===man);
    ok('red',!!e,`a red card put nothing in the injury list for ${man}`);
    if(e){ ok('red',e.susp===true,`the red card's entry is not marked as a suspension (${JSON.stringify(e)})`);
      ok('red',e.k!=='suspended',`the red card put the word "suspended" in the position chip (${JSON.stringify(e)})`);
      ok('red',e.k===R[5].p,`the red card's position chip reads "${e.k}" and he plays ${R[5].p}`);
      ok('red',/\b(suspended for|Suspended)\b/.test(strip(A.injuryHTML([e]))),`a real red card's row does not read as a suspension`) } } }
const counts=`suspension ${ran.susp}, injury ${ran.inj}, red card ${ran.red}`;
for(const k of ['susp','inj','red'])if(!ran[k]){console.log(`MISMATCH the ${k} check never ran (${counts})`);process.exit(1)}
console.log(bad?`MISMATCH ${bad} of ${ran.susp+ran.inj+ran.red} checks (${counts})`
  :`MATCH ${ran.susp+ran.inj+ran.red} checks (${counts}): a suspension is not an injury`);
process.exit(bad?1:0);
