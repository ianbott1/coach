/* round 172. Does a baseball player's RATING decide what happens on the field? I claimed it did from reading pa()
   at src/baseball/50_game.js:421, which is exactly the kind of claim Ian insists comes from a run. bs-bands.js
   does not answer it (it measures the tactical fit distribution), and mining season stat stores was costing more
   time than the question is worth, so this asks the question the bluntest way there is:
     set one club's men to 80 and another's to 40, play them, and see who wins.
   If rating decides outcomes the strong club dominates. If the engine is flat, they split.
     node tools/measure/bs-rating-decides.js [games] [page] [strong] [weak]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const N=Number(process.env.STRONG||80), PIN=process.env.PINELO==='1', PAGE=process.argv[2]||'baseball-coach-pro.html';
const A=process.argv[3]||'Seattle', B=process.argv[4]||'Baltimore';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([N,A,B,PIN])=>{
   newDynasty(A,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const __STRONG=N;   /* the first argument carries my club's rating, so the control is one number away */
   const __PINELO=PIN;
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
   const eloFix={};
   try{ for(const t of NAMES){ const R=getR(t); if(R.length&&typeof rosterElo==='function'){ const e=rosterElo(R);
        /* PINELO=1 keeps every club's elo at the 40-rated value while the men stay at 80. That separates the two:
           if the record then matches the all-40 control, the PLAYERS do nothing and only elo decides. */
        const eUse=(__PINELO&&t===A)?ratingToElo(40*1):e;
        eloFix[t]=Math.round(eUse); if(SEA.elo)SEA.elo[t]=eUse; if(U.trueBase&&U.trueBase[t]!=null)U.trueBase[t]=eUse;
        if(U.perceived&&U.perceived[t]!=null)U.perceived[t]=eUse; } } }catch(e){ return {err:'elo: '+e.message} }
   const eloCheck={strong:eloFix[A], weakSample:eloFix[NAMES.find(t=>t!==A)]};
   let g=0; while(g++<1200&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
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
   return {held:held, eloCheck:eloCheck, rec:rec, clubs:clubs, strong:strong, weak:weak, phase:SEA.phase, year:SEA.year,
     otherHi:Math.max.apply(null,others), otherLo:Math.min.apply(null,others),
     otherAvg:others.reduce((a,b)=>a+b,0)/Math.max(1,others.length)}; }, [N,A,B,PIN]);
 if(r.err){ console.log('    FAIL '+r.err); await b.close(); return }
 const W=r.rec[0], L=r.rec[1], tot=W+L, pct=Math.round(100*W/Math.max(1,tot));
 console.log(`    ${PAGE}  ${r.year}: ${A} with every man at ${N}, the other ${r.clubs-1} clubs at 40${N===40?'   <-- THE CONTROL':''}`);
 console.log(`    elo set: the 80 club ${r.eloCheck.strong}, a 40 club ${r.eloCheck.weakSample}`);
 const H=r.held, kept=(H.strongAvgEnd!=null&&Math.abs(H.strongAvgEnd-N)<=2&&H.weakAvgEnd!=null&&H.weakAvgEnd<=45);
 console.log(`    roster stores found and set: ${H.storesSet}  (U.roster, SEA.roster, SEA.talent.roster)`);
 console.log(`    each store's average at season end: ${JSON.stringify(H.allAvgs)}`);
 console.log(`    AT SEASON END: the 80 club's men average ${H.strongAvgEnd==null?'?':H.strongAvgEnd.toFixed(1)}, a 40 club's ${H.weakAvgEnd==null?'?':H.weakAvgEnd.toFixed(1)}`);
 console.log(`                   elo ${H.strongEloEnd==null?'?':Math.round(H.strongEloEnd)} v ${H.weakEloEnd==null?'?':Math.round(H.weakEloEnd)}`);
 if(!kept){ console.log('    INVALID: the edit did NOT survive the season, so the record below measures nothing'); }
 console.log(`    ${A} finished ${W}-${L}  (${pct}%)`);
 console.log(`    the 40-rated clubs won between ${r.otherLo} and ${r.otherHi}, average ${r.otherAvg.toFixed(1)}`);
 /* A bare win% says nothing: this club at 40 is a 57-win club on this seed, so the only meaningful reading is
    against the STRONG=40 control on the same seed. Measured 19 Dec on the published build, Seattle 2026:
      men 40, elo 994          57-105
      men 80, elo 1932         77-85
      men 80, elo PINNED 1028  78-84   <- pinning elo changed nothing, so the gain is the PLAYERS, not elo
    So rating does decide, and the gearing is what is weak: +40 on every man buys about 21 wins of 162. */
 console.log(`    Compare with the control (STRONG=40 on this seed, 57-105). A bare win% means nothing here.`);
 console.log(`    PINELO=1 pins elo to the weak value, which separates the players from the elo number.`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
