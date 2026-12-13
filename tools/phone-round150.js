/* Round 150's own phone check. The standard 28 shots open a FRESH career at 0-0, so not one
   of them draws this round's new rows: the reserved chase slots in the squad news, the
   milestone headlines, or the scout's man. This walks far enough for them to exist and
   shoots the screens they live on, at 390px under the same iPhone emulation. */
const {chromium,devices}=require('playwright'), path=require('path'), fs=require('fs');
const DIR=path.resolve(process.env.DIST||'dist/site'), OUT=path.resolve(process.env.OUT||'dist/phone150');
const STEPS=+(process.env.STEPS||26);
/* STEPS must stay INSIDE the season: pro football plays 17 games, so a walk of 22 lands in
   the summer, where there is no squad news at all and the shot was of the training-focus
   page. Per-sport step counts, and ONLY=<prefix> runs one of them. */
const ALL=[['baseball-coach-pro.html','Seattle',26],['hockey-coach-pro.html','Boston',26],['football-coach-pro.html','Kansas City',12]];
const ONLY=process.env.ONLY;
const GAMES=ALL.filter(g=>!ONLY||g[0].startsWith(ONLY));
let shots=0, missing=0;
const say=(ok,m)=>{ console.log((ok?'  ok   ':'  MISS ')+m); if(!ok)missing++ };
(async()=>{ fs.mkdirSync(OUT,{recursive:true}); const b=await chromium.launch();
 for(const [f,team,steps] of GAMES){ const WALK=+(process.env.STEPS||steps||26);
  const tag=f.replace('.html','').replace('-coach-pro',''), errs=[];
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; },team);
  /* walk, answering every live question, so milestones accrue and men enter the chase window */
  for(let k=0;k<WALK;k++){
    await p.evaluate(()=>{ try{ doAdvance() }catch(e){} });
    await p.evaluate(()=>{ let n=0; while(typeof live!=='undefined'&&live&&!live.done&&n<9000){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); n++ }
      if(typeof live!=='undefined'&&live&&live.done&&typeof finishLive==='function')finishLive(); });
  }
  await p.evaluate(()=>{ gameSel=null; playerSel=null; tacticsOpen=false; flash=null; view='team'; render() });
  await p.waitForTimeout(500);
  /* how many chase rows the squad news is actually drawing, read off the markup */
  const info=await p.evaluate(()=>{
    const rows=document.querySelectorAll('.prow2.feat').length;
    const txt=document.querySelector('#app')?document.querySelector('#app').innerText:'';
    /* innerText is RENDER-AWARE and applies text-transform: the clause comes back as
       "1 FROM 50 CAREER HOME RUNS", so a lower-case pattern counts none of it. This read 0
       chase rows on a page that was plainly drawing two. */
    const chase=(txt.match(/\d+ FROM \d+ CAREER /gi)||[]).length;
    const head=(txt.match(/career|milestone/gi)||[]).length;
    return {rows:rows,chase:chase,head:head,step:(typeof SEA!=='undefined'&&SEA.step)||0}; });
  /* put the squad news on screen rather than the top of the page */
  await p.evaluate(()=>{ const r=document.querySelector('.prow2.feat'); if(r)r.scrollIntoView({block:'center'}) });
  await p.waitForTimeout(350);
  await p.screenshot({path:path.join(OUT,`${tag}-squadnews.png`)}); shots++;
  say(info.rows>0, `${tag}: step ${info.step}, ${info.rows} news rows, ${info.chase} of them a chase -> ${tag}-squadnews.png`);
  if(errs.length)say(false,`${tag}: page errors: ${errs.slice(0,2).join(' | ')}`);
  await ctx.close();
 }
 await b.close();
 console.log(`SHOTS ${shots} in ${OUT}${missing?`  MISSING ${missing}`:''}`);
})();
