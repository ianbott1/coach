/* A tap that lands where a live control was is not a call (round 137, Grokbot: "Call cards land on top of the speed
   and Highlights controls, and the misclick is graded as a real call"). The call view carries no action bar, so
   nothing overlaps on screen at once; what happens is that the call replaces the live screen and an option can come
   to rest on the pixel the thumb was already travelling to. The 700 ms deadline on the call buttons covers the swap,
   but a plan change needs a second tap on the same pixel within 4 s, so two deliberate taps can straddle the call.
   Measured on the published build (soccer): the pixel of "Take the game to them" came to hold "Overload the right"
   and tapping it was graded at +900 ms, +2 s and +3.5 s.
   This test reaches for a control, lets the call arrive, and taps that pixel. It checks four things:
     blocked  that tap does not answer the call
     label    the button says so, rather than going quiet
     second   a second tap on it does answer, with the option that was tapped
     plain    an option that landed nowhere near a control still answers on one tap, so no call became two-tap
     node test/call-pixel.js        last line: MATCH or MISMATCH
     DIST=. node test/call-pixel.js   the published build: blocked and label fail */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
const SEL="[data-speed],[data-whl],[data-hlm],.wbtn,[data-midplan],[data-midsub],[data-midact]";
const ran={blocked:0,label:0,second:0,right:0,plain:0}, hurt={blocked:0,label:0,second:0,right:0,plain:0};
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=14)console.log('  FAIL '+m)}};
(async()=>{ const b=await chromium.launch(); let hot=0, plain=0;
 for(const [id,f,team] of GAMES){ if(process.env.ONLY&&process.env.ONLY!==id)continue;
  const ctx=await b.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(250);
  await pg.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='normal'; render() },team);
  for(let k=0;k<8;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(250);
    if(await pg.evaluate(()=>typeof live!=='undefined'&&!!live&&!live.done))break }
  let mem=[], notes=[], didHot=false, didPlain=false; const was=bad, wasHurt=JSON.stringify(hurt);
  for(let j=0;j<700&&!(didHot&&didPlain);j++){
    const s=await pg.evaluate(S=>{ if(typeof live==='undefined'||!live||live.done)return {done:true};
      if(live.ask)return {ask:true};
      const es=[...document.querySelectorAll(S)].map(e=>{ const r=e.getBoundingClientRect();
        return {t:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,24),x:Math.round(r.left+r.width/2),
          y:Math.round(r.top+r.height/2),w:r.width,h:r.height} }).filter(e=>e.w&&e.h&&e.y>0&&e.y<innerHeight);
      return {ctl:es} },SEL);
    if(s.done)break;
    if(!s.ask){ if(s.ctl.length)mem=s.ctl; await pg.waitForTimeout(60); continue }
    /* which remembered pixel now holds a call option, and which option holds none of them.
       round 137: the pixel must be 2px inside the option, not merely what elementFromPoint returns for it. Soccer's
       collision came to rest 0.8px above a button's top edge (rect top 613.8, the control's centre y 613), where
       elementFromPoint still answered with the button but a real click landed in the 8px gap between options and
       reached no button at all. A tap in that gap is graded as nothing, which is right; the test read it as the
       guard failing, and then read the previous call's answer out of live.replay as a wrong grading. */
    const pick=await pg.evaluate(ps=>{ const hit=[]; for(const p of ps){ const e=document.elementFromPoint(p.x,p.y);
        const b=e&&e.closest&&e.closest('button'); if(b&&b.dataset&&b.dataset.call){ const r=b.getBoundingClientRect();
          if(p.x>=r.left+2&&p.x<=r.right-2&&p.y>=r.top+2&&p.y<=r.bottom-2)hit.push({p:p,call:String(b.dataset.call)}) } }
      const cold=[...document.querySelectorAll('.callbtn')].map((b,i)=>({i:i,call:String(b.dataset.call||'')}));
      return {hit:hit,cold:cold} },mem);
    await pg.waitForTimeout(900);          // past the 700 ms deadline: this is the tap that used to be graded
    if(pick.hit.length&&!didHot){ didHot=true; hot++;
      const h=pick.hit[0];
      await pg.mouse.click(h.p.x,h.p.y); await pg.waitForTimeout(240);
      const r1=await pg.evaluate(()=>({ask:!!(live&&live.ask),n:(live&&live.replay||[]).length,
        armed:[...document.querySelectorAll('.callbtn')].filter(b=>b.dataset.callarm).map(b=>(b.textContent||'').trim().slice(0,30))}));
      ok('blocked',r1.ask,`${id}: the pixel of "${h.p.t}" came to hold the call "${h.call}", and tapping it 900 ms after the call appeared answered the call`);
      ok('label',r1.ask&&r1.armed.length>0&&/Tap again/.test(r1.armed[0]||''),
        `${id}: that tap was not graded but the button does not say why (armed: ${JSON.stringify(r1.armed)})`);
      /* the tap was graded after all (the published build): there is no call left to arm, so move to the next one */
      if(!r1.ask){ await pg.waitForTimeout(150); mem=[]; continue }
      await pg.waitForTimeout(320);        // past the 250 ms floor
      await pg.mouse.click(h.p.x,h.p.y); await pg.waitForTimeout(260);
      /* answerLive records the answer in two places: live.replay, and S.calls under the game's key */
      /* the answer the tap gave, not the last on the list: the assistant can take the call after it at once, and his was read as a wrong grading (25 December 2026, pro basketball) */
      const r2=await pg.evaluate(n=>({ask:!!(live&&live.ask&&live.replay.length<=n),
        last:(live&&live.replay&&live.replay.length>n)?String(live.replay[n]):''}),r1.n);
      ok('second',!r2.ask,`${id}: a second tap on the armed "${h.call}" still did not answer the call`);
      /* and it answered with the option that was tapped, not a neighbour: the whole point is that the game records
         what the player pressed */
      ok('right',!r2.ask&&r2.last===h.call,
        `${id}: the second tap answered, but the game recorded "${r2.last}" where "${h.call}" was tapped`);
      notes.push(`the pixel of "${h.p.t}" held the call "${h.call}": one tap armed it, the second answered`);
    } else if(pick.cold.length&&!didPlain){
      /* at 390px the options sit below the fold, so bring one up the way the player does (the pinned "Your N options"
         button scrolls them into the middle) and tap it where it then sits, if that is clear of every control */
      await pg.evaluate(idx=>{ const b=document.querySelectorAll('.callbtn')[idx]; if(b)b.scrollIntoView({block:'center'}) },pick.cold[0].i);
      await pg.waitForTimeout(160);
      /* the rect is read after the scroll has settled, and what sits at that pixel is read too: a click aimed at a
         stale rect is how the first run of this test reported seven failures that were its own */
      const c=await pg.evaluate(args=>{ const [idx,ps]=args; const b=document.querySelectorAll('.callbtn')[idx]; if(!b)return null;
        const r=b.getBoundingClientRect(); const x=Math.round(r.left+r.width/2), y=Math.round(r.top+r.height/2);
        const e=document.elementFromPoint(x,y), t=e&&e.closest&&e.closest('button');
        return {call:String(b.dataset.call||''),x:x,y:y,on:r.bottom>0&&r.top<innerHeight,
          at:t&&t.dataset?String(t.dataset.call||''):'',
          hot:ps.some(p=>p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom)} },[pick.cold[0].i,mem]);
      if(c&&c.on&&!c.hot&&c.at===c.call){ didPlain=true; plain++; const q0=await pg.evaluate(()=>live.ask.dp.q);
        await pg.mouse.click(c.x,c.y); await pg.waitForTimeout(260);
        /* another call may follow at once (baseball: the plan, then a pitch to challenge): it is this one that has to be gone */
        const r=await pg.evaluate(q0=>({ask:!!(live&&live.ask&&live.ask.dp.q===q0)}),q0);
        ok('plain',!r.ask,`${id}: the option "${c.call}" sat clear of every control, and one tap on it did not answer the call: a call that should be one tap has become two`);
        notes.push(`"${c.call}", clear of every control, answered on one tap`) }
    } else { await pg.evaluate(()=>{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) }); await pg.waitForTimeout(150); mem=[]; continue }
    await pg.evaluate(()=>{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) }); await pg.waitForTimeout(150); mem=[] }
  if(errs.length)ok('plain',false,`${id}: page error ${errs[0]}`);
  /* the line names this sport's failed groups: a bare FAIL in front of a note that reads like a pass cost a wrong
     reading once already */
  const h0=JSON.parse(wasHurt), broke=Object.keys(hurt).filter(k=>hurt[k]>h0[k]);
  console.log(`  ${broke.length?'FAIL ('+broke.join(', ')+')':'ok  '} ${id}: ${notes.length?notes.join('; '):'no call reached that this test could use'}`);
  await ctx.close() }
 console.log(`${hot} sports reached a call on a control's pixel, ${plain} an option clear of them; ` +
   Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
 ok('blocked',hot>0,`not one sport reached a call option on a control's own pixel, so this test proved nothing`);
 console.log(bad?'MISMATCH '+bad+' failed':'MATCH'); await b.close() })();
