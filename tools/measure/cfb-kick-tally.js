/* round 172. The college football arm of the event-level tally.
   Its engine 60 sites are not outcome sites: leagues/cfb/97_zspec.js:22 gives the kicker and punter an r, :50 ages
   it, and fbKickCtx (:36) turns the pair into [kick log-odds shift, punt yards]. That lands as ctx.kp, which
   fbSpecSet (football/50_drives.js:324) unpacks into FB_KS and FB_PS once a drive, and FB_KS is applied to the
   kick at fgOdds (:317): 1/(1+exp(-(logit(p)+FB_KS))).
   So wrap fgOdds, bucket every kick by the FB_KS in force, and read the chance each kicker grade is given. This is
   the same instrument that settled basketball and hockey, and it needs no stored scores: SEA.sched carries only
   week/away/home/conf/neutral/real/site and no score at all, which is why an earlier points total came out 0.
     node tools/measure/cfb-kick-tally.js    env ENGV=60|59, SEED=5, KR=92   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const ENGV=Number(process.env.ENGV||60), SEED=Number(process.env.SEED||5), KR=Number(process.env.KR||92);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,'football-coach.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([SEED,ENGV,KR])=>{
   newDynasty('Alabama',SEED,'T'); S.title=false; S.guide=false; S.highlights='none';
   U.engV=ENGV; ENGINE_V=ENGV;
   const sp=(typeof cfbSpec==='function')?cfbSpec(U):null; let set=0;
   if(sp)NAMES.forEach(t=>{ const S2=sp[t]; if(!S2)return;
     ['K','P'].forEach(role=>{ if(S2[role]){ S2[role].r=(t==='Alabama')?KR:40; set++ } }) });
   const tally={}; let calls=0;
   const o=fgOdds;
   window.fgOdds=function(stall){ const out=o.apply(this,arguments); calls++;
     const k=(typeof FB_KS==='number')?FB_KS.toFixed(3):'none';
     (tally[k]=tally[k]||{n:0,p:0,d:0}); tally[k].n++; tally[k].p+=out; tally[k].d+=(100-stall)+17;
     return out };
   let g=0; while(g++<400&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   return {eng:ENGINE_V, set:set, calls:calls, tally:tally,
     rec:(SEA.rec&&SEA.rec['Alabama'])?SEA.rec['Alabama'].slice(0,2):null}; }, [SEED,ENGV,KR]);
 console.log(`    college football, Alabama seed ${SEED}, engine ${r.eng}, my specialists ${KR} v everyone else 40 (${r.set} set)`);
 console.log(`    fgOdds called ${r.calls.toLocaleString()} times, record ${JSON.stringify(r.rec)}`);
 const ks=Object.keys(r.tally).sort((a,b)=>Number(a)-Number(b));
 ks.forEach(k=>{ const c=r.tally[k];
   console.log(`      FB_KS ${String(k).padStart(7)}:  ${String(c.n).padStart(7)} kicks   chance given ${(c.p/c.n).toFixed(4)}   mean distance ${(c.d/c.n).toFixed(1)}y`) });
 const nums=ks.filter(k=>k!=='none').map(Number);
 if(nums.length>=2){ const lo=r.tally[nums[0].toFixed(3)], hi=r.tally[nums[nums.length-1].toFixed(3)];
   if(lo&&hi){ const d=(hi.p/hi.n)-(lo.p/lo.n);
     console.log(`    the ${nums[nums.length-1]} kicker is given ${(d>=0?'+':'')}${d.toFixed(4)} over the ${nums[0]} kicker`);
     console.log(`    (distances differ between the buckets, so this is the raw gap, not a like-for-like one)`); } }
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
