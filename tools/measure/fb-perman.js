/* Are football's PER-MAN stats rating-driven on the path that covers every drive? The clip path is watched-games
   only (fb-pn-coverage.js: 0 of 2414 simmed drives carry d.pn), so teamLines44 is the path that matters.
   Reading says yes: 10_players.js:148 makes yards per carry depend on Speed, Strength, Elusiveness, Vision,
   Patience, Break tackles and Juke, and :234 makes yards per catch depend on Separation, Speed, Route and
   Elusiveness. This measures it on real season lines, with an ASSERTED control, because two instruments have already
   failed silently tonight.
     node tools/measure/fb-perman.js [seasons] */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','RNG','strHash','doAdvance','live','answerLive','liveTick']});
const BK=[[0,44],[45,54],[55,64],[65,74],[75,99]];
const band=r=>{ for(let i=0;i<BK.length;i++)if(r>=BK[i][0]&&r<=BK[i][1])return i; return -1 };
A.newDynasty(A.NAMES[0],7,'T');
const car=BK.map(()=>0), ryd=BK.map(()=>0), rec=BK.map(()=>0), cyd=BK.map(()=>0);
let men=0;
/* Season stats live in p.hist (a record a year, s:{g,car,ryd,rtd}) and p.car, NOT in p.s: the first version read
   p.s, found 0 men with carries and refused to report, which is what its control is for. A new dynasty generates
   real back-history from the same stat machinery (10_players.js:144-148), so this reads the code path that matters
   without playing a season. Each man's MOST RECENT year is used, the one closest to his current rating. */
A.NAMES.forEach(tm=>{
  const R=(A.SEA.roster&&A.SEA.roster[tm])||[];
  R.forEach(pl=>{ if(!pl||typeof pl.r!=='number'||!Array.isArray(pl.hist)||!pl.hist.length)return;
    const b=band(pl.r); if(b<0)return;
    const h=pl.hist[pl.hist.length-1], st=h&&h.s; if(!st)return;
    if(st.car){ car[b]+=st.car; ryd[b]+=(st.ryd||0); men++ }
    if(st.rec){ rec[b]+=st.rec; cyd[b]+=(st.cyd||0) } });
});
console.log('    pro football, engine '+A.ENGINE_V+': each man\'s most recent season from p.hist, '+men+' men with carries');
if(!men){ console.log('MISMATCH no man carried the ball, so nothing was read and this measures NOTHING'); process.exit(1) }
console.log('    rating band   carries   yards/carry   catches   yards/catch');
const ypcs=[], ypcat=[];
BK.forEach(([lo,hi],i)=>{
  const a=car[i]?ryd[i]/car[i]:null, b=rec[i]?cyd[i]/rec[i]:null;
  if(car[i]<40&&rec[i]<40)return;
  if(a!=null&&car[i]>=40)ypcs.push([lo,a]);
  if(b!=null&&rec[i]>=40)ypcat.push([lo,b]);
  console.log('    '+String(lo+'-'+hi).padEnd(14)+String(car[i]).padEnd(10)+(a!=null?a.toFixed(2):'-').padEnd(14)+String(rec[i]).padEnd(10)+(b!=null?b.toFixed(2):'-'));
});
if(ypcs.length<3&&ypcat.length<3){ console.log('MISMATCH too few bands carried enough of the ball to compare'); process.exit(1) }
const rising=v=>v.length>=3&&v[v.length-1][1]>v[0][1];
console.log('    yards per carry '+(ypcs.length?ypcs[0][1].toFixed(2)+' -> '+ypcs[ypcs.length-1][1].toFixed(2):'n/a')
  +'   yards per catch '+(ypcat.length?ypcat[0][1].toFixed(2)+' -> '+ypcat[ypcat.length-1][1].toFixed(2):'n/a'));
console.log((rising(ypcs)||rising(ypcat))
  ? 'MATCH football IS per-man on the path that covers every drive: better men gain more a touch'
  : 'MISMATCH the bands do not rise, so this needs explaining before football is called per-man');
