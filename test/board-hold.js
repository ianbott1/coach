/* Round 154 (Instinct, 14 December evening, their #5: "Finish the spoiler fix: the scoreboard itself talks first.
   Round 152 gated the stats panel, but twice in one soccer match the header score updated a step before the
   narration and stats (1-0 at 77', 2-0 at 89'). Gate every score surface on the same tick.")

   Round 152's test/live-spoiler.js takes THE BOARD AS TRUTH and only fails a panel that leads it. The fault
   Instinct found is the other direction and that test passes it by design, so this file exists.

   The invariant: while a highlight is holding the story (live.hold set and no call up), every score surface shows
   the HELD score. The clock, the stats strip and the momentum bars already do; only the two big numbers did not.
   A frame where the board shows the true score while the hold says otherwise is a goal revealed before the ball
   arrives, which is Ian's own rule from round 93.

   Counted, not silent: frames where a hold is actually set are counted and REQUIRED, because at rapid speed the
   highlight does not animate, no hold is ever set, and a test that saw none would pass on nothing.
     node test/board-hold.js [dist] [mode]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const MODES=process.argv[3]?[process.argv[3]]:['goals','full'];
const GAMES=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],
             ['soccer-coach.html','Arsenal'],['football-coach.html','Alabama'],['basketball-coach.html','Duke']];
(async()=>{
  const b=await chromium.launch(); let leaks=0, holdF=0, frames=0, empty=[], ex=[];
  for(const [f,team] of GAMES){
    for(const m of MODES){
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(([t,mm])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights=mm; render() },[team,m]);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let hf=0, lk=0, fr=0;
      for(let i=0;i<900;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(()=>{ if(typeof live==="undefined"||!live)return {gone:1}; if(live.done)return {done:1};
          const hold=(live.hold&&!live.ask)?{h:live.hold.h,a:live.hold.a}:null;
          const wn=[...document.querySelectorAll('.wside .wn')].slice(0,2).map(x=>+x.textContent.trim()).filter(v=>!isNaN(v));
          return {hold:hold, board:wn.length===2?wn[0]+wn[1]:null, truth:liveH()+liveA(), ask:!!(live&&live.ask)} });
        if(st.gone||st.done)break;
        fr++;
        if(st.hold&&st.board!=null){ hf++;
          const want=st.hold.h+st.hold.a;
          if(st.board!==want){ lk++; if(ex.length<4)ex.push(f.replace('-coach','').replace('.html','')+'/'+m+': the board totalled '+st.board+' while the story was held at '+want+' (true score '+st.truth+')') } }
        if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      frames+=fr; holdF+=hf; leaks+=lk;
      if(!hf)empty.push(f.replace('-coach','').replace('.html','')+'/'+m);
      console.log('  '+f.replace('-coach','').replace('.html','').padEnd(12)+m.padEnd(6)+'frames '+String(fr).padStart(4)+'  held frames '+String(hf).padStart(4)+'  board ahead of the story '+lk);
      await p.close() } }
  await b.close();
  ex.forEach(x=>console.log('  e.g. '+x));
  const ok=leaks===0&&!empty.length;
  console.log(frames+' frames, '+holdF+' of them with the story held, '+leaks+' where the board led it'+(empty.length?' | NO HELD FRAME AT ALL: '+empty.join(', '):''));
  console.log(ok?'MATCH every score surface waits for the ball':'MISMATCH');
  process.exit(ok?0:1) })();
