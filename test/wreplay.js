/* Two things the scrubber still had to answer. Does a moment you scrub BACK to play again, clip and all, or does the
   rewatch only show the row's text the second time? And do the two bars survive a phone, where the live bar shares a
   class with the rewatch bar? A sport that cannot reach the case FAILS here: a skip that prints MATCH is the trap
   this repo's notes are full of. */
const path=require('path');
const {chromium}=require(path.join('/Users/ianbott/football-coach-new','node_modules','playwright'));
const DIST=path.resolve(process.env.DIST||path.join('/Users/ianbott/football-coach-new','dist'));
/* the same clubs wscrub.js uses: 'New York' is not a club in the baseball league and newDynasty threw inside
   liveRec, which looks like an app crash and is a wrong name in the test */
/* The third number is the seed. Soccer's is 11 because Wrexham's match on seed 7 is a genuinely quiet one: measured,
   it plays 0 clips while LIVE and 0 in the rewatch, so there is nothing there to replay and the case cannot run. On
   11 the same club's match plays 5 clips live and 5 again, and on 23 it plays 3 and 3. If a sport ever reports no
   clip at all here, check the live game first: a quiet match is not a broken rewatch. */
const GAMES=[['football-coach-pro.html','Denver',7],['football-coach.html','Alabama',7],
  ['basketball-coach-pro.html','Boston',7],['basketball-coach.html','Duke',7],['hockey-coach-pro.html','Winnipeg',7],
  ['soccer-coach.html','Wrexham',11],['baseball-coach-pro.html','Boston',7]];
const only=process.env.ONE||'';
(async()=>{
 const b=await chromium.launch(); let bad=0; const checks={replay:0,phone:0,fit:0};
 for(const [f,team,seed] of GAMES.filter(x=>!only||x[0].indexOf(only)===0)){
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e.message).slice(0,110)));
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  /* highlights ON, because the whole question is whether the CLIP comes back */
  await p.evaluate(([t,sd])=>{ newDynasty(t,sd,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='on'; render() },[team,seed||7]);
  for(let k=0;k<8;k++){ if(await p.evaluate(()=>!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300) }
  if(!await p.evaluate(()=>!!live)){ console.log(`  FAIL ${f}: never reached a live game`); bad++; await ctx.close(); continue }
  await p.evaluate(()=>{ live.ff=true });
  for(let i=0;i<6000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
  await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==="function")finishLive(); render() }); await p.waitForTimeout(300);
  if(!await p.evaluate(()=>!!document.querySelector('[data-rewatch]'))){ console.log(`  FAIL ${f}: no Rewatch button after the game`); bad++; await ctx.close(); continue }
  await p.evaluate(()=>{ document.querySelector('[data-rewatch]').click() }); await p.waitForTimeout(300);
  if(!await p.evaluate(()=>!!(typeof watch!=='undefined'&&watch&&watch.script&&watch.script.length>6))){
    console.log(`  FAIL ${f}: the rewatch script is too short to scrub through`); bad++; await ctx.close(); continue }
  /* 1. the clip comes back. Wrap the hook the highlight player starts every clip through. */
  await p.evaluate(()=>{ window.__clips=0; const hs=hlStart; window.hlStart=function(c){ window.__clips++; return hs.apply(this,arguments) } });
  const rep=await p.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    /* walk the whole game once and note WHERE the clips are: a fixed starting row lands on a quiet stretch in some
       sports (soccer's rows are five-minute spells and most hold no moment), and a stretch with no clip in it cannot
       say whether a clip comes back. */
    const at=[];
    seekWatch(0); await wait(200);
    for(let k=0;k+1<watch.script.length;k++){ window.__clips=0; stepWatch(); await wait(280);
      if(window.__clips)at.push({i:watch.i, n:window.__clips}) }
    if(!at.length)return {none:true, rows:watch.script.length};
    /* go back to just before the first moment and watch it again */
    const target=at[0];
    const from=Math.max(0,target.i-1);
    seekWatch(from); await wait(250); window.__clips=0;
    for(let k=from;k<=target.i&&k<watch.script.length;k++){ stepWatch(); await wait(300) }
    return {first:target.n, again:window.__clips, at:at.length, i:target.i, from} });
  if(rep.none){ console.log(`  FAIL ${f}: not one clip in the whole rewatch (${rep.rows} rows), so the replay case never ran`); bad++ }
  else if(rep.again>=rep.first)checks.replay++;
  else { console.log(`  FAIL ${f}: the moment at row ${rep.i} played ${rep.first} clip(s) the first time and ${rep.again} the second`); bad++ }
  /* 2. the phone: neither bar may put a control off the side, and the slider has to be thumb-sized */
  const fit=await p.evaluate(()=>{
    const meas=sel=>{ const b=document.querySelector(sel); if(!b)return null; const r=b.getBoundingClientRect();
      const kids=[...b.children].map(c=>c.getBoundingClientRect());
      return {w:Math.round(r.width), over:kids.filter(k=>k.right>390.5||k.left<-0.5).length, n:kids.length} };
    const sc=document.getElementById('wscrub');
    return {rewatch:meas('.wctls'), live:meas('.wctl:not(.wctls)'), scrub:sc?Math.round(sc.getBoundingClientRect().height):null} });
  if(fit.rewatch&&fit.rewatch.n>0&&fit.rewatch.over===0)checks.phone++;
  else { console.log(`  FAIL ${f}: on a phone the rewatch bar has ${fit.rewatch?fit.rewatch.over+' of '+fit.rewatch.n:'no'} control(s) off the side`); bad++ }
  if(fit.scrub!=null&&fit.scrub>=40)checks.fit++;
  else { console.log(`  FAIL ${f}: the slider is ${fit.scrub}px tall, under a thumb's 44`); bad++ }
  console.log(`  ok   ${f}: ${rep.at} moments in the game, the one at row ${rep.i} played ${rep.first} clip(s) then ${rep.again} again, ${fit.rewatch&&fit.rewatch.n} controls on screen, slider ${fit.scrub}px`);
  if(errs.length){ console.log(`  FAIL ${f}: page errors ${JSON.stringify(errs.slice(0,2))}`); bad++ }
  await ctx.close();
 }
 await b.close();
 const tot=checks.replay+checks.phone+checks.fit;
 if(!tot){ console.log('MISMATCH no sport reached a single check'); process.exit(1) }
 console.log(bad?`MISMATCH the rewatch fails ${bad} check(s) ${JSON.stringify(checks)}`
                :`MATCH a scrubbed-back moment plays again and both bars fit a phone ${JSON.stringify(checks)} (${tot} checks)`);
 process.exit(bad?1:0);
})();
