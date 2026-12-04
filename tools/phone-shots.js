/* The phone check (round 136, Ian): every game at 390px, Playwright's iPhone emulation, four screens each (the title,
   the team page, a live match and a box score), written to a folder for review before a release. Reports any page
   error it sees. The shots are what the phone shows (the viewport, not the whole page: the action bar is fixed, and a
   full-page shot draws it mid-page and hides anything it covers). Not a verdict test: the shots are read by eye.
     node tools/phone-shots.js [file-prefix]      DIST=<dir> (default dist/site), OUT=<dir> (default dist/phone)
   last line: SHOTS <n> in <dir>, or MISSING when a screen never came up */
const {chromium,devices}=require('playwright'), path=require('path'), fs=require('fs');
/* resolved, not taken as given: a relative DIST made file:// an invalid URL and the run died on the first page with
   the shots from a previous run still sitting in OUT, which reads as a pass (round 136) */
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist','site'));
const OUT=path.resolve(process.env.OUT||path.join(__dirname,'..','dist','phone'));
const GAMES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
const only=process.argv[2]; let shots=0, missing=0;
const say=(ok,m)=>{ console.log((ok?'  ok   ':'  MISS ')+m); if(!ok)missing++ };
(async()=>{ fs.mkdirSync(OUT,{recursive:true}); const b=await chromium.launch();
 for(const [f,team] of GAMES.filter(g=>!only||g[0].startsWith(only))){
  const tag=f.replace('.html',''), errs=[];
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  const shot=async(name,what,again)=>{ const file=path.join(OUT,`${tag}-${name}.png`); await p.screenshot({path:file}); if(again)return; shots++; say(true,`${tag}: ${what} -> ${path.basename(file)}`) };
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(600);
  /* the title screen is what a tester opens on: no career, the guide unseen */
  if(await p.evaluate(()=>!!S.title))await shot('1-title','the title screen'); else say(false,`${tag}: no title screen`);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.waitForTimeout(400);
  if(await p.evaluate(()=>view==='team'))await shot('2-team','the team page'); else say(false,`${tag}: no team page`);
  /* a live match, stopped part-way through (answering the calls as they come; a game is about 30 steps at Fast) */
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done))break }
  /* shot early, then again later if the match is still on: baseball's game is over in 12 steps, football's takes 30 */
  let got=false;
  for(let i=0;i<11;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return 0 } liveTick(); return 0 }); if(d)break;
   await p.waitForTimeout(250);
   if((i===3||i===10)&&await p.evaluate(()=>!!live&&!live.done)){ await p.waitForTimeout(350); await shot('3-live','a live match part-way through',got); got=true } }
  if(!got)say(false,`${tag}: no live match to shoot`);
  for(let i=0;i<8000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
  await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==='function')finishLive(); render() }); await p.waitForTimeout(400);
  /* the box score: the result card's game-page link (round 121) */
  const link=await p.evaluate(()=>!!document.querySelector('.hero .gplink'));
  if(link){ await p.click('.hero .gplink'); await p.waitForTimeout(500);
   /* the box score itself on screen, clear of the sticky header (block:'center') */
   const box=await p.evaluate(()=>{ /* in order: a comma list would take whichever comes first in the page, the line score */
    const b=document.querySelector('.gpage .gpbox')||document.querySelector('.gpage .boxscore')||document.querySelector('.gpage table');
    if(b)b.scrollIntoView({block:'center'}); return !!b }); await p.waitForTimeout(400);
   if(!box)say(false,`${tag}: the game page has no box score table`);
   if(box)await shot('4-box','the box score') }
  else say(false,`${tag}: no game-page link on the result card`);
  if(errs.length){ say(false,`${tag}: page error: ${errs.slice(0,2).join(' | ')}`) }
  await ctx.close() }
 await b.close();
 console.log(missing?`MISSING ${missing}; SHOTS ${shots} in ${OUT}`:`SHOTS ${shots} in ${OUT}`); process.exit(missing?1:0) })();
