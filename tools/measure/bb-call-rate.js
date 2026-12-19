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
 /* no arbitrary verdict: SEGS 8 and BB.starFouls 2.6 put 0.98 expected fouls in segments 1-3, so Poisson gives
    P(2 or more) = 25.5%, and THAT is the number a rate should be read against. A cut picked out of the air once
    labelled 19% "effectively missing" when it matched the design. */
 const seg=3, exp=0.255;
 if(r.played>=20){ const rate=f/r.played, se=Math.sqrt(Math.max(1e-9,rate*(1-rate)/r.played));
   console.log(`    the design implies about ${(exp*100).toFixed(1)}% (Poisson, 0.98 expected fouls in segments 1-${seg})`);
   console.log(`    observed ${(rate*100).toFixed(0)}% +/- ${(196*se).toFixed(0)} points, so it is ${Math.abs(rate-exp)<2*se?'CONSISTENT with the design':'genuinely off the design'}`); }
 else console.log(`    ${r.played} games is too few to read a rate against the design's 25.5%; run 20 or more`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
