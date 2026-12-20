/* round 172. What does the GAMEPLAN cost a career? The same club, the same seed, one season each, with only the
   plan changed, and no roster edit: a flattened roster has no shape and makes `balanced` look 20 wins worse than
   it is, which is how this question first went wrong.
   Measured 20 Dec on baseball, eight seeds, three clubs: balanced (the default) 71.1 / 60.9 / 59.8, auto and
   aggressive 77.6 / 79.0 / 77.8, safe 64.9 / 51.9 / 49.0. Hockey over six seeds is flat by comparison
   (42.0 / 44.2 / 38.0 / 37.2), so the dominance is baseball's and not core's.
   Basketball and pro football CANNOT be run with PLANS=auto: planPickerHTML (99_app.js:3157) reads PLANS[plan].d
   and "auto" is not a PLANS key, so the render throws. Run them with PLANS=,safe,aggressive until that is guarded.
     PAGE=hockey-coach-pro.html TEAM=Toronto SEEDS=1,2,3 PLANS=,auto,safe,aggressive node tools/measure/plan-cost.js
   Needs NODE_PATH=<repo>/node_modules when run from outside the repo. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const PAGE=process.env.PAGE||'baseball-coach-pro.html', TEAM=process.env.TEAM||'Seattle';
const SEEDS=(process.env.SEEDS||'1,2,3').split(',').map(Number);
const PLANS_T=(process.env.PLANS||',auto,safe,aggressive').split(',');
const ENG=+(process.env.ENG||0);
const HUMAN=process.env.HUMAN==='1';   /* 20 Dec: force the plan choice down the WATCHED path (cpuPlanOf human=true -> assistantPlan, which carries staffReadSD noise), leaving gameplay alone, to compare watching with simming inside ONE instrument. */   /* 20 Dec: set the career's engine, to measure engine 63's default. rebuild() re-snapshots from S.uStart, so the engine goes THERE, not on U. */
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const rows={};
 for(const P of PLANS_T){ rows[P||'default']=[];
   for(const SEED of SEEDS){
     const r=await pg.evaluate(([SEED,PLAN,TEAM,ENG,HUMAN])=>{
       newDynasty(TEAM,SEED,'T'); S.title=false; S.guide=false; S.highlights='none'; S.watchMode='never';
       if(ENG){ S.uStart.engV=ENG; U.engV=ENG; S.plans={}; S.planNow=null; S.planDef=null; rebuild() }
       if(PLAN){ try{ plan=PLAN }catch(e){} SEA.plan=PLAN }
       const me=S.myTeam, used={};
       if(HUMAN){ const C0=cpuPlanOf; cpuPlanOf=function(t,gap,human,opp){ return C0(t,gap,t===me?true:human,opp) } }
       const R0=SEA._resolve.bind(SEA); let cA=null,cB=null;
       SEA._resolve=function(a,b,n,x){ cA=a; cB=b; const o=R0(a,b,n,x); cA=cB=null; return o };
       const P0=playGame;
       playGame=function(rng,eh,ea,ph,pa,go){ const o=P0(rng,eh,ea,ph,pa,go);
         if(cA===me||cB===me){ const pm=(cA===me)?ph:pa; used[pm]=(used[pm]||0)+1 } return o };
       let g=0; while(g++<1200&&SEA.phase==='week'){ simAdvance() }
       return {rec:SEA.rec[me].slice(0,2), planEnd:SEA.plan, used:used};
     }, [SEED,P,TEAM,ENG,HUMAN]);
     rows[P||'default'].push(r);
   } }
 for(const k of Object.keys(rows)){ const rs=rows[k];
   const w=rs.map(x=>x.rec[0]), mean=(w.reduce((a,b)=>a+b,0)/w.length).toFixed(1);
   /* 20 Dec: this printed rs[0].used, ONE seed's tally, and I read it as every season's. Sum them. */
   const tot={}; rs.forEach(x=>Object.keys(x.used||{}).forEach(pl=>tot[pl]=(tot[pl]||0)+x.used[pl]));
   console.log(`  ${k.padEnd(11)} wins ${w.join(', ').padEnd(16)} mean ${mean}   plans over all ${rs.length} seasons ${JSON.stringify(tot)}`);
 }
 if(errs.length)console.log('  page error: '+errs[0]);
 await b.close(); })();
