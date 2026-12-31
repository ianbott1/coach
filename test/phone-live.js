/* Round 140, two of round 138's phone reads, measured at 390px instead of read off a screenshot.
   1. THE MINI SCOREBOARD. #minibar is a fixed opaque strip that copies the scoreboard once it has scrolled away.
      It came on at 60% hidden, so up to 40% of the real scoreboard was still drawn UNDER it and the team names and
      clock were sliced through the middle. The check: wherever the bar is on, it must not overlap the scoreboard
      it copies.
   2. THE CELEBRATION BANNER. .goalflash is position:fixed;inset:0, so it centres on the viewport; at 390px the
      field is in the top third and the word landed over the run of play. The check: with a field on screen, the
      banner's middle is inside the field.
   Both groups must RUN, so each counts its cases and the file fails if a group never met its state.
     node test/phone-live.js [distDir]      last line: MATCH or MISMATCH                                        */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'..','dist'));
const G=[['football-coach-pro.html','Kansas City'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Seattle'],['basketball-coach-pro.html','Boston']];
let bad=0,checks=0,barCases=0,flashCases=0,restCases=0;
const ok=(c,m)=>{checks++; if(!c){bad++; console.log('  FAIL '+m)}};
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  let liveOn=false;
  for(let k=0;k<10;k++){ await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(300);
    if(await p.evaluate(()=>!!live&&!live.done)){ liveOn=true; break } }
  if(!liveOn){ ok(false,`${f}: never reached a live game`); await ctx.close(); continue }
  for(let i=0;i<6;i++){ await p.evaluate(()=>{ if(live&&!live.done){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } }); await p.waitForTimeout(150) }
  /* 1: the mini bar against the scoreboard it copies, at every scroll position where it is on */
  const bar=await p.evaluate(async()=>{
    const out=[]; const max=document.documentElement.scrollHeight-innerHeight;
    for(let y=0;y<=Math.min(max,900);y+=30){ window.scrollTo(0,y); await new Promise(r=>setTimeout(r,60));
      const m=document.getElementById('minibar'), top=document.querySelector('.wtop');
      if(!m||!top||!m.classList.contains('on'))continue;
      const sc=top.querySelector('.wscore')||top, M=m.getBoundingClientRect(), R=sc.getBoundingClientRect();
      const overlap=Math.min(M.bottom,R.bottom)-Math.max(M.top,R.top);
      out.push({y,overlap:Math.round(overlap),scoreBottom:Math.round(R.bottom),barBottom:Math.round(M.bottom)}) }
    window.scrollTo(0,0); return out });
  barCases+=bar.length;
  const sliced=bar.filter(x=>x.overlap>1&&x.scoreBottom>x.barBottom);   /* 31 December 2026: sliced is part of the score showing under the bar; what is left of a cut score covered whole is right (test/score-phone.js) */
  ok(bar.length>0,`${f}: the mini scoreboard never came on, so that group did not run`);
  ok(sliced.length===0,`${f}: the mini bar is drawn over the scoreboard it copies at ${sliced.length} of ${bar.length} scroll positions (worst ${sliced.length?Math.max(...sliced.map(x=>x.overlap)):0}px)`);
  /* 2: the celebration banner against the field */
  /* the field is drawn while a clip plays, so tick until one is up rather than reading whatever moment we landed on */
  for(let i=0;i<60;i++){ const got=await p.evaluate(()=>{ let big=0; document.querySelectorAll('#app canvas').forEach(c=>{ const b=c.getBoundingClientRect(); if(b.height>big&&b.bottom>0&&b.top<innerHeight)big=b.height });
      if(big>80)return 1; if(live&&!live.done){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } return 0 }); if(got)break; await p.waitForTimeout(100) }
  const fl=await p.evaluate(()=>{ let F=null;   /* the field as the eye finds it: the biggest canvas on screen */
    document.querySelectorAll('#app canvas').forEach(c=>{ const b=c.getBoundingClientRect();
      if(b.height>80&&b.bottom>0&&b.top<innerHeight&&(!F||b.height*b.width>F.height*F.width))F=b });
    if(!F)return {noField:1};
    try{ showFlash(live,'mine') }catch(e){ return {err:e.message} }
    const d=document.querySelector('.goalflash'); if(!d)return {noFlash:1};
    const B=d.getBoundingClientRect();
    /* what is actually drawn under the middle of the banner: .goalflash is pointer-events:none, so this reports the
       page beneath it, which is observation rather than the arithmetic the fix itself does */
    const mx=B.left+B.width/2, my=B.top+B.height/2;
    const under=(my>=0&&my<=innerHeight)?document.elementFromPoint(mx,my):null;
    return {field:{top:Math.round(F.top),bottom:Math.round(F.bottom)}, mid:Math.round(my), vh:innerHeight,
      under:under?(under.tagName+'.'+String(under.className||'').slice(0,20)):'offscreen',
      onField:!!(under&&(under.tagName==='CANVAS'||under.closest('#hlpitch')||under.querySelector&&under.querySelector('canvas'))),
      inside:my>=F.top-1&&my<=F.bottom+1} });
  if(fl.noField||fl.noFlash||fl.err){ console.log(`  --   ${f}: no banner case here (${JSON.stringify(fl)}); ${fl.noFlash?"this sport's own rule gives no banner for an ordinary score":"no field was drawn in 60 ticks"}`) }
  else { flashCases++; ok(fl.inside,`${f}: the celebration banner's middle is at y=${fl.mid}, the field is ${fl.field.top} to ${fl.field.bottom}`);
    /* said a second way, by observation rather than by the fix's own arithmetic: what the page draws under the
       middle of the banner has to be the field, not the run of play */
    ok(fl.onField,`${f}: under the middle of the banner the page draws ${fl.under}, not the field`) }
  /* 3 (round 141): the fixed bar against what the app itself scrolls to. A fixed bar covers something at SOME
     scroll in every sport, so a scroll position a test picks decides nothing; the states that matter are the
     ones the app puts the page in. scrollIntoView({block:"start"}) lands a target's top at 0 and the bar then
     sits on it, which on the published build hid the words "Your call" above the call card in hockey and
     soccer and the top of the rink in hockey. The fix is an unconditional scroll-margin-top, so this reads the
     app's own resting positions and asserts two things: the bar never covers the live field, and it never
     hides the "Your call" label. */
  /* 31 December 2026: on a phone a call now opens at the top of the page with its answers on it (core 97_callphone, test/call-phone.js), so the bar has nothing to rest over there. The rule still holds a little wider, where the page is
     scrolled to the call as before, so this group is read at 700 wide */
  await p.setViewportSize({width:700,height:664}); await p.evaluate(()=>render());
  const bs=await p.evaluate(async()=>{
    const out=[]; const snap=()=>{ const m=document.getElementById('minibar');
      if(!m||!m.classList.contains('on'))return; const B=m.getBoundingClientRect();
      let F=null; document.querySelectorAll('#app canvas').forEach(c=>{ const q=c.getBoundingClientRect();
        if(q.height>80&&q.bottom>0&&q.top<innerHeight&&(!F||q.height*q.width>F.height*F.width))F=q });
      const fov=F?Math.round(Math.min(B.bottom,F.bottom)-Math.max(B.top,F.top)):null;
      let lab=0; document.querySelectorAll('.wlabel').forEach(e=>{ const q=e.getBoundingClientRect();
        if(q.height>4&&q.top<B.bottom&&q.bottom>B.top)lab=Math.round(Math.min(B.bottom,q.bottom)-Math.max(B.top,q.top)) });
      out.push({fov,lab}) };
    for(let i=0;i<40;i++){ if(!live||live.done)break;
      if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick();
      await new Promise(r=>setTimeout(r,90)); snap() }
    return out });
  const barOn=bs.length, overF=bs.filter(x=>x.fov>1), overL=bs.filter(x=>x.lab>1);
  if(!barOn)console.log(`  --   ${f}: the mini bar never came on while the game ran, so the resting-position group had no case here`);
  else { restCases++;
    ok(overF.length===0,`${f}: the bar is drawn over the live field at ${overF.length} of ${barOn} readings (worst ${overF.length?Math.max(...overF.map(x=>x.fov)):0}px)`);
    ok(overL.length===0,`${f}: the bar hides the call label at ${overL.length} of ${barOn} readings (worst ${overL.length?Math.max(...overL.map(x=>x.lab)):0}px)`) }
  ok(!errs.length,`${f}: page errors: ${errs[0]}`);
  await ctx.close();
 }
 await b.close();
 ok(flashCases>=2,`the banner group ran in only ${flashCases} sports, so it is not measuring enough to trust`);
 ok(restCases>=2,`the resting-position group ran in only ${restCases} sports, so it is not measuring enough to trust`);
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks, ${barCases} mini-bar positions over ${G.length} sports: the phone's live screen`);
 process.exit(bad?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
