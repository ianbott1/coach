/* round 172. Does a baseball player's RATING decide what happens on the field? I claimed it did from reading pa()
   at src/baseball/50_game.js:421, which is exactly the kind of claim Ian insists comes from a run. bs-bands.js
   does not answer it (it measures the tactical fit distribution), and mining season stat stores was costing more
   time than the question is worth, so this asks the question the bluntest way there is:
     set one club's men to 80 and another's to 40, play them, and see who wins.
   If rating decides outcomes the strong club dominates. If the engine is flat, they split.
     node tools/measure/bs-rating-decides.js [games] [page] [strong] [weak]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const N=Number(process.argv[2]||40), PAGE=process.argv[3]||'baseball-coach-pro.html';
const A=process.argv[4]||'Seattle', B=process.argv[5]||'Baltimore';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([N,A,B])=>{
   newDynasty(A,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   /* Probed at runtime, not guessed: rosterOf(t) returns HTML (it is a view), and the DATA is U.roster[t], an
      array of {n, p, i, age, r, pot, ...}. playGame needs a context argument this does not have, so this uses the
      engine's OWN season path instead, which is what players actually meet. */
   const getR=(t)=>(U&&U.roster&&U.roster[t])||[];
   const setAll=(t,v)=>{ const R=getR(t); if(!R.length)return 0;
     R.forEach(p=>{ p.r=v; if(p.pot!=null)p.pot=v;
       if(p.at&&typeof p.at==='object')for(const k in p.at)if(typeof p.at[k]==='number')p.at[k]=v; });
     return R.length };
   let strong=0, weak=0, clubs=0;
   for(const t of NAMES){ const n=(t===A)?setAll(t,80):setAll(t,40); if(n){ clubs++; if(t===A)strong=n; else weak+=n } }
   if(!strong)return {err:'could not set '+A};
   try{ if(typeof rebuild==='function')rebuild() }catch(e){}
   let g=0; while(g++<1200&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   const rec=(SEA.rec&&SEA.rec[A])?SEA.rec[A].slice(0,2):null;
   if(!rec)return {err:'no record for '+A+', phase '+SEA.phase};
   const others=NAMES.filter(t=>t!==A).map(t=>(SEA.rec&&SEA.rec[t])?SEA.rec[t][0]:null).filter(x=>x!=null);
   return {rec:rec, clubs:clubs, strong:strong, weak:weak, phase:SEA.phase, year:SEA.year,
     otherHi:Math.max.apply(null,others), otherLo:Math.min.apply(null,others),
     otherAvg:others.reduce((a,b)=>a+b,0)/Math.max(1,others.length)}; }, [N,A,B]);
 if(r.err){ console.log('    FAIL '+r.err); await b.close(); return }
 const W=r.rec[0], L=r.rec[1], tot=W+L, pct=Math.round(100*W/Math.max(1,tot));
 console.log(`    ${PAGE}  ${r.year}: ${A} with every man at 80, the other ${r.clubs-1} clubs at 40`);
 console.log(`    ${A} finished ${W}-${L}  (${pct}%)`);
 console.log(`    the 40-rated clubs won between ${r.otherLo} and ${r.otherHi}, average ${r.otherAvg.toFixed(1)}`);
 console.log(`    ${pct>=75?'RATING DECIDES: a club of 80s beats a league of 40s as it should':pct>=60?'rating tilts it, but a 40-point gap should be far more than this':'FLAT: a 40-point rating gap barely moves the result'}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
