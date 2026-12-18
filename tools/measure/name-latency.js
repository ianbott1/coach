/* round 172: Grokbot's hockey note said clicks took 20 to 75 seconds "late in the session", and every name test we
   have taps after ONE season, where it is 45 ms. This walks a career forward and times a name tap after each summer,
   so growth over a long session is measured instead of inferred.
     node tools/measure/name-latency.js [page] [seasons]            last line: MATCH or MISMATCH

   MEASURED, hockey, 20 summers (2026 to 2045), every tap opening, no page errors:
     101 124 152 221 151 113 143 143 224 176 143 123 142 147 134 165 151 145 155 169 ms
     state 1.22 MB at 2026, 1.87 at 2031, then a plateau near 2.15 MB to 2045.
   So the tap does NOT degrade with career length. An earlier run of this tool stopped at six summers and read
   101 to 267 ms as 2.6x growth tracking state size; over twenty points that is flat scatter, and the six-point
   reading was over-fitted noise. His 20-to-75-second taps do not reproduce on this build by this route. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'hockey-coach-pro.html', team=process.argv[3]||'Toronto';
const N=+(process.argv[4]||10); let stuck=false;
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const boot=await pg.evaluate((t)=>{ try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render(); return {ok:true} }, team);
 if(boot.err){ console.log('  FAIL '+boot.err); console.log('MISMATCH'); await b.close(); return }
 const rows=[];
 for(let yr=1; yr<=N; yr++){
   const adv=await pg.evaluate(()=>{ let g=0;
     while(SEA.phase!=='done'&&g++<500){ doAdvance();
       let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     if(SEA.phase!=='done')return {err:'season not done'};
     openOffseason(); render();
     return {yr:(typeof SEA!=='undefined'&&SEA?SEA.year:null), uyr:(typeof U!=='undefined'&&U?U.year:null),
             links:document.querySelectorAll('[data-player]').length,
             bytes:(()=>{ try{ return JSON.stringify(S).length }catch(e){ return -1 } })()} });
   if(adv.err){ console.log('  FAIL year '+yr+': '+adv.err); break }
   const one=pg.locator('[data-player]').first();
   if(!await one.count()){ console.log('  FAIL year '+yr+': no name to tap'); break }
   const t0=Date.now(); await one.click();
   const got=await pg.evaluate(()=>typeof playerSel!=='undefined'&&playerSel?playerSel.name:null);
   const ms=Date.now()-t0;
   rows.push([yr,ms,adv.links,adv.bytes,got?'opened':'DID NOT OPEN']);
   console.log(`  loop ${String(yr).padStart(2)}  SEA.year ${String(adv.yr).padStart(4)}  tap ${String(ms).padStart(6)} ms  links ${String(adv.links).padStart(4)}  state ${String(adv.bytes).padStart(9)} bytes  ${got?'opened':'DID NOT OPEN'}`);
   // back to the offseason, then roll on
   const bk=pg.locator('[data-plback]'); if(await bk.count())await bk.first().click();
   /* round 172: the summer does not commit on doAdvance alone. commitOffseason returns early while the user's job is
      open with no move picked, and while the league's own offseasonBlock is non-null. The first version of this tool
      called doAdvance once and never left 2026, then printed MATCH: it measured one summer six times. */
   const roll=await pg.evaluate(()=>{ const before=SEA.year;
     try{ if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam }catch(e){}
     let blk=null; try{ blk=LEAGUE.ui.offseasonBlock() }catch(e){ blk='threw '+e.message }
     try{ commitOffseason() }catch(e){ return {err:'commit '+e.message, blk:blk} }
     try{ render() }catch(e){}
     return {from:before, to:SEA.year, blk:blk, off:!!S.off} });
   if(roll.err||roll.to===roll.from){
     console.log(`  FAIL the summer did not commit (year ${roll.from}, block ${JSON.stringify(roll.blk)}${roll.err?', '+roll.err:''})`);
     stuck=true; break }
 }
 const worst=rows.reduce((a,r)=>Math.max(a,r[1]),0);
 const dead=rows.filter(r=>r[4]!=='opened').length;
 console.log(`  worst tap ${worst} ms over ${rows.length} summers; ${dead} did not open; ${errs.length} page errors`);
 if(errs.length)console.log('  first error: '+errs[0]);
 console.log((worst<3000&&!dead&&rows.length>1&&!stuck)?'MATCH a name still opens fast late in a career':'MISMATCH');
 await b.close();
})();
