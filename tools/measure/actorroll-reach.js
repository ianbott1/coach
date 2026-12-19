/* round 172. Engine 60 turned on is worth one win in 82 to a club whose every man went from 40 to 80, while its
   own band gate moves a shooter from 0.4326 to 0.6746 across that range. Those two cannot both describe the same
   games, so this asks the blunt question: when a season is SIMMED rather than watched, is actorRoll called at all?
     ENGV=60 node tools/measure/actorroll-reach.js [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const ENGV=Number(process.env.ENGV||60);
const PAGE=process.argv[2]||'basketball-coach-pro.html', TEAM=process.argv[3]||'Boston';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([TEAM,ENGV])=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   if(ENGV){ U.engV=ENGV; ENGINE_V=ENGV }
   const o={eng:ENGINE_V, engU:U.engV};
   /* Wrap actorRoll and actorScale where they are reachable, and count. */
   o.haveActorRoll=(typeof actorRoll==='function');
   o.haveActorScale=(typeof actorScale==='function');
   let nRoll=0, nScale=0, withActor=0;
   if(o.haveActorRoll){ const real=actorRoll;
     actorRoll=function(rng,actor,opp,base,w){ nRoll++; if(actor!=null&&opp!=null)withActor++; return real.apply(this,arguments) } }
   if(o.haveActorScale){ const realS=actorScale; actorScale=function(){ nScale++; return realS.apply(this,arguments) } }
   /* Sim a season with no watching at all. */
   let g=0; while(g++<1200&&SEA.phase==='week'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   o.simmedPhase=SEA.phase; o.year=SEA.year;
   o.actorRollCalls=nRoll; o.actorScaleCalls=nScale; o.callsWithBothMen=withActor;
   o.myRecord=(SEA.rec&&SEA.rec[TEAM])?SEA.rec[TEAM].slice(0,2):null;
   return o; }, [TEAM,ENGV]);
 console.log(`    ${PAGE}  engine ${r.eng} (u.engV ${r.engU}), season ran to phase ${r.simmedPhase}, record ${JSON.stringify(r.myRecord)}`);
 console.log(`    actorRoll present: ${r.haveActorRoll}    actorScale present: ${r.haveActorScale}`);
 console.log(`    actorRoll called  ${r.actorRollCalls} times   (with both men named: ${r.callsWithBothMen})`);
 console.log(`    actorScale called ${r.actorScaleCalls} times`);
 console.log(`    ${r.actorRollCalls===0?'ZERO: engine 60 never runs in a simmed season. It can only ever touch games the coach watches.':'engine 60 does run in simmed games, so the small effect is gearing or cancellation, not reach.'}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
