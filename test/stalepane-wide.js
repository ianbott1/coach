/* The stale pane in the layout Grokbot reported it in (round 137): his words are "the right-hand panel keeps the
   game 1 box score while the left side shows the new result", which is the wide layout, and the node test
   (test/stalepane.js) runs at 390px where there is one column. Here the real buttons are pressed in a real browser
   at 1280px: a game page is opened from Scores by clicking its own card, then the Play button in the side column is
   clicked, and the pane is read. The keyboard shortcuts are here too, because they are registered on `document` and
   the node harness has no key events: with a page open they set `view` and nothing moved, so "2" looked ignored
   (Grokbot: "first clicks are sometimes ignored").
     node test/stalepane-wide.js     last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const GAMES=['football-coach','basketball-coach-pro','soccer-coach'];
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(); let bad=0, checks=0;
  const ok=(c,m)=>{ checks++; console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  for(const f of GAMES){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(DIST,f+'.html')); await p.waitForTimeout(500);
    await p.click('#qstart'); await p.waitForTimeout(700);
    await p.evaluate(()=>{ S.guide=false; S.watchMode='never'; render() });
    ok(await p.$('#side')!==null,`${f}: the wide layout has its side column`);
    /* Wait for the app's own state, not a clock: a result arrives with reveal="half" and a timer re-renders it as
       the final card, and a wall-clock wait is not the wait you asked for under a tier's eight processes. */
    const adv=async()=>{ const bn=await p.$('#adv2')||await p.$('#adv'); await bn.click();
      await p.waitForFunction(()=>typeof reveal==='undefined'||reveal!=='half',null,{timeout:8000}).catch(()=>{});
      await p.waitForTimeout(300) };
    for(let i=0;i<3;i++)await adv();
    /* a game page, opened by clicking its own card on Scores */
    const toGame=async()=>{ await p.evaluate(()=>{ view='scores'; flash=null; render() }); await p.waitForTimeout(250);
      const c=await p.$('[data-gamepage]'); if(!c)return false; await c.click(); await p.waitForTimeout(300);
      return await p.$('[data-gameback]')!==null };
    ok(await toGame(),`${f}: a card on Scores opens the game page`);
    await adv();
    ok(await p.$('[data-gameback]')===null,`${f}: the game page is gone after the Play button`);
    /* and the result card in its place, where there was a game of yours to show: college football has bye weeks, so
       the card's absence is only a fault when the app's own heroGame() has a game. Asserting it flatly failed 1 run
       in 4 on a build that was right. */
    const hadGame=await p.evaluate(()=>!!(typeof heroGame==='function'&&heroGame()));
    ok(hadGame?await p.$('.hero')!==null:await p.$('[data-gameback]')===null,
       `${f}: ${hadGame?'the result card is on the page instead':'no game of yours at that step, so no card to show, and the game page still went'}`);
    /* a player page, opened by clicking a name. Looked for on the screen the result card leaves up, pro basketball
       drew none there, so the roster is where the name is clicked: every sport lists its men on it. */
    await p.evaluate(()=>{ view='team'; teamTab='roster'; render() }); await p.waitForTimeout(250);
    const nm=await p.$('[data-player]');
    if(nm){ await nm.click(); await p.waitForTimeout(300);
      ok(await p.$('[data-plback]')!==null,`${f}: a name opens the player page`);
      await adv();
      ok(await p.$('[data-plback]')===null,`${f}: the player page is gone after the Play button`); }
    else ok(false,`${f}: no name to open on the page`);
    /* a club name clicked on the game page: both clubs are links there, and the click calls openTeam, which set the
       Dynasty view behind a game page that kept the screen. This is the clicked half of "first clicks are sometimes
       ignored", and it is a real click here, not a call to the handler. */
    ok(await toGame(),`${f}: the game page opens again for the club link`);
    /* the link has to be one ON the game page, in #view, not one in the side column, or the check says nothing
       about the game page at all */
    const tl=await p.$('#view [data-team]');
    if(tl){ const club=await tl.evaluate(e=>e.dataset.team); await tl.click(); await p.waitForTimeout(400);
      ok(await p.$('[data-gameback]')===null&&await p.evaluate(()=>view)==='dyn',
         `${f}: the club link (${club}) on the game page reaches that club's page`); }
    else ok(false,`${f}: no club link in #view on the game page (${(await p.$$('#side [data-team]')).length} in the side column)`);
    /* the keyboard shortcuts, with a page open */
    ok(await toGame(),`${f}: the game page opens again for the keyboard check`);
    await p.keyboard.press('2'); await p.waitForTimeout(300);
    ok(await p.$('[data-gameback]')===null&&await p.evaluate(()=>view)==='scores',`${f}: "2" with a game page up reaches Scores`);
    ok(!errs.length,`${f}: no page errors ${errs.slice(0,2).join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(`${bad?'MISMATCH':'MATCH'} the pane follows the result in the wide layout: ${checks} checks, ${bad} failed`);
  process.exit(bad?1:0) })();
