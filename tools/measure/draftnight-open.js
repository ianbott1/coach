/* round 172: does the draft night that SHIPS actually play like a night? Written because I nearly rebuilt it, and
   because offseason-survey.js missed it by asking only about takeovers right after the commit. This one clicks the
   button the game gives you and reports what the screen does.
     node tools/measure/draftnight-open.js [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'football-coach-pro.html', team=process.argv[3]||'Kansas City';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:1000}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const boot=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   let g=0; while(g++<700&&SEA.phase!=='done'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   if(SEA.phase!=='done')return {err:'season did not finish'};
   try{ openOffseason(); render() }catch(e){ return {err:'openOffseason '+e.message} }
   return {year:SEA.year}; }, team);
 if(boot.err){ console.log('    FAIL '+boot.err); await b.close(); return }
 const seen=async()=>await pg.evaluate(()=>({
   dnopen:document.querySelectorAll('[data-dnopen]').length,
   dnopenText:Array.from(document.querySelectorAll('[data-dnopen]')).map(x=>(x.innerText||'').trim()),
   head:(((document.getElementById('view')||document.getElementById('app')||document.body).innerText)||'').slice(0,200).replace(/\n/g,' / '),
   viewExists:!!document.getElementById('view') }));
 const before=await seen();
 console.log(`  ${page}  offseason of ${boot.year}`);
 console.log(`    the button exists            ${before.dnopen}  ${JSON.stringify(before.dnopenText)}`);
 if(!before.dnopen){ console.log('    nothing to click'); await b.close(); return }
 await pg.locator('[data-dnopen]').first().click(); await pg.waitForTimeout(250);
 const after=await pg.evaluate(()=>{
   const txt=(((document.getElementById('view')||document.getElementById('app')||document.body).innerText)||'');
   /* An anchor scroll changes neither innerText nor the view, so the first version of this tool could not tell a
      jump from a no-op. These three can: does the page hold the draft night's own headline, where is the scroll,
      and what does the game think is open. */
   return { dnHeadlineOnPage:/draft night/i.test(txt),
     scrollY:Math.round(window.scrollY||document.documentElement.scrollTop||0),
     offJumpCount:document.querySelectorAll('.offjump').length,
     isJumpLink:Array.from(document.querySelectorAll('[data-dnopen]')).some(x=>x.classList.contains('offjump')),
     dnOpenState:(typeof S!=='undefined'&&S&&S.dn!==undefined)?JSON.stringify(S.dn).slice(0,90):'(no S.dn)',
     draftSectionText:(()=>{ const i=txt.toUpperCase().indexOf('THE DRAFT'); return i<0?null:txt.slice(i,i+220).replace(/\n/g,' / ') })(),
     viewExists:!!document.getElementById('view'),
     head:txt.slice(0,260).replace(/\n/g,' / '),
     lines:txt.split('\n').map(x=>x.trim()).filter(Boolean).length,
     picksShown:(txt.match(/pick/gi)||[]).length,
     onTheClock:/on the clock/i.test(txt),
     lottery:/lotter/i.test(txt),
     controls:Array.from(document.querySelectorAll('button')).map(x=>(x.innerText||'').trim()).filter(Boolean).slice(0,12) };
 });
 console.log(`    after the click, #view       ${after.viewExists?'still there (a page)':'GONE (a takeover)'}`);
 console.log(`    it says "on the clock"       ${after.onTheClock}`);
 console.log(`    it mentions a lottery        ${after.lottery}`);
 console.log(`    the word "pick" appears      ${after.picksShown} times, over ${after.lines} lines`);
 console.log(`    its buttons                  ${JSON.stringify(after.controls)}`);
 console.log(`    the button is a jump link    ${after.isJumpLink}  (.offjump buttons on the page: ${after.offJumpCount})`);
 console.log(`    scrolled to                  y=${after.scrollY}`);
 console.log(`    "draft night" on the page    ${after.dnHeadlineOnPage}`);
 console.log(`    S.dn                         ${after.dnOpenState}`);
 console.log(`    the draft section reads      "${after.draftSectionText}"`);
 console.log(`    the screen begins            "${after.head}"`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
