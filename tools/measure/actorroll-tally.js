/* round 172. THE DIRECT FORM OF IAN'S ASK, and the test the wins tests could not be.
   "Every pixel of player movement and action should ultimately be determined by their rating."
   core/20_engine.js:59 actorRoll(rng,actor,opp,base,w) is engine 60's yes-or-no, and actorNum (line 56) reads
   actor.r. So wrap it, bucket every call by the acting man's rating, and compare how often each band succeeds.
   A simmed basketball season holds tens of millions of these, so ONE seed settles what dozens of seasons of win
   totals could not. Line 63 matters too: with either man null it falls back to the old coin, so count those.
     node tools/measure/actorroll-tally.js [page] [team]   env ENGV=60|59, SEED=5, SHAPE=lopsided|flat
   Pass: the ratings seen are exactly the ones set, and the 80s clearly out-convert the 40s at 60 and not at 59. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const PAGE=process.argv[2]||'basketball-coach-pro.html', TEAM=process.argv[3]||'Boston';
const ENGV=Number(process.env.ENGV||60), SEED=Number(process.env.SEED||5), SHAPE=process.env.SHAPE||'lopsided';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([TEAM,SEED,ENGV,SHAPE])=>{
   newDynasty(TEAM,SEED,'T'); S.title=false; S.guide=false; S.highlights='none';
   U.engV=ENGV; ENGINE_V=ENGV;
   const stores=t=>[U.roster&&U.roster[t], SEA.roster&&SEA.roster[t], SEA.talent&&SEA.talent.roster&&SEA.talent.roster[t]]
     .filter(R=>Array.isArray(R));
   NAMES.forEach(t=>stores(t).forEach(R=>R.forEach((p,i)=>{
     const v=(t!==TEAM)?50:(SHAPE==='flat'?60:(i%2===0?80:40)); p.r=v; if(p.pot!=null)p.pot=v })));
   NAMES.forEach(t=>{ const R=stores(t)[0]; if(R&&R.length&&SEA.talent&&SEA.talent.base&&SEA.talent.base[t]!=null)
     SEA.talent.base[t]=rosterElo(R) });
   /* bucket by the acting man's rating, read exactly as actorNum reads it */
   const num=x=>{ if(x==null)return null; if(typeof x==='number')return x; return (typeof x.r==='number')?x.r:null };
   const tally={}, fell={n:0}; let calls=0;
   const o=actorRoll;
   window.actorRoll=function(rng,actor,opp,base,w){
     calls++; const a=num(actor), p=num(opp);
     const out=o.apply(this,arguments);
     if(a===null||p===null){ fell.n++; return out }
     const k=String(a); (tally[k]=tally[k]||{n:0,hit:0}); tally[k].n++; if(out)tally[k].hit++;
     return out };
   let g=0; while(g++<1400&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   return {eng:ENGINE_V, calls:calls, fell:fell.n, tally:tally,
     rec:(SEA.rec&&SEA.rec[TEAM])?SEA.rec[TEAM].slice(0,2):null}; }, [TEAM,SEED,ENGV,SHAPE]);
 console.log(`    ${PAGE} ${TEAM}, seed ${SEED}, engine ${r.eng}, roster ${SHAPE}, record ${JSON.stringify(r.rec)}`);
 console.log(`    actorRoll called ${r.calls.toLocaleString()} times; ${r.fell.toLocaleString()} fell back to the old coin (a man was null)`);
 const ks=Object.keys(r.tally).map(Number).sort((a,b)=>a-b);
 if(!ks.length)console.log('    no bucketed calls at all');
 ks.forEach(k=>{ const c=r.tally[String(k)];
   console.log(`      rating ${String(k).padStart(3)}:  ${String(c.n).padStart(12)} events   success ${(c.hit/c.n).toFixed(4)}`) });
 if(ks.length>=2){ const lo=r.tally[String(ks[0])], hi=r.tally[String(ks[ks.length-1])];
   const d=(hi.hit/hi.n)-(lo.hit/lo.n);
   console.log(`    the ${ks[ks.length-1]}s out-convert the ${ks[0]}s by ${(d>=0?'+':'')}${d.toFixed(4)}`);
   console.log(`    ${Math.abs(d)<0.01?'NO GAP: the acting rating is not deciding its own events':'A REAL GAP: the acting rating decides its own events'}`); }
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
