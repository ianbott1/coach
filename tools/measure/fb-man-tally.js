/* round 172 (engine 61): does the MAN decide the down? Groups every series by the rating of the man who carried
   it and reports how often the chains moved, which is the football answer to Ian's rule. Same shape as
   actorroll-tally.js, which settled the basketball question after four underpowered attempts.
   Runs the real path with a real ctx and forces BOTH U.engV and ENGINE_V.
     node tools/measure/fb-man-tally.js [page] [team] [opp] [drives]   */
const {chromium}=require('playwright'), path=require('path');
const PAGE=process.argv[2]||'football-coach-pro.html', TEAM=process.argv[3]||'Kansas City';
const OPP=process.argv[4]||'Denver', N=+(process.argv[5]||40000);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'..','..','dist',PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([TEAM,OPP,N])=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   U.engV=61; ENGINE_V=61;
   const opp=NAMES.indexOf(OPP)>=0?OPP:NAMES.find(t=>t!==TEAM);
   /* a deliberately LOPSIDED attack: the same mean, so team elo is unchanged, but the men differ hard.
      Half the skill men at 85, half at 45, so a band tally has something to separate. */
   const R=SEA.roster[TEAM]||[];
   let flip=0; R.forEach(p=>{ if(!p)return; p.r=(/^(QB|RB|WR|WR2|OT)$/.test(p.p))?((flip++%2)?45:85):60 });
   (SEA.roster[opp]||[]).forEach(p=>{ if(p)p.r=60 });          /* a flat defence, so the attacker is the variable */
   const ctx=gameCtx(TEAM,opp,SEA.year,SEA.step,SEA);
   fbSpecSet(ctx,true);
   const on=(typeof fbPlayOn==="function")?fbPlayOn():false;
   const band={}, rng=new RNG(777);
   let series=0, drives=0, tds=0;
   for(let i=0;i<N;i++){
     const res=rollDrive(rng,1500,1500,25,"balanced",null,null);
     drives++; if(res.kind==="TD")tds++;
     const PL=res.plays||[];
     PL.forEach(x=>{ series++;
       const k=String(x.r);
       const e=band[k]||(band[k]={n:0,got:0,pSum:0});
       e.n++; e.pSum+=x.p; if(x.got)e.got++ });
   }
   const rows=Object.keys(band).sort((a,b)=>+a-+b).map(k=>({r:+k, n:band[k].n,
     got:Math.round(band[k].got/band[k].n*10000)/10000,
     p:Math.round(band[k].pSum/band[k].n*10000)/10000}));
   return {on:on,drives:drives,series:series,tdRate:Math.round(tds/drives*10000)/10000,rows:rows,
     mean:(ctx&&ctx.pl)?ctx.pl.home.mean:null}; }, [TEAM,OPP,N]);
 console.log(`    ${PAGE}: play engine on ${r.on}, ${r.drives} drives, ${r.series} series, td rate ${r.tdRate}`);
 console.log(`    the attack's mean rating: ${r.mean} (lopsided: skill men at 85 and 45, the rest 60)`);
 console.log('    carrier rating | series | chains moved | mean chance');
 r.rows.forEach(x=>console.log(`      ${String(x.r).padStart(6)}        ${String(x.n).padStart(7)}   ${String(x.got).padEnd(8)}    ${x.p}`));
 if(r.rows.length>1){ const lo=r.rows[0], hi=r.rows[r.rows.length-1];
   console.log(`    best over worst: ${hi.r} converts ${hi.got} against ${lo.r}'s ${lo.got}, a gap of ${Math.round((hi.got-lo.got)*10000)/10000}`) }
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
