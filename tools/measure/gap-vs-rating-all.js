/* Is the rating uncorrelated with the profile gap in ALL SEVEN sports, or only the two footballs?
   The gap is computed the way each sport's own shape function does: ATTRS.w[group] against the man's own rating,
   using that sport's own attrOf and attrGrp. If the correlation is near zero everywhere, the finding is about the
   whole game and not about football. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const G=[['football-coach-pro.html','Denver','Pro Football'],['football-coach.html','Texas A&M','College Football'],
  ['basketball-coach-pro.html','Orlando','Pro Basketball'],['basketball-coach.html','Duke','College Basketball'],
  ['hockey-coach-pro.html','Boston','Pro Hockey'],['soccer-coach.html','Aston Villa','Soccer'],
  ['baseball-coach.html','Seattle','Pro Baseball']];
G.forEach(([page,team,label])=>{
  try{
    const A=load({file:path.resolve('/private/tmp/claude-501/s/085514742691/scratchpad/frozen2',page),
      expose:['newDynasty','SEA','POS','attrOf','attrKeys','attrGrp','ATTRS']});
    A.newDynasty(team,5,'T');
    const pts=[];
    Object.keys(A.SEA.roster||{}).forEach(t=>{ (A.SEA.roster[t]||[]).forEach(p=>{
      if(!p||p.r==null)return;
      const g=A.attrGrp(p), W=(A.ATTRS.w&&A.ATTRS.w[g])||{}, Aa=A.attrOf(p);
      if(!Aa||!Object.keys(W).length)return;
      let s=0; Object.keys(W).forEach(k=>{ if(Aa[k]!=null)s+=W[k]*(Aa[k]-p.r) });
      pts.push([p.r,s]); }) });
    if(pts.length<50){ console.log('    '+label.padEnd(18)+' only '+pts.length+' men read: NOTHING MEASURED'); return }
    const n=pts.length, mr=pts.reduce((a,x)=>a+x[0],0)/n, ms=pts.reduce((a,x)=>a+x[1],0)/n;
    let sxy=0,sxx=0,syy=0;
    pts.forEach(([r,s])=>{ sxy+=(r-mr)*(s-ms); sxx+=(r-mr)*(r-mr); syy+=(s-ms)*(s-ms) });
    const corr=sxy/Math.sqrt(sxx*syy);
    console.log('    '+label.padEnd(18)+' '+String(n).padStart(5)+' men   gap SD '+Math.sqrt(syy/(n-1)).toFixed(3)
      +'   correlation with rating '+(corr>=0?'+':'')+corr.toFixed(4)
      +'   '+(Math.abs(corr)<0.1?'UNCORRELATED':'correlated'));
  }catch(e){ console.log('    '+label.padEnd(18)+' failed: '+e.message.slice(0,70)) }
});
