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
  /* sampled right through the live game, not once: the first version gave up at the first sample that had a plan row
     and reported "no plan row on screen" for hockey and soccer, both of which do have one */
  let best=null, seen=new Map(), samples=0, withRow=0; const why={};
  for(let j=0;j<420;j++){ await pg.waitForTimeout(70);
    const now=await pg.evaluate(()=>{ if(typeof live==='undefined'||!live)return 'nogame';
      if(live.done)return 'done'; if(live.ask)return 'call';
      const bar=document.querySelector('.actionbar'); if(!bar)return 'nobar';
      const br=bar.getBoundingClientRect(); const rows=[];
      document.querySelectorAll('[data-midplan],[data-midsub],[data-midact]').forEach(e=>{ const r=e.getBoundingClientRect();
        if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
        const x=Math.round(r.left+r.width/2), y=Math.round(r.top+r.height/2);
        const hit=document.elementFromPoint(x,y), btn=hit&&hit.closest&&hit.closest('button');
        rows.push({t:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,22),y:y,
          inBar:r.top<br.bottom&&r.bottom>br.top,
          /* onPoint false means the centre is off the window, which is a different thing from a tap landing on
             another control: hockey's whole row reads that way and is not the fault being counted */
          onPoint:y>=0&&y<innerHeight,
          reaches:btn===e?'itself':btn?`"${(btn.textContent||'').replace(/\s+/g,' ').trim().slice(0,20)}"`:(hit?hit.className||hit.tagName:'nothing')}) });
      const doc=Math.max(document.body.scrollHeight,document.documentElement.scrollHeight);
      return rows.length?{bar:[Math.round(br.top),Math.round(br.bottom)],rows:rows,
        sy:Math.round(scrollY),vh:innerHeight,doc:Math.round(doc),room:Math.round(doc-innerHeight-scrollY)}:'norow' });
    samples++;
    if(typeof now==='string'){ why[now]=(why[now]||0)+1; if(now==='done')break;
      /* the call has to be answered or the game stands still: the first version of this probe spent 415 of its 420
         samples looking at one unanswered call, and so only ever saw the first five seconds of the live screen */
      if(now==='call'){ await pg.evaluate(()=>{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) }); await pg.waitForTimeout(120) }
      continue }
    withRow++;
    const stolen=r=>r.inBar&&r.onPoint&&r.reaches!=='itself'&&r.reaches!=='nothing';
    now.rows.forEach(r=>{ const had=seen.get(r.t)||{t:r.t,seenAt:0,lost:0,off:0,reaches:new Set()};
      had.seenAt++; if(stolen(r)){ had.lost++; had.reaches.add(r.reaches) } else if(r.inBar&&!r.onPoint)had.off++;
      seen.set(r.t,had) });
    const lost=now.rows.filter(stolen).length;
    if(!best||lost>best.lost){ best=Object.assign({lost:lost},now);
      if(process.env.OUT&&lost>0)await pg.screenshot({path:require('path').join(process.env.OUT,`row-behind-bar-${id}.png`)}) } }
  if(!best){ console.log(`${id}: no plan row on screen in ${samples} samples through the live game (${Object.keys(why).map(k=>k+' '+why[k]).join(', ')||'none skipped'})`); await ctx.close(); continue }
  const all=[...seen.values()], ever=all.filter(r=>r.lost>0), offOnly=all.filter(r=>!r.lost&&r.off);
  tot+=all.length; hidden+=ever.length;
  console.log(`${id}: ${withRow} of ${samples} samples had a plan row up (${Object.keys(why).map(k=>k+' '+why[k]).join(', ')||'none skipped'}); ${all.length} buttons seen, ${ever.length} whose own centre belongs to another control at some point (${offOnly.length} more only ever drawn with their centre off the window); worst moment ${best.lost} at once (bar ${best.bar[0]}-${best.bar[1]}, page ${best.doc}px in ${best.vh}px, scrolled ${best.sy}, ${best.room}px of scroll left)`);
  ever.forEach(r=>console.log(`   "${r.t}" unreachable in ${r.lost} of ${r.seenAt} samples -> the tap reaches ${[...r.reaches].join(' / ')}`));
  await ctx.close() }
 console.log(`\n${hidden} of ${tot} plan buttons seen on screen have their own centre taken by another control at some point`); await b.close() })();
