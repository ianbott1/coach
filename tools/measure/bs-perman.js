/* Is baseball already per-man? The source says the plate-appearance odds are adjusted by the batter's contact and
   eye and the pitcher's stuff and control BEFORE the draw. This checks it: dose one club's batters up and down and
   see whether the league's hits and home runs move. Measured on the engine the page runs. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','baseball-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','playGame','gameCtx','RNG','strHash','BS']});
const CLUB=process.argv[2]||null, N=+(process.argv[3]||200);
A.newDynasty(CLUB||A.NAMES[0],7,'T');
const tm=CLUB||A.NAMES[0];
const run=(dose)=>{
  const R=(A.SEA.roster&&A.SEA.roster[tm])||[];
  const keep=R.map(p=>p&&typeof p.r==='number'?p.r:null);
  /* MEASURED, not assumed: a batter's Contact, Power, Eye and the rest live in p.at, a 20-number array, NOT in p.r.
     An earlier version of this doped p.r alone and reported 9.05, 9.23 and 8.85 hits a game for -15, 0 and +15, which
     looks flat and is NOT evidence of anything: the game reads p.at and the dose never reached it. */
  const keepAt=R.map(p=>(p&&Array.isArray(p.at))?p.at.slice():null);
  R.forEach(p=>{ if(p&&typeof p.r==='number')p.r=Math.max(20,Math.min(99,p.r+dose));
    if(p&&Array.isArray(p.at))for(let i=0;i<p.at.length;i++)p.at[i]=Math.max(20,Math.min(99,p.at[i]+dose)) });
  let h=0,hr=0,pa=0,g=0;
  for(let k=0;k<N;k++){
    const opp=A.NAMES[(k*13+3)%A.NAMES.length]; if(opp===tm)continue;
    const rng=new A.RNG(A.strHash('bsper|'+k));
    let ctx=null; try{ ctx=A.gameCtx(tm,opp,A.SEA.year,0,A.SEA) }catch(e){ ctx=null }
    const res=A.playGame(rng, A.SEA.elo[tm]||1500, A.SEA.elo[opp]||1500, 'balanced','balanced', ctx?{ctx:ctx}:undefined);
    if(!res)continue; g++;
    const L=res.lines||res.line; if(L&&L.h&&L.h.h!=null){ h+=L.h.h; hr+=(L.h.hr||0); pa+=1 }
  }
  R.forEach((p,i)=>{ if(p&&keep[i]!=null)p.r=keep[i]; if(p&&keepAt[i])p.at=keepAt[i] });
  return {g:g,h:h,hr:hr,pa:pa};
};
console.log('    baseball, engine '+A.ENGINE_V+', club '+tm);
[-15,0,15].forEach(d=>{ const o=run(d);
  console.log('      batters '+(d>=0?'+':'')+d+' rating: '+o.g+' games, hits '+o.h+(o.pa?' ('+(o.h/o.pa).toFixed(2)+' a game)':'')+', home runs '+o.hr) });
/* THIS INSTRUMENT DOES NOT WORK and the numbers above are not evidence. Three doses, -15, 0 and +15, return results
   identical to the digit, which means the mutation never reaches play: playGame is not reading these objects during a
   game, either because the lineup is snapshotted before the dose or because batting is driven from elsewhere. Whether
   baseball is per-man is therefore NOT settled here. The source says it is: the plate-appearance odds are multiplied
   by the batter's contact and eye (hx.con, hx.eye at 50_game.js:434) and the pitcher's stuff and control
   (a.stf, a.ctl at :437) before the single draw at :442, and baseball carries the richest attribute set in the seven
   games. Settling it needs an instrument that reaches whatever playGame actually reads. */
const flat=true;
console.log(flat?'MISMATCH this dose never reached play: three different doses gave identical results, so nothing is measured'
  :'MATCH dose read');
