/* round 172. I committed the claim that baseball's plate appearance is "already deeply player-driven" from READING
   pa() at src/baseball/50_game.js:421. That is the one thing Ian has been hardest about: a claim about behaviour
   comes from a run. tools/measure/bs-bands.js does NOT answer it (it measures the tactical FIT distribution, not
   outcomes), so this does.
   Reading the code is also not enough on its own: lines 437-439 are the pitcher's stuff and control against HIS OWN
   rating, which is SHAPE, not level. Level has to arrive through pitEdge and hx, behind AT and bsV44(), and whether
   the caller passes hx at all. So: sim a season and ask whether the men's RATINGS predict their OUTCOMES.
     node tools/measure/bs-rating-outcomes.js [seasons]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const YEARS=Number(process.argv[2]||1);
const band=r=>r<50?'<50':r<60?'50-59':r<70?'60-69':r<80?'70-79':'80+';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,'baseball-coach-pro.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate((YEARS)=>{
   newDynasty('Seattle',5,'T'); S.title=false; S.guide=false; S.highlights='none'; render();
   for(let y=0;y<YEARS;y++){
     let g=0;
     while(g++<1200&&SEA.phase==='week'){ doAdvance();
       let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     if(y<YEARS-1){ /* next season */ }
     break;
   }
   /* Pull every club's players with a rating and a season line. The engine's own stat store is the evidence. */
   const men=[];
   try{
     /* 20 Dec: this read `U.rost[t]` over `NAMES` and died with "Cannot read properties of undefined (reading
        'Baltimore')" on the current build, the same shape as football's opponent lookup: the club list and the
        rosters both live on SEA. `Object.keys(SEA.roster)` is the route that works. */
     for(const t of Object.keys(SEA.roster||{})){
       const R=(SEA.roster&&SEA.roster[t])||[];
       R.forEach((p,i)=>{
         const st=(SEA.stats&&SEA.stats[t]&&SEA.stats[t][i])?SEA.stats[t][i]:null;
         if(!st)return;
         men.push({t:t,n:p.n,pos:p.pos,r:p.r,st:JSON.parse(JSON.stringify(st))});
       });
     }
   }catch(e){ return {err:'stats: '+e.message} }
   return {men:men, keys:men.length?Object.keys(men[0].st):[], year:SEA.year, phase:SEA.phase,
     clubs:Object.keys(SEA.roster||{}).length, sample:men.length?men[0]:null,
     statShape:(SEA.stats&&SEA.stats[Object.keys(SEA.roster||{})[0]])?JSON.stringify(SEA.stats[Object.keys(SEA.roster)[0]]).slice(0,300):'no stats store'}; }, YEARS);
 if(r.err){ console.log('    FAIL '+r.err); await b.close(); return }
 console.log(`    ${r.men.length} men with a season line across ${r.clubs} clubs, ${r.year}, phase ${r.phase}`);
 console.log(`    the stat keys available: ${JSON.stringify(r.keys)}`);
 console.log(`    the stat store's own shape: ${r.statShape}`);
 if(r.sample)console.log(`    one man: ${JSON.stringify(r.sample).slice(0,240)}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
