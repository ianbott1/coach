/* round 172: the archive's safety property. Keeping drives is what costs (157.5 KB a season on football, 792.2 KB on
   baseball), so ARCH_DRIVE_BUDGET caps them by bytes and archTrim drops the oldest first. If that cap does not hold,
   the feature breaks saves in year nine instead of losing a scrubber, which is far worse than the bug it fixes.
     node test/archive-budget.js [page] [team] [seasons]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const page=process.argv[2]||'football-coach.html', team=process.argv[3]||'Alabama', N=+(process.argv[4]||10);
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(async(a)=>{
   const [t,N]=a;
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   const rows=[];
   for(let i=0;i<N;i++){
     let g=0; while(SEA.phase!=='done'&&g++<500){ doAdvance();
       let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     if(SEA.phase!=='done')return {err:'season not done at loop '+i, rows:rows};
     const y=SEA.year;
     openOffseason(); render();
     try{ if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam }catch(e){}
     try{ commitOffseason() }catch(e){ return {err:'commit '+e.message, rows:rows} }
     render();
     let guard=0; while(typeof signingOn==='function'&&signingOn()&&guard++<40){ doAdvance(); render() }
     const size=o=>{ try{ return JSON.stringify(o).length }catch(e){ return -1 } };
     const years=Object.keys(S.arch||{}).map(Number).sort((x,z)=>x-z);
     let withDrives=0, total=0, driveBytes=0;
     years.forEach(yy=>{ (S.arch[yy].games||[]).forEach(gm=>{ total++;
       if(gm.drives&&gm.drives.length){ withDrives++; driveBytes+=size(gm.drives) } }) });
     let storedKB=-1; try{ storedKB=+(lzwPack(saveText(S)).length/1024).toFixed(1) }catch(e){}
     rows.push({y:y, years:years.length, games:total, withDrives:withDrives,
                driveKB:+(driveBytes/1024).toFixed(1), archKB:+(size(S.arch)/1024).toFixed(1),
                saveKB:+(size(S)/1024).toFixed(1), storedKB:storedKB});
   }
   return {rows:rows, budget:(typeof ARCH_DRIVE_BUDGET!=='undefined'?ARCH_DRIVE_BUDGET:null)}; }, [team,N]);
 if(r.err){ ok(false, r.err); console.log('MISMATCH'); await b.close(); process.exit(1) }
 r.rows.forEach(x=>console.log(`  ${x.y}  seasons kept ${String(x.years).padStart(2)}  games ${String(x.games).padStart(3)}  with drives ${String(x.withDrives).padStart(3)}  drives ${String(x.driveKB).padStart(7)} KB  archive ${String(x.archKB).padStart(7)} KB  JSON ${String(x.saveKB).padStart(8)} KB  STORED ${String(x.storedKB).padStart(7)} KB`));
 const last=r.rows[r.rows.length-1], worstDrive=Math.max(...r.rows.map(x=>x.driveKB)), worstSave=Math.max(...r.rows.map(x=>x.saveKB));
 const worstStored=Math.max(...r.rows.map(x=>x.storedKB));
 const cap=(r.budget||1400000)/1024;
 ok(r.rows.length===(+process.argv[4]||10), `${r.rows.length} summers rolled`);
 ok(last.years===r.rows.length, `every season is still in the archive (${last.years}), so nothing vanished`);
 ok(worstDrive<=cap*1.02, `kept drives peaked at ${worstDrive} KB, inside the ${cap.toFixed(0)} KB cap`);
 /* round 172: this asserted an uncompressed JSON size against a 5 MB localStorage limit, and both were wrong: saves
    go to IndexedDB (15_store.js) and are lzwPack'd first. Soccer's JSON 4760.9 KB at 2028 is 1141.0 KB stored. So the
    check is on what is ACTUALLY STORED, with a ceiling that reflects IndexedDB rather than localStorage. */
 ok(worstStored<8000, `the STORED (packed) save peaked at ${worstStored} KB, under an 8 MB ceiling`);
 console.log(`  --   uncompressed JSON peaked at ${worstSave} KB, which is not what is stored`);
 ok(last.withDrives>0, `the newest seasons still keep drives (${last.withDrives} games), so the scrubber survives`);
 ok(!errs.length, `no page error${errs.length?': '+errs[0]:''}`);
 console.log(bad?'MISMATCH':'MATCH the archive keeps every season and stays inside its byte cap');
 await b.close(); process.exit(bad?1:0);
})();
