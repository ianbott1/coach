/* Acceptance for engine 60's free throw: does the man at the line decide it, and does an average man leave the
   sport's rate exactly where it was? Measures ftMake directly over many draws, which a season cannot do.
     node test/bb-ft-bands.js dist/basketball-coach-pro.html      last line MATCH or MISMATCH */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'dist/basketball-coach-pro.html';
const A=load({file:path.resolve(PAGE),expose:['newDynasty','SEA','S','NAMES','BB','ENGINE_V','ftMake','bbFtShooter','bbFtMid','BB_FT_W','actorRoll']});
/* the club must exist on the page: 'Boston' is not a college club, and passing it there made SEA.rec[team]
   undefined and the whole test die at load. Taken as an argument, defaulting to the first club the page has. */
const CLUB=process.argv[3]||A.NAMES[0];
A.newDynasty(CLUB,7,'T');
if(typeof A.ftMake!=='function'){ console.log('MISMATCH ftMake is not reachable, so this measures nothing'); process.exit(1) }
const mk=()=>{ let i=0; const xs=[]; for(let k=0;k<200000;k++)xs.push((k*2654435761%4294967296)/4294967296);
  return { r:()=>xs[(i++)%xs.length] } };
const N=60000;
const rate=arr=>{ const rng=mk(); let h=0; for(let k=0;k<N;k++)if(A.ftMake(rng,arr?{ftr:arr}:null))h++; return h/N };
const ft=A.BB.ft, MID=A.bbFtMid();
console.log('    '+PAGE+'   engine '+A.ENGINE_V+'   BB.ft '+ft+'   mid '+MID+'   w '+A.BB_FT_W);
const base=rate(null);
console.log('      with no man at all (the old path): '+base.toFixed(4)+'  (BB.ft is '+ft+')');
const BANDS=[40,45,MID,55,60,66].sort((a,b)=>a-b);
const rs=BANDS.map(b=>rate([b]));
console.log('      one man at the line, by his rating: '+BANDS.map((b,i)=>b+':'+rs[i].toFixed(4)).join('  '));
const fail=[];
if(A.ENGINE_V>=60){
  const mid=rs[BANDS.indexOf(MID)];
  if(Math.abs(mid-ft)>0.01)fail.push('a man at the mean shoots '+mid.toFixed(4)+', not BB.ft '+ft);
  for(let i=1;i<rs.length;i++)if(rs[i]<rs[i-1]-1e-9)fail.push('not monotonic at '+BANDS[i]);
  if(rs[rs.length-1]-rs[0]<=0.02)fail.push('the gap is only '+(rs[rs.length-1]-rs[0]).toFixed(4));
  console.log('      top minus bottom: '+(rs[rs.length-1]-rs[0]).toFixed(4));
  console.log(fail.length?('MISMATCH '+fail.join('; '))
    :'MATCH the man at the line decides the free throw, a man at the mean shoots exactly BB.ft, and better is better');
}else{
  const flat=rs.every(v=>Math.abs(v-rs[0])<1e-12);
  console.log(flat?'MATCH on engine '+A.ENGINE_V+': the gate holds, every rating shoots the same, which is correct below 60'
    :'MISMATCH the gate leaks on engine '+A.ENGINE_V+': '+JSON.stringify(rs));
}
process.exit(fail.length?1:0);
