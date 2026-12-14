/* Round 152: baseball's match FOLLOWS an axis changed at a break. So does a reload reproduce the match you
   watched? The coach's choice is recorded by noteChoice against the STEP and replayed before that step's games,
   so a match played half on one axis and half on another cannot be replayed from the axis alone. Your own game is
   reloaded from S.played, which should save it; this measures whether it does, and what the step's OTHER games do.
     node tools/measure/tac-mid-reload.js [dist] [page] [team]     last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist', PAGE=process.argv[3]||'baseball-coach-pro.html', TEAM=process.argv[4]||'Boston';
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,PAGE)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },TEAM);
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  let flip=null;
  for(let i=0;i<800;i++){ await p.waitForTimeout(80);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
    if(st.gone||st.done)break;
    if(!st.ask)continue;
    if(!flip&&st.n>0){ flip=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return {no:1}; t.click();
      const bs=[...document.querySelectorAll('[data-tacax]')]; if(!bs.length){ tacticsOpen=false; backToLive(); return {no:1} }
      const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[x.dataset.tacax]!==x.dataset.tacopt)||bs[0];
      const k=pick.dataset.tacax,v=pick.dataset.tacopt; pick.click(); tacticsOpen=false; backToLive();
      return {k,v,at:(live.drives||[]).length} }) }
    await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  // what was watched, and the whole step's games as they were recorded
  const watched=await p.evaluate(()=>{ const g=live&&live.g;
    return { h:liveH(), a:liveA(), done:!!(live&&live.done), home:g&&g.home, away:g&&g.away } });
  await p.evaluate(()=>{ try{ if(typeof skipLive==="function")skipLive() }catch(e){}; try{ doAdvance() }catch(e){} });
  await p.waitForTimeout(800);
  const before=await p.evaluate(()=>{ const w=(SEA.weeks||[]).slice(-1)[0]||{}; const W=Array.isArray(w)?w:(w.games||[]);
    return { step:SEA.step, games:W.map(g=>g.home+' '+g.hp+'-'+g.ap+' '+g.away), tac:JSON.stringify(S.tac||{}),
             played:Object.keys(S.played||{}).length } });
  const after=await p.evaluate(()=>{ try{ rebuild() }catch(e){ return {threw:String(e.message||e)} }
    const w=(SEA.weeks||[]).slice(-1)[0]||{}; const W=Array.isArray(w)?w:(w.games||[]);
    return { step:SEA.step, games:W.map(g=>g.home+' '+g.hp+'-'+g.ap+' '+g.away), tac:JSON.stringify(S.tac||{}),
             played:Object.keys(S.played||{}).length } });
  const same=JSON.stringify(before.games)===JSON.stringify(after.games);
  const mine=(g)=>g.find(x=>x.indexOf(watched.home)>=0&&x.indexOf(watched.away)>=0);
  console.log('  '+PAGE.replace('-coach','').replace('.html','')+'  flipped '+(flip&&flip.k?flip.k+'='+flip.v+' after '+flip.at+' innings/drives':'NOTHING')
    +'   watched '+watched.h+'-'+watched.a);
  console.log('  the step\'s games before the reload: '+before.games.length+', after: '+after.games.length+(after.threw?('   rebuild threw: '+after.threw):''));
  console.log('  your game before: '+mine(before.games||[])+'   after: '+mine(after.games||[]));
  const moved=(before.games||[]).filter((g,i)=>g!==(after.games||[])[i]);
  console.log('  games that moved on the reload: '+moved.length+(moved.length?('   first: '+moved[0]+' -> '+(after.games||[])[(before.games||[]).indexOf(moved[0])]):''));
  console.log('  page errors: '+errs.length);
  await b.close();
  console.log(same&&flip&&flip.k?'MATCH':'MISMATCH');
})();
