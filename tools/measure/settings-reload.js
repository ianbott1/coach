/* Round 142, the sharper half of Grokbot's "Highlights and speed do not stay where you put them". The first
   probe (settings-stick.js) set the values by assignment and never reloaded, and read 0 of 126 moved, which is
   exactly the shape of a case that was never constructed. This one does it the way a player does:
     - press the app's OWN control on the Settings screen (data-hl and data-speed), never an assignment;
     - read it back after a save and a real page reload, resuming the career from the slot card;
     - then play a game and read it again.
   A sport whose Settings screen offers no such control, or that never reaches a live game, FAILS rather than
   passing on nothing.
     node tools/measure/settings-reload.js            DIST=<dir>                                              */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const PAGES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
const WANT_HL='full', WANT_SP='slow';
(async()=>{ const b=await chromium.launch(); let bad=0, checks=0, empty=0;
 for(const [f,team] of PAGES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage(); const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; S.help=true; render() },team);   /* the Highlights and speed rows live in
      helpPanel(), behind the "?" button (S.help), not in a view: `view='settings'` drew the team page and the
      probe's own guard caught it, failing all seven rather than reporting a clean pass on a screen it never drew */
  await p.waitForTimeout(300);
  /* press the real controls, the way a thumb does */
  const pressed=await p.evaluate(h=>{ const out={hl:0,sp:0};
    const a=document.querySelector(`[data-hl="${h}"]`); if(a){ a.click(); out.hl=1 }
    const s=document.querySelector('[data-speed="slow"]'); if(s){ s.click(); out.sp=1 }
    return out }, WANT_HL);
  if(!pressed.hl||!pressed.sp){ empty++;
    console.log('  FAIL '+f+': the Settings screen offered no '+(!pressed.hl?'Highlights':'speed')+' control to press, so nothing was measured');
    await ctx.close(); continue }
  await p.evaluate(async()=>{ await save() }); await p.waitForTimeout(300);
  const set=await p.evaluate(()=>({h:S.highlights,s:S.watchSpeed}));
  await p.reload(); await p.waitForTimeout(900);
  const slot=await p.$$('[data-slot],[data-load],.slotcard'); if(slot.length){ await slot[0].click(); await p.waitForTimeout(1800) }
  const back=await p.evaluate(()=>({h:S&&S.highlights,s:S&&S.watchSpeed,team:S&&S.myTeam}));
  await p.evaluate(()=>{ if(S)S.help=false; render() }).catch(()=>{});
  /* and once a game has been played after the reload */
  let on=false;
  for(let k=0;k<25;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(200);
    if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
  let after={h:null,s:null};
  if(on){ for(let i=0;i<4000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1;
      if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
    await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==='function')finishLive(); render() });
    await p.waitForTimeout(150); after=await p.evaluate(()=>({h:S.highlights,s:S.watchSpeed})) }
  const rows=[['pressed',set],['after a reload',back],on?['after a game',after]:null].filter(Boolean);
  checks+=rows.length;
  const off=rows.filter(r=>r[1].h!==WANT_HL||r[1].s!==WANT_SP);
  bad+=off.length; if(!on)empty++;
  console.log((off.length||!on?'  FAIL ':'  ok   ')+f+': '+rows.map(r=>r[0]+' '+r[1].h+'/'+r[1].s).join(', ')+
    (on?'':'; never reached a live game after the reload')+(errs.length?'; page errors: '+errs.slice(0,2).join(' | '):''));
  await ctx.close();
 }
 await b.close();
 console.log((bad||empty?'MISMATCH ':'MATCH ')+bad+' of '+checks+' readings off '+WANT_HL+'/'+WANT_SP+(empty?', '+empty+' sports measured nothing':''));
 process.exit(bad||empty?1:0);
})();
