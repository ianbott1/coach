/* Hockey's full squad in a real browser (round 115, engine 28): on the roster page, Move up on a third-line centre
   swaps him with the second-line centre, the lines view follows, the games after it play on the new order, and a reload
   gives back the same order and the same results. The summer screens open on a 24-man squad.
     node test/hk-moveup.js      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
(async()=>{ const b=await chromium.launch(), ctx=await b.newContext(), p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),'hockey-coach-pro.html')); await p.waitForTimeout(600);
  await p.evaluate(()=>{ newDynasty('Toronto',5,'T'); S.title=false; S.guide=false; save(); view="team"; render() }); await p.waitForTimeout(500);
  await p.click('text=ROSTER'); await p.waitForTimeout(400);
  const before=await p.evaluate(()=>({c2:SEA.roster[S.myTeam][6].n, c3:SEA.roster[S.myTeam][12].n}));
  const btn=await p.$('[data-promo="6"]'); ok(!!btn,'a Move up button for the third-line centre');
  if(btn){ await btn.click(); await p.waitForTimeout(400) }
  const after=await p.evaluate(()=>({c2:SEA.roster[S.myTeam][6].n, c3:SEA.roster[S.myTeam][12].n, lines:document.body.innerText}));
  ok(after.c2===before.c3&&after.c3===before.c2,`he moves up: line 2 ${after.c2}, line 3 ${after.c3}`);
  const last=s=>s.split(' ').slice(-1)[0].toUpperCase();
  ok(new RegExp('LINE 2 \\(\\d+%\\): '+last(before.c3)).test(after.lines.toUpperCase()),'the lines view shows him on line 2');
  for(let i=0;i<8;i++)await p.evaluate(async()=>{ S.watchMode='never'; doAdvance(); let m=0; while(live&&!live.done&&m++<4000){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } await save() });
  await p.waitForTimeout(400);
  const snap=()=>p.evaluate(()=>({c2:SEA.roster[S.myTeam][6].n, rec:JSON.stringify(SEA.rec[S.myTeam]), g:JSON.stringify(SEA.weeks.map(w=>(w.games||[]).map(g=>[g.home,g.away,g.hp,g.ap])))}));
  const a=await snap(); await p.reload(); await p.waitForTimeout(800);
  const slot=await p.$$('[data-slot],[data-load],.slotcard'); if(slot.length){ await slot[0].click(); await p.waitForTimeout(2000) }
  const c=await snap();
  ok(c.c2===a.c2,'after a reload he is still on line 2'); ok(c.g===a.g&&c.rec===a.rec,`after a reload the season is the same (${a.rec})`);
  // the summer on 24 men: play out the season, open the offseason screens
  await p.evaluate(()=>{ let n=0; while(SEA.phase!=="done"&&n++<3000)simAdvance(); openOffseason(); if(S.off&&S.off.meet)S.off.meet.done=1,S.off.full=1; render() }); await p.waitForTimeout(600);
  /* the summer opens on the farewells now: press on through them to the contracts, as a player does */
  for(let i=0;i<40&&!await p.evaluate(()=>/\$/.test(document.body.innerText.slice(0,4000)));i++){ if(!await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].filter(e=>e.offsetHeight&&/^(next name|next|continue|on to|to the|start the|carry on|who else)/i.test(e.textContent.trim()))[0]; if(b)b.click(); else console.log([...document.querySelectorAll('button')].map(e=>e.textContent.trim()).join('|')); return !!b }))break; await p.waitForTimeout(120) }
  const off=await p.evaluate(()=>({open:!!S.off, len:U.roster[S.myTeam].length, txt:document.body.innerText.slice(0,4000)}));
  ok(off.open&&off.len===24&&/\$/.test(off.txt),'the summer screens open on the 24-man squad');
  await p.evaluate(()=>{ for(let c=0;c<6&&S.off;c++){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() } render() }); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!S.off&&U.roster[S.myTeam].length===24&&U.roster[S.myTeam].every(Boolean)),'and the summer ends with 24');
  ok(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,2).join(' | '):''));
  await b.close(); console.log(bad?`MISMATCH ${bad} failed`:'MATCH the full squad plays in a browser') })();
