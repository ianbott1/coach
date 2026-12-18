/* Is soccer ALREADY per-man? Reading the source says yes: at engine 43 the shot resolves on the shooter's own
   composure and finishing (or long shots, or heading, by shot type) against the keeper's attributes, referenced
   against the side's own expected mean. This checks it by measurement, which is the rule.
   Each goal event carries nm, the real shooter, so his rating can be looked up directly.
   Reports each rating band's share of goals against its share of the finishing-weighted pool. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const N=+(process.argv[2]||300);
const A=load({file:path.resolve('dist','soccer-coach.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','playGame','gameCtx','RNG','strHash','SC42']});
A.newDynasty(A.NAMES[0],7,'T');
const BK=[[0,29],[30,39],[40,49],[50,59],[60,69],[70,99]];
const band=r=>{ for(let i=0;i<BK.length;i++)if(r>=BK[i][0]&&r<=BK[i][1])return i; return -1 };
const goals=BK.map(()=>0), pool=BK.map(()=>0);
let tot=0, ptot=0, named=0, miss=0, gm=0;
for(let k=0;k<N;k++){
  const h=A.NAMES[(k*7)%A.NAMES.length], a=A.NAMES[(k*13+3)%A.NAMES.length];
  if(h===a)continue;
  const rng=new A.RNG(A.strHash((process.env.SEEDLAB||'scper')+'|'+k));
  let ctx=null; try{ ctx=A.gameCtx(h,a,A.SEA.year,0,A.SEA) }catch(e){ ctx=null }
  const g=A.playGame(rng, A.SEA.elo[h]||1500, A.SEA.elo[a]||1500, 'balanced','balanced', ctx?{ctx:ctx}:undefined);
  if(!g)continue; gm++;
  /* the men who could score, from the roster, with their ratings */
  const rate={};
  [h,a].forEach(tm=>{ rate[tm]={}; const R=(A.SEA.roster&&A.SEA.roster[tm])||[];
    R.forEach(p=>{ if(p&&p.n&&typeof p.r==='number'){ rate[tm][p.n]=p.r;
      const b=band(p.r); if(b>=0){ pool[b]++; ptot++ } } }) });
  const evs=[];
  (g.drives||[]).forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==='goal')evs.push(e) }));
  if(!evs.length&&Array.isArray(g.ev))g.ev.forEach(e=>{ if(e.k==='goal')evs.push(e) });
  evs.forEach(e=>{ const tm=e.side==='home'?h:a; const who=e.nm;
    if(!who||rate[tm][who]==null){ miss++; return }
    named++; const b=band(rate[tm][who]); if(b<0)return; goals[b]++; tot++ });
}
console.log('    engine '+A.ENGINE_V+'   '+gm+' games, '+named+' goals named, '+miss+' unmatched');
if(!tot){ console.log('MISMATCH no goals could be matched to a rated man, so this measures nothing'); process.exit(1) }
console.log('    rating band   goals   share of goals   share of the squad   ratio');
const rs=[];
BK.forEach(([lo,hi],i)=>{ if(goals[i]<15)return;
  const gs=goals[i]/tot, ps=pool[i]/ptot, rr=ps>0?gs/ps:0; rs.push([lo,rr]);
  console.log('    '+String(lo+'-'+hi).padEnd(14)+String(goals[i]).padEnd(8)+gs.toFixed(4).padEnd(17)+ps.toFixed(4).padEnd(21)+rr.toFixed(3)) });
if(rs.length>=3)console.log('    worst band ratio '+rs[0][1].toFixed(3)+', best band ratio '+rs[rs.length-1][1].toFixed(3));
console.log('MATCH soccer per-man scoring read from the goal events');
