/* Round 122 (engine 35, Ian Dec 1: "the assistant should be able to choose who comes off but the player can make
   additional substitutions. Maybe this is a setting"): soccer, who makes your changes.
   The team page offers the three (Assistant and me on top, Assistant until I make one, Only me); a choice before a game
   rides into that game's own moves. Then the same game is rebuilt from its own arguments and seed with different moves:
     - Assistant (the default): he makes his changes; one of yours at stretch 10 is extra, and he still changes after it
     - Until I make one: after yours at stretch 10, none of his (engine 34's rule)
     - Only me: no changes at all unless you make them
     - the same moves play the same game twice; on engine 34 a change of yours plays as "until" did
       node test/sc-cm.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(300);
  await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty('Southampton',7,'T'); S.title=false; S.guide=false; S.highlights='off'; render() });
  // the team page, before the first game
  const ui=await p.evaluate(()=>{ tacticsOpen=true; render(); const n=document.querySelectorAll('[data-tacm]').length; const me=document.querySelector('[data-tacm="me"]'); if(me)me.click();
    const pressed=(document.querySelector('[data-tacm="me"]')||{}).getAttribute?document.querySelector('[data-tacm="me"]').getAttribute('aria-pressed'):null; tacticsOpen=false; render(); return {n,mode:S.subMode,pressed,eng:ENGINE_V} });
  ok(ui.n===3&&ui.mode==='me'&&ui.pressed==='true',`the team page offers the three, and a tap sets it (${ui.n} buttons, setting ${ui.mode}, engine ${ui.eng})`);
  await p.evaluate(()=>{ for(let k=0;k<4&&!live;k++)doAdvance() }); await p.waitForTimeout(200);
  const pref=await p.evaluate(()=>{ if(!live)return null; const sd=live.userIsHome?'home':'away'; return live.pm.filter(x=>x[1]===sd&&String(x[2]).indexOf('act:cm:')===0).map(x=>x[0]+':'+x[2]) });
  ok(pref&&pref.length===1&&pref[0]==='0:act:cm:me',`the choice rides into the game's own moves from the first stretch (${JSON.stringify(pref)})`);
  const R=await p.evaluate(()=>{ const sd=live.userIsHome?'home':'away', seed=liveSeed(live.step), A=live.args;
    const run=(pm,ev)=>{ const was=ENGINE_V; if(ev)ENGINE_V=ev; try{ const e=makeLiveGame(new RNG(seed),A[0],A[1],A[2],A[3],A[4],A[5],A[6],pm.map(x=>x.slice())); let g=0,r;
        while(g++<4000){ r=e.next(); if(r.done)break; if(r.ask)e.reply(impactDefault(r.ask)) }
        const X=e.S[sd]; return {subs:X.subs, log:(X.slog||[]).map(x=>x[0]+'/'+x[1]).join(' '), after:(X.slog||[]).filter(x=>x[0]>10).length, before:(X.slog||[]).filter(x=>x[0]<10).length, sc:r.h+'-'+r.a} } finally { ENGINE_V=was } };
    // a change of yours at stretch 10, on whichever line has a man to bring on then
    const mine=u=>[[10,sd,'act:s'+u]];
    let u0=null; for(const u of [3,2,4,5,1]){ const t=run(mine(u)); if(t.log.split(' ').some(x=>x.startsWith('10/'))){ u0=u; break } }
    const cm=k=>[[0,sd,'act:cm:'+k]];
    return { u0, none:run([]), me:run(cm('me')), asst:run(mine(u0)), asst2:run(mine(u0)), until:run(cm('until').concat(mine(u0))), meMine:run(cm('me').concat(mine(u0))), old:run(mine(u0),34), oldNone:run([],34), noneAsst:run(cm('asst')), until41:run(cm('until').concat(mine(u0)),41), none41:run([],41) } });   /* round 129: engine 42 plays other dice (the chains), so engine 34 is checked against 41's */
  console.log('  '+JSON.stringify(R));
  ok(R.u0!=null,`a change of yours can be made at stretch 10 (line ${R.u0})`);
  ok(R.none.subs>0&&R.none.subs===R.noneAsst.subs&&R.none.log===R.noneAsst.log,`Assistant (the default): he makes his changes when you make none (${R.none.subs}: ${R.none.log}); naming it plays the same`);
  ok(R.asst.after>0&&R.asst.subs>R.until.subs,`Assistant: yours at 10 is extra and he still changes after it (${R.asst.subs} changes, ${R.asst.after} after stretch 10: ${R.asst.log})`);
  ok(R.until.after===0&&R.until.log.split(' ').some(x=>x.startsWith('10/')),`Until I make one: after yours at 10, none of his (${R.until.subs}: ${R.until.log})`);
  ok(R.me.subs===0&&R.meMine.subs===1,`Only me: no changes unless you make them (${R.me.subs} with none of yours, ${R.meMine.subs} with one: ${R.meMine.log})`);
  ok(R.asst.log===R.asst2.log&&R.asst.sc===R.asst2.sc,`the same moves play the same game twice (${R.asst.sc}, ${R.asst2.sc})`);
  ok(R.old.log===R.until41.log&&R.old.sc===R.until41.sc&&R.oldNone.log===R.none41.log,`engine 34: a change of yours plays as before (the bench is yours after it: ${R.old.log}; ${R.old.sc} against engine 41's ${R.until41.sc})`);
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await b.close(); console.log(bad?`MISMATCH ${bad} failed`:'MATCH who makes your changes: the assistant, the assistant until yours, or only you'); process.exit(bad?1:0) })();
