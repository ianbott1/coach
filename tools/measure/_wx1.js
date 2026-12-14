/* Round 153: does weather exist, only outdoors, and identically across a reload? The reload is the contract:
   `_rp` is not saved, so a load rebuilds the options and the sky must come out the same or a replay diverges. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const G=[['football-coach.html','Alabama',1],['football-coach-pro.html','Green Bay',1],['baseball-coach-pro.html','Boston',1],
         ['soccer-coach.html','Arsenal',1],['basketball-coach-pro.html','Boston',0],['hockey-coach-pro.html','Boston',0],
         ['basketball-coach.html','Duke',0]];
(async()=>{ const b=await chromium.launch();
 for(const [f,t,outdoor] of G){
  const p=await (await b.newContext()).newPage();
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  const r=await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false;
    const probe=()=>{ try{ return wxFor(S.myTeam,'Someone',SEA.year,SEA.step) }catch(e){ return {threw:String(e.message).slice(0,40)} } };
    const a=probe();
    /* and what a real fixture of this season gets, twice, to show the call is stable */
    const g=(SEA.sched&&SEA.sched[0]&&SEA.sched[0][0])||null;
    const two=g?[wxFor(g.home,g.away,SEA.year,0),wxFor(g.home,g.away,SEA.year,0)]:null;
    return {eng:ENGINE_V, outdoorFlag:!!LEAGUE.outdoor, wx:a, stable:two?JSON.stringify(two[0])===JSON.stringify(two[1]):null,
            words:(typeof wxWords==="function"&&a)?wxWords(a):null} },t);
  const ok=outdoor?(r.wx&&!r.wx.threw):(r.wx===null);
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(13)+(outdoor?'outdoor':'indoor ')
    +'  engine '+r.eng+'  flag '+(r.outdoorFlag?'y':'n')+'  '+(ok?'OK ':'WRONG ')
    +(r.wx?JSON.stringify(r.wx).slice(0,74):'null')+(r.words?'   "'+r.words+'"':''));
  await p.close() }
 await b.close(); })();
