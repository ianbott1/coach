/* round 136: what actually overflows a 390px phone on the box score, and whether a swipe can reach it.
   Reaches the box the way tools/phone-shots.js does (play the game out, then the result card's game-page link),
   because a part-played game renders basketball's seven-column fallback table instead of the thirteen-column one,
   and a game page that never opened has no table at all. Both of those read as "no overflow" if you don't check.
   Prints the widest table's column count so an empty or fallback measurement is obvious.
     node tools/_phoneover.js <dist> */
const {chromium,devices}=require('playwright'), path=require('path');
const DIST=path.resolve(process.argv[2]||'dist/site');
const GAMES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch();
 for(const [file,team] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
  try{
    await p.goto('file://'+path.resolve(DIST,file)); await p.waitForTimeout(500);
    await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
    await p.waitForTimeout(300);
    await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
    for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(250); if(await p.evaluate(()=>!!live&&!live.done))break }
    for(let i=0;i<8000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
    await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==='function')finishLive(); render() }); await p.waitForTimeout(400);
    if(!await p.evaluate(()=>!!document.querySelector('.hero .gplink'))){ console.log(`${file}: NO GAME-PAGE LINK, nothing measured`); await ctx.close(); continue }
    await p.click('.hero .gplink'); await p.waitForTimeout(600);
    const R=await p.evaluate(()=>{ const W=window.innerWidth, out=[];
      const tables=[...document.querySelectorAll('.gpage table,.boxscore table,.gpbox table')];
      const cols=Math.max(0,...tables.map(t=>t.rows[0]?t.rows[0].cells.length:0));
      const scroller=el=>{ let a=el.parentElement; while(a){ const s=getComputedStyle(a);
          if((s.overflowX==='auto'||s.overflowX==='scroll')&&a.scrollWidth>a.clientWidth+1)return a; a=a.parentElement } return null };
      let reach=null, hidden=0;
      tables.forEach(t=>{ const r=t.getBoundingClientRect(); if(r.width<=W+1)return;
        const sc=scroller(t); out.push({cols:t.rows[0]?t.rows[0].cells.length:0,w:Math.round(r.width),past:Math.round(r.width-W),scrolls:!!sc});
        if(sc){ const before=sc.scrollLeft; sc.scrollLeft=9999; if(sc.scrollLeft>before+1)reach=true; else if(reach===null)reach=false; sc.scrollLeft=before }
        else hidden++ });
      return {W,cols,tables:tables.length,over:out,reach,hidden} });
    console.log(`${file} (${R.W}px): ${R.tables} tables, widest ${R.cols} columns, ${R.over.length} wider than the screen`
      +(R.over.length?`\n   ${R.over.map(o=>JSON.stringify(o)).join('\n   ')}\n   a swipe reaches the hidden columns: ${R.reach}${R.hidden?`; ${R.hidden} with NO scroller`:''}`:''));
  }catch(e){ console.log(`${file}: FAILED ${e.message.slice(0,100)}`) }
  await ctx.close() }
 await b.close() })();
