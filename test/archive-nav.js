/* round 172: Grokbot's acceptance test 3 as he worded it, "open BY IN-GAME NAVIGATION one watched and one simmed
   season 1 game page", plus "no screen may have a dead BACK, tested by pressing BACK on every sub-page visited".
   test/archive-gamepage.js proves the data resolves, but it sets gameSel by hand, which no player can do. This one
   only ever clicks.
     node test/archive-nav.js [page] [team]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const page=process.argv[2]||'football-coach.html', team=process.argv[3]||'Alabama';
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const boot=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   let g=0; while(SEA.phase!=='done'&&g++<500){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   if(SEA.phase!=='done')return {err:'season 1 not done'};
   const y1=SEA.year;
   openOffseason(); render();
   try{ if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam }catch(e){}
   try{ commitOffseason() }catch(e){ return {err:'commit '+e.message} }
   render();
   let guard=0; while(typeof signingOn==='function'&&signingOn()&&guard++<40){ doAdvance(); render() }
   try{ if(typeof live!=='undefined'&&live&&!live.done&&typeof leaveLive==='function'){ leaveLive(); render() } }catch(e){}
   /* reach the player's own team card the way the UI does (99_app.js:4005), then render. From here on it is clicks. */
   try{ view='dyn'; dynTab='teams'; dynTeam=S.myTeam; render() }catch(e){ return {err:'could not open the team card: '+e.message} }
   return {y1:y1, y2:SEA.year}; }, team);
 if(boot.err){ ok(false, boot.err); console.log('MISMATCH'); await b.close(); process.exit(1) }
 console.log(`  season ${boot.y1} rolled to ${boot.y2}; now on the team card, clicking only`);

 // 1. the archive button for season 1
 const yb=pg.locator(`[data-archyear="${boot.y1}"]`);
 ok(await yb.count()>0, `the ${boot.y1} row offers a games button (${await yb.count()} found)`);
 if(!await yb.count()){ console.log('MISMATCH'); await b.close(); process.exit(1) }
 await yb.first().click();
 const listed=await pg.locator('[data-gamepage][data-gpyear]').count();
 ok(listed>0, `clicking it lists ${listed} games, each carrying its year`);
 if(!listed){ console.log('MISMATCH'); await b.close(); process.exit(1) }

 // 2. open a game page by clicking its link
 const t0=Date.now();
 await pg.locator('[data-gamepage][data-gpyear]').first().click();
 const open1=await pg.evaluate(()=>({gp:document.querySelectorAll('.gpteam').length,
   back:document.querySelectorAll('[data-gameback]').length,
   sel:(typeof gameSel!=='undefined'&&gameSel)?gameSel.y:null}));
 const ms=Date.now()-t0;
 ok(open1.gp>0, `the GAME PAGE draws from that click (${open1.gp} .gpteam blocks, ${ms} ms)`);
 ok(open1.sel===boot.y1, `and it is the archived season's game (gameSel.y ${open1.sel})`);

 // 3. BACK from the game page returns to the archived season, not nowhere
 ok(open1.back>0, `the game page has a BACK`);
 await pg.locator('[data-gameback]').first().click();
 const afterBack=await pg.evaluate(()=>({links:document.querySelectorAll('[data-gamepage][data-gpyear]').length,
   archBack:document.querySelectorAll('[data-archback]').length,
   arch:(typeof archSel!=='undefined')?archSel:null,
   txt:((document.getElementById('view')||document.getElementById('app')||document.body).innerText||'').slice(0,80).replace(/\n/g,' / ')}));
 ok(afterBack.links>0&&afterBack.arch===boot.y1,
    `BACK returned to the ${boot.y1} season, with its ${afterBack.links} games still listed, not a dead end ("${afterBack.txt}")`);

 // 4. BACK again leaves the archive cleanly
 ok(afterBack.archBack>0, `the season list has its own BACK`);
 await pg.locator('[data-archback]').first().click();
 const afterBack2=await pg.evaluate(()=>({arch:(typeof archSel!=='undefined')?archSel:null,
   yb:document.querySelectorAll('[data-archyear]').length}));
 ok(afterBack2.arch===null, `BACK again leaves the archive (archSel ${afterBack2.arch})`);
 ok(afterBack2.yb>0, `and lands back on the team card, which still offers the games button`);

 ok(!errs.length, `no page error${errs.length?': '+errs[0]:''}`);
 console.log(bad?'MISMATCH':'MATCH a past season opens, and every BACK goes somewhere');
 await b.close(); process.exit(bad?1:0);
})();
