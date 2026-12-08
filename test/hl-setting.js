/* Grokbot's goal 3, reproduced: a Highlights setting the game page's own Watch button threw away.
   Round 137 states the principle at src/core/99_app.js:4310-4313 ("Your own setting is kept where
   it is already a shorter one. Your own game is untouched: you chose its level") and the
   Scores/digest button honours it with `if(!x[2])`. The game page's own Watch button at :4544
   applied the clamp unconditionally, through an allow-list ["goals","key","all"] that omits both
   "full" and "off". So a player on Full pressed Watch on their own game and the playback ran at
   Key moments: `S.highlights` is untouched, which is why a headless state probe said it held, and
   `hlMode()` returned "key" because it prefers `watch.hlm`. Round 139 moved the clamp inside the
   another-club test, which releases "off" as well as "full" by construction, so both are checked
   here. Another club's game is still clamped, in test/gamepage-click.js.
   Full: only the three sports with an ambient full match offer it (football, basketball, baseball).
   Off: all seven offer it, and the replay then runs as a text replay whose own Watch control
   (`data-whl`) still offers the three visual levels, which this test requires, because a replay
   with no way back up would be a worse bug than the one being fixed.
   The preference is set by clicking the real Settings control, not by assigning S.
     node test/hl-setting.js [distDir]      last line: MATCH or MISMATCH                        */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'..','dist'));
const FULL=['football-coach-pro.html','basketball-coach-pro.html','baseball-coach-pro.html'];
const ALL=['football-coach.html','football-coach-pro.html','basketball-coach.html','basketball-coach-pro.html',
  'hockey-coach-pro.html','soccer-coach.html','baseball-coach-pro.html'];
let bad=0,checks=0; const ran={full:0,off:0};
const ok=(c,m)=>{checks++; if(!c){bad++; console.log('  FAIL '+m)}};
async function one(b,f,pref){
  const ctx=await b.newContext({viewport:{width:1280,height:900}});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
  try{
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(700);
    await p.click('#qstart'); await p.waitForTimeout(900);
    // the preference, set the way a player sets it: the real Settings control, then its own button
    const set=await p.evaluate((k)=>{
      const hb=document.getElementById('hlp');           // the real Settings control
      if(!hb)return {no:'no Settings button (#hlp) on the career screen'};
      hb.click();
      const btn=document.querySelector(`[data-hl="${k}"]`);
      if(!btn)return {no:`Settings drew no ${k} option ([data-hl="${k}"])`};
      btn.click(); return {stored:S.highlights} },pref);
    // a case that cannot be reached FAILS: "MATCH 0 checks" is a vacuous pass (CLAUDE.md)
    if(set.no){ ok(false,`${f} (${pref}): ${set.no}`); return }
    ran[pref]++;
    await p.waitForTimeout(250);
    const before=await p.evaluate(()=>({stored:S.highlights,mode:hlMode(),
      pressed:[...document.querySelectorAll('[data-hl]')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.hl).join(',')}));
    ok(before.stored===pref,`${f} (${pref}): clicking it in Settings stored "${before.stored}"`);
    ok(before.mode===pref,`${f} (${pref}): it did not take before any watch (hlMode=${before.mode})`);
    ok(before.pressed===pref,`${f} (${pref}): Settings shows "${before.pressed}" pressed`);
    // two games played, so there is one of mine to watch
    await p.evaluate(()=>{ const c=document.getElementById('hclose'); if(c)c.click(); });
    await p.waitForTimeout(250);
    for(let i=0;i<2;i++){
      await p.evaluate(()=>{ try{doAdvance()}catch(e){} }); await p.waitForTimeout(300);
      await p.evaluate(()=>{ let n=0; while(typeof live!=='undefined'&&live&&!live.done&&n++<6000){
        if(live.ask)answerLive(impactDefault(live.ask.dp)); else liveTick() } }); await p.waitForTimeout(400); }
    await p.evaluate(()=>{ reveal=null; flash=null; gameSel=null; playerSel=null; render() }); await p.waitForTimeout(300);
    // my own game's card, then its Watch button: both real clicks
    const opened=await p.evaluate(()=>{
      const mine=[...document.querySelectorAll('[data-gamepage]')]
        .filter(x=>(x.dataset.gamepage||'').split('|').slice(1,3).includes(S.myTeam));
      if(!mine.length)return {no:`no card of mine among ${document.querySelectorAll('[data-gamepage]').length}`};
      mine[mine.length-1].click(); return {ok:1} });
    if(opened.no){ ok(false,`${f} (${pref}): ${opened.no}`); return }
    await p.waitForTimeout(400);
    const w=await p.$('[data-gpwatch]');
    ok(!!w,`${f} (${pref}): my own game's page drew no Watch button`);
    if(w){
      await w.click(); await p.waitForTimeout(600);
      const r=await p.evaluate(()=>({stored:S.highlights, mode:hlMode(),
        watchHlm:(typeof watch!=='undefined'&&watch)?watch.hlm:null,
        other:(typeof watch!=='undefined'&&watch)?!!watch.other:null,
        whl:[...document.querySelectorAll('[data-whl]')].map(x=>x.dataset.whl+(x.getAttribute('aria-pressed')==='true'?'*':'')).join(',')}));
      ok(r.other===false,`${f} (${pref}): the watch was not treated as my own game (other=${r.other}), so this case never ran`);
      ok(r.stored===pref,`${f} (${pref}): the stored setting changed to "${r.stored}"`);
      ok(r.mode===pref,`${f} (${pref}): set to ${pref}, watched my own game, and the playback runs at "${r.mode}" (watch.hlm=${r.watchHlm})`);
      if(pref==='off')   // the way back up, from inside the replay
        ok(/goals/.test(r.whl)&&/key/.test(r.whl)&&/off\*/.test(r.whl),`${f} (off): the replay's own Watch control reads "${r.whl}"`);
    }
    ok(!errs.length,`${f} (${pref}): page errors: ${errs[0]}`);
  } finally { await ctx.close() }
}
(async()=>{
  const b=await chromium.launch();
  for(const f of FULL) await one(b,f,'full');
  for(const f of ALL) await one(b,f,'off');
  await b.close();
  ok(ran.full===3,`only ${ran.full} of the 3 sports that offer Full were reached`);
  ok(ran.off===7,`only ${ran.off} of the 7 sports were reached for Off`);
  console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks, Full over ${ran.full} sports and Off over ${ran.off}: your own Highlights setting survives a watch of your own game`);
  process.exit(bad?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
