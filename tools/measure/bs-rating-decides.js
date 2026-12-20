/* round 172. Does a baseball player's RATING decide what happens on the field? I claimed it did from reading pa()
   at src/baseball/50_game.js:421, which is exactly the kind of claim Ian insists comes from a run. bs-bands.js
   does not answer it (it measures the tactical fit distribution), and mining season stat stores was costing more
   time than the question is worth, so this asks the question the bluntest way there is:
     set one club's men to 80 and another's to 40, play them, and see who wins.
   If rating decides outcomes the strong club dominates. If the engine is flat, they split.
     node tools/measure/bs-rating-decides.js [games] [page] [strong] [weak]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const ENGV=Number(process.env.ENGV||0);
const N=Number(process.env.STRONG||80), PIN=process.env.PINELO==='1', PAGE=process.argv[2]||'baseball-coach-pro.html';
const A=process.argv[3]||'Seattle', B=process.argv[4]||'Baltimore';
const MODE=process.env.MODE||'ask0';
const PLAN=process.env.PLAN||'';   // 'auto' hands the user's club the assistant's pick, as a simmed game is meant to be   // ask0: answer every live question with option one. sim: the computer manager plays my club.
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const runOne=async(SEED)=>pg.evaluate(([N,A,B,PIN,SEED,ENGV,MODE,PLAN])=>{
   newDynasty(A,SEED,'T'); S.title=false; S.guide=false; S.highlights='none';
   const __STRONG=N;   /* the first argument carries my club's rating, so the control is one number away */
   const __PINELO=PIN;
   const __MODE=MODE;
   /* 20 Dec: PLAN=auto. core/80_season.js:74 sets SEA.plan="balanced" for a new career, and :191 gives the user's
      club that fixed plan while every AI club gets cpuPlanOf(club, eloDiff), the plan its roster suits. "auto" is
      the branch that hands the user's club the same assistant. This separates the seat's plan from the seat. */
   const __PLAN=PLAN;
   /* ENGV=60 turns engine 60 ON for this career. A browser has no process.env, so ENGINE_NOW falls to 59 there,
      which means every earlier run of this tool measured the engine with 60 switched OFF. newUniverse stamps
      u.engV=ENGINE_NOW (core 20_engine.js:548), so both that and the live ENGINE_V have to be set. */
   if(ENGV){ try{ U.engV=ENGV; ENGINE_V=ENGV }catch(e){ return {err:'engV: '+e.message} } }
   if(__PLAN){ try{ SEA.plan=__PLAN; if(typeof S==='object')S.plan=__PLAN }catch(e){ return {err:'plan: '+e.message} } }
   const planSeen=SEA.plan;
   const engSeen=(typeof ENGINE_V!=='undefined')?ENGINE_V:null, engU=(U&&U.engV!=null)?U.engV:null;
   /* Probed at runtime, not guessed: rosterOf(t) returns HTML (it is a view), and the DATA is U.roster[t], an
      array of {n, p, i, age, r, pot, ...}. playGame needs a context argument this does not have, so this uses the
      engine's OWN season path instead, which is what players actually meet. */
   /* STILL NOT VALID. U.roster[t] is the DISPLAY copy. Measured: SEA.roster[t] is a DIFFERENT array, and after
      setting every man in U.roster to 80 both SEA.roster and SEA.talent.roster still averaged 56.0. The season
      sim reads those. Any future version of this tool must set SEA.roster[t] and SEA.talent.roster[t] as well,
      must force SEA.elo, and must never call rebuild(). Until it does, its record proves nothing. */
   /* Measured, not guessed: U.roster[t] is the DISPLAY copy, a different array from SEA.roster[t], and the season
      sim reads SEA.roster and SEA.talent.roster. So set ALL of them. */
   const stores=(t)=>{ const out=[];
     if(U&&U.roster&&Array.isArray(U.roster[t]))out.push(U.roster[t]);
     if(SEA&&SEA.roster&&Array.isArray(SEA.roster[t]))out.push(SEA.roster[t]);
     if(SEA&&SEA.talent&&SEA.talent.roster&&Array.isArray(SEA.talent.roster[t]))out.push(SEA.talent.roster[t]);
     return out };
   const getR=(t)=>{ const a=stores(t); return a.length?a[a.length-1]:[] };
   const setAll=(t,v)=>{ const A=stores(t); if(!A.length)return 0; let n=0;
     A.forEach(R=>R.forEach(p=>{ p.r=v; if(p.pot!=null)p.pot=v; n++;
       if(p.at&&typeof p.at==='object')for(const k in p.at)if(typeof p.at[k]==='number')p.at[k]=v; }));
     return A[A.length-1].length };
   let strong=0, weak=0, clubs=0;
   /* STRONG= sets my club's rating. The CONTROL is STRONG=40: every club identical, same seed. If my club lands
      on the same record at 40 as at 80, the rating provably bought nothing. */
   const SV=(typeof __STRONG==='number')?__STRONG:80;
   for(const t of NAMES){ const n=(t===A)?setAll(t,SV):setAll(t,40); if(n){ clubs++; if(t===A)strong=n; else weak+=n } }
   if(!strong)return {err:'could not set '+A};
   /* DO NOT call rebuild(): measured, it reverts every rating (80.0 -> 56.0). And SEA.elo does not track a roster
      edit (rosterElo 1425 -> 1932 while SEA.elo stayed 1545), so the sim keeps using the old strength. Set both. */
   /* THE CACHE. core/20_engine.js:328: eff(t,w) returns base[t]+slope*w+ar+injuries and reads no roster, and
      core/20_engine.js:565 seeds trueBase from rosterElo(roster)+TB_NOISE while core/98_trades.js:158 updates
      base on a trade. So base is a CACHE of roster strength. Five versions of this tool edited rosters and elo
      and never refreshed that cache, which is why they all measured nothing. Refresh it. */
   try{ for(const t of NAMES){ const R=getR(t);
        if(R.length&&typeof rosterElo==='function'&&SEA.talent&&SEA.talent.base&&SEA.talent.base[t]!=null)
          SEA.talent.base[t]=rosterElo(R) } }catch(e){ return {err:'base: '+e.message} }
   const baseCheck={mine:(SEA.talent&&SEA.talent.base)?Math.round(SEA.talent.base[A]):null,
                    theirs:(()=>{ const o=NAMES.find(t=>t!==A); return (SEA.talent&&SEA.talent.base)?Math.round(SEA.talent.base[o]):null })()};
   const eloFix={};
   try{ for(const t of NAMES){ const R=getR(t); if(R.length&&typeof rosterElo==='function'){ const e=rosterElo(R);
        /* PINELO=1 keeps every club's elo at the 40-rated value while the men stay at 80. That separates the two:
           if the record then matches the all-40 control, the PLAYERS do nothing and only elo decides. */
        const eUse=(__PINELO&&t===A)?ratingToElo(40*1):e;
        eloFix[t]=Math.round(eUse); if(SEA.elo)SEA.elo[t]=eUse; if(U.trueBase&&U.trueBase[t]!=null)U.trueBase[t]=eUse;
        if(U.perceived&&U.perceived[t]!=null)U.perceived[t]=eUse; } } }catch(e){ return {err:'elo: '+e.message} }
   const eloCheck={strong:eloFix[A], weakSample:eloFix[NAMES.find(t=>t!==A)]};
   /* 20 Dec: MODE=sim hands my club to the computer manager instead of answering every live question with
      opts[0]. The all-40 control came back 20 wins under the league average, and answering opts[0] 162 times is
      an obvious rival explanation for that: the AI clubs get the computer manager, mine got option one. */
   if(__MODE==='sim'){ S.watchMode='never'; let g=0; while(g++<1200&&SEA.phase==='week'){ simAdvance() } }
   else { let g=0; while(g++<1200&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
   /* Did the edit SURVIVE the season? Every earlier version of this tool was invalid because it did not, so this
      reads the ratings and the elo back at the end and the result is worthless unless they held. */
   const avgOf=(R)=>R.length?(R.reduce((a,p)=>a+p.r,0)/R.length):null;
   const endAvg=avgOf(getR(A));
   const other=NAMES.find(t=>t!==A), oAvg=avgOf(getR(other));
   const held={strongAvgEnd:endAvg, weakAvgEnd:oAvg, storesSet:stores(A).length, allAvgs:stores(A).map(avgOf), strongEloEnd:(SEA.elo?SEA.elo[A]:null),
               weakEloEnd:(SEA.elo?SEA.elo[other]:null)};
   const rec=(SEA.rec&&SEA.rec[A])?SEA.rec[A].slice(0,2):null;
   if(!rec)return {err:'no record for '+A+', phase '+SEA.phase};
   const others=NAMES.filter(t=>t!==A).map(t=>(SEA.rec&&SEA.rec[t])?SEA.rec[t][0]:null).filter(x=>x!=null);
   return {mode:__MODE, planSeen:planSeen, baseCheck:baseCheck, engSeen:engSeen, engU:engU, held:held, eloCheck:eloCheck, rec:rec, clubs:clubs, strong:strong, weak:weak, phase:SEA.phase, year:SEA.year,
     otherHi:Math.max.apply(null,others), otherLo:Math.min.apply(null,others),
     otherAvg:others.reduce((a,b)=>a+b,0)/Math.max(1,others.length)}; }, [N,A,B,PIN,SEED,ENGV,MODE,PLAN]);
 const SEEDS=String(process.env.SEEDS||'5').split(',').map(Number);
 const all=[];
 for(const sd of SEEDS){ const one=await runOne(sd);
   if(one.err){ console.log(`    seed ${sd}: FAIL ${one.err}`); continue }
   const H=one.held, ok=(H.strongAvgEnd!=null&&Math.abs(H.strongAvgEnd-N)<=2&&H.weakAvgEnd!=null&&H.weakAvgEnd<=45);
   all.push({sd:sd, W:one.rec[0], L:one.rec[1], ok:ok, stores:H.storesSet, othAvg:one.otherAvg});
   if(all.length===1)console.log(`    engine ${one.engSeen}, mode ${one.mode}, plan ${one.planSeen}; talent.base refreshed from the roster: mine ${one.baseCheck.mine}, theirs ${one.baseCheck.theirs}`);
   console.log(`    seed ${String(sd).padStart(3)}:  ${String(one.rec[0]).padStart(3)}-${String(one.rec[1]).padStart(3)}` +
     `   stores ${H.storesSet}, held ${ok?'yes':'NO -> this seed measures nothing'}, the 40 clubs averaged ${one.otherAvg.toFixed(1)}`);
 }
 const good=all.filter(x=>x.ok);
 if(good.length){ const mw=good.reduce((a,b)=>a+b.W,0)/good.length;
   console.log(`    ---`);
   console.log(`    ${A} with every man at ${N}: ${mw.toFixed(1)} wins a season, mean of ${good.length} seed${good.length===1?'':'s'}`);
   console.log(`    run STRONG=40 with the same SEEDS for the control, and compare THOSE two means.`);
 } else console.log('    no seed held its edit: nothing here measures anything');
 await b.close(); })();
