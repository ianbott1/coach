/* Does a lineman cost less because he sits at a DEPTH slot? That was my premise for the starter-pricing piece, and
   it deserves a measurement before any code. nflAsk takes (rating, position, age), with no depth argument, so the
   test is direct: price the same man at the starter's slot and at each understudy slot and compare.
   If the asks are equal, there is no pricing exploit and the piece is unnecessary. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','POS','nflAsk','ENGINE_V','nflResignPlan','RESIGN_WHY']});
A.newDynasty('Denver',5,'T');
const R=A.SEA.roster[A.SEA.userTeam];
if(typeof A.nflAsk!=='function'){ console.log('    nflAsk not exposed; cannot measure'); process.exit(1) }
console.log('    engine '+A.ENGINE_V);
console.log('    the ASK for an offensive lineman, same man, at each depth slot:');
[4,14,24,34].forEach(i=>{
  const p=R[i]; if(!p)return;
  const a=A.nflAsk(p.r,p.p,p.age+1);
  const atStarterRating=A.nflAsk(70,p.p,25);
  console.log('      slot '+String(i).padStart(2)+'  rating '+String(p.r).padStart(2)
    +'   his ask '+a+'    a 70-rated man of his position at age 25 asks '+atStarterRating);
});
const same=[4,14,24,34].map(i=>R[i]&&A.nflAsk(70,R[i].p,25)).filter(v=>v!=null);
const allEqual=same.every(v=>v===same[0]);
console.log('    priced at one rating (70) and one age (25), the four slots ask: '+same.join(', '));
console.log('    VERDICT: '+(allEqual
  ? 'the ask does NOT depend on the depth slot, so there is no pricing exploit and the piece is unnecessary'
  : 'the ask DOES depend on the slot, so the exploit is real'));
/* and the AI's own re-sign rule, which DOES branch on depth */
if(typeof A.nflResignPlan==='function'){
  try{ A.nflResignPlan(R);
    const why=A.RESIGN_WHY||{};
    const lines=[4,14,24,34].filter(i=>why[i]).map(i=>'slot '+i+': '+why[i]);
    console.log('    the AI\'s own re-sign reasons, which DO branch on depth: '+(lines.length?lines.join('; ').slice(0,150):'none expiring this year'));
  }catch(e){ console.log('    nflResignPlan threw: '+e.message.slice(0,60)) }
}
