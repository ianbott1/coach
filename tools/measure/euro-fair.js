/* Does playing your European ties leave your DOMESTIC season as good as it was?
   Build 1 isolates a played tie (no league Elo, no injuries, no morale, no poll, no award, no extra talent
   tick), but the league is still a different random realisation, because the tie sits in the week pipeline.
   A different realisation is harmless; a biased one is a bug. So: the same seeds on both builds, and the
   user's own league finish compared. Prints points, position and the title, per seed and in aggregate. */
const path=require('path'); const R='/Users/ianbott/football-coach-new';
const {load}=require(path.join(R,'test','harness.js'));
const FILE=process.env.FILE, CLUB=process.env.CLUB||'Arsenal';
const SEEDS=(process.env.SEEDS||'1,2,3,4,5,6,7,8').split(',').map(Number);
const rows=[];
SEEDS.forEach(sd=>{
  const G=load({file:path.resolve(FILE),settable:['live'],
    expose:['NAMES','SEA','S','newDynasty','doAdvance','LEAGUE','CONF','DIVS']});
  G.newDynasty(CLUB,sd,'T');
  let g=0; while(g++<400){ if(G.SEA.step>=G.LEAGUE.weeks)break; G.doAdvance() }
  const pts=t=>{ const r=(G.SEA.rec||{})[t]||[0,0]; const d=(G.SEA.drw||{})[t]||0; return r[0]*3+d };
  const tier1=G.NAMES.filter(t=>G.DIVS[G.CONF[t]]&&G.DIVS[G.CONF[t]].tier===1);
  const table=tier1.slice().sort((x,y)=>pts(y)-pts(x));
  const pos=table.indexOf(CLUB)+1;
  rows.push({seed:sd,pts:pts(CLUB),pos:pos,champ:table[0],euro:(G.SEA.euro&&(G.SEA.euro.res||[]).filter(r=>r.live).length)||0});
});
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
console.log(`  ${path.basename(FILE)} | ${CLUB} over ${rows.length} seeds`);
rows.forEach(r=>console.log(`    seed ${r.seed}: ${r.pts} points, finished ${r.pos}, champions ${r.champ}, ties played ${r.euro}`));
console.log(`  MEAN points ${mean(rows.map(r=>r.pts)).toFixed(1)}, MEAN finish ${mean(rows.map(r=>r.pos)).toFixed(2)}`);
console.log(JSON.stringify({file:path.basename(FILE),pts:rows.map(r=>r.pts),pos:rows.map(r=>r.pos),live:rows.map(r=>r.euro)}));
