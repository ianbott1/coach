/* Acceptance for engine 60's shot. Asks bbShotMake directly with a built pool, so the man's rating is the only
   thing that varies, which a season cannot isolate.
     node test/bb-shot-bands.js dist/basketball-coach-pro.html      last line MATCH or MISMATCH */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'dist/basketball-coach-pro.html';
const A=load({file:path.resolve(PAGE),expose:['newDynasty','SEA','NAMES','BB','ENGINE_V','bbShotMake','bbShotPool','bbShotPick','BB_SHOT_W']});
/* the club must exist on the page: 'Boston' is not a college club, and passing it there made SEA.rec[team]
   undefined and the whole test die at load. Taken as an argument, defaulting to the first club the page has. */
const CLUB=process.argv[3]||A.NAMES[0];
A.newDynasty(CLUB,7,'T');
if(typeof A.bbShotMake!=='function'){ console.log('MISMATCH bbShotMake is not reachable, so this measures nothing'); process.exit(1) }
const mk=()=>{ let i=0; const xs=[]; for(let k=0;k<300000;k++)xs.push((k*2654435761%4294967296)/4294967296);
  return { r:()=>xs[(i++)%xs.length] } };
const N=60000, BASE=A.BB.two;
/* a pool of one man, so the pick is certain and only his rating varies; mean is set to the reference we compare to */
const one=(r,mean)=>({w:[1],T:1,mean:mean,P:[{pl:{r:r},R:{pts2:1,tpm:1},sc:1}]});
const rate=(r,mean)=>{ const rng=mk(); let h=0;
  for(let k=0;k<N;k++)if(A.bbShotMake(rng,{sh:{two:one(r,mean),three:null}},false,BASE))h++; return h/N };
console.log('    '+PAGE+'   engine '+A.ENGINE_V+'   BB.two '+BASE+'   w '+A.BB_SHOT_W);
const MEAN=60, BANDS=[40,50,60,70,80];
const rs=BANDS.map(b=>rate(b,MEAN));
console.log('      a man against a pool whose typical shooter is '+MEAN+':');
console.log('      '+BANDS.map((b,i)=>b+':'+rs[i].toFixed(4)).join('   '));
const fail=[];
if(A.ENGINE_V>=60){
  const mid=rs[BANDS.indexOf(MEAN)];
  if(Math.abs(mid-BASE)>0.01)fail.push('a typical shooter makes '+mid.toFixed(4)+', not BB.two '+BASE);
  for(let i=1;i<rs.length;i++)if(rs[i]<rs[i-1]-1e-9)fail.push('not monotonic at '+BANDS[i]);
  if(rs[rs.length-1]-rs[0]<=0.02)fail.push('the gap is only '+(rs[rs.length-1]-rs[0]).toFixed(4));
  console.log('      top minus bottom: '+(rs[rs.length-1]-rs[0]).toFixed(4));
  console.log(fail.length?('MISMATCH '+fail.join('; '))
    :'MATCH the man taking the shot decides it, a typical shooter is left on BB.two, and better is better');
}else{
  const flat=rs.every(v=>Math.abs(v-rs[0])<1e-12);
  console.log(flat?'MATCH on engine '+A.ENGINE_V+': the gate holds, every rating shoots the same, correct below 60'
    :'MISMATCH the gate leaks on engine '+A.ENGINE_V+': '+JSON.stringify(rs));
}
process.exit(fail.length?1:0);
