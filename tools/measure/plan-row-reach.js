/* At 390px the mid-game plan row is in flow directly above the fixed action bar, and in some sports it ends up
   inside the bar's band. The bar is pointer-events:none with its own children auto, so a tap in the bar's padding
   falls through to whatever is behind it. This asks, for each plan button on screen: what does a tap at its centre
   actually reach?
     node tools/measure/plan-row-reach.js        all seven, iPhone 13 */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); let hidden=0, tot=0;
 for(const [id,f,team] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage();
  await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(250);
  await pg.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='normal'; render() },team);
  for(let k=0;k<8;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(250);
    if(await pg.evaluate(()=>typeof live!=='undefined'&&!!live&&!live.done))break }
  let best=null;
  for(let j=0;j<200&&!best;j++){ await pg.waitForTimeout(70);
    best=await pg.evaluate(()=>{ if(typeof live==='undefined'||!live||live.ask||live.done)return null;
      const bar=document.querySelector('.actionbar'); if(!bar)return null;
      const br=bar.getBoundingClientRect(); const rows=[];
      document.querySelectorAll('[data-midplan],[data-midsub],[data-midact]').forEach(e=>{ const r=e.getBoundingClientRect();
        if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
        const x=Math.round(r.left+r.width/2), y=Math.round(r.top+r.height/2);
        const hit=document.elementFromPoint(x,y), btn=hit&&hit.closest&&hit.closest('button');
        rows.push({t:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,22),y:y,
          inBar:r.top<br.bottom&&r.bottom>br.top,
          reaches:btn===e?'itself':btn?`"${(btn.textContent||'').replace(/\s+/g,' ').trim().slice(0,20)}"`:(hit?hit.className||hit.tagName:'nothing')}) });
      const doc=Math.max(document.body.scrollHeight,document.documentElement.scrollHeight);
      return rows.length?{bar:[Math.round(br.top),Math.round(br.bottom)],rows:rows,
        sy:Math.round(scrollY),vh:innerHeight,doc:Math.round(doc),room:Math.round(doc-innerHeight-scrollY)}:null }) }
  if(!best){ console.log(`${id}: no plan row on screen while the game was live`); await ctx.close(); continue }
  const bad=best.rows.filter(r=>r.inBar&&r.reaches!=='itself');
  tot+=best.rows.length; hidden+=bad.length;
  console.log(`${id}: the bar holds ${best.bar[0]}-${best.bar[1]}; page ${best.doc}px in a ${best.vh}px window, scrolled ${best.sy}, ${best.room}px of scroll left below; ${best.rows.length} plan buttons on screen, ${bad.length} of them inside the bar's band and not reachable at their own centre`);
  best.rows.slice(0,8).forEach(r=>console.log(`   "${r.t}" y=${r.y}${r.inBar?' (in the bar\'s band)':''} -> a tap there reaches ${r.reaches}`));
  await ctx.close() }
 console.log(`\n${hidden} of ${tot} on-screen plan buttons cannot be tapped where they are drawn`); await b.close() })();
