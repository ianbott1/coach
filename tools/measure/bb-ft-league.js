/* Acceptance 1 at LEAGUE level, and the real risk in this wiring: bbFtShooter picks the man at the line weighted
   towards the better players, because they are the ones with the ball when the foul comes. A weighted pick over a
   spread can raise the league's free-throw rate even though a man at the mean shoots exactly BB.ft. This draws
   shooters from the engine's own rosters and reports the aggregate against BB.ft. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'basketball-coach-pro.html';
const CLUB=process.argv[3]||'Boston';
const A=load({file:path.resolve('dist',PAGE),
  expose:['newDynasty','SEA','NAMES','BB','ENGINE_V','ftMake','bbFtShooter']});
A.newDynasty(CLUB,7,'T');
if(typeof A.ftMake!=='function'){ console.log('MISMATCH ftMake is not reachable'); process.exit(1) }
const mk=()=>{ let i=0; const xs=[]; for(let k=0;k<400000;k++)xs.push((k*2654435761%4294967296)/4294967296);
  return { r:()=>xs[(i++)%xs.length] } };
let made=0, tot=0, clubs=0;
const rng=mk();
A.NAMES.forEach(t=>{
  const men=(A.SEA.roster[t]||[]).filter(p=>p&&typeof p.r==='number').slice(0,10).map(p=>p.r);
  if(!men.length)return; clubs++;
  for(let k=0;k<4000;k++){ tot++; if(A.ftMake(rng,{ftr:men}))made++ }
});
const r=made/tot;
console.log('    '+PAGE+'  engine '+A.ENGINE_V+'   '+tot+' free throws over '+clubs+' clubs\' real rosters');
console.log('      BB.ft, the old flat rate: '+A.BB.ft);
console.log('      league rate with the man at the line: '+r.toFixed(4));
console.log('      drift: '+((r-A.BB.ft)>=0?'+':'')+(r-A.BB.ft).toFixed(4));
console.log(Math.abs(r-A.BB.ft)<=0.02
  ? 'MATCH the league-wide free-throw rate is within 0.02 of the old constant'
  : 'MISMATCH the league rate moved by '+(r-A.BB.ft).toFixed(4)+', so the sport\'s scoring changed');
