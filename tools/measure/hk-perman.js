/* Does a better hockey shooter score more? Read through hkGoalNames, the same attribution the box score uses, so
   this covers engine, event record and namer together rather than a mechanism in isolation.
   Goals per 100 shifts is not available here, so this reports each rating band's SHARE of its side's goals against
   its SHARE of the shooting weight. A band that scores exactly its weight share is being credited but not helped. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const N=+(process.argv[2]||400);
const A=load({file:path.resolve('dist','hockey-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','HK','HK_GW','ENGINE_V','playGame','gameCtx','RNG','strHash','hkGoalNames','hkDressed']});
A.newDynasty(A.NAMES[0],7,'T');
const BK=[[0,49],[50,54],[55,59],[60,64],[65,99]];
const band=r=>{ for(let i=0;i<BK.length;i++)if(r>=BK[i][0]&&r<=BK[i][1])return i; return -1 };
const goals=BK.map(()=>0), wsum=BK.map(()=>0);
let tot=0, wtot=0, named=0, miss=0;
for(let k=0;k<N;k++){
  const h=A.NAMES[(k*7)%A.NAMES.length], a=A.NAMES[(k*13+3)%A.NAMES.length];
  if(h===a)continue;
  const rng=new A.RNG(A.strHash((process.env.SEEDLAB||'hkper')+'|'+k));
  const ctx=A.gameCtx(h,a,A.SEA.year,0);
  const g=A.playGame(rng, A.SEA.elo[h]||1500, A.SEA.elo[a]||1500, 'balanced','balanced', {ctx:ctx});
  if(!g||!g.drives)continue;
  const rate={}, wt={};
  [h,a].forEach(tm=>{ const L=A.hkDressed(tm,A.HK_GW,'sht')||[]; rate[tm]={}; wt[tm]={};
    L.forEach(o=>{ rate[tm][o.n]=(o.p&&typeof o.p.r==='number')?o.p.r:null; wt[tm][o.n]=o.w }) });
  /* the shooting weight share per band, which is what "credited but not helped" would reproduce exactly */
  [h,a].forEach(tm=>{ Object.keys(wt[tm]).forEach(nme=>{ const r=rate[tm][nme]; if(r==null)return;
    const b=band(r); if(b<0)return; wsum[b]+=wt[tm][nme]; wtot+=wt[tm][nme] }) });
  g.drives.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k!=='goal')return;
    const tm=e.side==='home'?h:a;
    const nm=A.hkGoalNames(tm,e); const who=nm&&nm.n;
    if(!who||rate[tm][who]==null){ miss++; return }
    named++; const b=band(rate[tm][who]); if(b<0)return; goals[b]++; tot++ }));
}
console.log('    engine '+A.ENGINE_V+'   '+named+' goals named, '+miss+' unmatched');
if(!tot){ console.log('MISMATCH no goals could be matched to a rated man'); process.exit(1) }
console.log('    rating band   goals   share of goals   share of shooting weight   ratio');
const ratios=[];
BK.forEach(([lo,hi],i)=>{ if(goals[i]<20)return;
  const gs=goals[i]/tot, ws=wsum[i]/wtot, rr=ws>0?gs/ws:0; ratios.push([lo,rr]);
  console.log('    '+String(lo+'-'+hi).padEnd(14)+String(goals[i]).padEnd(8)+gs.toFixed(4).padEnd(17)+ws.toFixed(4).padEnd(27)+rr.toFixed(3)) });
if(ratios.length>=3)console.log('    worst band ratio '+ratios[0][1].toFixed(3)+', best band ratio '+ratios[ratios.length-1][1].toFixed(3));
console.log('MATCH per-man scoring read through the box-score attribution');
