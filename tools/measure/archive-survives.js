/* round 172: what survives a rollover, measured. Grokbot's item 3 is "every past game page, with the rewatch
   scrubber, reachable after rollover", and he reports college football and soccer lost 2026 entirely.
     node tools/measure/archive-survives.js [page] [team]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'football-coach.html', team=process.argv[3]||'Alabama';
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   const out={};
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   let g=0; while(SEA.phase!=='done'&&g++<500){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   if(SEA.phase!=='done')return {err:'season 1 not done'};
   out.y1=SEA.year;
   // season 1, before any rollover
   out.before={ gamePageLinks:document.querySelectorAll('[data-gamepage]').length,
                watchBtns:document.querySelectorAll('[data-watchg]').length,
                playedKeys:Object.keys(S.played||{}).length,
                planKeys:Object.keys(S.plans||{}).length,
                rp:(SEA._rp&&SEA._rp.size)||0 };
   // roll the summer
   openOffseason(); render();
   try{ if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam }catch(e){}
   let blk=null; try{ blk=LEAGUE.ui.offseasonBlock() }catch(e){ blk='threw '+e.message }
   out.block=blk;
   try{ commitOffseason() }catch(e){ return Object.assign(out,{err:'commit '+e.message}) }
   render();
   out.y2=SEA.year;
   if(out.y2===out.y1)return Object.assign(out,{err:'the summer did not commit'});
   // season 2 hub: what is left of season 1?
   out.after={ gamePageLinks:document.querySelectorAll('[data-gamepage]').length,
               watchBtns:document.querySelectorAll('[data-watchg]').length,
               playedKeys:Object.keys(S.played||{}).length,
               planKeys:Object.keys(S.plans||{}).length,
               rp:(SEA._rp&&SEA._rp.size)||0 };
   // is season 1 anywhere in the saved state at all?
   let blob=''; try{ blob=JSON.stringify(S) }catch(e){}
   out.y1InState=blob.indexOf('"'+out.y1+'"')>=0||blob.indexOf(':'+out.y1)>=0;
   out.histYears=(()=>{ try{ return (S.history||[]).map(h=>h.year).filter(Boolean) }catch(e){ return [] } })();
   return out; }, team);
 if(r.err){ console.log('  FAIL '+r.err+(r.block!==undefined?' (block '+JSON.stringify(r.block)+')':'')); console.log('MISMATCH'); await b.close(); return }
 console.log(`  season ${r.y1} then ${r.y2}; offseason block ${JSON.stringify(r.block)}`);
 const row=(k,o)=>console.log(`  ${k.padEnd(7)} game-page links ${String(o.gamePageLinks).padStart(4)}   watch buttons ${String(o.watchBtns).padStart(4)}   S.played keys ${String(o.playedKeys).padStart(3)}   S.plans keys ${String(o.planKeys).padStart(3)}   SEA._rp ${o.rp}`);
 row('before',r.before); row('after',r.after);
 console.log(`  season ${r.y1} still named in saved state: ${r.y1InState}; history years kept: [${r.histYears.join(', ')}]`);
 if(errs.length)console.log('  page error: '+errs[0]);
 console.log(r.after.watchBtns>0?'MATCH something of last season is still reachable':'MISMATCH last season has no game page or watch button on the season 2 hub');
 await b.close();
})();
