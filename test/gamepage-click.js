/* Round 136 (Ian's UI list): a played game in Scores opens its page by a click, a tap or the keyboard (the card is
   the button; "Game page", not "Box score and game page"); the page's "Watch game highlights" starts the big moments
   (key moments) whatever the highlights setting, without changing it; your own game can be watched from the week's
   round-up; an odd week's empty slot in the scores grid is the games' colour. In a real browser.
     node test/gamepage-click.js [file-prefix]          last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIR=process.env.DIST||path.join(__dirname,'..','dist');
const GAMES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
  ['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
const only=process.argv[2]; let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
async function played(b,f,team,phone){
  const p=await (await b.newContext(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1265,height:900}})).newPage(), errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(400);
  await p.evaluate(([t])=>{ newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='full'; render() },[team]);
  // two of your games played (sim), so the week's round-up and Scores hold played games
  await p.evaluate(()=>{ let n=0; while(n++<40&&SEA.weeks.length<2){ doAdvance(); let g=0; while(live&&!live.done&&g++<6000){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } if(live&&live.done&&typeof finishLive==='function')finishLive() } view='scores'; scoreWk=null; gameSel=null; render() });
  await p.waitForTimeout(250); return {p,errs} }
(async()=>{ const b=await chromium.launch();
  for(const [f,team] of GAMES.filter(g=>!only||g[0].startsWith(only))){
    { const {p,errs}=await played(b,f,team);
      const n=await p.evaluate(()=>document.querySelectorAll('article.game[data-gamepage]').length);
      ok(n>0,`${f}: ${n} played games in Scores open their page`);
      ok(await p.evaluate(()=>!document.body.innerHTML.includes('Box score and game page')),`${f}: no "Box score and game page" anywhere on Scores`);
      await p.click('article.game[data-gamepage] .gbody .side'); await p.waitForTimeout(200);
      ok(await p.evaluate(()=>!!gameSel&&!!document.querySelector('.gpage')),`${f}: a click on a game opens its page`);
      const w=await p.evaluate(()=>{ const x=document.querySelector('[data-gpwatch]'); if(!x)return null; const t=x.textContent; x.click(); return {t,watch:!!watch,mode:typeof hlMode==='function'?hlMode():null,set:S.highlights} });
      ok(w&&/Watch game highlights/i.test(w.t)&&w.watch&&w.mode==='key'&&w.set==='full',`${f}: "Watch game highlights" plays the key moments (${w?w.t+', mode '+w.mode+', setting still '+w.set:'no button'})`);
      // keyboard
      await p.evaluate(()=>{ if(watch&&typeof stopWatch==='function')stopWatch(false); watch=null; gameSel=null; view='scores'; render() }); await p.waitForTimeout(150);
      await p.focus('article.game[data-gamepage]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
      ok(await p.evaluate(()=>!!gameSel&&!!document.querySelector('.gpage')),`${f}: Enter on a focused game opens its page`);
      // your own game in the week's round-up
      await p.evaluate(()=>{ gameSel=null; view='scores'; scoreWk=null; render() }); await p.waitForTimeout(150);
      const mine=await p.evaluate(()=>{ const W=SEA.weeks[SEA.weeks.length-1], g=W.games.find(x=>x.home===S.myTeam||x.away===S.myTeam); if(!g)return {none:1};
        const bs=[...document.querySelectorAll('[data-watchg]')].filter(x=>{ const k=WATCHG[x.dataset.watchg]; return k&&k[0]===g });
        if(!bs.length)return {n:0}; bs[0].click(); return {n:bs.length,watch:!!watch,mineG:!!(watch&&watch.g&&(watch.g.home===S.myTeam||watch.g.away===S.myTeam))} });
      ok(mine.none||(mine.n>0&&mine.watch),`${f}: your own game can be watched from the week's page (${JSON.stringify(mine)})`);
      // the empty slot
      const slot=await p.evaluate(()=>{ watch=null; gameSel=null; view='scores'; render(); const G=[...document.querySelectorAll('.gamegrid')].find(x=>x.querySelectorAll('article').length%2===1); if(!G)return null;
        return {after:getComputedStyle(G,'::after').backgroundColor, game:getComputedStyle(G.querySelector('.game')).backgroundColor} });
      ok(!slot||slot.after===slot.game,`${f}: an odd grid's empty slot is the games' colour (${slot?slot.after+' / '+slot.game:'no odd grid this week'})`);
      if(errs.length){ bad++; console.log('  page errors: '+errs.slice(0,2).join(' | ')) } await p.close() }
    { const {p}=await played(b,f,team,true);
      const r=await p.evaluate(()=>{ const a=document.querySelector('article.game[data-gamepage]'); if(!a)return null; a.scrollIntoView({block:'center'}); const x=a.querySelector('.side').getBoundingClientRect(); return {x:x.x+x.width/2,y:x.y+x.height/2} });
      if(r){ await p.waitForTimeout(150); await p.touchscreen.tap(r.x,r.y); await p.waitForTimeout(250) }
      ok(r&&await p.evaluate(()=>!!gameSel&&!!document.querySelector('.gpage')),`${f}: a tap on a phone opens a game's page`); await p.close() } }
  await b.close(); console.log(bad?`MISMATCH ${bad}`:'MATCH a game opens its page however you press it'); process.exit(bad?1:0) })();
