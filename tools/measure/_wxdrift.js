/* Round 153 calibration: a WHOLE season's scoring at engine 52 and 53 on the same seed. ARCHITECTURE's target for
   college football is about 54 points a game. A big effect on a rare day is not the same as a moved league. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist', PAGE=process.argv[3]||'football-coach.html', TEAM=process.argv[4]||'Alabama';
(async()=>{ const b=await chromium.launch();
 const out={};
 for(const eng of [52,53]){
  const p=await (await b.newContext()).newPage();
  await p.goto('file://'+path.resolve(DIST,PAGE)); await p.waitForTimeout(400);
  await p.evaluate(([t,e])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant';
    ENGINE_V=e; if(typeof U!=="undefined"&&U)U.engV=e; render() },[TEAM,eng]);
  for(let i=0;i<60;i++){ const done=await p.evaluate(()=>{
      try{ if(typeof live!=="undefined"&&live)skipLive() }catch(x){}
      try{ doAdvance() }catch(x){}
      return !!(SEA&&SEA.phase&&SEA.phase!=="week") });
    await p.waitForTimeout(160); if(done)break }
  const r=await p.evaluate(()=>{ let g=0,pts=0;
    (SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(x=>{ if(typeof x.hp==="number"){ g++; pts+=x.hp+x.ap } }));
    return {eng:ENGINE_V, games:g, ppg:g?+(pts/g).toFixed(2):null} });
  out[eng]=r; await p.close() }
 const a=out[52], c=out[53];
 console.log('  '+PAGE.replace('-coach','').replace('.html','')+'   engine 52: '+a.games+' games, '+a.ppg+' points a game'
   +'   engine 53: '+c.games+' games, '+c.ppg+' points a game'
   +'   drift '+((c.ppg!=null&&a.ppg!=null)?(c.ppg-a.ppg).toFixed(2):'?'));
 await b.close(); })();
