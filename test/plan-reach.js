/* Round 142. Every control in the mid-game plan block must be reachable by its own centre, and the pinned
   block must not grow to swallow the screen. Both halves exist because round 142 got each of them wrong:
   the fault itself is a plan button whose centre belongs to one of the fixed bar's OWN buttons (18 of 43 on
   the build before the fix, in five of the seven sports, reaching Pause, Next drive and Skip to next call),
   and the first fix that reached 0 did it by pinning 300 to 318px of a 664px phone, which would have cost
   hockey's game two thirds of the window.
   A sport that never draws a plan row, or never reaches a live game, FAILS: this test may not pass on nothing.
     node test/plan-reach.js              DIST=<dir>                                                        */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const SEL='[data-midplan],[data-midsub],[data-midact]';
const CEIL=280;   /* the pinned block's ceiling at 390px: hockey measured 258px, the tallest of the seven */
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Boston'],
  ['nhl','hockey-coach-pro.html','Boston'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
let bad=0, checks=0, empty=[];
const ok=(c,msg)=>{ checks++; if(!c){ bad++; console.log('    FAIL '+msg) } };
(async()=>{ const b=await chromium.launch();
 for(const [tag,f,team] of GAMES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; view='team'; render() },team);
  let on=false;
  for(let k=0;k<30;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(170);
    if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
  if(!on){ empty.push(tag+' (no live game)'); await ctx.close(); continue }
  let seen=0, rows=0, tallest=0;
  for(let i=0;i<300;i++){
    /* Tick, then let the app RENDER, then read. The first version did all three inside one evaluate loop with
       no waits, so no timer ever fired and the DOM stayed on whatever was last drawn: on the build with the
       fault six of the seven sports reported "no plan row drawn in a live game" and the test failed for the
       wrong reason again. The row is only on screen in 2 to 30% of samples on that build, which is the fault,
       so the cadence has to give it the chance to appear. */
    const adv=await p.evaluate(()=>{ if(!live||live.done)return {d:1};
      if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {} } liveTick(); return {} });
    if(adv.d)break;
    await p.waitForTimeout(60);
    const st=await p.evaluate(sel=>{ if(!live||live.done)return {d:1};
      /* Do NOT gate on `.planpin`: keying a group on a flag the fix introduces is the trap CLAUDE.md records,
         and it would make this test report "nothing measured" on the build that HAS the fault instead of
         failing on it. Gate on the controls themselves, which both builds draw, and measure the pinned block's
         height only where a pinned block exists. */
      const btns=[...document.querySelectorAll(sel)];
      if(!btns.length)return {};
      const pin=document.querySelector('.planpin');
      const out={row:1, h:pin?Math.round(pin.getBoundingClientRect().height):0, hits:[]};
      for(const el of btns){ const r=el.getBoundingClientRect();
        /* on-screen rects only: a control below the fold is no thumb's problem (round 141) */
        if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)continue;
        const x=Math.round(r.left+r.width/2), y=Math.round(r.top+r.height/2);
        const hit=document.elementFromPoint(x,y);
        if(!hit)continue;
        const mine=hit===el||el.contains(hit)||hit.contains(el);
        out.hits.push({t:(el.textContent||'').trim().slice(0,22), mine,
          got:mine?'':((hit.textContent||hit.className||hit.tagName).trim().slice(0,22))}) }
      return out }, SEL);
    if(st.d)break;
    if(!st.row)continue;
    rows++; if(st.h>tallest)tallest=st.h;
    for(const h of st.hits){ seen++;
      ok(h.mine,`${tag}: a tap on the centre of "${h.t}" reaches "${h.got}"`) }
    if(rows>=60)break;
  }
  if(!rows||!seen){ empty.push(tag+' (no plan row drawn in a live game)'); await ctx.close(); continue }
  if(tallest)ok(tallest<=CEIL,`${tag}: the pinned block is ${tallest}px at 390px, over the ${CEIL}px ceiling`);
  console.log(`  ${tag}: ${seen} centres over ${rows} live samples, pinned block `+(tallest?tallest+'px':'none on this build'));
  await ctx.close();
 }
 await b.close();
 if(empty.length){ console.log('MISMATCH nothing was measured for '+empty.join(', ')); process.exit(1) }
 console.log((bad?'MISMATCH ':'MATCH ')+checks+' checks: every mid-game control is reachable by its own centre, and the pinned block is inside its ceiling');
 process.exit(bad?1:0);
})();
