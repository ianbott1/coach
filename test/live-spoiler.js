/* Round 152. The stats panel is now OPEN through a whole match (Ian, Tier 1 item 3), so it is on screen during
   every highlight, and Ian's rule is that a highlight never reveals a goal before the ball arrives. This samples
   the panel against the app's own held score, which is what the screen shows: live.hold while it is set and no
   call is up, otherwise liveH/liveA. A frame where the panel leads the screen is a spoiler.
   Normal speed, not rapid: at rapid the highlight does not animate and no hold is ever set, so the whole case
   disappears and the test would pass on nothing. It therefore also REQUIRES held frames to have happened.
     node test/live-spoiler.js [dist] [mode]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const MODES=process.argv[3]?[process.argv[3]]:['key','goals','all','full'];
const GAMES=[['football-coach-pro.html','Green Bay','Points'],['basketball-coach-pro.html','Boston','Points'],
             ['hockey-coach-pro.html','Boston','Goals'],['baseball-coach-pro.html','Boston','R'],
             ['soccer-coach.html','Arsenal','Goals']];
(async()=>{
  const b=await chromium.launch(); let leaks=0, held=0, frames=0, runs=0, empty=[];
  for(const [f,team,label] of GAMES){
    for(const m of MODES){
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(([t,mm])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights=mm; render() },[team,m]);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let hFrames=0, lk=[], fr=0, menFrames=0;
      for(let i=0;i<1400;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(L=>{ if(!live)return {gone:1}; if(live.done)return {done:1};
          /* THE SCREEN ITSELF: .wside .wn is the live scoreboard in all five sports, so this reads what the
             player can see rather than a proxy for it. An earlier version compared the panel against live.hold,
             which in Full match is set in 1396 frames of 1400 and is not what the board shows: it reported 2104
             spoilers in hockey and baseball that were a fault in the instrument. */
          const Hd=(live.hold&&!live.ask)?live.hold:null;
          const wn=[...document.querySelectorAll('.wside .wn')].slice(0,2).map(x=>+x.textContent.trim()).filter(v=>!isNaN(v));
          const sh=(wn.length===2)?{a:wn[0],h:wn[1],board:true}:{h:Hd?Hd.h:liveH(), a:Hd?Hd.a:liveA(),board:false};
          const bx=document.querySelector('.lsbox'); let panel=null;
          if(bx){ const rows=[...bx.querySelectorAll('tr')];
            if(L==='R'){ /* baseball draws a line score: the R column of each club's row */
              const hd=rows[0]?[...rows[0].children].map(c=>c.textContent.trim()):[];
              const ri=hd.indexOf('R');
              if(ri>0){ const vals=rows.slice(1).map(r=>[...r.children].map(c=>c.textContent.trim())).filter(v=>v.length>ri&&/^\d+$/.test(v[ri])).map(v=>+v[ri]);
                if(vals.length>=2)panel={a:vals[0],h:vals[1]} } }
            else { const r=rows.find(r=>r.children[0]&&r.children[0].textContent.trim()===L);
              if(r&&r.children.length>=3){ const x=[...r.children].slice(1,3).map(c=>+c.textContent.trim());
                if(x.every(v=>!isNaN(v)))panel={a:x[0],h:x[1]} } } }
          /* the men: a tally that includes an unrevealed goal is the same spoiler */
          /* a man's line reads "C. Russo goal, 1 shot" for one and "2 goals" for more, so count both forms.
             menRows says how many rows were parsed: a check that never parsed a row proves nothing. */
          let menGoals=null, menRows=0;
          if(L==='Goals'){ menGoals=0;
            [...document.querySelectorAll('.lsrow')].forEach(r=>{ const t=r.textContent; menRows++;
              const m=t.match(/(\d+)\s+goals\b/); if(m)menGoals+=+m[1]; else if(/\bgoal\b/.test(t))menGoals+=1 }) }
          return {ask:!!live.ask, hold:!!Hd, sh, panel, menGoals, menRows, eng:{h:live.eng.h,a:live.eng.a}} },label);
        if(st.gone||st.done)break;
        fr++; if(st.sh.board)hFrames++;   /* a frame whose board we actually read: anything else proves nothing */
        if(st.panel){ const tot=st.sh.h+st.sh.a, pt=st.panel.h+st.panel.a;
          if(pt>tot)lk.push('box '+st.panel.a+'-'+st.panel.h+' over the board '+st.sh.a+'-'+st.sh.h) }
        if(st.menRows)menFrames++;
        if(st.menGoals!=null&&st.menGoals>st.sh.h+st.sh.a)lk.push('men credit '+st.menGoals+' goals over a board of '+st.sh.a+'-'+st.sh.h);
        if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      runs++; frames+=fr; held+=hFrames; leaks+=lk.length;
      if(!hFrames)empty.push(f.replace('-coach','').replace('.html','')+'/'+m);
      console.log('  '+f.replace('-coach','').replace('.html','').padEnd(12)+m.padEnd(6)+'frames '+String(fr).padStart(4)
        +'  board read '+String(hFrames).padStart(4)+'  men parsed '+String(menFrames).padStart(4)
        +'  spoilers '+lk.length+(lk.length?'   '+lk[0].slice(0,70):''));
      if(label==='Goals'&&!menFrames)empty.push(f.replace('-coach','').replace('.html','')+'/'+m+' (no men parsed)');
      await p.close() } }
  await b.close();
  console.log('  '+runs+' runs, '+frames+' frames, '+held+' with the scoreboard read off the screen, '+leaks+' spoilers');
  if(empty.length)console.log('  the scoreboard was never read in: '+empty.join(', ')+' (nothing was proved there)');
  console.log((leaks===0&&held>0&&empty.length===0)?'MATCH':'MISMATCH');
})();
