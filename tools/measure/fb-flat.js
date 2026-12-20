/* round 172 (engine 61): the calibration gate. With a FLAT roster the play engine must reproduce driveOdds's own
   TD rate, counted over DRIVES, because c = o.td^(1/N) per set of downs and fbPlayP preserves a pair's mean.
   Runs through the real path: a real ctx from gameCtx, fbSpecSet to write the pools, then rollDrive itself - the
   gap that invalidated eng60-margin.js was calling playGame with no ctx at all.
   Forces BOTH U.engV and ENGINE_V, since ENGINE_NOW is always 59 in a browser (process is undefined there).
     node tools/measure/fb-flat.js [page] [team] [opp] [rating] [drives]   */
const {chromium}=require('playwright'), path=require('path');
const PAGE=process.argv[2]||'football-coach-pro.html', TEAM=process.argv[3]||'Kansas City';
const OPP=process.argv[4]||'Denver', FLAT=+(process.argv[5]||60), N=+(process.argv[6]||20000);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'..','..','dist',PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([TEAM,OPP,FLAT,N])=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   U.engV=61; ENGINE_V=61;
   const opp=NAMES.indexOf(OPP)>=0?OPP:NAMES.find(t=>t!==TEAM);
   /* flatten both sides: every man the same rating, so the engine must return the old numbers */
   [TEAM,opp].forEach(t=>{ (SEA.roster[t]||[]).forEach(p=>{ if(p)p.r=FLAT }) });
   const ctx=gameCtx(TEAM,opp,SEA.year,SEA.step,SEA);
   const pools=ctx&&ctx.pl?{home:ctx.pl.home.n,hmean:ctx.pl.home.mean,away:ctx.pl.away.n,amean:ctx.pl.away.mean}:null;
   fbSpecSet(ctx,true);
   const on=(typeof fbPlayOn==="function")?fbPlayOn():false;
   const out=[];
   [[1500,1500,25,"balanced"],[1500,1500,60,"balanced"],[1700,1400,25,"aggressive"],[1400,1700,40,"safe"]]
   .forEach(([oe,de,start,aggr])=>{
     const o=driveOdds(oe,de,start,aggr,null,null);
     const rng=new RNG(12345); const k={}; let plays=0, withPlays=0;
     for(let i=0;i<N;i++){ const res=rollDrive(rng,oe,de,start,aggr,null,null);
       k[res.kind]=(k[res.kind]||0)+1;
       if(res.plays){ withPlays++; plays+=res.plays.length } }
     /* THE fg COLUMN BELOW IS NOT A GATE. It compares driveOdds's stated o.fg against the realized rate, and
        those differ even with the play engine OFF (at start 25: o.fg 0.1561, realized 0.1335). Reading it as a
        gate is what produced a false "field goals are up 15-25%" figure; against the right baseline the rise was
        41%. The real check is engine-off realized against engine-on realized: tools/measure/fb-stall.js.
        The td column IS a gate, because driveOdds's td rate is what the engine is built to reproduce. */
     const td=(k.TD||0)/N, fg=((k.FG||0))/N;
     out.push({start:start,aggr:aggr,oTd:Math.round(o.td*10000)/10000, gotTd:Math.round(td*10000)/10000,
       driftPct:Math.round((td-o.td)/o.td*1000)/10, oFg:Math.round(o.fg*10000)/10000, gotFg:Math.round(fg*10000)/10000,
       kinds:JSON.stringify(k), withPlays:withPlays, avgPlays:Math.round(plays/Math.max(1,withPlays)*100)/100 });
   });
   return {on:on,pools:pools,rows:out,engV:ENGINE_V}; }, [TEAM,OPP,FLAT,N]);
 console.log(`    ${PAGE}  engine ${r.engV}, play engine on: ${r.on}`);
 if(r.pools)console.log(`    pools: ${r.pools.home} men a side, mean rating ${r.pools.hmean} and ${r.pools.amean}`);
 console.log(`    flat roster at ${FLAT}, ${N} drives a row. driveOdds td against what the play engine returns:`);
 r.rows.forEach(x=>console.log(`      start ${String(x.start).padStart(2)} ${x.aggr.padEnd(10)} td ${x.oTd} -> ${x.gotTd}  (${x.driftPct>=0?'+':''}${x.driftPct}%)   fg ${x.oFg} -> ${x.gotFg}   ${x.withPlays} drives carried plays, ${x.avgPlays} series each`));
 r.rows.forEach(x=>console.log(`        kinds ${x.kinds}`));
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
