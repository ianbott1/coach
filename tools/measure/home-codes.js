const {chromium}=require('playwright'), path=require('path');
const P=[['epl','soccer-coach.html','Arsenal'],['nba','basketball-coach-pro.html','Boston'],
  ['mlb','baseball-coach-pro.html','Seattle'],['nhl','hockey-coach-pro.html','Boston'],
  ['ncaab','basketball-coach.html','Duke']];
(async()=>{ const b=await chromium.launch(); const miss={};
 for(const [tag,f,team] of P){
  const p=await b.newPage(); await p.goto('file://'+path.resolve('dist/site',f)); await p.waitForTimeout(350);
  const r=await p.evaluate(t=>{ newDynasty(t,5,'T'); S.title=false;
    const out={}; const seen={};
    for(const tm of NAMES){ const R=(SEA.roster&&SEA.roster[tm])||[];
      for(const m of R){ if(!m||!m.n)continue; const c=homeNatOf(m.n); if(!c)continue;
        seen[c]=(seen[c]||0)+1; if(!HOME_TOWNS[c])out[c]=(out[c]||0)+1 } }
    return {miss:out, all:seen} },team);
  for(const k of Object.keys(r.miss))miss[k]=(miss[k]||0)+r.miss[k];
  console.log(tag+': countries with no town list -> '+(Object.keys(r.miss).length?Object.entries(r.miss).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+' '+x[1]).join(', '):'none'));
  await p.close();
 }
 await b.close();
 console.log('ALL MISSING: '+Object.entries(miss).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+' '+x[1]).join(', '));
})();
