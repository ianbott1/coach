/* Does the trade screen's own markup now carry nation tags, and does it still draw its rows? Measured on both
   builds: the tag is only claimed for sports whose league has a nationality mix (the two footballs have none). */
const {chromium}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||'dist/site');
const P=[['nba','basketball-coach-pro.html','Boston'],['nhl','hockey-coach-pro.html','Boston'],
  ['mlb','baseball-coach-pro.html','Seattle'],['epl','soccer-coach.html','Arsenal'],
  ['nfl','football-coach-pro.html','Denver']];
(async()=>{ const b=await chromium.launch();
 for(const [tag,f,team] of P){
  const p=await b.newPage(); await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(350);
  const r=await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false;
    let rows=0, tags=0, err="";
    try{ if(typeof tdPl==="function"){ const R=(SEA.roster&&SEA.roster[S.myTeam])||[];
      for(let i=0;i<Math.min(R.length,14);i++){ if(!R[i])continue; const h=tdPl(S.myTeam,R[i],i);
        if(h)rows++; if(/class="nattag"/.test(h))tags++ } } else err="no tdPl" }catch(e){ err=e.message }
    return {rows,tags,err,natOn:typeof natOn==="function"?natOn():null} },team);
  console.log('  '+tag+': '+r.rows+' trade rows, '+r.tags+' carry a nation tag (names by origin on: '+r.natOn+')'+(r.err?' ERR '+r.err:''));
  await p.close();
 }
 await b.close();
})();
