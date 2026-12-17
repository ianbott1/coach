/* Does the fixed action bar hide the bottom of the live screen's own list?
   Seen in the round 166 release shots: the last drive-chart row sits under the speed controls in BOTH footballs,
   and a run-of-play row does in pro basketball. `fitBar()` (99_app.js) already measures the bar after every render
   and sets --barh, and `.watchwrap` pads by it, so the question is not whether a mechanism exists but why it leaves
   a row covered. This reports the real geometry at 390px: the bar's top edge against the last row's bottom edge,
   and it only counts a row as covered when the row is ON SCREEN and the page is scrolled to the end, because a rect
   past the viewport is not a measurement of clipping.
     node tools/measure/barcover.js [dist dir] */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=process.env.DIST||process.argv[2]||'dist/site';
const GAMES=[['football-coach-pro.html','Denver'],['football-coach.html','Alabama'],['basketball-coach-pro.html','Boston'],
             ['basketball-coach.html','Duke'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); let bad=0, seen=0;
 for(const [f,team] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(250); if(await p.evaluate(()=>!!live&&!live.done))break }
  for(let i=0;i<14;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask){answerLive(live.ask.dp.opts[0][0]);return 0} liveTick(); return 0 }); if(d)break; await p.waitForTimeout(200) }
  const on=await p.evaluate(()=>!!live&&!live.done);
  if(!on){ console.log(`    ${f}: no live match reached, nothing measured`); await ctx.close(); continue }
  /* scroll to the very bottom: the fault is about the END of the list, so the page must be at its end */
  await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{
    const bar=[...document.querySelectorAll('.actionbar')].find(b=>getComputedStyle(b).position==='fixed');
    if(!bar)return{no:'no fixed action bar'};
    const br=bar.getBoundingClientRect();
    /* the lists the live screen draws: the drive chart, the run of play, the batting order */
    const rows=[...document.querySelectorAll('.watchwrap .plays > *, .watchwrap .dchart > *, .watchwrap .rop > *, .watchwrap .feed > *')];
    const vis=rows.filter(e=>{ const q=e.getBoundingClientRect(); return q.height>4 && q.bottom>0 && q.top<innerHeight });
    if(!vis.length)return{no:'no list rows found on the live screen', barh:getComputedStyle(document.documentElement).getPropertyValue('--barh')};
    const last=vis[vis.length-1].getBoundingClientRect();
    const covered=vis.filter(e=>{ const q=e.getBoundingClientRect(); return q.bottom>br.top+1 && q.top<innerHeight }).length;
    return{ barh:getComputedStyle(document.documentElement).getPropertyValue('--barh').trim(), barTop:Math.round(br.top), barH:Math.round(br.height),
            lastBottom:Math.round(last.bottom), rows:vis.length, covered, vh:innerHeight,
            pad:getComputedStyle(document.querySelector('.watchwrap')||document.body).paddingBottom };
  });
  seen++;
  if(r.no){ console.log(`    ${f}: ${r.no}${r.barh?' (--barh '+r.barh+')':''}`) }
  else { const ok=r.covered===0;
    if(!ok)bad++;
    console.log(`    ${ok?'ok   ':'COVER'} ${f}: --barh ${r.barh}, bar is ${r.barH}px tall with its top at y=${r.barTop}, last row ends at y=${r.lastBottom}, ${r.covered} of ${r.rows} on-screen rows run under the bar (wrap pad ${r.pad})`) }
  await ctx.close(); }
 await b.close();
 /* a group that could not reach its case must FAIL, never pass: the first run of this file found rows in 0 games
    and printed MATCH, which read exactly like a clean result */
 if(seen<GAMES.length){ console.log(`MISMATCH only ${seen} of ${GAMES.length} games were measured, so the rest are unchecked`); process.exit(1) }
 console.log(bad?`MISMATCH the bar covers list rows in ${bad} of ${seen} games`:`MATCH no list row runs under the action bar (${seen} games)`);
 process.exit(bad?1:0) })();
