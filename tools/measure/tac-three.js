/* Round 152, the decisive one. Three runs of the same seed and the same answers:
     A no change at all;  B one axis flipped AT THE FIRST IN-GAME BREAK;  C the same axis set BEFORE KICKOFF.
   C is the path round 151 shipped, so if C's box differs from A's the axis does reach a match, and if B's box
   equals A's then a change made mid-match does not.
     node tools/measure/tac-three.js [dist]       last line: MATCH (B moved too) or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay','lean'],['basketball-coach-pro.html','Boston','pace'],
             ['hockey-coach-pro.html','Boston','sys'],['baseball-coach-pro.html','Boston','plate']];
(async()=>{
  const b=await chromium.launch(); let bad=0;
  for(const [f,team,axis] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    const run=async(mode)=>{   // 'none' | 'break' | 'pre'
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
      let set=null;
      if(mode==='pre'){ set=await p.evaluate(ax=>{ tacticsOpen=true; render();
          const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax===ax);
          if(!bs.length){ tacticsOpen=false; render(); return {no:1} }
          const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[ax]!==x.dataset.tacopt)||bs[0];
          const v=pick.dataset.tacopt; pick.click(); tacticsOpen=false; render(); return {v} },axis) }
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      for(let i=0;i<800;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
        if(st.gone||st.done)break;
        if(!st.ask)continue;
        if(mode==='break'&&!set&&st.n>0){ set=await p.evaluate(ax=>{ const t=document.getElementById('wtactics'); if(!t)return {no:1}; t.click();
            const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax===ax);
            if(!bs.length){ tacticsOpen=false; backToLive(); return {no:1} }
            const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[ax]!==x.dataset.tacopt)||bs[0];
            const v=pick.dataset.tacopt; pick.click(); tacticsOpen=false; backToLive(); return {v,at:(live.drives||[]).length} },axis) }
        await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      const box=await p.evaluate(()=>{ if(typeof sportBox!=="function"||typeof live==="undefined"||!live)return null;
        try{ const g=Object.assign({},live.g,{drives:(live.drives||[]).slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
          return (sportBox(g)||'').replace(/<[^>]*>/g,'|') }catch(e){ return 'THREW' } });
      const tac=await p.evaluate(()=>JSON.stringify((typeof S!=="undefined"&&S.tac)||{}));
      await p.close(); return {box,set,tac};
    };
    const A=await run('none'), B=await run('break'), C=await run('pre');
    const bMoved=A.box!==B.box, cMoved=A.box!==C.box;
    console.log('  '+name.padEnd(13)+axis.padEnd(6)
      +' set at the break: '+(B.set&&B.set.v?B.set.v+' after '+B.set.at:'FAILED')+' ('+B.tac+')'
      +'   before kickoff: '+(C.set&&C.set.v?C.set.v:'FAILED')+' ('+C.tac+')'
      +'   box moved: at the break '+(bMoved?'YES':'no')+', before kickoff '+(cMoved?'YES':'no'));
    if(!bMoved)bad++;
  }
  await b.close();
  console.log('  sports where a change AT A BREAK did not reach the match: '+bad+' of '+GAMES.length);
  console.log(bad?'MISMATCH':'MATCH');
})();
