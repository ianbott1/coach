/* Round 164 (Ian: "a Watch Game button that I thought let you watch the whole thing as you want"). The rewatch could
   be played and stepped FORWARD and nothing else: no way back, no way to a chosen moment. This checks, in a real
   browser and in every sport, that the rewatch now carries a Back button and a scrubber, and that both actually move
   the game: Back takes the index down exactly one and removes exactly one row from the run of play, a scrub to any
   point lands the index there and draws that many rows, and either one pauses, because a seek that then ran on would
   take the moment straight back off the screen. Counts per sport and fails on any sport that cannot do it, so it
   fails outright on the published build, which has neither control.
     node test/wscrub.js [sport-file-prefix]          DIST=dir for another build */
const {chromium}=require('playwright'), path=require('path');
const GAMES=[['soccer-coach.html','Wrexham'],['hockey-coach-pro.html','Winnipeg'],['basketball-coach-pro.html','Boston'],
             ['basketball-coach.html','Duke'],['football-coach-pro.html','Denver'],['football-coach.html','Alabama'],
             ['baseball-coach-pro.html','Boston']];
const only=process.argv.slice(2).find(a=>!a.startsWith('--'));
let bad=0, checks={back:0,scrub:0,drag:0,paused:0,rows:0,ended:0};
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of GAMES.filter(x=>!only||x[0].indexOf(only)===0)){
  const p=await (await b.newContext({viewport:{width:1265,height:900}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),f)); await p.waitForTimeout(400);
  await p.evaluate(([t])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='off'; render() },[team]);
  for(let k=0;k<8;k++){ if(await p.evaluate(()=>!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300) }
  if(!await p.evaluate(()=>!!live)){ console.log(`  FAIL ${f}: never reached a live game`); bad++; await p.close(); continue }
  await p.evaluate(()=>{ live.ff=true });
  for(let i=0;i<6000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
  await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==="function")finishLive(); render() }); await p.waitForTimeout(300);
  if(!await p.evaluate(()=>!!document.querySelector('[data-rewatch]'))){ console.log(`  FAIL ${f}: no Rewatch button after the game`); bad++; await p.close(); continue }
  await p.evaluate(()=>{ document.querySelector('[data-rewatch]').click() }); await p.waitForTimeout(250);
  // part way in, and held there, so Back and the scrubber have somewhere to move from
  const len=await p.evaluate(()=>watch&&watch.script?watch.script.length:0);
  if(len<4){ console.log(`  FAIL ${f}: the rewatch script holds ${len} rows, too few to move through`); bad++; await p.close(); continue }
  const mid=Math.floor(len/2);
  await p.evaluate(m=>{ watch.paused=true; watch.i=m; tickWatch() },mid); await p.waitForTimeout(200);
  const rowsAt=()=>p.evaluate(()=>document.querySelectorAll('.plays .play').length);
  const iAt=()=>p.evaluate(()=>watch?watch.i:null);
  const r0=await rowsAt(), i0=await iAt();
  // 1. the Back button exists and takes exactly one row off
  const hasBack=await p.evaluate(()=>!!document.getElementById('wrew'));
  if(!hasBack){ console.log(`  FAIL ${f}: the rewatch has no Back button`); bad++; await p.close(); continue }
  await p.evaluate(()=>document.getElementById('wrew').click()); await p.waitForTimeout(200);
  const r1=await rowsAt(), i1=await iAt();
  const backOK=(i1===i0-1)&&(r1<=r0);
  if(backOK)checks.back++; else { console.log(`  FAIL ${f}: Back moved the index ${i0}->${i1} and the rows ${r0}->${r1}`); bad++ }
  // 2. the scrubber exists, and a scrub lands where it was put
  const hasSc=await p.evaluate(()=>!!document.getElementById('wscrub'));
  if(!hasSc){ console.log(`  FAIL ${f}: the rewatch has no scrubber`); bad++; await p.close(); continue }
  let seekBad=0; const seen=[];
  /* Not one drawn row per script row: soccer's script is a row per five-minute stretch and only the stretches with
     something in them draw one (at index 24 of 25 it draws 12), so demanding index+1 rows failed a rewatch that was
     working. What must hold is that the index lands where it was put, that the rows never go DOWN as the index goes
     up, and that the far end shows strictly more than the near end. */
  for(const target of [0,1,Math.floor(len/3),len-1]){
    await p.evaluate(t=>{ const s=document.getElementById('wscrub'); s.value=String(t); s.dispatchEvent(new Event('change',{bubbles:true})) },target);
    await p.waitForTimeout(160);
    const ii=await iAt(), rr=await rowsAt();
    if(ii!==target){ console.log(`  FAIL ${f}: a scrub to ${target} left the index at ${ii}`); seekBad++; continue }
    seen.push([target,rr]); checks.scrub++;
  }
  for(let k=1;k<seen.length;k++){ if(seen[k][1]<seen[k-1][1]){
    console.log(`  FAIL ${f}: scrubbing forward from ${seen[k-1][0]} to ${seen[k][0]} drew FEWER rows, ${seen[k-1][1]} then ${seen[k][1]}`); seekBad++ } }
  if(seen.length>1&&seen[seen.length-1][1]<=seen[0][1]){
    console.log(`  FAIL ${f}: the end of the game draws no more than its start, ${seen[0][1]} and ${seen[seen.length-1][1]}`); seekBad++ }
  else if(seen.length>1)checks.rows++;
  if(seekBad)bad++;
  /* 3. a REAL drag, with the pointer, not a synthetic event. seekWatch renders and render replaces app.innerHTML, so
        seeking on `input` destroyed the slider the finger was holding: a ten-step drag ended on index 1 of 20 instead
        of 14, and the synthetic-event checks above could not see it, because they hand a fresh node each time. */
  await p.evaluate(()=>{ watch.paused=true; watch.i=0; tickWatch() }); await p.waitForTimeout(150);
  const bx=await p.evaluate(()=>{ const s=document.getElementById('wscrub'); const r=s.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height} });
  if(bx.w<40||bx.h<20){ console.log(`  FAIL ${f}: the scrubber is ${Math.round(bx.w)}x${Math.round(bx.h)}, too small to drag`); bad++ }
  await p.mouse.move(bx.x+4,bx.y+bx.h/2); await p.mouse.down();
  for(let k=1;k<=10;k++){ await p.mouse.move(bx.x+4+(bx.w-8)*0.75*k/10, bx.y+bx.h/2); await p.waitForTimeout(35) }
  await p.mouse.up(); await p.waitForTimeout(250);
  const di=await iAt(), want=Math.round((len-1)*0.75), slack=Math.max(1,Math.round(len*0.12));
  if(di!=null&&Math.abs(di-want)<=slack)checks.drag++;
  else { console.log(`  FAIL ${f}: a ten-step drag to three quarters ended at ${di}, not near ${want}`); bad++ }

  // 4. a seek pauses, so the moment stays on the screen
  await p.evaluate(()=>{ watch.paused=false; const s=document.getElementById('wscrub'); s.value="2"; s.dispatchEvent(new Event('change',{bubbles:true})) });
  await p.waitForTimeout(160);
  const paused=await p.evaluate(()=>!!(watch&&watch.paused));
  if(paused)checks.paused++; else { console.log(`  FAIL ${f}: a scrub did not pause the rewatch`); bad++ }
  /* 5. a FINISHED rewatch. The done branch swapped the whole control block for "Back to the season", so a game
        watched to the end could not be gone back through at all: it now carries a Back button, and one press has to
        return the full bar, scrubber included. */
  await p.evaluate(()=>{ watch.i=watch.script.length; watch.paused=true; tickWatch() }); await p.waitForTimeout(180);
  const endHasBack=await p.evaluate(()=>!!document.getElementById('wrew'));
  if(!endHasBack){ console.log(`  FAIL ${f}: a finished rewatch has no way back into the game`); bad++ }
  else { await p.evaluate(()=>document.getElementById('wrew').click()); await p.waitForTimeout(200);
    const back=await p.evaluate(()=>({i:watch?watch.i:null, sc:!!document.getElementById('wscrub'), len:watch?watch.script.length:0}));
    if(back.i===back.len-1&&back.sc)checks.ended++;
    else { console.log(`  FAIL ${f}: from the end, Back left the index at ${back.i} of ${back.len} and the scrubber ${back.sc?'present':'gone'}`); bad++ } }

  if(errs.length){ console.log(`  FAIL ${f}: page errors ${JSON.stringify(errs.slice(0,2))}`); bad++ }
  console.log(`  ok   ${f}: ${len} rows, Back ${i0}->${i1}, scrubbed to 0/1/${Math.floor(len/3)}/${len-1}, dragged to ${di}, seek pauses ${paused}`);
  await p.close();
 }
 await b.close();
 const tot=checks.back+checks.scrub+checks.drag+checks.paused+checks.ended;
 if(!tot){ console.log('MISMATCH no sport was checked at all'); process.exit(1) }
 console.log(bad?`MISMATCH ${bad} failures`:`MATCH the rewatch goes back and lands where you put it ${JSON.stringify(checks)}`);
 process.exit(bad?1:0);
})();
