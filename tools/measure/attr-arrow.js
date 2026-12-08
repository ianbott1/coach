/* Round 141, item A: do the attribute arrows run into the number? The arrow is only drawn where an attribute
   MOVED, so a fresh career has none and a probe that reads one measures nothing (0 of 20 cells, which reads
   like a pass). This plays a whole season and commits the summer, which is where development lands, and only
   then counts. It fails loudly if it never reached a single moved attribute.
     node tools/measure/attr-arrow.js [distdir]                                                           */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.');
const G=[['football-coach.html','Alabama'],['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston']];
(async()=>{ const b=await chromium.launch(); let totBad=0,totArrow=0;
 for(const [f,team] of G){
  const ctx=await b.newContext(); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  /* a whole season, then the summer, which is where attributes move */
  /* an advance has to settle between presses: 900 of them inside one evaluate reaches nothing, which the
     first run of this file reported honestly as "measured nothing" rather than as a pass */
  /* How a season actually ends, taken from test/golden.js rather than guessed: advance until SEA.phase is
     "done", then openOffseason() and commitOffseason(). The year does NOT move on advances alone, which is
     why two earlier runs of this file reported "measured nothing" instead of a number. */
  const y0=await p.evaluate(()=>SEA.year); let got={ok:0,y:y0}; const t0=Date.now();
  for(let i=0;i<700&&Date.now()-t0<300000;i++){
    const ph=await p.evaluate(()=>{ try{
        if(typeof live!=='undefined'&&live&&!live.done){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else { for(let k=0;k<200;k++){ if(live.done)break; liveTick() } } return SEA.phase }
        if(SEA.phase!=='done'){ doAdvance(); return SEA.phase }
        try{ openOffseason() }catch(e){} try{ commitOffseason() }catch(e){}
        return SEA.phase }catch(e){ return 'err' } });
    await p.waitForTimeout(60);
    const y=await p.evaluate(()=>SEA.year); if(y>y0){ got={ok:1,y}; break }
    if(ph==='err')break }
  if(!got.ok){ console.log(`${f}: never reached the next season, so this sport measured nothing`); await ctx.close(); continue }
  const r=await p.evaluate(()=>{
    /* open the roster, then the first player's page: the attribute panel is on the player page */
    try{ const t=[...document.querySelectorAll('[data-tsub]')].find(b=>/roster/i.test(b.dataset.tsub||b.textContent)); if(t)t.click() }catch(e){}
    try{ const pl=document.querySelector('[data-player]'); if(pl)pl.click() }catch(e){}
    const cells=[...document.querySelectorAll('.attrv')];
    const withArrow=cells.filter(c=>/[▲▼]/.test(c.textContent||''));
    /* the fault: value and arrow with no space between them, so "10" and "+5" read as "105".
       Measured off the rendered text, not the template. */
    const run=withArrow.filter(c=>/\d[▲▼]/.test((c.textContent||'').replace(/\s+/g,'')));
    /* and said a second way, by geometry: the gap in px between the number's box and the arrow's */
    const gaps=withArrow.map(c=>{ const bEl=c.querySelector('b'), sp=c.querySelector('span');
      if(!bEl||!sp)return null; return Math.round(sp.getBoundingClientRect().left-bEl.getBoundingClientRect().right) }).filter(x=>x!=null);
    return {cells:cells.length, arrows:withArrow.length, run:run.length,
      sample:withArrow.length?withArrow[0].textContent.replace(/\s+/g,''):'',
      minGap:gaps.length?Math.min(...gaps):null, gaps:gaps.slice(0,6)} });
  totBad+=r.run; totArrow+=r.arrows;
  console.log(`${f.padEnd(26)} ${r.arrows} of ${r.cells} attributes moved; ${r.run} draw the arrow hard against the number${r.sample?' e.g. "'+r.sample+'"':''}; smallest gap ${r.minGap}px  ${JSON.stringify(r.gaps)}`);
  await ctx.close();
 }
 await b.close();
 if(!totArrow)console.log('\nFAIL this measured nothing: no attribute moved in any sport, so the case was never built');
 else console.log(`\nTOTAL ${totBad} of ${totArrow} moved attributes draw the arrow hard against the number`);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
