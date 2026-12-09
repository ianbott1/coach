/* Where exactly does the celebration banner sit in pro basketball, and what is under its middle, on each
   build? The tier's failure says DIV.fnote; this reads the geometry that put it there. */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||'dist/site');
(async()=>{ const b=await chromium.launch();
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,'basketball-coach-pro.html')); await p.waitForTimeout(400);
  await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty('Boston',5,'T');
    S.title=false; S.guide=false; S.highlights='full'; view='team'; render() });
  let on=false;
  for(let k=0;k<30;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(170);
    if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
  if(!on){ console.log('FAIL no live game'); process.exit(1) }
  /* mirror test/phone-live.js exactly: tick until a canvas over 80px is on screen, then force the banner with
     the app's own showFlash, then read every rect that could be under its middle */
  for(let i=0;i<60;i++){ const got=await p.evaluate(()=>{ let big=0;
      document.querySelectorAll('#app canvas').forEach(c=>{ const b=c.getBoundingClientRect(); if(b.height>big)big=b.height });
      if(big>80)return 1; if(live&&!live.done){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } return 0 });
    if(got)break; await p.waitForTimeout(100) }
  const out=await p.evaluate(()=>{ let F=null;
    document.querySelectorAll('#app canvas').forEach(c=>{ const b=c.getBoundingClientRect();
      if(b.height>80&&b.bottom>0&&b.top<innerHeight&&(!F||b.height*b.width>F.height*F.width))F=b });
    if(!F)return {noField:1};
    try{ showFlash(live,'mine') }catch(e){ return {err:e.message} }
    const d=document.querySelector('.goalflash'); if(!d)return {noFlash:1};
    const B=d.getBoundingClientRect(), mx=B.left+B.width/2, my=B.top+B.height/2;
    const u=(my>=0&&my<=innerHeight)?document.elementFromPoint(mx,my):null;
    const R=el=>{ const e=document.querySelector(el); if(!e)return null; const r=e.getBoundingClientRect();
      return [Math.round(r.top),Math.round(r.bottom),getComputedStyle(e).position,getComputedStyle(e).zIndex] };
    return { banner:[Math.round(B.top),Math.round(B.bottom)], mid:Math.round(my),
      field:[Math.round(F.top),Math.round(F.bottom)],
      under:u?(u.tagName+(u.className?'.'+String(u.className).split(' ')[0]:'')):'null',
      underText:u?(u.textContent||'').trim().slice(0,34):'',
      head:R('.liveplanhead'), pin:R('.planpin'), tail:R('.liveplantail'), pitch:R('#hlpitch'),
      scrollY:Math.round(window.scrollY), win:window.innerHeight } });
  console.log(JSON.stringify(out));
  await b.close();
})();
