/* What draft night actually looks like on a phone, at the moment you are on the clock and
   just after a batch of picks lands. The standard 28 never reach a summer. */
const {chromium,devices}=require('playwright'), path=require('path'), fs=require('fs');
const DIR=path.resolve(process.env.DIST||'dist'), OUT=path.resolve(process.env.OUT||'dist/phonedraft');
const ALL=[['football-coach-pro.html','Kansas City'],['hockey-coach-pro.html','Boston']];
const ONLY=process.env.ONLY; const GAMES=ALL.filter(g=>!ONLY||g[0].startsWith(ONLY));
(async()=>{ fs.mkdirSync(OUT,{recursive:true}); const b=await chromium.launch();
 for(const [f,team] of GAMES){
  const tag=f.replace('-coach-pro.html','');
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false },team);
  /* walk to the summer */
  let n=0;
  while(n<400){ const done=await p.evaluate(()=>!!(S.off&&S.off.picks)); if(done)break;
    await p.evaluate(()=>{ try{ doAdvance() }catch(e){} });
    await p.evaluate(()=>{ let k=0; while(typeof live!=='undefined'&&live&&!live.done&&k<9000){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); k++ }
      if(typeof live!=='undefined'&&live&&live.done&&typeof finishLive==='function')finishLive() }); n++ }
  const at=await p.evaluate(()=>({off:!!(S.off&&S.off.picks),dn:typeof dnOn==='function'&&dnOn()}));
  /* open draft night the way the offseason does */
  const opened=await p.evaluate(()=>{ if(!(S.off&&S.off.picks))return false; S.off.dn=true; render(); return true });
  await p.waitForTimeout(1200);
  const seen=await p.evaluate(()=>{ const t=document.querySelector('#app')?document.querySelector('#app').innerText:'';
    return {clock:/ON THE CLOCK/i.test(t), lines:(document.querySelectorAll('.dnline')||[]).length,
            rev:(document.querySelectorAll('.dnline.dnrev')||[]).length, chars:t.length}; });
  /* the room is BELOW the fold: the offseason page draws training focus first, so a shot of
     the top catches none of draft night. Scroll to the on-the-clock banner, which is the
     moment the ceremony is about. */
  await p.evaluate(()=>{ const b=document.querySelector('.banner')||document.querySelector('.dnline'); if(b)b.scrollIntoView({block:'start'}) });
  await p.waitForTimeout(500);
  await p.screenshot({path:path.join(OUT,`${tag}-draft.png`)});
  /* and the picks themselves */
  await p.evaluate(()=>{ const d=document.querySelector('.dnline'); if(d)d.scrollIntoView({block:'center'}) });
  await p.waitForTimeout(400);
  await p.screenshot({path:path.join(OUT,`${tag}-picks.png`)});
  console.log(`  ${tag}: summer ${at.off}, dnOn ${at.dn}, opened ${opened}, on-the-clock ${seen.clock}, pick lines ${seen.lines} (${seen.rev} animated) -> ${tag}-draft.png`);
  if(errs.length)console.log(`    page errors: ${errs.slice(0,2).join(' | ')}`);
  await ctx.close();
 }
 await b.close(); console.log('DRAFTSHOTS done');
})();
