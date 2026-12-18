/* DOES post ACTUALLY REACH A PLAYOFF GAME? (round 154)
   fbOTOver refuses a level finish when post is true, so "a playoff game never ends tied" rests entirely on post
   arriving. post is set in gameCtx from the season's phase, and the two core call sites pass the season. I had
   verified that by READING the call sites, which is not evidence: a null phase would hand the bracket a level
   game and no check in this round would have seen it, since a champion still emerges either way.

   This wraps gameCtx in real pro seasons and records post for EVERY game played, and wraps makeLiveGame to catch
   the coached call site (99_app.js) separately from the simmed one (80_season.js).
     node tools/measure/fb-post.js [seasons] [dist]                                                              */
const {chromium}=require('playwright'), path=require('path');
const YEARS=Number(process.argv[2]||3), DIST=path.resolve(process.argv[3]||'dist');
let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1100,height:800}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
 const R=await p.evaluate(async YEARS=>{
   newDynasty('Chicago',7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; S.highlights='off'; render();
   const seen=[], coached=[];
   const g0=window.gameCtx;
   window.gameCtx=function(h,a,year,step,sea){ const c=g0.apply(this,arguments);
     seen.push({phase:(sea&&sea.phase)||'NOSEA', post:c?c.post:'NOCTX'}); return c };
   const m0=window.makeLiveGame;
   if(typeof m0==='function')window.makeLiveGame=function(rng,eH,eA,pH,pA,humans,knock,ctx){
     coached.push({phase:(typeof SEA!=='undefined'&&SEA&&SEA.phase)||'NOSEA', post:ctx?ctx.post:'NOCTX', knock:!!knock});
     return m0.apply(this,arguments) };
   const out={eng:ENGINE_V, years:[], errs:[]};
   for(let y=0;y<YEARS;y++){ let guard=0;
     while(guard++<600){ if(live){ let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() } if(live)skipLive() }
       if(SEA.phase==='done'||SEA.champion)break; try{ doAdvance() }catch(e){ out.errs.push(String(e.message)); break } }
     out.years.push({year:SEA.year, champion:SEA.champion||null, phase:SEA.phase});
     if(y<YEARS-1){ try{ openOffseason(); commitOffseason() }catch(e){ out.errs.push('summer: '+String(e.message)); break } } }
   out.seen=seen; out.coached=coached;
   out.phases={}; seen.forEach(s=>{ const k=s.phase+' post='+String(s.post); out.phases[k]=(out.phases[k]||0)+1 });
   out.cphases={}; coached.forEach(s=>{ const k=s.phase+' post='+String(s.post); out.cphases[k]=(out.cphases[k]||0)+1 });
   return out }, YEARS);

 console.log(`pro football, engine ${R.eng}: ${R.years.length} season(s), ${R.seen.length} games given a context`);
 console.log('  every game by phase and post:'); Object.keys(R.phases).sort().forEach(k=>console.log(`    ${k}  ${R.phases[k]}`));
 console.log('  coached games (the 99_app.js call site):'); Object.keys(R.cphases).sort().forEach(k=>console.log(`    ${k}  ${R.cphases[k]}`));
 R.years.forEach(y=>console.log(`    ${y.year}: champion ${y.champion}`));

 const reg=R.seen.filter(s=>s.phase==='week'), post=R.seen.filter(s=>s.phase!=='week'&&s.phase!=='NOSEA');
 ok(R.seen.length>0, 'no game was given a context at all');
 ok(reg.length>0, 'no regular-season game was played');
 ok(post.length>0, `no playoff game was played, so post was never exercised (phases seen: ${Object.keys(R.phases)})`);
 ok(reg.every(s=>s.post===undefined), `${reg.filter(s=>s.post!==undefined).length} of ${reg.length} REGULAR-season games carried post`);
 ok(post.every(s=>s.post===true), `${post.filter(s=>s.post!==true).length} of ${post.length} PLAYOFF games did NOT carry post`);
 ok(post.length===13*R.years.length, `expected ${13*R.years.length} playoff games over ${R.years.length} seasons, saw ${post.length}`);
 const cpost=R.coached.filter(s=>s.phase!=='week'&&s.phase!=='NOSEA');
 ok(R.coached.length>0, 'makeLiveGame was never called, so the coached call site is untested here');
 ok(R.coached.filter(s=>s.phase==='week').every(s=>s.post===undefined), 'a coached regular-season game carried post');
 if(cpost.length)ok(cpost.every(s=>s.post===true), `${cpost.filter(s=>s.post!==true).length} of ${cpost.length} coached PLAYOFF games did NOT carry post`);
 else console.log('  note: the club reached no playoff game in this sample, so the coached playoff path is unproven here');
 ok(R.years.every(y=>y.champion), 'a season ended with no champion');
 ok(!R.errs.length, 'season errors: '+R.errs.join(' | '));
 ok(!errs.length, 'page errors: '+errs.slice(0,3).join(' | '));
 console.log(bad?`MISMATCH ${checks} checks: post reaches a playoff game and only a playoff game`
                :`MATCH ${checks} checks: post reaches a playoff game and only a playoff game`);
 await b.close(); process.exit(bad?1:0) })();
