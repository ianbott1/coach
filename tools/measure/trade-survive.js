/* U.roster is the persistent store and SEA.roster the in-season one (99_app.js:4204 prefers SEA, falls back to U).
   A mid-season trade writes SEA.roster. Does the man SURVIVE into the offseason, or vanish when U.roster is read? */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{
   newDynasty('Kansas City',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const my=S.myTeam;
   let deal=null;
   for(let a=0;a<40&&!deal;a++){ const o=(typeof tdOffers==='function')?tdOffers(a):[]; if(o&&o.length)deal=o[0] }
   if(!deal)return {err:'no deal'};
   const gave=SEA.roster[my][deal.a], got=SEA.roster[deal.t][deal.b];
   /* tdDo LOGS the trade into S.promos, and tdCarry reads that log at the season's end to carry the two men into
      U.roster. Calling tdApply alone skips the log, so the carry has nothing to carry - do it the game's way. */
   S.promos=S.promos||{};
   const k=SEA.step, x={t:deal.t,a:deal.a,b:deal.b,gn:gave.n,qn:got.n,my:my,y:SEA.year,d:(LEAGUE.dates||[])[k]||""};
   if(!tdApply(SEA,x))return {err:'trade refused'};
   (S.promos[k]=S.promos[k]||[]).push({tr:x});
   const gotName=got.n, gaveName=gave.n;
   const inSeaNow=(SEA.roster[my]||[]).some(p=>p&&p.n===gotName);
   const inUNow=((U.roster||{})[my]||[]).some(p=>p&&p.n===gotName);
   /* play the season out and cross into the offseason */
   let g=0; while(g++<1200&&SEA.phase!=='done'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   doAdvance();
   const inUAfterSeason=((U.roster||{})[my]||[]).some(p=>p&&p.n===gotName);
   const gaveInUAfter=((U.roster||{})[my]||[]).some(p=>p&&p.n===gaveName);
   if(typeof openOffseason==='function'&&!S.off)openOffseason();
   if(S.off){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() }
   const inSeaNext=((SEA.roster||{})[my]||[]).some(p=>p&&p.n===gotName);
   const gaveInSeaNext=((SEA.roster||{})[my]||[]).some(p=>p&&p.n===gaveName);
   return {got:gotName, gave:gaveName, inSeaNow:inSeaNow, inUNow:inUNow,
     inUAfterSeason:inUAfterSeason, gaveInUAfter:gaveInUAfter,
     inSeaNext:inSeaNext, gaveInSeaNext:gaveInSeaNext, year:SEA.year};
 });
 if(r.err){ console.log('    '+r.err) } else {
   console.log(`    acquired ${r.got} for ${r.gave}`);
   console.log(`    right after the trade:  in SEA.roster ${r.inSeaNow}, in U.roster ${r.inUNow}`);
   console.log(`    after the season ended: in U.roster ${r.inUAfterSeason}   (the man given up is back in U.roster: ${r.gaveInUAfter})`);
   console.log(`    into ${r.year}:            in SEA.roster ${r.inSeaNext}   (the man given up: ${r.gaveInSeaNext})`);
 }
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
