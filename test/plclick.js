/* round 137: a real tap on a name, in a real browser. node only proves the page renders; this proves the link is
   bound on the offseason screen (the binder lives in render0, which draws every screen), that Back comes home, and
   that a name inside a row with its own button does not fire that button: the plink handler stops the event, and a
   draft row's Add is the control that would otherwise take the tap.
     node test/plclick.js [dist]   last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],
  ['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
  ['hockey-coach-pro.html','Toronto'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];   /* round 172: five of seven games had never had a name tapped in a
     real browser. Grokbot taps all seven, and scored hockey 1 of 10, so the coverage gap was the blind spot. */
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){
  const pg=await b.newPage({viewport:{width:1100,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(300);
  const set=await pg.evaluate(async(t)=>{ try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
    S.title=false; S.guide=false; S.highlights='none'; render();
    let g=0; while(SEA.phase!=='done'&&g++<400){ doAdvance(); let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
    if(SEA.phase!=='done')return {err:'season not done'};
    openOffseason(); for(let k=0;k<60&&typeof signingOn==='function'&&signingOn();k++)signingPlay(); if(S.off&&S.off.meet)S.off.meet.done=1,S.off.full=1; /* a pro farewell lies over it */ render();
    return {links:document.querySelectorAll('[data-player]').length,board:JSON.stringify((S.off&&S.off.picks&&S.off.picks.board)||null)} },team);
  if(set.err){ ok(false,`${f}: ${set.err}`); await pg.close(); continue }
  ok(set.links>0,`${f}: ${set.links} names on the offseason screen are links`);
  // a plain name: tap it, read the page, come back
  const one=pg.locator('[data-player]').first();
  const name=await one.evaluate(e=>e.dataset.player.split('|').slice(1).join('|'));
  const tap0=Date.now();
  await one.click();
  /* read the main view, not the whole app: app starts with the header and the tabs, so a short slice of it never
     reaches the page the tap opened */
  const after=await pg.evaluate(()=>({sel:typeof playerSel!=='undefined'&&playerSel?playerSel.name:null,txt:(document.getElementById('view')||document.getElementById('app')).innerText.slice(0,600)}));
  ok(after.sel===name,`${f}: tapping ${name} opened his page (playerSel ${after.sel})`);
  /* round 172: Grokbot's bar is that a name opens within 3 seconds. He reported taps of 20 to 75 seconds late in a
     hockey session, so slowness is a failure mode of its own, not a flaky click. Measured from the tap to the state
     read, so it includes the render. */
  const tapMs=Date.now()-tap0;
  ok(tapMs<3000,`${f}: the tap opened his page in ${tapMs} ms (bar 3000)`);
  /* case-insensitively: innerText is the rendered text, and the page's h2 is upper-cased by CSS text-transform,
     so "Nico Nixon" reads back as "NICO NIXON". innerHTML would not show that; innerText does. */
  ok(after.txt.toLowerCase().indexOf(name.toLowerCase())>=0,`${f}: his name is on the page he opened ("${after.txt.replace(/\n/g,' / ').slice(0,60)}")`);
  const back=await pg.locator('[data-plback]').count();
  ok(back>0,`${f}: the page he opened has a Back button`);
  if(back){ await pg.locator('[data-plback]').first().click();
    const home=await pg.evaluate(()=>({sel:typeof playerSel!=='undefined'?playerSel:null,links:document.querySelectorAll('[data-player]').length}));
    ok(home.sel===null&&home.links>0,`${f}: Back came home to the offseason, ${home.links} links still there`) }
  // a name inside a row that has its own control: the tap must open the page and leave the control alone
  const inRow=await pg.evaluate(()=>{ const sp=[...document.querySelectorAll('[data-player]')].find(x=>x.closest('.drow')&&x.closest('.drow').querySelector('[data-bdadd],[data-rbadd],[data-fatadd],[data-pxoff]'));
    return sp?{key:sp.dataset.player,ctl:sp.closest('.drow').querySelector('[data-bdadd],[data-rbadd],[data-fatadd],[data-pxoff]').outerHTML.slice(0,60)}:null });
  if(!inRow)console.log(`  --   ${f}: no name sits in a row with its own control here`);
  else{ await pg.locator(`[data-player="${inRow.key.replace(/"/g,'\\"')}"]`).first().click();
    const r=await pg.evaluate(()=>({sel:typeof playerSel!=='undefined'&&playerSel?playerSel.name:null,board:JSON.stringify((S.off&&S.off.picks&&S.off.picks.board)||null)}));
    ok(r.sel===inRow.key.split('|').slice(1).join('|'),`${f}: a name beside its own control opened his page (${inRow.ctl.slice(0,34)}...)`);
    ok(r.board===set.board,`${f}: that tap changed nothing: the board is as it was`) }
  ok(!errs.length,`${f}: no page error${errs.length?': '+errs[0]:''}`);
  await pg.close() }
 await b.close(); console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH a tap on a name opens his page, and leaves the row alone');
 process.exit(bad?1:0) })();
