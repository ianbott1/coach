/* Round 152, correcting tac-midmatch: football's axes move the stat lines and the fit edge, not the scoreline
   (measured in round 151), so comparing drive outcomes could never show a mid-match change. This compares the
   TEAM BOX of the match: run A watches it straight through, run B flips one axis at the first in-game break.
   Pre-flip play is identical in both (tac-midmatch proved that), so any difference in the box comes after it.
     node tools/measure/tac-midmix.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay','lean'],['basketball-coach-pro.html','Boston','pace'],
             ['hockey-coach-pro.html','Boston','sys'],['baseball-coach-pro.html','Boston','plate']];
(async()=>{
  const b=await chromium.launch(); let moved=0;
  for(const [f,team,axis] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    const run=async(flip)=>{
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let did=null;
      for(let i=0;i<800;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
        if(st.gone||st.done)break;
        if(!st.ask)continue;
        if(flip&&!did&&st.n>0){ did=await p.evaluate(ax=>{ const t=document.getElementById('wtactics'); if(!t)return {no:1}; t.click();
          const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax===ax);
          if(!bs.length){ tacticsOpen=false; backToLive(); return {no:1} }
          const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[ax]!==x.dataset.tacopt)||bs[0];
          const v=pick.dataset.tacopt; pick.click(); tacticsOpen=false; backToLive();
          return {v,at:(live.drives||[]).length} },axis) }
        await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      const box=await p.evaluate(()=>{ if(typeof sportBox!=="function"||typeof live==="undefined"||!live)return null;
        try{ const g=Object.assign({},live.g,{drives:(live.drives||[]).slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
          return (sportBox(g)||'').replace(/<[^>]*>/g,'|').replace(/\|+/g,'|') }catch(e){ return 'THREW '+e.message } });
      await p.close(); return {box,did};
    };
    const A=await run(false), B=await run(true);
    const same=A.box===B.box;
    const diff=(()=>{ if(same||!A.box||!B.box)return '';
      const a=A.box.split('|'), c=B.box.split('|'); const out=[];
      for(let i=0;i<Math.max(a.length,c.length)&&out.length<3;i++) if(a[i]!==c[i])out.push((a[i]||'')+' -> '+(c[i]||''));
      return out.join('; ') })();
    console.log('  '+name.padEnd(13)+(B.did&&B.did.v?('flipped '+axis+'='+B.did.v+' after '+B.did.at):('NOT FLIPPED'))
      +'   the match box '+(same?'DID NOT MOVE':'moved')+(diff?('   e.g. '+diff.slice(0,110)):''));
    if(!same)moved++;
  }
  await b.close();
  console.log('  sports whose box moved after a mid-match change: '+moved+' of '+GAMES.length);
  console.log(moved===GAMES.length?'MATCH':'MISMATCH');
})();
