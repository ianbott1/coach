/* Does the live header's score agree with the goals the game has actually recorded?
   Ian, 17 December, on hockey: "In overtime I saw the score 6-4 in the game engine but only one goal shown so it
   should have been 5-4." The recorded FINALS are right (198 sudden-death overtime games in a season, every one a
   one-goal margin), so if anything is wrong it is the live screen.

   A single disagreeing sample proves nothing: the header and the ledger are written a tick apart, so the moment a
   goal lands they differ by one for one tick. This only counts a disagreement that SURVIVES two consecutive
   samples, and reports the largest gap it ever saw, because a one-goal lag and a two-goal contradiction are
   different things and Ian reported the second.
     node test/live-agree.js         DIST=. for the published root       last line: MATCH or MISMATCH */
const {chromium,devices}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
const GAMES=[['nhl','hockey-coach-pro','Boston'],['epl','soccer-coach','Arsenal'],['nba','basketball-coach-pro','Boston'],['mlb','baseball-coach-pro','Seattle']];
/* Which way round each header reads, MEASURED in round 167 (tools/measure/headerorder.js) on all seven: six are
   away-first and soccer is home-first, because that is how football is written ("Ipswich 1-0 Arsenal"). The first
   run of this file assumed away-first everywhere and reported soccer disagreeing with its own ledger 34 times
   with a "worst gap" of 4, on an example reading header 0-4 against a ledger of 4-0: the same score reversed.
   The probe was wrong and the game was right. */
const HOME_FIRST={epl:true};
(async()=>{ const b=await chromium.launch(); let bad=0, measured=0;
 for(const [lg,file,club] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(__dirname,'..',DIST,file+'.html')); await p.waitForTimeout(400);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
    newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchSpeed='fast'; S.highlights='full'; render() },club);
  let samples=0, persisted=0, worst=0, ex='', prevBad=null;
  for(let gi=0; gi<4; gi++){
    for(let k=0;k<10;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(120); if(await p.evaluate(()=>!!live&&!live.done))break }
    if(!await p.evaluate(()=>!!live&&!live.done))continue;
    for(let i=0;i<2600;i++){
      const r=await p.evaluate(hf=>{ if(!live||live.done)return{done:1};
        const sides=[...document.querySelectorAll('.wtop .wside .wn')].map(e=>+e.textContent.trim());
        if(sides.length!==2||sides.some(isNaN))return{};
        /* the running score the LEDGER holds: its own last entry, however this sport records it */
        const D=live.drives||[]; let h=null,a=null;
        for(const d of D){ if(!d)continue;
          if(d.sh!=null&&d.sa!=null){ h=d.sh; a=d.sa } else if(d.h!=null&&d.a!=null&&d.q!==undefined){ h=d.h; a=d.a } }
        if(h==null||a==null)return{};
        return{ hdrA:hf?sides[1]:sides[0], hdrH:hf?sides[0]:sides[1], ledH:h, ledA:a } },!!HOME_FIRST[lg]);
      if(r.done)break;
      if(r.hdrA!==undefined){ samples++;
        const gap=Math.max(Math.abs(r.hdrH-r.ledH),Math.abs(r.hdrA-r.ledA));
        const key=gap>0?`${r.hdrA}-${r.hdrH}|${r.ledA}-${r.ledH}`:null;
        if(gap>0&&key===prevBad){ persisted++;
          if(gap>worst){ worst=gap; ex=`header ${r.hdrA}-${r.hdrH} (away-home) against a ledger of ${r.ledA}-${r.ledH}` } }
        prevBad=key }
      await p.evaluate(()=>{ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() });
      await p.waitForTimeout(6) } }
  await ctx.close();
  if(!samples){ console.log(`    ${lg.padEnd(6)} no live screen sampled, NOTHING MEASURED`); bad++; continue }
  measured++;
  if(persisted)bad++;
  console.log(`    ${persisted?'DISAGREE':'ok      '} ${lg.padEnd(6)} ${samples} samples, ${persisted} disagreements that outlived a tick, worst gap ${worst}${ex?'   ('+ex+')':''}`);
 }
 await b.close();
 console.log(bad?`MISMATCH ${bad} of ${GAMES.length} games show a score their own ledger does not hold`
                :`MATCH the live header matches the ledger in every game sampled (${measured} games)`);
 process.exit(bad?1:0) })();
