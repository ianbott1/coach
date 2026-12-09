/* Round 142, the third and last angle on Grokbot's "Highlights and speed do not stay where you put them",
   and the one that is its literal claim: "speed drops back to Normal after every call in soccer and sometimes
   in baseball and college basketball". The other two probes set the value by assignment (settings-stick.js,
   0 of 126) and pressed the help panel's own rows before a reload (settings-reload.js, 0 of 21). Neither ever
   pressed the LIVE speed row, which is the control a player actually reaches for mid-game, and whose handler
   is a different one (`data-speed` inside the live render, with pbRescale()).
   So: start a game, press Slow and Full on the live screen itself, then play on and read S.watchSpeed and
   S.highlights after every call the game asks. A sport that never draws a live speed row, or never reaches a
   call, FAILS rather than passing on nothing.
     node tools/measure/live-speed-stick.js           DIST=<dir>  GAMES=<n, default 2>                       */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const N=+(process.env.GAMES||2);
const PAGES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); let bad=0, checks=0, empty=0;
 for(const [f,team] of PAGES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage(); const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; view='team'; render() },team);
  let readings=[], calls=0, pressedOnce=false;
  for(let g=0;g<N;g++){
    let on=false;
    for(let k=0;k<25;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(200);
      if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
    if(!on)continue;
    await p.waitForTimeout(250);
    /* press the live screen's OWN rows, not S */
    const hit=await p.evaluate(()=>{ const out={sp:0,hl:0};
      const s=document.querySelector('[data-speed="slow"]'); if(s){ s.click(); out.sp=1 }
      const h=document.querySelector('[data-hlm="full"]')||document.querySelector('[data-whl="full"]');
      if(h){ h.click(); out.hl=1 }
      return out });
    if(hit.sp)pressedOnce=true;
    await p.waitForTimeout(150);
    readings.push(Object.assign({at:'game '+(g+1)+', just pressed'},await p.evaluate(()=>({s:S.watchSpeed,h:S.highlights}))));
    for(let i=0;i<4000;i++){
      const st=await p.evaluate(()=>{ if(!live||live.done)return {done:1};
        if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {call:1} } liveTick(); return {} });
      if(st.done)break;
      if(st.call){ calls++; await p.waitForTimeout(60);
        if(calls<=8)readings.push(Object.assign({at:'after call '+calls},await p.evaluate(()=>({s:S.watchSpeed,h:S.highlights})))) }
    }
    await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==='function')finishLive(); render() });
    await p.waitForTimeout(150);
    readings.push(Object.assign({at:'game '+(g+1)+' done'},await p.evaluate(()=>({s:S.watchSpeed,h:S.highlights}))));
  }
  const off=readings.filter(r=>r.s!=='slow');
  checks+=readings.length; bad+=off.length;
  const nothing=!pressedOnce||!calls||!readings.length;
  if(nothing)empty++;
  console.log((off.length||nothing?'  FAIL ':'  ok   ')+f+': '+
    (pressedOnce?'':'no live speed row to press; ')+calls+' calls, '+readings.length+' readings, '+off.length+' off slow'+
    (off.length?'; first '+off[0].at+' -> '+off[0].s:'')+(errs.length?'; page errors: '+errs.slice(0,2).join(' | '):''));
  await ctx.close();
 }
 await b.close();
 console.log((bad||empty?'MISMATCH ':'MATCH ')+bad+' of '+checks+' readings off slow'+(empty?', '+empty+' sports measured nothing':''));
 process.exit(bad||empty?1:0);
})();
