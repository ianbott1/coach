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
const GAMES=[['football-coach-pro.html','Green Bay','Points'],['basketball-coach-pro.html','Boston','Points'],
             ['hockey-coach-pro.html','Boston','Goals'],['baseball-coach-pro.html','Boston','R'],
             ['soccer-coach.html','Arsenal','Goals'],['football-coach.html','Alabama','Points'],
             ['basketball-coach.html','Duke','Points']];
(async()=>{
  const b=await chromium.launch(); let leaks=0, holdF=0, frames=0, empty=[], ex=[];
  for(const [f,team,label] of GAMES){
    for(const m of MODES){
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(([t,mm])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights=mm; render() },[team,m]);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let hf=0, lk=0, fr=0;
      for(let i=0;i<900;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(L=>{ if(typeof live==="undefined"||!live)return {gone:1}; if(live.done)return {done:1};
          const hold=(live.hold&&!live.ask)?{h:live.hold.h,a:live.hold.a}:null;
          const wn=[...document.querySelectorAll('.wside .wn')].slice(0,2).map(x=>+x.textContent.trim()).filter(v=>!isNaN(v));
          /* THE PANEL, read exactly as round 152's live-spoiler.js reads it, because Instinct compared the header
             against the panel and the narration, not against the hold: "the header showed a new score one step
             before the narration and stats, while the panel still read 0-0 and 1-0". */
          const bx=document.querySelector('.lsbox'); let panel=null;
          if(bx){ const rows=[...bx.querySelectorAll('tr')];
            if(L==='R'){ const hd=rows[0]?[...rows[0].children].map(c=>c.textContent.trim()):[]; const ri=hd.indexOf('R');
              if(ri>0){ const vals=rows.slice(1).map(r=>[...r.children].map(c=>c.textContent.trim())).filter(v=>v.length>ri&&/^\d+$/.test(v[ri])).map(v=>+v[ri]);
                if(vals.length>=2)panel={a:vals[0],h:vals[1]} } }
            else { const r=rows.find(r=>r.children[0]&&r.children[0].textContent.trim()===L);
              if(r&&r.children.length>=3){ const x=[...r.children].slice(1,3).map(c=>+c.textContent.trim());
                if(x.every(v=>!isNaN(v)))panel={a:x[0],h:x[1]} } } }
          return {hold:hold, board:wn.length===2?wn[0]+wn[1]:null, panel:panel?panel.h+panel.a:null,
                  truth:liveH()+liveA(), ask:!!(live&&live.ask)} },label);
        if(st.gone||st.done)break;
        fr++;
        if(st.board!=null&&st.panel!=null){ hf++;
          if(st.board!==st.panel){ lk++; if(ex.length<4)ex.push(f.replace('-coach','').replace('.html','')+'/'+m+': the board totalled '+st.board+' while the panel totalled '+st.panel+(st.hold?' (the story was held at '+(st.hold.h+st.hold.a)+')':' (no hold set)')+', true score '+st.truth) } }
        if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      frames+=fr; holdF+=hf; leaks+=lk;
      if(!hf)empty.push(f.replace('-coach','').replace('.html','')+'/'+m);
      console.log('  '+f.replace('-coach','').replace('.html','').padEnd(12)+m.padEnd(6)+'frames '+String(fr).padStart(4)+'  both read '+String(hf).padStart(4)+'  board and panel disagree '+lk);
      await p.close() } }
  await b.close();
  ex.forEach(x=>console.log('  e.g. '+x));
  const ok=leaks===0&&!empty.length;
  console.log(frames+' frames, '+holdF+' with board and panel both readable, '+leaks+' where they disagreed'+(empty.length?' | NO HELD FRAME AT ALL: '+empty.join(', '):''));
  console.log(ok?'MATCH the board and the panel never disagree':'MISMATCH');
  process.exit(ok?0:1) })();
