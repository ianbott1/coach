/* Round 141: which of four triage items still reproduce on the build being run? Counts, per sport, read off
   the app's own markup. No fix is written until an item is seen failing here.
   A. Attribute arrows run into the number (Instinct): .attrv draws <b>18</b><span>^2</span> with nothing
      between, so a 20-point attribute reads as "182".
   B. "The rest of X" wording (Ian): basketball's "the rest of the fifteen" should be a plain word.
   C. Empty postseason "No game today" rows (Ian).
   D. Two win targets on one page (Muse): the board objective and the club's billing each name a number.
     node tools/measure/batch141.js [distdir]                                                              */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.');
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],
         ['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
         ['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); const tot={A:0,B:0,C:0,D:0};
 for(const [f,team] of G){
  const ctx=await b.newContext(); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  /* A and D on the team page, with the roster open for A */
  const r=await p.evaluate(()=>{
    const res={A:0,Asample:'',B:0,Bsample:'',D:0,Dsample:''};
    /* D: the numbers the overview names, on one page */
    const txt=document.getElementById('app').innerText;
    const wins=[...txt.matchAll(/(\d+)\s+wins?\b/g)].map(m=>m[1]);
    const uniq=[...new Set(wins)];
    if(uniq.length>1){ res.D=uniq.length; res.Dsample=uniq.join(' / ') }
    /* B: "the rest of the ..." as a heading anywhere on the team screens */
    const m=txt.match(/[Tt]he rest of the [a-z]+/); if(m){ res.B=1; res.Bsample=m[0] }
    return res });
  /* A needs the roster/attributes open */
  const a=await p.evaluate(()=>{
    try{ const b=document.querySelector('[data-tsub="roster"]')||document.querySelector('[data-tsub]'); if(b)b.click() }catch(e){}
    try{ const pl=document.querySelector('[data-player]'); if(pl)pl.click() }catch(e){}
    const cells=[...document.querySelectorAll('.attrv')];
    const run=cells.filter(c=>/^\s*\d+[▲▼]\d+\s*$/.test((c.textContent||'').replace(/\s+/g,'')));
    return {n:cells.length, bad:run.length, sample:run.length?run[0].textContent.replace(/\s+/g,''):''} });
  /* C: postseason rows that say "No game today" */
  const c=await p.evaluate(async()=>{
    for(let i=0;i<400;i++){ try{ if(typeof SEA!=='undefined'&&SEA&&SEA.post)break; doAdvance() }catch(e){break} }
    try{ view='scores'; render() }catch(e){}
    const t=document.getElementById('app').innerText;
    return (t.match(/No game today/g)||[]).length });
  tot.A+=a.bad; tot.B+=r.B; tot.C+=c; tot.D+=(r.D?1:0);
  console.log(`${f.padEnd(26)} A attr-run-together ${String(a.bad).padStart(3)} of ${String(a.n).padStart(3)}${a.sample?' e.g. "'+a.sample+'"':''}   B "${r.Bsample||'-'}"   C postseason "No game today" ${c}   D win numbers ${r.Dsample||'-'}`);
  await ctx.close();
 }
 await b.close();
 console.log(`\nTOTALS  A ${tot.A} cells   B ${tot.B} sports   C ${tot.C} rows   D ${tot.D} sports`);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
