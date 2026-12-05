/* Grokbot, round 18: "Call cards land on top of the speed and Highlights controls, and the misclick is graded as a
   real call." The call view renders no action bar, so there is no overlap between two things on screen at once. The
   question this probe asks is the one the player's thumb asks: the pixel I was reaching for, what is under it now?
   For a whole game a side it samples the live screen's tappable controls and the fixed bar's band, waits for the
   render that brings up a call, and intersects the call options' rects with both. It also records where the page was
   scrolled before and after, because the app scrolls the card into view itself.
     node tools/measure/call-card-taps.js            all seven, iPhone 13 (390x664)
     node tools/measure/call-card-taps.js epl        one game
     DIST=. node tools/measure/call-card-taps.js     the published build */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
const only=process.argv[2], CALLS=Number(process.env.CALLS||12);
const SEL="[data-speed],[data-whl],[data-hlm],.wbtn,[data-midplan],[data-midsub],[data-midact],#wleave,#wtactics";
const SNAP=`(()=>{ const out={ask:!!(typeof live!=='undefined'&&live&&live.ask),done:!(typeof live!=='undefined'&&live)||!!live.done,
    sy:Math.round(scrollY),vh:innerHeight,ctl:[],call:[],bar:null};
  const lab=e=>(e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,26);
  const kind=e=>e.dataset.speed?'speed':(e.dataset.whl||e.dataset.hlm)?'highlights':
    (e.dataset.midplan||e.dataset.midsub||e.dataset.midact)?'plan':'play';
  document.querySelectorAll(${JSON.stringify(SEL)}).forEach(e=>{ const r=e.getBoundingClientRect();
    if(r.width&&r.height)out.ctl.push({k:kind(e),t:lab(e),l:Math.round(r.left),r:Math.round(r.right),
      top:Math.round(r.top),bot:Math.round(r.bottom),x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),
      fixed:getComputedStyle(e).position==='fixed'||!!(e.closest('.actionbar'))}) });
  const b=document.querySelector('.actionbar');
  if(b){ const r=b.getBoundingClientRect(); if(r.height&&getComputedStyle(b).position==='fixed')
    out.bar={top:Math.round(r.top),bot:Math.round(r.bottom)} }
  document.querySelectorAll('.callbtn').forEach(e=>{ const r=e.getBoundingClientRect();
    out.call.push({t:lab(e),w:String(e.dataset.call||''),l:Math.round(r.left),r:Math.round(r.right),
      top:Math.round(r.top),bot:Math.round(r.bottom)}) });
  return out })()`;
const over=(a,b)=>Math.min(a.bot,b.bot)-Math.max(a.top,b.top)>0 && Math.min(a.r,b.r)-Math.max(a.l,b.l)>0;
(async()=>{ const b=await chromium.launch(); let anyBar=0,anyCtl=0,calls=0;
 for(const [id,f,team] of GAMES){ if(only&&only!==id)continue;
  const ctx=await b.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(250);
  await pg.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='normal'; render() },team);
  for(let k=0;k<8;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(250);
    if(await pg.evaluate(()=>typeof live!=='undefined'&&!!live&&!live.done))break }
  let last=null, n=0, inBar=0, inCtl=0; const notes=[]; let preCall=0;
  for(let j=0;j<900&&n<CALLS;j++){
    const s=await pg.evaluate(SNAP); if(s.done)break;
    if(!s.ask){ if(s.ctl.length)last=s; await pg.evaluate(()=>{ if(live&&!live.ask&&!live.done)skipLive() }); await pg.waitForTimeout(90); continue }
    if(last&&s.call.length){ n++; calls++;
      const hitBar=last.bar?s.call.filter(c=>over(c,{top:last.bar.top,bot:last.bar.bot,l:0,r:400})).length:0;
      const hits=[]; last.ctl.forEach(c=>s.call.forEach(o=>{ if(over(c,o))hits.push(`${c.k} "${c.t}"${c.fixed?' (fixed)':' (in flow)'} meets the option "${o.t}" [${o.w}]`) }));
      if(hitBar){ inBar++; anyBar++ } if(hits.length){ inCtl++; anyCtl++ }
      if(notes.length<4){ notes.push(`call ${n}: scroll ${last.sy} before, ${s.sy} after; options y ${s.call.map(c=>c.top+'-'+c.bot).join(', ')}; ${hitBar} of ${s.call.length} in the bar's band${last.bar?` (${last.bar.top}-${last.bar.bot})`:' (no fixed bar found)'}`);
        hits.slice(0,6).forEach(h=>notes.push('   '+h)) }
      if(s.sy!==last.sy)preCall++;
    }
    await pg.evaluate(()=>{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) }); await pg.waitForTimeout(140); last=null }
  console.log(`${id}: ${n} calls measured, ${inBar} put an option in the bar's band, ${inCtl} put an option on a control's own rect; the page moved under the call ${preCall} times`);
  notes.forEach(l=>console.log('   '+l)); if(errs.length)console.log('   page error: '+errs[0]);
  await ctx.close() }
 console.log(`\n${anyBar} of ${calls} calls put an option in the band the fixed bar held; ${anyCtl} put one on a control's own rect`);
 await b.close() })();
