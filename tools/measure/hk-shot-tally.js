/* round 172. The hockey arm of the event-level tally, built after measuring what hockey actually uses.
   Hockey does NOT use actorRoll: counting that gave 0 and I nearly reported "hockey never runs engine 60".
   Its chain is hockey/50_game.js:233 hkShotPool(tm) -> {L,mean}, then :239 hkShotP(pool,u,base), which picks the
   shooter with hkWPickO(pool.L,(u+0.5)/100), reads man.p.r, and gates on ENGINE_V<60 at :242.
   hkShotP returns a PROBABILITY, not a yes or no, so the measure is the chance each rating band is given against
   the same base: if a better shooter is handed a better chance, engine 60 is deciding by the man.
     node tools/measure/hk-shot-tally.js   env ENGV=60|59, SEED=5, SHAPE=lopsided|flat   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const ENGV=Number(process.env.ENGV||60), SEED=Number(process.env.SEED||5), SHAPE=process.env.SHAPE||'lopsided';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,'hockey-coach-pro.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([SEED,ENGV,SHAPE])=>{
   newDynasty('Toronto',SEED,'T'); S.title=false; S.guide=false; S.highlights='none';
   U.engV=ENGV; ENGINE_V=ENGV;
   const stores=t=>[U.roster&&U.roster[t], SEA.roster&&SEA.roster[t], SEA.talent&&SEA.talent.roster&&SEA.talent.roster[t]]
     .filter(R=>Array.isArray(R));
   NAMES.forEach(t=>stores(t).forEach(R=>R.forEach((p,i)=>{
     const v=(t!=='Toronto')?50:(SHAPE==='flat'?60:(i%2===0?80:40)); p.r=v; if(p.pot!=null)p.pot=v })));
   NAMES.forEach(t=>{ const R=stores(t)[0]; if(R&&R.length&&SEA.talent&&SEA.talent.base&&SEA.talent.base[t]!=null)
     SEA.talent.base[t]=rosterElo(R) });
   const tally={}; let calls=0, noPool=0, noMan=0;
   const o=hkShotP;
   window.hkShotP=function(pool,u,base){
     calls++; const out=o.apply(this,arguments);
     if(!pool||!pool.L){ noPool++; return out }
     let man=null; try{ man=hkWPickO(pool.L,(u+0.5)/100) }catch(e){}
     if(!man||!man.p||typeof man.p.r!=='number'){ noMan++; return out }
     const k=String(man.p.r); (tally[k]=tally[k]||{n:0,p:0,base:0,r2:0,pm:0});
     tally[k].n++; tally[k].p+=out; tally[k].base+=base; tally[k].r2+=(base>0?out/base:0); tally[k].pm+=(pool&&pool.mean!=null?pool.mean:0);   /* the MEAN OF THE RATIO, which is the honest one: */
     return out };
   let g=0; while(g++<900&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   return {eng:ENGINE_V, calls:calls, noPool:noPool, noMan:noMan, tally:tally,
     rec:(SEA.rec&&SEA.rec['Toronto'])?SEA.rec['Toronto'].slice(0,2):null}; }, [SEED,ENGV,SHAPE]);
 console.log(`    hockey, Toronto seed ${SEED}, engine ${r.eng}, roster ${SHAPE}, record ${JSON.stringify(r.rec)}`);
 console.log(`    hkShotP called ${r.calls.toLocaleString()} times; ${r.noPool.toLocaleString()} with no pool, ${r.noMan.toLocaleString()} with no man`);
 const ks=Object.keys(r.tally).map(Number).sort((a,b)=>a-b);
 if(!ks.length)console.log('    no bucketed shots at all');
 ks.forEach(k=>{ const c=r.tally[String(k)];
   console.log(`      shooter ${String(k).padStart(3)}:  ${String(c.n).padStart(10)} shots   chance given ${(c.p/c.n).toFixed(4)}   base was ${(c.base/c.n).toFixed(4)}   ratio of means ${((c.p/c.n)/(c.base/c.n)).toFixed(3)}   mean of ratios ${(c.r2/c.n).toFixed(3)}   POOL MEAN ${(c.pm/c.n).toFixed(2)}   dev ${(k-c.pm/c.n).toFixed(2)}`) });
 if(ks.length>=2){ const lo=r.tally[String(ks[0])], hi=r.tally[String(ks[ks.length-1])];
   const d=(hi.p/hi.n)-(lo.p/lo.n);
   console.log(`    the ${ks[ks.length-1]}s are given ${(d>=0?'+':'')}${d.toFixed(4)} over the ${ks[0]}s`);
   console.log(`    ${Math.abs(d)<0.005?'NO GAP: the shooter is not deciding his own shot':'A REAL GAP: the shooter decides his own shot'}`); }
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
