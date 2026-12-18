/* WHICH SUPER BOWL DOES THE 2026 SEASON END IN? (round 154)
   Instinct: "Super Bowl LXI not LXII". SB_NUM counts from the SEASON (y-1965, so 2026 gives 61) and the card was
   passing year+1. Read off the postseason's own card text, not computed from the same formula.
     node tools/measure/nfl-sbnum.js [dist]                                                                      */
const {chromium}=require('playwright'), path=require('path');
const DIST=path.resolve(process.argv[2]||'dist');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1100,height:800}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
 const r=await p.evaluate(async()=>{
   newDynasty('Chicago',7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; S.highlights='off'; render();
   /* The label itself, from the method that builds it, not scraped out of concatenated page text: the first cut
      read `Super Bowl [IVXLC]+` off textContent and came back with "Super Bowl LXIC", the C being the first letter
      of the club name that follows it. The title game's own record is then checked on the bracket as well. */
   const seen=new Set(); let g=0, label=null;
   while(g++<600){ if(live){ let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() } if(live)skipLive() }
     try{ const sb=(SEA.rounds&&SEA.rounds.sb)||[]; sb.forEach(x=>{ if(x&&x.title)seen.add(String(x.title)) }) }catch(e){}
     if(SEA.champion||SEA.phase==='done')break; try{ doAdvance() }catch(e){ break } }
   try{ const pr=SEA._pairs?SEA._pairs('sb'):null; if(pr&&pr[0])label=String(pr[0][3]) }catch(e){}
   view='scores'; postTab='bracket'; render();
   return {year:SEA.year, labels:[...seen], label:label, champ:SEA.champion||null} });
 const want='Super Bowl LXI';
 console.log(`season ${r.year}, champion ${r.champ}: the title game's own label is ${JSON.stringify(r.label)}; the round kept ${JSON.stringify(r.labels)}`);
 const bad=!r.label||r.label!==want||errs.length>0;
 console.log(`${bad?'MISMATCH':'MATCH'} the ${r.year} season's title game reads "${want}"${errs.length?'; page errors: '+errs[0]:''}`);
 await b.close(); process.exit(bad?1:0) })().catch(e=>{console.error('ERR',e.message);process.exit(1)});
