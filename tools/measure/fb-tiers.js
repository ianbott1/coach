/* Advisor's point 4: if 14, 24 and 34 are generated and priced as BACKUPS, then giving them weight on 59 lets the
   user buy wins at backup prices, and AI draft needs, trades and contracts must price them as starters too.
   This does not block the sim change; it blocks calling the build done. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('/private/tmp/claude-501/s/085514742691/scratchpad/frozen','football-coach-pro.html'),
  expose:['newDynasty','SEA','POS']});
A.newDynasty('Denver',5,'T');
const teams=Object.keys(A.SEA.roster||{});
const P=A.POS.length;
console.log('    ratings by tier, across '+teams.length+' clubs (tier 0 = starter, then his three understudies):');
[0,1,2,3].forEach(k=>{
  const line=[], all=[];
  teams.forEach(t=>{ const R=A.SEA.roster[t]; if(!R)return;
    const p=R[4+k*P]; if(p&&p.r!=null)line.push(p.r);
    A.POS.forEach((_,i)=>{ const q=R[i+k*P]; if(q&&q.r!=null)all.push(q.r) }) });
  const mean=v=>v.reduce((a,b)=>a+b,0)/v.length;
  console.log('      tier '+k+' (slot '+(4+k*P)+'): the LINE mean '+mean(line).toFixed(1)
    +'   every position at this tier, mean '+mean(all).toFixed(1)
    +'   line range '+Math.min(...line)+' to '+Math.max(...line));
});
