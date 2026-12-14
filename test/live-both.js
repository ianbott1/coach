/* Round 152 (Ian, Tier 1 item 3): "At breaks in the game (like end of quarter, half time) you should ALWAYS be able to see
   not only team stats but also player stats." The team table ("Game stats so far", core 96 liveStatsHTML) is drawn
   whatever you are watching. The men's lines (#lstats, core 97 hlStatHTML) are drawn only from inside hlFeedHTML,
   which returns nothing unless the play-by-play is on or the mode is Full match. This counts both, per mode. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';   /* takes a directory: `node test/live-both.js .` reads the published root build, where it FAILS 20 of 20 */
const MODES=['key','goals','all','full'];
const GAMES=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{
  const b=await chromium.launch(); let bad=0, n=0;
  for(const [f,team] of GAMES){
    for(const m of MODES){
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      const errs=[]; p.on('pageerror',e=>errs.push(e.message));
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
      await p.evaluate(([t,mm])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights=mm; S.watchSpeed='rapid'; render() },[team,m]);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let team0=false, men=false, played=0, rows=0;
      for(let i=0;i<260;i++){ await p.waitForTimeout(120);
        const r=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
          if(live.ask){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {skip:1} }
          /* round 152: the men's ROWS, not just the block. A row with text is a man with a line; an empty
             block passed the first version of this test. */
          const L=document.getElementById('lstats');
          const rows=L?[...L.querySelectorAll('.lsrow')].filter(r=>(r.textContent||'').replace(/[\s\u2014-]/g,'').length>2).length:0;
          return { t:!!document.querySelector('details.livestats'), m:!!L, rows,
                   d:(live.drives&&live.drives.length)||0 } });
        if(!r)break; if(r.skip)continue; played=Math.max(played,r.d);
        if(!r.d)continue;                      /* nothing has been played yet: the panel is not due */
        team0=team0||r.t; men=men||r.m; rows=Math.max(rows,r.rows||0);
        if(team0&&men&&rows>0)break }
      n++; const ok=played>0&&team0&&men&&rows>0; if(!ok)bad++;
      console.log('  '+f.replace('-coach','').replace('.html','').padEnd(12)+' mode '+m.padEnd(6)
        +' team stats '+(team0?'yes':'NO ')+'   player stats '+(men?'yes':'NO ')+'   men with a line '+rows+'   play seen '+played+(errs.length?('   page error: '+errs[0].slice(0,50)):''));
      await p.close();
    }
  }
  await b.close();
  console.log('  cases: '+n+', without player stats: '+bad);
  console.log(bad?'MISMATCH':'MATCH');
})();
