/* round 172. The testers called mid-game substitutions "the core college basketball decision" and reported them
   missing. They are not missing: basketball/50_game.js:257 foulCall already asks "Your star has N fouls, sit him
   or ride it out?", queued at :692 when BB_FOULQ (true) and the side is human, triggered by troubleAt at :612:
   segments 1-3 need X.f >= BB.foulOut-3 (2 fouls), segments 4-6 need >= foulOut-2 (3), once a half each.
   So the question is whether it REACHES a player, which is the pro football bigTop pattern. This counts the calls
   actually offered across watched games, by kind.
     node tools/measure/bb-call-rate.js [page] [team] [games]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const PAGE=process.argv[2]||'basketball-coach.html', TEAM=process.argv[3]||'Duke', GAMES=Number(process.argv[4]||12);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([TEAM,GAMES])=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='all';
   const kinds={}; let asked=0, played=0, segs=0;
   let guard=0;
   while(played<GAMES&&guard++<4000&&SEA.phase==='week'){
     doAdvance();
     let n=0;
     while(live&&!live.done&&n++<9000){
       if(live.ask){ const dp=live.ask.dp; const k=dp&&dp.k?dp.k:'?';
         kinds[k]=(kinds[k]||0)+1; asked++;
         /* answer with the first option, whatever it is */
         answerLive(dp.opts[0][0]);
       } else { liveTick(); segs++ }
     }
     if(live&&live.done)played++;
   }
   return {kinds, asked, played, segs, rec:(SEA.rec&&SEA.rec[TEAM])?SEA.rec[TEAM].slice(0,2):null}; }, [TEAM,GAMES]);
 console.log(`    ${PAGE} ${TEAM}: ${r.played} games watched, ${r.asked} calls offered in all`);
 const ks=Object.keys(r.kinds).sort((a,b)=>r.kinds[b]-r.kinds[a]);
 ks.forEach(k=>{ const n=r.kinds[k];
   console.log(`      ${String(k).padEnd(10)} ${String(n).padStart(4)}   ${(n/Math.max(1,r.played)).toFixed(2)} a game`) });
 const f=r.kinds['fouls']||0;
 console.log(`    the foul-trouble call fired on ${f} of ${r.played} games (${(100*f/Math.max(1,r.played)).toFixed(0)}%)`);
 console.log(`    ${f===0?'NEVER FIRES: the call exists and no player ever sees it':f/Math.max(1,r.played)<0.25?'RARE: the testers are right that it is effectively missing':'it does reach players'}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
