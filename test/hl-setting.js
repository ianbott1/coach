/* Grokbot's goal 3, reproduced: Highlights set to Full, then a watch of YOUR OWN game.
   Round 137 states the principle at src/core/99_app.js:4310-4313 ("Your own setting is kept where
   it is already a shorter one. Your own game is untouched: you chose its level") and the
   Scores/digest button honours it with `if(!x[2])`. The game page's own Watch button at :4544
   applies the clamp unconditionally, through an allow-list ["goals","key","all"] that omits both
   "full" and "off". So a player on Full presses Watch on their own game and the playback runs at
   Key moments: `S.highlights` is untouched, which is why a headless state probe says it held, and
   `hlMode()` returns "key" because it prefers `watch.hlm`.
   Only the three sports with an ambient full match offer Full (football, basketball, baseball).
   The preference is set by clicking the real Settings control, not by assigning S.
     node test/hl-setting.js [distDir]      last line: MATCH or MISMATCH                        */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'..','dist'));
let bad=0,checks=0,ran=0; const ok=(c,m)=>{checks++; if(!c){bad++; console.log('  FAIL '+m)}};
(async()=>{
  const b=await chromium.launch();
  for(const f of ['football-coach-pro.html','basketball-coach-pro.html','baseball-coach-pro.html']){
    const ctx=await b.newContext({viewport:{width:1280,height:900}});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(700);
    await p.click('#qstart'); await p.waitForTimeout(900);
    // Full, set the way a player sets it: find the tab that draws the Highlights control and click it
    const set=await p.evaluate(()=>{
      const hb=document.getElementById('hlp');           // the real Settings control
      if(!hb)return {no:'no Settings button (#hlp) on the career screen'};
      hb.click();
      const btn=document.querySelector('[data-hl="full"]');
      if(!btn)return {no:'Settings drew no Full option ([data-hl="full"])'};
      btn.click(); return {stored:S.highlights} });
    // a case that cannot be reached FAILS: "MATCH 0 checks" is a vacuous pass (CLAUDE.md)
    if(set.no){ ok(false,`${f}: ${set.no}`); await ctx.close(); continue }
    ran++;
    await p.waitForTimeout(250);
    const before=await p.evaluate(()=>({stored:S.highlights,mode:hlMode(),
      pressed:[...document.querySelectorAll('[data-hl]')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.hl).join(',')}));
    ok(before.stored==='full',`${f}: clicking Full in Settings stored "${before.stored}"`);
    ok(before.mode==='full',`${f}: Full did not take before any watch (hlMode=${before.mode})`);
    ok(before.pressed==='full',`${f}: Settings shows "${before.pressed}" pressed, not Full`);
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
    if(opened.no){ ok(false,`${f}: ${opened.no}`); await ctx.close(); continue }
    await p.waitForTimeout(400);
    const w=await p.$('[data-gpwatch]');
    ok(!!w,`${f}: my own game's page drew no Watch button`);
    if(w){
      await w.click(); await p.waitForTimeout(500);
      const r=await p.evaluate(()=>({stored:S.highlights, mode:hlMode(),
        watchHlm:(typeof watch!=='undefined'&&watch)?watch.hlm:null,
        other:(typeof watch!=='undefined'&&watch)?!!watch.other:null}));
      ok(r.other===false,`${f}: the watch was not treated as my own game (other=${r.other}), so this case never ran`);
      ok(r.stored==='full',`${f}: the stored setting changed to "${r.stored}"`);
      ok(r.mode==='full',`${f}: set to Full, watched my own game, and the playback runs at "${r.mode}" (watch.hlm=${r.watchHlm})`);
    }
    ok(!errs.length,`${f}: page errors: ${errs[0]}`);
    await ctx.close();
  }
  await b.close();
  ok(ran===3,`only ${ran} of the 3 sports that offer Full were reached`);
  console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks over ${ran} sports: Highlights=Full survives a watch of your own game`);
  process.exit(bad?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
