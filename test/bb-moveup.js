/* Basketball's fifteen in a real browser (round 116, engine 29), the pros and college: on the roster page, Move up on
   the end of the bench's point guard swaps him with the backup point guard, the games after it play on the new order,
   and a reload gives back the same order and the same results. The summer screens open on fifteen and end with fifteen.
     node test/bb-moveup.js [nba|ncaab]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'); const LG=process.argv[2]||'nba', FILE=LG==='ncaab'?'basketball-coach.html':'basketball-coach-pro.html';
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
(async()=>{ const b=await chromium.launch(), ctx=await b.newContext(), p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),FILE)); await p.waitForTimeout(600);
  await p.evaluate(()=>{ newDynasty(NAMES[3],5,'T'); S.title=false; S.guide=false; save(); view="team"; render() }); await p.waitForTimeout(500);
  await p.click('text=ROSTER'); await p.waitForTimeout(400);
  const before=await p.evaluate(()=>({c2:SEA.roster[S.myTeam][5].n, c3:SEA.roster[S.myTeam][10].n}));
  const btn=await p.$('[data-promo="5"]'); ok(!!btn,'a Move up button for the end of the bench\'s point guard');
  if(btn){ await btn.click(); await p.waitForTimeout(400) }
  const after=await p.evaluate(()=>({c2:SEA.roster[S.myTeam][5].n, c3:SEA.roster[S.myTeam][10].n, lines:document.body.innerText}));
  ok(after.c2===before.c3&&after.c3===before.c2,`he moves up: backup ${after.c2}, end of the bench ${after.c3}`);
  for(let i=0;i<8;i++)await p.evaluate(async()=>{ S.watchMode='never'; doAdvance(); let m=0; while(live&&!live.done&&m++<4000){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } await save() });
  await p.waitForTimeout(400);
  const snap=()=>p.evaluate(()=>({c2:SEA.roster[S.myTeam][5].n, rec:JSON.stringify(SEA.rec[S.myTeam]), g:JSON.stringify(SEA.weeks.map(w=>(w.games||[]).map(g=>[g.home,g.away,g.hp,g.ap])))}));
  const a=await snap(); await p.reload(); await p.waitForTimeout(800);
  const slot=await p.$$('[data-slot],[data-load],.slotcard'); if(slot.length){ await slot[0].click(); await p.waitForTimeout(2000) }
  const c=await snap();
  ok(c.c2===a.c2,'after a reload he is still the backup'); ok(c.g===a.g&&c.rec===a.rec,`after a reload the season is the same (${a.rec})`);
  // the summer on fifteen: play out the season, open the offseason screens
  await p.evaluate(()=>{ let n=0; while(SEA.phase!=="done"&&n++<3000)simAdvance(); openOffseason(); if(S.off&&S.off.meet)S.off.meet.done=1,S.off.full=1; render() }); await p.waitForTimeout(600);
  const off=await p.evaluate(()=>({open:!!S.off, len:U.roster[S.myTeam].length, txt:document.body.innerText.slice(0,4000)}));
  ok(off.open&&off.len===15,'the summer screens open on fifteen');
  await p.evaluate(()=>{ for(let c=0;c<8&&S.off;c++){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() } render() }); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!S.off&&U.roster[S.myTeam].length===15&&U.roster[S.myTeam].every(Boolean)),'and the summer ends with fifteen');
  ok(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,2).join(' | '):''));
  await b.close(); console.log(bad?`MISMATCH ${bad} failed`:'MATCH fifteen plays in a browser') })();
