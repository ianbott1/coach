/* Is talent.eff simply the club's rating converted to Elo, cached at career start? R_INT=56, R_SLOPE=24.3, and
   ratingToElo(r)=56+24.3*r. Denver's teamRating was 69.42 and talent.eff 1744.75. 56+24.3*69.42 = 1743.9.
   If that is the link, then ratings DO drive results in normal play, through talent, and my dose simply bypassed
   a cache. Measure it across clubs. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('/private/tmp/claude-501/s/085514742691/scratchpad/frozen','football-coach-pro.html'),
  expose:['newDynasty','SEA','teamRating','ratingToElo','POS']});
A.newDynasty('Denver',5,'T');
let n=0,worst=0;
Object.keys(A.SEA.roster||{}).forEach(t=>{
  const tr=A.teamRating(A.SEA.roster[t]), eff=A.SEA.talent?A.SEA.talent.eff(t,1):null;
  if(eff==null)return;
  const pred=A.ratingToElo?A.ratingToElo(tr):(56+24.3*tr);
  const d=Math.abs(pred-eff); if(d>worst)worst=d; n++;
  if(n<=4)console.log('      '+t.padEnd(14)+' teamRating '+tr.toFixed(2)+'  ->  Elo predicted '+pred.toFixed(1)
    +'   talent.eff '+eff.toFixed(1)+'   diff '+d.toFixed(1));
});
console.log('    '+n+' clubs, worst difference between ratingToElo(teamRating) and talent.eff: '+worst.toFixed(1)+' Elo');
console.log('    VERDICT: '+(worst<30?'talent IS the club rating in Elo, so RATINGS DO DRIVE RESULTS in normal play'
  :'talent is not simply the club rating; the path is something else'));
