/* Hockey: does the game SHOW every goal it counts?
   Ian, 17 December: "In overtime I saw the score 6-4 in the game engine but only one goal shown so it should have
   been 5-4." The recorded finals are right (198 sudden-death overtime games in a season, every one a one-goal
   margin) and the live header agrees with the ledger (240 samples, 0 disagreements), so the surface left is the
   one he named: the goals actually drawn. This counts the goal CLIPS the game plays against the goals its ledger
   holds, in whole watched games.

   Getting here cost four wrong probes, so the method is written down. The game must drive ITSELF: clicking #adv
   and then only answering asks, exactly as test/highlights.js does. Calling liveTick() by hand advances the sim
   but plays no clips, which reported 0 clips and read like a dead highlight layer. And the highlights setting
   takes "goals", "key" or "all" (99_app.js:4713); "full" is not a mode, and every earlier probe of mine passed it.
   A watched game at "rapid" takes about 80 seconds of real time, so the budget per game is generous on purpose.
     node test/hk-goals-shown.js        DIST=. for the published root      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
const GAMES=+(process.env.GAMES||5);
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844}}), p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..',DIST,'hockey-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
   newDynasty('Boston',7,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='all';
   window.__clips=[]; const hs=hlStart;
   hlStart=function(c){ try{ window.__clips.push((c&&(c.k||c.kind||c.type))||'?') }catch(e){} return hs(c) };
   render() });
 let played=0, bad=0, ot=0, rows=[];
 for(let gi=0; gi<GAMES; gi++){
   await p.evaluate(()=>{ window.__clips=[] });
   for(let k=0;k<8;k++){ if(await p.evaluate(()=>!!live&&!live.done))break; const a=await p.$('#adv'); if(!a)break; await a.click(); await p.waitForTimeout(250) }
   if(!await p.evaluate(()=>!!live&&!live.done))continue;
   let fin=false;
   for(let i=0;i<4000;i++){ await p.waitForTimeout(40);
     const st=await p.evaluate(()=>{ if(live&&live.ask){ answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]); return 1 } return live&&!live.done?1:0 });
     if(!st){ fin=true; break } }
   if(!fin){ rows.push({err:'did not finish inside its budget'}); bad++; continue }
   const r=await p.evaluate(()=>{ const D=(live&&live.drives)||[];
     let g=0; D.forEach(d=>{ if(d&&d.ev)d.ev.forEach(e=>{ if(e&&e.k==='goal')g++ }) });
     let sh=null,sa=null; D.forEach(d=>{ if(d&&d.sh!=null){ sh=d.sh; sa=d.sa } });
     const C=window.__clips||[];
     return { goals:g, shown:C.filter(k=>k==='goal').length, clips:C.length, sh, sa,
              ot:D.some(d=>d&&(d.ot||d.so)) } });
   played++; if(r.ot)ot++;
   const scoreSum=(r.sh||0)+(r.sa||0);
   const agree=(r.goals===r.shown)&&(r.goals===scoreSum);
   if(!agree)bad++;
   rows.push({...r,scoreSum,agree});
 }
 await p.close(); await b.close();
 rows.forEach((r,i)=>console.log(r.err?`    game ${i+1}: ${r.err}`
   :`    ${r.agree?'ok   ':'WRONG'} game ${i+1}: score ${r.sa}-${r.sh} (sum ${r.scoreSum}), ${r.goals} goals in the ledger, ${r.shown} goal clips shown, ${r.clips} clips in all${r.ot?'   [past regulation]':''}`));
 if(!played){ console.log('MISMATCH NOTHING MEASURED: no game finished'); process.exit(1) }
 if(errs.length)console.log(`    page errors: ${errs[0].slice(0,90)}`);
 console.log((bad||errs.length)?`MISMATCH ${bad} of ${played} games do not show every goal they count`
   :`MATCH every goal the ledger counts is shown (${played} games, ${ot} past regulation)`);
 process.exit((bad||errs.length)?1:0) })();
