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
   /* Pull every club's players with a rating and a season line. 20 Dec: there is NO `SEA.stats` store, which is
      why the first repair still came back with 0 men across 30 clubs. This season's totals live on the player as
      `p.st2` (`core/93_people.js:267` draws the season line from it, and `80_season.js:521` banks from it), and
      the per-game rows are the FLAT `p.gl` at `glStride()` wide. st2 is the evidence; gl only cross-checks games. */
   const men=[];
   try{
     for(const t of Object.keys(SEA.roster||{})){
       (SEA.roster[t]||[]).forEach(pl=>{
         const st=pl.st2; if(!st||!st.g)return;
         const w=typeof glStride==="function"?glStride():0, gl=pl.gl||[];
         men.push({t:t,n:pl.n,pos:pl.pos,r:pl.r,st:JSON.parse(JSON.stringify(st)),glg:w?gl.length/w:null});
       });
     }
   }catch(e){ return {err:'stats: '+e.message} }
   return {men:men, keys:men.length?Object.keys(men[0].st):[], year:SEA.year, phase:SEA.phase,
     clubs:Object.keys(SEA.roster||{}).length, sample:men.length?men[0]:null}; }, YEARS);
 if(r.err){ console.log('    FAIL '+r.err); await b.close(); return }
 console.log(`    ${r.men.length} men with a season line across ${r.clubs} clubs, ${r.year}, phase ${r.phase}`);
 console.log(`    the stat keys available: ${JSON.stringify(r.keys)}`);
 if(r.sample)console.log(`    one man: ${JSON.stringify(r.sample).slice(0,240)}`);
 if(errs.length)console.log('    page error: '+errs[0]);

 /* Does a man's RATING predict his OWN outcomes? Band the men and read the rates off their season lines. */
 const HIT=m=>m.st.ab!==undefined, PIT=m=>m.st.ip!==undefined;
 const agg=(rows,f)=>{ const o={n:0}; rows.forEach(m=>{ o.n++; f(o,m.st) }); return o };
 const bands=['<50','50-59','60-69','70-79','80+'];
 const hit=r.men.filter(m=>HIT(m)&&m.st.ab>=100);
 console.log(`\n    HITTERS with 100+ at-bats: ${hit.length}`);
 console.log('    band     men     AB      AVG     OBP     HR/600AB');
 bands.forEach(bd=>{ const g=hit.filter(m=>band(m.r)===bd); if(!g.length)return console.log(`    ${bd.padEnd(8)} 0`);
   const o=agg(g,(o,st)=>{ o.ab=(o.ab||0)+st.ab; o.h=(o.h||0)+st.h; o.bb=(o.bb||0)+st.bb; o.hr=(o.hr||0)+st.hr });
   console.log(`    ${bd.padEnd(8)} ${String(o.n).padEnd(7)} ${String(o.ab).padEnd(7)} ${(o.h/o.ab).toFixed(3)}   ${((o.h+o.bb)/(o.ab+o.bb)).toFixed(3)}   ${(o.hr*600/o.ab).toFixed(1)}`) });
 const pit=r.men.filter(m=>PIT(m)&&m.st.ip>=60);
 console.log(`\n    PITCHERS with 20+ innings (ip is kept in OUTS): ${pit.length}`);
 console.log('    band     men     IP      ERA     K/9     BB/9');
 bands.forEach(bd=>{ const g=pit.filter(m=>band(m.r)===bd); if(!g.length)return console.log(`    ${bd.padEnd(8)} 0`);
   const o=agg(g,(o,st)=>{ o.ip=(o.ip||0)+st.ip; o.er=(o.er||0)+st.er; o.k=(o.k||0)+st.k; o.bb=(o.bb||0)+st.bb });
   const inn=o.ip/3;
   console.log(`    ${bd.padEnd(8)} ${String(o.n).padEnd(7)} ${inn.toFixed(0).padEnd(7)} ${(o.er*9/inn).toFixed(2)}    ${(o.k*9/inn).toFixed(2)}    ${(o.bb*9/inn).toFixed(2)}`) });
 await b.close(); })();
