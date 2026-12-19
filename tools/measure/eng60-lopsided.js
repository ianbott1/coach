/* round 172. Engine 60 exists for ratings differing WITHIN a roster: the man acting resolves his own event,
   instead of his club's average resolving it for him. Every test so far set a whole club to one number, where a
   per-actor engine has nothing to distinguish, so none of them could show what engine 60 is for.
   This holds the club's MEAN rating constant and changes only its SHAPE:
     flat      every man 60
     lopsided  half the men 80, half 40   (same mean, same talent.base after the refresh)
   At engine 59 the two should be indistinguishable, because only the aggregate reaches the game. At engine 60 the
   lopsided club should differ, because its stars and scrubs resolve their own events. If it does not differ,
   engine 60 is not doing the thing it was written for.
     node tools/measure/eng60-lopsided.js [page] [team]
   Traps paid for today and respected here: set U.roster, SEA.roster AND SEA.talent.roster; refresh talent.base
   (eff reads the cache, core 20_engine.js:328); never call rebuild(); drive the season, never playGame direct. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const PAGE=process.argv[2]||'basketball-coach-pro.html', TEAM=process.argv[3]||'Boston';
const SEEDS=String(process.env.SEEDS||'5,11,23,42').split(',').map(Number);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const one=(seed,engv,shape)=>pg.evaluate(([TEAM,seed,engv,shape])=>{
   newDynasty(TEAM,seed,'T'); S.title=false; S.guide=false; S.highlights='none';
   U.engV=engv; ENGINE_V=engv;
   const stores=(t)=>[U.roster&&U.roster[t], SEA.roster&&SEA.roster[t], SEA.talent&&SEA.talent.roster&&SEA.talent.roster[t]]
     .filter(R=>Array.isArray(R));
   const shapeIt=(t)=>{ stores(t).forEach(R=>R.forEach((p,i)=>{
       const v=(t!==TEAM)?50:(shape==='flat'?60:(i%2===0?80:40));
       p.r=v; if(p.pot!=null)p.pot=v;
       if(p.at&&typeof p.at==='object')for(const k in p.at)if(typeof p.at[k]==='number')p.at[k]=v; })) };
   NAMES.forEach(shapeIt);
   /* refresh the cache eff actually reads */
   NAMES.forEach(t=>{ const R=stores(t)[0]; if(R&&R.length&&SEA.talent&&SEA.talent.base&&SEA.talent.base[t]!=null)
     SEA.talent.base[t]=rosterElo(R) });
   const myBase=Math.round(SEA.talent.base[TEAM]), myMean=(()=>{ const R=stores(TEAM)[0];
     return (R.reduce((a,p)=>a+p.r,0)/R.length).toFixed(1) })();
   let g=0; while(g++<1400&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   const rec=(SEA.rec&&SEA.rec[TEAM])?SEA.rec[TEAM].slice(0,2):null;
   return {rec:rec, base:myBase, mean:myMean, eng:ENGINE_V}; }, [TEAM,seed,engv,shape]);
 const cells={};
 for(const shape of ['flat','lopsided']) for(const engv of [59,60]){
   const key=shape+'@'+engv; cells[key]=[];
   for(const sd of SEEDS){ const r=await one(sd,engv,shape); if(r.rec)cells[key].push(r); }
 }
 const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 console.log(`    ${PAGE} ${TEAM}: same club MEAN, different SHAPE, ${SEEDS.length} seeds each`);
 for(const shape of ['flat','lopsided']){
   const a=cells[shape+'@59'], c=cells[shape+'@60'];
   const w59=mean(a.map(x=>x.rec[0])), w60=mean(c.map(x=>x.rec[0]));
   console.log(`    ${shape.padEnd(9)} mean rating ${a[0]?a[0].mean:'?'}, base ${a[0]?a[0].base:'?'}`);
   console.log(`              engine 59: ${w59.toFixed(1)} wins   ${JSON.stringify(a.map(x=>x.rec[0]))}`);
   console.log(`              engine 60: ${w60.toFixed(1)} wins   ${JSON.stringify(c.map(x=>x.rec[0]))}`);
   console.log(`              engine 60 minus 59: ${(w60-w59>=0?'+':'')}${(w60-w59).toFixed(1)} wins`);
 }
 const dFlat=mean(cells['flat@60'].map(x=>x.rec[0]))-mean(cells['flat@59'].map(x=>x.rec[0]));
 const dLop=mean(cells['lopsided@60'].map(x=>x.rec[0]))-mean(cells['lopsided@59'].map(x=>x.rec[0]));
 console.log(`    ---`);
 console.log(`    ${Math.abs(dLop)>Math.abs(dFlat)+2?'ENGINE 60 IS DOING ITS JOB: the lopsided club moves and the flat one does not':'engine 60 does not distinguish a lopsided roster from a flat one of the same mean'}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
