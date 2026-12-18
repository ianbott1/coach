/* THE CAVEAT THAT DECIDES IT. My dose held the profile gap constant while raising the rating, which never happens
   naturally. If attrGen naturally gives a higher-rated man a LARGER positive gap, then better players really do
   help in the real game and my finding is an artefact. If the gap is uncorrelated with rating, then rating is
   close to cosmetic in football and that is a real defect.
   Measured over every man in the league at the positions that feed the offence. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('/private/tmp/claude-501/s/085514742691/scratchpad/frozen','football-coach-pro.html'),
  expose:['newDynasty','SEA','POS','attrOf','attrKeys','attrGrp','ATTRS']});
A.newDynasty('Denver',5,'T');
const pts=[];
Object.keys(A.SEA.roster||{}).forEach(t=>{ (A.SEA.roster[t]||[]).forEach(p=>{
  if(!p||p.r==null)return;
  const g=A.attrGrp(p), W=(A.ATTRS.w&&A.ATTRS.w[g])||{}, Aa=A.attrOf(p);
  if(!Aa||!Object.keys(W).length)return;
  let s=0; Object.keys(W).forEach(k=>{ if(Aa[k]!=null)s+=W[k]*(Aa[k]-p.r) });
  pts.push([p.r,s]); }) });
const n=pts.length, mr=pts.reduce((a,x)=>a+x[0],0)/n, ms=pts.reduce((a,x)=>a+x[1],0)/n;
let sxy=0,sxx=0,syy=0;
pts.forEach(([r,s])=>{ sxy+=(r-mr)*(s-ms); sxx+=(r-mr)*(r-mr); syy+=(s-ms)*(s-ms) });
const corr=sxy/Math.sqrt(sxx*syy), slope=sxy/sxx;
console.log('    '+n+' men across the league');
console.log('    rating: mean '+mr.toFixed(1));
console.log('    profile gap (the quantity the sim actually reads): mean '+ms.toFixed(3)
  +'  SD '+Math.sqrt(syy/(n-1)).toFixed(3));
console.log('    correlation of gap with rating: '+corr.toFixed(4));
console.log('    slope: '+slope.toFixed(5)+' of gap per rating point, so 20 rating points is worth '
  +(slope*20).toFixed(3)+' of gap');
/* for scale: one natural SD of the tackle's contribution was 0.143 */
console.log('    VERDICT: '+(Math.abs(corr)<0.1
  ? 'the gap is essentially UNCORRELATED with rating, so a better player is not a better player to this engine'
  : 'rating and gap move together, so better players do help naturally and the finding is an artefact'));
