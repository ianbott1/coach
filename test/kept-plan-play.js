/* round 120 (testers' acceptance test 8): press PLAY with a gameplan kept from the last game. Pass: one press starts the
   game in all seven, and no "Tap again" ask covers PLAY or expires.  Last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const F=['football-coach.html','football-coach-pro.html','basketball-coach.html','basketball-coach-pro.html','hockey-coach-pro.html','soccer-coach.html','baseball-coach-pro.html'];
(async()=>{ const b=await chromium.launch(); let bad=0, n=0;
  for(const f of F){ const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),f)); await p.waitForTimeout(500); await p.click('#qstart'); await p.waitForTimeout(900);
    await p.evaluate(()=>{S.watchSpeed='rapid'; S.guide=false; save&&save()});
    // a plan that isn't the default, then play the first game through
    const pk=await p.evaluate(()=>{ const k=Object.keys(PLANS).find(x=>x!==plan); if(k){ plan=k; S.plan=k } render(); return k });
    for(let g=0;g<2;g++){
      await p.evaluate(()=>{flash=null; render()}); await p.waitForTimeout(200);
      const txt=await p.evaluate(()=>document.body.innerText); if(/Tap again/i.test(txt)){ bad++; console.log(`  FAIL ${f} game ${g+1}: "Tap again" on screen before PLAY`) }
      const st0=await p.evaluate(()=>SEA.step); await p.click('#adv').catch(e=>{}); await p.waitForTimeout(400);
      const on=await p.evaluate(s0=>!!(live&&!live.done)||SEA.step>s0,st0); n++;
      if(!on){ bad++; console.log(`  FAIL ${f} game ${g+1}: one press of PLAY didn't start the game (plan ${pk})`) }
      else if(g===1){ const kept=await p.evaluate(()=>typeof livePlanNow==='function'?livePlanNow():plan); if(pk&&kept!==pk)console.log(`  note ${f}: game 2 started on ${kept}, not the kept ${pk}`) }
      for(let i=0;i<3000;i++){ const s=await p.evaluate(()=>({on:!!(live&&!live.done),ask:!!(live&&live.ask)})); if(!s.on)break;
        if(s.ask)await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])); else await p.evaluate(()=>{ for(let k=0;k<20&&live&&!live.done&&!live.ask;k++)liveTick() }) }
      await p.waitForTimeout(1400) }   // a press within 1.2 s of a game's end is held back on purpose (round 100)
    if(errs.length){ bad++; console.log(`  FAIL ${f} page errors`,errs.slice(0,2)) } }
  await b.close(); console.log(bad?`MISMATCH ${bad} of ${n} presses`:`MATCH ${n} presses of PLAY with a kept plan, each started the game`); process.exit(bad?1:0) })();
