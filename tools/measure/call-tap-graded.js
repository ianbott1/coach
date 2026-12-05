/* The decisive half of Grokbot's item: not whether a call option lands where a control was, but whether tapping
   there is graded as a call the player never made. This probe reaches for a live control, lets the call arrive, and
   taps that same pixel at a set delay, then reads what the game recorded. The delay matters: a plan change already
   needs a second tap on the same pixel (round 107, PLAN_ARM_MS 4000), so the player's two deliberate taps can
   straddle the call and the second one outlives the 700 ms guard on call buttons.
     node tools/measure/call-tap-graded.js            all seven on dist
     DIST=. node tools/measure/call-tap-graded.js     the published build testers are playing */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
const DELAYS=[150,900,2000,3500];
const SEL="[data-speed],[data-whl],[data-hlm],.wbtn,[data-midplan],[data-midsub],[data-midact]";
(async()=>{ const b=await chromium.launch(); let graded=0, tried=0;
 for(const [id,f,team] of GAMES){ if(process.argv[2]&&process.argv[2]!==id)continue; const out=[];
  for(const delay of DELAYS){
   const ctx=await b.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage();
   await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(250);
   await pg.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
     S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='normal'; render() },team);
   for(let k=0;k<8;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(250);
     if(await pg.evaluate(()=>typeof live!=='undefined'&&!!live&&!live.done))break }
   let pt=null, remembered=[], found=null, seenCalls=0;
   for(let j=0;j<900&&!found;j++){
     const s=await pg.evaluate(S=>{ if(typeof live==='undefined'||!live||live.done)return {done:true};
       if(live.ask)return {ask:true};
       const es=[...document.querySelectorAll(S)].map(e=>{ const r=e.getBoundingClientRect();
         return {t:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,24),x:Math.round(r.left+r.width/2),
           y:Math.round(r.top+r.height/2),w:r.width,h:r.height} }).filter(e=>e.w&&e.h&&e.y>0&&e.y<innerHeight);
       return {ctl:es} },SEL);
     if(s.done)break;
     if(s.ask){ if(!remembered.length)continue;
       // of the pixels a control held a moment ago, the one that now holds a call option: that is the dangerous reach
       pt=await pg.evaluate(ps=>{ for(const p of ps){ const e=document.elementFromPoint(p.x,p.y);
           const b=e&&e.closest&&e.closest('button'); if(b&&b.dataset&&b.dataset.call)return p } return null },remembered);
       /* this call put nothing on a control's pixel: answer it and wait for one that does, rather than spin here */
       if(!pt){ seenCalls++; await pg.evaluate(()=>{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) });
         await pg.waitForTimeout(150); remembered=[]; continue }
       await pg.waitForTimeout(delay);
       const before=await pg.evaluate(()=>({ask:!!(live&&live.ask),n:live?live.drives.length:0}));
       if(!before.ask)break;
       const el=await pg.evaluate(p=>{ const e=document.elementFromPoint(p.x,p.y); const btn=e&&e.closest&&e.closest('button');
         return btn?{call:String(btn.dataset.call||''),t:(btn.textContent||'').replace(/\s+/g,' ').trim().slice(0,26)}:null },pt);
       await pg.mouse.click(pt.x,pt.y); await pg.waitForTimeout(260);
       const after=await pg.evaluate(()=>({ask:!!(live&&live.ask),
         last:(live&&live.pm&&live.pm.length?String(live.pm[live.pm.length-1][2]):''),
         calls:(live&&live.calls)?live.calls.length:-1}));
       found={pt:pt,el:el,cleared:before.ask&&!after.ask,after:after};
     } else { if(s.ctl.length)remembered=s.ctl; await pg.waitForTimeout(60) }   /* no skipLive: it reaches the next call by another path and the page then does not move under the options */
   }
   tried++;
   if(!found)out.push(`+${delay}ms: none of ${seenCalls} calls put an option on a pixel an on-screen control had held`);
   else { if(found.cleared)graded++;
     out.push(`+${delay}ms: the pixel of "${found.pt.t}" (${found.pt.x},${found.pt.y}) held ${found.el?`"${found.el.t}"${found.el.call?` [call ${found.el.call}]`:''}`:'nothing'}; tapping it ${found.cleared?'ANSWERED THE CALL':'did not answer the call'}`) }
   await ctx.close() }
  console.log(id+':'); out.forEach(l=>console.log('   '+l)) }
 console.log(`\n${graded} of ${tried} reaches were graded as a call the player never made`); await b.close() })();
