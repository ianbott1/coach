/* Does each sport's live header read in the same order as the run-of-play rows beneath it?
   Twice in round 166 I nearly called hockey's header a bug from a phone shot ("BOS 1 NR 0" over rows of "0-1").
   This settles it by measurement, and both halves are checked against the MATCH's own home and away sides, not
   against each other, so the verdict does not depend on which half you trust.

   What the first version got wrong, kept here because it cost the time: it read the score off `live.g`, which
   during play carries only the fixture (week, home, away, conf, neutral, real) and NO score, and it looked for
   `.wside` and `.pscore` while running the match to its end, where neither exists. The score the screen shows is
   in the markup, the sides come from `live.userIsHome`, and the capture has to happen MID-MATCH.

   Measured 17 December on the released build, every sport agreeing with itself:
     hockey     home Boston,   away NY Rangers -> header "NY Rangers 0 / Boston 1", row "0-1"   both away first
     basketball home Washington, away Boston   -> header "Boston 8 / Washington 5", row "8-5"   both away first
     football   home Kansas City, away Denver  -> header "Denver 7 / Kansas City 0", row "7-0"  both away first
     soccer     home Ipswich,  away Arsenal    -> header "Ipswich 1 / Arsenal 0",   row "1-0"   both HOME first
   Soccer is home-first in both halves because that is how football is written everywhere ("Ipswich 1-0 Arsenal");
   the American sports are away-first for the same reason ("Denver at Kansas City"). So the odd one out is correct.
     node tools/measure/headerorder.js [dist dir] */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=process.env.DIST||process.argv[2]||'dist/site';
const GAMES=[['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['basketball-coach-pro.html','Boston'],
             ['basketball-coach.html','Duke'],['football-coach-pro.html','Denver'],['football-coach.html','Alabama'],
             ['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); const seen=[]; let unreached=0, bad=0;
 for(const [f,team] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(250); if(await p.evaluate(()=>!!live&&!live.done))break }
  /* Watch the scoreline MOVE, then read the row it wrote. Comparing the newest row against the current header
     is unsound: they are from different moments, and an earlier version of this file called baseball a fault on
     exactly that race (header 1-1 over a row of 1-0, which is simply the row written one run earlier). So: tick
     until the header shows an UNEVEN score, then look for the row carrying that same pair and see which way round
     it has them. An even score cannot tell the orders apart and is skipped. */
  let shot=null;
  for(let i=0;i<700;i++){
    const st=await p.evaluate(()=>{ if(!live||live.done)return{done:1};
      return{ home:live.g&&live.g.home, away:live.g&&live.g.away,
              sides:[...document.querySelectorAll('.wside')].map(s=>s.innerText.trim().replace(/\s+/g,' ')),
              ps:[...document.querySelectorAll('.pscore')].map(e=>e.innerText.trim()) } });
    if(st.done)break;
    if(st.sides.length>=2){
      const num=x=>{ const m=String(x).match(/\d+/); return m?+m[0]:null };
      const f=num(st.sides[0]), g2=num(st.sides[1]);
      if(f!=null&&g2!=null&&f!==g2){
        /* the row that carries this very pair, in either order */
        const hit=st.ps.find(x=>{ const n=(x.match(/\d+/g)||[]).map(Number);
          return n.length>1&&((n[0]===f&&n[1]===g2)||(n[0]===g2&&n[1]===f)) });
        if(hit){ shot={...st, hdrFirst:f, hdrSecond:g2, row:hit}; break } } }
    await p.evaluate(()=>{ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() });
    await p.waitForTimeout(25) }
  if(!shot){ console.log(`    ${f.replace('.html','').padEnd(21)} no uneven scoreline matched by a row was reached, NOTHING MEASURED`); unreached++; await ctx.close(); continue }
  const nameOf=x=>String(x).replace(/\s*\d+\s*$/,'').trim();
  const hdr = (nameOf(shot.sides[0])===shot.home&&nameOf(shot.sides[1])===shot.away)?'home first'
            : (nameOf(shot.sides[0])===shot.away&&nameOf(shot.sides[1])===shot.home)?'away first':'neither';
  const rp=(shot.row.match(/\d+/g)||[]).map(Number);
  const rowSame = rp[0]===shot.hdrFirst&&rp[1]===shot.hdrSecond;
  const ok = hdr!=='neither' && rowSame;
  if(!ok)bad++;
  seen.push(f);
  console.log(`    ${ok?'ok    ':'DIFFER'} ${f.replace('.html','').padEnd(21)} home ${shot.home}, away ${shot.away} | header "${shot.sides[0]} / ${shot.sides[1]}" = ${hdr} | the row carrying that score reads "${shot.row}", ${rowSame?'the same way round':'THE OTHER WAY ROUND'}`);
  await ctx.close(); }
 await b.close();
 console.log('');
 /* a game that never reached its case must FAIL, never pass: an earlier version printed MATCH on 0 games */
 if(unreached)console.log(`    ${unreached} of ${GAMES.length} games were never measured, so they are unchecked`);
 console.log((bad||unreached)?`MISMATCH ${bad} of ${seen.length} measured games read their header and their rows differently${unreached?`, and ${unreached} were not measured`:''}`
                            :`MATCH every game reads its header and its rows the same way (${seen.length} games)`);
 process.exit((bad||unreached)?1:0) })();
