/* WHAT A TIE DOES TO A PRO FOOTBALL SEASON (round 154).
   The ten-minute regular-season tie is the last piece of the real NFL overtime. Core allows a level score to
   stand (LEAGUE.ties), but a tie is kept OUTSIDE the won-lost record, in sea.drw, so the risk is not in the game:
   it is in the record, the standings order and the playoff seeding. This walks whole seasons and checks that
   every club's record adds up to the games it played, that the third column appears exactly where a tie happened,
   and that the seeds still read in record order.
     node tools/measure/nfl-ties.js [seasons] [dist]                                                             */
const {chromium}=require('playwright'), path=require('path');
const YEARS=Number(process.argv[2]||3), DIST=path.resolve(process.argv[3]||'dist');
let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1100,height:800}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
 const R=await p.evaluate(async YEARS=>{
   newDynasty('Chicago',7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; S.highlights='off'; render();
   const out={years:[],ties:0,games:0,errs:[]};
   for(let y=0;y<YEARS;y++){
     let guard=0;
     while(guard++<600){ if(live){ let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() } if(live)skipLive() }
       if(SEA.phase==='done'||SEA.champion)break; try{ doAdvance() }catch(e){ out.errs.push(String(e.message)); break } }
     /* every played game of the season, from the record the season keeps */
     const played=[]; (SEA.weeks||[]).forEach(w=>(w.games||[]).forEach(g=>{ if(g.winner!==undefined||g.draw!==undefined)played.push(g) }));
     const tied=played.filter(g=>g.draw===true);
     const drw=SEA.drw||{};
     const rows=NAMES.map(t=>({t:t,w:SEA.rec[t][0],l:SEA.rec[t][1],d:drw[t]||0,
       txt:LEAGUE.recText?LEAGUE.recText(t,SEA):SEA.rec[t][0]+'-'+SEA.rec[t][1], seed:(SEA.seeds||{})[t]||0}));
     const games=LEAGUE.schedule.games;
     out.years.push({ year:SEA.year, played:played.length, tied:tied.length,
       tiedTeams:tied.map(g=>g.home+' '+g.away).slice(0,4),
       sumWrong:rows.filter(r=>r.w+r.l+r.d!==games).map(r=>r.t+' '+r.w+'-'+r.l+'-'+r.d),
       thirdCol:rows.filter(r=>/-\d+-\d+/.test(r.txt)).map(r=>r.t+' '+r.txt),
       withTies:rows.filter(r=>r.d>0).map(r=>r.t+' '+r.txt+' seed '+r.seed),
       champ:SEA.champion||null, seeded:Object.keys(SEA.seeds||{}).length });
     /* the thing a player would actually notice: the ORDER. Every division table as the screen builds it, with
        each club's win percentage counting a tie as half a win, and any club standing above one with a better
        percentage reported by name. */
     const pct=r=>(r.w+r.d/2)/Math.max(1,r.w+r.l+r.d);
     const byDiv={}; rows.forEach(r=>{ const c=CONF[r.t]; (byDiv[c]=byDiv[c]||[]).push(r) });
     const order=[], wrong=[];
     Object.keys(byDiv).forEach(c=>{ const list=byDiv[c].slice().sort((x,y)=>SEA._tb(x.t,y.t));
       order.push(c+': '+list.map(r=>r.t+' '+r.txt).join(', '));
       for(let i=1;i<list.length;i++) if(pct(list[i])>pct(list[i-1])+1e-9)
         wrong.push(`${c}: ${list[i].t} ${list[i].txt} is below ${list[i-1].t} ${list[i-1].txt}`) });
     const tiedDivs=order.filter(o=>/-\d+-\d+/.test(o));
     Object.assign(out.years[out.years.length-1],{order:tiedDivs,wrong:wrong,
       seedList:rows.filter(r=>r.seed).sort((x,y)=>x.seed-y.seed).map(r=>r.seed+' '+r.t+' '+r.txt)});
     out.ties+=tied.length; out.games+=played.length;
     if(y<YEARS-1){ try{ openOffseason(); commitOffseason() }catch(e){ out.errs.push('summer: '+String(e.message)); break } }
   }
   /* the standings screen itself, read off its own markup */
   view='stand'; render(); const A=document.getElementById('app');
   out.stand=(A.textContent||'').replace(/\s+/g,' ').slice(0,260);
   out.eng=ENGINE_V; out.ties_on=!!LEAGUE.ties; out.otTie=!!(LEAGUE.tuning&&LEAGUE.tuning.otTie);
   return out }, YEARS);
 console.log(`pro football, engine ${R.eng}: LEAGUE.ties ${R.ties_on}, otTie ${R.otTie}`);
 R.years.forEach(y=>console.log(`  ${y.year}: ${y.played} games, ${y.tied} tied${y.tied?' ('+y.tiedTeams.join('; ')+')':''}, `+
   `seeded ${y.seeded}, champion ${y.champ}${y.withTies.length?'; tied clubs: '+y.withTies.join(', '):''}`));
 console.log(`  ${R.ties} ties in ${R.games} games (${(100*R.ties/Math.max(1,R.games)).toFixed(2)}%)`);
 console.log(`  standings screen: ${R.stand}`);
 if(!R.ties_on||!R.otTie){
   /* the switch is off on purpose while core cannot carry `draw` on a tied result record. With it off the season
      must still be a clean one, which is the thing worth asserting today. */
   ok(R.ties===0, `the tie is off and ${R.ties} games were still tied`);
   R.years.forEach(y=>{ ok(y.seeded===14&&!!y.champ, `${y.year}: ${y.seeded} seeded, champion ${y.champ}`);
     ok(y.thirdCol.length===0, `${y.year}: the tie is off and ${y.thirdCol.length} records carry a third column`) });
   ok(R.errs.length===0, `season errors: ${R.errs[0]}`);
   ok(errs.length===0, `page errors: ${errs[0]}`);
   await b.close();
   console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks: the tie is OFF (LEAGUE.ties ${R.ties_on}, otTie ${R.otTie}) and the season plays clean without it`);
   process.exit(bad?1:0);
 }
 ok(R.ties>0, `${YEARS} seasons produced no tie at all, so none of this was exercised`);
 R.years.forEach(y=>{
   ok(y.sumWrong.length===0, `${y.year}: ${y.sumWrong.length} clubs' records do not add up to ${y.played&&'the season'} (${y.sumWrong.slice(0,3).join(', ')})`);
   ok(y.seeded===14, `${y.year}: ${y.seeded} clubs were seeded, not 14`);
   ok(!!y.champ, `${y.year}: no champion`);
   if(y.tied>0)ok(y.withTies.length>0, `${y.year}: ${y.tied} games were tied and no club's record shows a third column`);
   ok((y.wrong||[]).length===0, `${y.year}: the division table is out of order: ${(y.wrong||[]).slice(0,2).join('; ')}`);
   if(y.tied>0){ (y.order||[]).forEach(o=>console.log(`    ${y.year} ${o}`));
     console.log(`    ${y.year} seeds: ${(y.seedList||[]).join(' | ')}`) }
 });
 ok(R.errs.length===0, `season errors: ${R.errs[0]}`);
 ok(errs.length===0, `page errors: ${errs[0]}`);
 await b.close();
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks over ${YEARS} pro seasons: a tie stands, shows in the record and does not break the seeding`);
 process.exit(bad?1:0); })().catch(e=>{console.error('ERR',e.message);process.exit(1)});
