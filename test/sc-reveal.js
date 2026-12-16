/* Muse: "soccer reveals goals in a list." Ian's principle (CLAUDE.md): highlights keep the suspense, and a goal is
   never revealed before the ball arrives.
   Measured in a real browser, because a live match runs on liveTick. For each goal the match produced, this records
   the tick its GOAL row first appeared in the run of play, and the tick a clip for that same minute started (hooking
   hlStart, the app's own entry to drawing a clip, the way test/highlights.js does). A row that appears BEFORE its
   clip, or with no clip at all, is the fault. Counts the goals it judged and FAILS if it judged none.
     node test/sc-reveal.js   last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
/* NOT Wrexham: CLAUDE.md records it plays 0 clips live on seed 7. Arsenal is the goldens' own case. */
const CASES=[['soccer-coach.html','Arsenal',1],['soccer-coach.html','Arsenal',11]];
(async()=>{
  const b=await chromium.launch();
  let judged=0, leaked=0, maxDrives=0, scoreJudged=0, scoreLeaked=0; const ex=[], exS=[];
  for(const [f,team,seed] of CASES){
    const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.join(DIST,f));
    await p.waitForTimeout(400);
    await p.evaluate(([t,sd])=>{
      newDynasty(t,sd,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='on';
      window.__tick=0; window.__clipAt={}; window.__rowAt={}; window.__scoreAt=[]; window.__lastScore=null;
      if(typeof hlStart==='function'){
        const hs=hlStart;
        hlStart=function(c){
          try{ const arr=Array.isArray(c)?c:[c];
            arr.forEach(x=>{ const e=x&&x.e; if(e&&e.k==='goal'&&window.__clipAt[e.m]==null)window.__clipAt[e.m]=window.__tick }) }catch(err){}
          return hs(c) };
      }
      render();
    },[team,seed]);
    for(let k=0;k<8;k++){
      if(await p.evaluate(()=>typeof live!=='undefined'&&!!live))break;
      const hit=await p.evaluate(()=>{ const a=document.getElementById('adv'); if(a){ a.click(); return 1 } return 0 });
      if(!hit)break;
      await p.waitForTimeout(400);
    }
    if(!(await p.evaluate(()=>typeof live!=='undefined'&&!!live))){ console.log('   no live match for seed '+seed); await p.close(); continue }
    for(let i=0;i<2400;i++){
      await p.waitForTimeout(50);
      const r=await p.evaluate(()=>{
        window.__tick++;
        if(typeof live==='undefined'||!live)return {end:1};
        if(live.ask){ answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]); return {asked:1} }
        [...document.querySelectorAll('.play')].forEach(el=>{
          const q=el.querySelector('.pq'), tag=el.querySelector('.dtag');
          if(!q||!tag||tag.textContent.trim()!=='GOAL')return;
          const m=q.textContent.replace("'",'').trim();
          if(window.__rowAt[m]==null)window.__rowAt[m]=window.__tick });
        /* the top scoreline is .wscore with one .wn a side (soccer 75_screens scoreTop). Read THOSE, never the
           page text: scraping the body matched a minute and a stat and invented a 37-6362 scoreline. */
        const ns=[...document.querySelectorAll('.wscore .wn')].map(x=>x.textContent.trim());
        const now=ns.length===2?ns.join('-'):null;
        if(now&&now!==window.__lastScore){ window.__scoreAt.push({s:now,t:window.__tick}); window.__lastScore=now }
        return {drives:(live.drives||[]).length, end:live.done?1:0} });
      if(r.drives>maxDrives)maxDrives=r.drives;
      if(r.end)break;
    }
    const got=await p.evaluate(()=>({clips:window.__clipAt||{}, rows:window.__rowAt||{}, scores:window.__scoreAt||[]}));
    /* each goal's clip against the tick the scoreline first moved after it */
    const clipTicks=Object.keys(got.clips).map(m=>({m, t:got.clips[m]})).sort((a,b)=>a.t-b.t);
    const scoreTicks=got.scores.slice(1);   /* the first entry is kick-off 0-0, not a change */
    clipTicks.forEach((c,i)=>{
      const sc=scoreTicks[i];
      if(!sc)return;
      scoreJudged++;
      if(sc.t<c.t){ scoreLeaked++; if(exS.length<4)exS.push(`seed ${seed}: the scoreline read ${sc.s} at tick ${sc.t}, the goal's clip only started at tick ${c.t}`) } });
    Object.keys(got.rows).forEach(m=>{
      const rowT=got.rows[m], clipT=got.clips[m];
      judged++;
      if(clipT==null){ leaked++; if(ex.length<5)ex.push(`seed ${seed}: the goal at ${m}' got its GOAL row at tick ${rowT} and no clip ever played for it`) }
      else if(rowT<clipT){ leaked++; if(ex.length<5)ex.push(`seed ${seed}: the goal at ${m}' was a row at tick ${rowT}, its clip only started at tick ${clipT}`) } });
    if(errs.length)console.log('   page errors: '+errs.slice(0,2).join(' | '));
    await p.close();
  }
  console.log(`  matches reached ${maxDrives} stretches`);
  ok(judged>0, `judged ${judged} goals`);
  ok(leaked===0, `a GOAL row beat its own clip ${leaked} times`);
  ok(scoreJudged>0, `judged ${scoreJudged} scoreline changes against their clips`);
  ok(scoreLeaked===0, `the scoreline moved before the goal's clip ${scoreLeaked} times`);
  ex.forEach(e=>console.log('   '+e)); exS.forEach(e=>console.log('   '+e));
  await b.close();
  console.log(bad ? (judged===0 ? 'MISMATCH the test judged no goals, so it measured nothing'
                                : 'MISMATCH soccer reveals a goal in the list before its clip plays')
                  : 'MATCH no goal reaches the list before its clip');
  process.exit(bad?1:0);
})();
