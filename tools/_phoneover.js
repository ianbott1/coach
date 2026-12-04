/* round 136: what actually overflows 390px on a phone, named exactly. For each game it opens a box score and walks
   every element wider than the viewport, reporting the element, its width, how far past 390 it runs, its own
   overflow-x, and whether any ancestor can scroll it. Reading by eye said columns were unreachable; this says which
   element and whether that is true.    node tools/_phoneover.js <dist> */
const {chromium,devices}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist/site';
const GAMES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch();
 for(const [file,team] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
  await p.goto('file://'+path.join(path.resolve(DIST),file)); await p.waitForTimeout(400);
  try{
    /* play the game right out, not a handful of ticks: basketball's box has thirteen columns only once men have
       minutes, and a part-played game renders the seven-column fallback, which is how this tool first reported no
       overflow at all (round 136) */
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='none'; render();
      for(let k=0;k<3&&!live;k++)doAdvance();
      let n=0; while(typeof live!=='undefined'&&live&&!live.done&&n++<5000){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() }
      render() },team);
    await p.waitForTimeout(400);
    await p.evaluate(()=>{ document.querySelectorAll('details.boxscore').forEach(d=>d.open=true);
      const b2=document.querySelector('.boxscore'); if(b2)b2.scrollIntoView({block:'center'}) });
    await p.waitForTimeout(250);
    const R=await p.evaluate(()=>{ const W=window.innerWidth, out=[];
      const scrollable=el=>{ let a=el.parentElement; while(a){ const s=getComputedStyle(a);
          if((s.overflowX==='auto'||s.overflowX==='scroll')&&a.scrollWidth>a.clientWidth+1)return a.tagName.toLowerCase()+'.'+(a.className||'').toString().slice(0,24);
          a=a.parentElement } return null };
      document.querySelectorAll('.boxscore *, .gpbox *').forEach(el=>{ const r=el.getBoundingClientRect();
        if(r.width<=W+1&&r.right<=W+1)return; if(el.children.length&&el.tagName!=='TABLE'&&el.tagName!=='TR')return;
        out.push({el:el.tagName.toLowerCase()+(el.className?'.'+String(el.className).slice(0,20):''),
          w:Math.round(r.width),past:Math.round(r.right-W),ox:getComputedStyle(el).overflowX,canScroll:scrollable(el)}) });
      const cols=Math.max(0,...[...document.querySelectorAll('.boxscore table,.gpbox table')].map(t=>t.rows[0]?t.rows[0].cells.length:0));
      return {W,cols,n:out.length,worst:out.sort((a,b2)=>b2.past-a.past).slice(0,4)} });
    console.log(`${file} (${R.W}px, widest table ${R.cols} columns): ${R.n} elements past the edge`+(R.worst.length?'\n   '+R.worst.map(o=>JSON.stringify(o)).join('\n   '):'  none'));
  }catch(e){ console.log(`${file}: FAILED ${e.message.slice(0,90)}`) }
  await ctx.close() }
 await b.close() })();
