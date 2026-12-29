/* Grokbot's first game-breaker, round 20: "College basketball traps you on the offseason recruit page. BACK, the
   TEAM and SCORES tabs and Escape all did nothing. Browser Back dropped to the title screen, and the Slot 1 card
   then opened the new-career intro instead of resuming. A player would lose their offseason or their career."

   Two separate claims, and they need separate checks.
   (a) THE TABS ARE ABSENT BY DESIGN. 99_app.js draws the tab bar as `${inOff?"":...}`, so in the offseason there is
       no tab bar at all; clicking where it used to be does nothing because nothing is there. That is not a bug on
       its own, so this test does not assert tabs exist. It asserts the offseason offers SOME way onward.
   (b) THE CAREER MUST SURVIVE LEAVING THE PAGE. This is the half that loses a career, and it is what the last
       group measures: reach the offseason, reload the page as the title screen, and the slot card must RESUME the
       career rather than offer a new one.

   node test/bb-offseason-exit.js [distDir]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'..','dist'));
let bad=0; const G={}; const ok=(g,c,m)=>{ G[g]=(G[g]||0)+1; if(!c){ bad++; console.log('  FAIL ['+g+'] '+m) } };
const PAGES=['basketball-coach.html','basketball-coach-pro.html'];
(async()=>{
  const b=await chromium.launch();
  for(const f of PAGES){
    const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
    const url='file://'+path.resolve(DIST,f);
    await p.goto(url); await p.waitForTimeout(600);
    await p.click('#qstart'); await p.waitForTimeout(900);

    /* walk to the offseason with the game's own advance, then measure the real screen */
    const got=await p.evaluate(()=>{
      /* the offseason is S.off (99_app.js: `const inOff=!!S.off`), opened by openOffseason() once the season is
         done; doAdvance alone stops at phase "done" and stays there, which is what the first run of this test
         measured. So: advance to done with the game's own advance, then open the offseason with the game's own
         opener, and only then look at the screen. */
      let n=0;
      const isOff=()=>typeof S!=="undefined"&&S&&!!S.off;
      while(n++<800){
        try{ doAdvance() }catch(e){ return {err:String(e.message||e), n:n} }
        if(isOff())return {off:true,n:n,how:'advance',phase:SEA?SEA.phase:null};
        if(typeof SEA!=="undefined"&&SEA&&SEA.phase==='done')break;
      }
      /* a live game outranks everything in the render chain, and the first run of this test forced the offseason
         open with a match still on screen: #view did not exist and the pane read "TIP-OFF Southern Miss 0
         Pittsburgh". So finish or drop the live game first, and say so if it cannot be dropped. */
      try{ if(typeof live!=="undefined"&&live&&!live.done){
        let t=0; while(typeof live!=="undefined"&&live&&!live.done&&t++<6000){
          if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } } }catch(e){}
      try{ if(typeof live!=="undefined")live=null }catch(e){}
      try{ if(typeof gameSel!=="undefined")gameSel=null; if(typeof playerSel!=="undefined")playerSel=null;
        if(typeof tacticsOpen!=="undefined")tacticsOpen=null; if(typeof flash!=="undefined")flash=null }catch(e){}
      if(typeof openOffseason==="function"){
        try{ openOffseason() }catch(e){ return {err:'openOffseason threw: '+String(e.message||e), n:n} }
        if(isOff()&&S.off.meet)S.off.meet.done=1,S.off.full=1;   /* past the summer's three meetings (core 94_meetings), as the skip does */
        if(isOff())return {off:true,n:n,how:'openOffseason',phase:SEA?SEA.phase:null};
        return {off:false,n:n,how:'openOffseason ran but S.off is still null',phase:SEA?SEA.phase:null};
      }
      return {off:false,n:n,how:'openOffseason is not reachable',phase:(typeof SEA!=="undefined"&&SEA)?SEA.phase:null};
    });
    ok('reaches the offseason', got.off===true, `${f}: never reached the offseason in ${got.n} advances (phase ${got.phase}, ${got.how||''}${got.err?', '+got.err:''})`);
    if(!got.off){ await ctx.close(); continue }
    await p.evaluate(()=>{ try{ render() }catch(e){} }); await p.waitForTimeout(400);

    /* (a) is there any way onward at all? */
    const nav=await p.evaluate(()=>{
      /* 0 chars is ambiguous between an empty pane and NO pane, so say which. */
      const m=document.getElementById('view'); const t=document.querySelector('.tabs');
      const app=document.getElementById('app');
      const btns=[...document.querySelectorAll('#view button, .actionbar button, #adv, #adv2')]
        .map(b=>({id:b.id||'',txt:(b.innerText||'').trim().slice(0,24),dis:!!b.disabled}))
        .filter(b=>b.txt||b.id);
      return {tabBar:!!t, viewExists:!!m, main:m?m.innerHTML.length:0,
        appLen:app?app.innerHTML.length:0,
        appText:(app?app.innerText||'':'').replace(/\s+/g,' ').trim().slice(0,160),
        allBtns:[...document.querySelectorAll('button')].length,
        btns:btns.slice(0,30)};
    });
    ok('the offseason screen is the one on top', nav.viewExists,
       `${f}: #view does not exist, so something outranks the offseason in the render chain. Screen reads: "${nav.appText}"`);
    ok('the offseason screen draws', nav.main>400,
       `${f}: main pane ${nav.main} chars (#view ${nav.viewExists?'exists':'DOES NOT EXIST'}, #app ${nav.appLen} chars, ${nav.allBtns} buttons on the page). Screen reads: "${nav.appText}"`);
    const live=nav.btns.filter(b=>!b.dis);
    ok('the offseason offers a way onward', live.length>0,
       `${f}: no enabled button in #view or the action bar (tab bar ${nav.tabBar?'present':'absent, which is by design'}, ${nav.allBtns} buttons on the page)`);

    /* (b) THE CAREER MUST SURVIVE LEAVING THE PAGE: the half that loses a career */
    const before=await p.evaluate(()=>({year:(typeof U!=="undefined"&&U)?U.year:null,
      team:(typeof S!=="undefined"&&S)?S.myTeam:null}));
    await p.goto(url); await p.waitForTimeout(900);
    const slot=await p.$('[data-slot]');
    ok('the title screen offers the slot', !!slot, `${f}: no slot card after leaving the offseason`);
    if(slot){
      const label=(await slot.innerText()||'').trim().replace(/\s+/g,' ').slice(0,60);
      await slot.click(); await p.waitForTimeout(900);
      const after=await p.evaluate(()=>({
        newCareer: !!document.querySelector('#cgo, .pick'),
        inCareer: !!document.getElementById('rst'),
        year:(typeof U!=="undefined"&&U)?U.year:null,
        team:(typeof S!=="undefined"&&S)?S.myTeam:null }));
      ok('the slot RESUMES the career', after.inCareer && !after.newCareer,
         `${f}: the slot card opened the NEW-CAREER intro instead of resuming (slot read "${label}")`);
      ok('it resumes the SAME career', after.team===before.team,
         `${f}: resumed a different club (${before.team} -> ${after.team})`);
    }
    ok('no page errors', errs.length===0, `${f}: page errors: ${errs[0]}`);
    await ctx.close();
  }
  await b.close();
  Object.keys(G).sort().forEach(g=>console.log('  '+String(G[g]).padStart(2)+'  '+g));
  const empty=Object.keys(G).filter(g=>!G[g]);
  if(empty.length){ console.log('  FAIL empty groups: '+empty.join(', ')); bad++ }
  if(!Object.keys(G).length){ console.log('  FAIL nothing was checked'); bad++ }
  console.log(bad?'MISMATCH':'MATCH the offseason can be left and the career resumes');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL threw: '+e.message); console.log('MISMATCH'); process.exit(1) });
