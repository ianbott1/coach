/* Does a baseball attribute drive the season? PAIRED seeds, so the seed's own variance cancels.
   Round 165's ruling: one season swings about 60 runs under ANY perturbation, so a single column measures nothing.
   This runs the SAME seed with and without the dose and keeps the DIFFERENCE, then reports the mean difference and
   its standard error over the seeds. An effect counts only when it clears about 2 SE, which is the design the
   soccer stamina work used and docs/PLAN-2026-12-15-night.md asks for.
     KEY=fld DOSE=1 SEED=5 node tools/measure/bs-sweep.js      one pair, prints one line for the collector
   The dose sets p.at (an ARRAY, with p.ar===p.r) on the nine who bat: attrOf derives a fresh object per call and
   ignores an object, so the array form is the only one that reaches the engine. */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const FILE=process.env.DIST?path.resolve(process.env.DIST,'baseball-coach-pro.html'):path.join(__dirname,'..','..','dist','site','baseball-coach-pro.html');
const KEY=process.env.KEY||'fld', DOSE=+(process.env.DOSE||1), SEED=+(process.env.SEED||5), CLUB=process.env.CLUB||'Boston';
function season(dose){
  const A=load({file:FILE,expose:['newDynasty','SEA','S','attrOf','attrKeys','attrGrp','doAdvance','live','liveTick','answerLive']});
  A.newDynasty(CLUB,SEED,'T'); const my=A.S.myTeam; A.SEA.userTeam=my;
  let moved=0;
  if(dose){ (A.SEA.roster[my]||[]).slice(0,9).forEach(p=>{
    if(!p)return; const K=A.attrKeys(A.attrGrp(p)); if(!K.includes(KEY))return;
    const a=A.attrOf(p); const at=K.map(k=>a[k]);
    K.forEach((k,j)=>{ if(k===KEY)at[j]=Math.max(1,Math.min(99,at[j]+dose)) });
    p.at=at; p.ar=p.r; moved++ }) }
  if(dose&&!moved)throw new Error(`the dose reached nobody: ${KEY} is not in this group`);
  /* WRITE=1 with DOSE=0 is the CONTROL: it writes p.at back unchanged on the same men, so a difference can only come
     from the harness, not from the values. Any non-zero mean here invalidates every column. */
  if(!dose&&process.env.WRITE){ (A.SEA.roster[my]||[]).slice(0,9).forEach(p=>{
    if(!p)return; const K=A.attrKeys(A.attrGrp(p)); if(!K.includes(KEY))return;
    const a2=A.attrOf(p); p.at=K.map(k=>a2[k]); p.ar=p.r }) }
  let guard=0;
  while(A.SEA.phase!=='done'&&guard++<700){ A.doAdvance();
    let n=0; while(A.live&&!A.live.done&&n++<900){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  let rf=0,ra=0,gs=0;
  A.SEA.weeks.forEach(W=>(W.games||[]).forEach(g=>{ if(!g||g.hp==null)return;
    const mine=g.home===my?'h':(g.away===my?'a':null); if(!mine)return; gs++;
    if(mine==='h'){ rf+=g.hp; ra+=g.ap } else { rf+=g.ap; ra+=g.hp }
    /* The HITS columns went in round 167. They were dead twice over AND reported a confident zero: both
       blocks walked `g.innings`, which this game does not have (the field is `g.drives`), and the first then
       added a literal 0 whatever it found. A measuring tool that prints 0 for "no effect" is worse than one
       that prints nothing, so these were removed rather than patched.
       What a replacement must settle, measured 17 December: the per-entry `hits` IS there and is a cumulative
       PAIR, the last entry carrying the game's total ([5,13] over [[1,0],[3,3],...]). Its ORDER is NOT
       established. The events cannot settle it: `e.hit` is a flag on run-scoring events, not a hits counter,
       and counting it gave 101 hits across 24 games where the true figure is an order higher. Establish the
       order against the box score before trusting either element. */
  }));
  const rec=A.SEA.rec[my]||[0,0];
  return {w:rec[0]|0,l:rec[1]|0,rf,ra,gs,moved};
}
const a=season(0), b=season(DOSE);
if(a.gs!==b.gs)console.log(`  NOTE games played differ: ${a.gs} vs ${b.gs}`);
const d=(x,y)=>`${y-x>=0?'+':''}${y-x}`;
console.log(`PAIR ${KEY} +${DOSE} seed ${SEED} ${CLUB}: wins ${a.w}->${b.w} (${d(a.w,b.w)})  runs for ${a.rf}->${b.rf} (${d(a.rf,b.rf)})  against ${a.ra}->${b.ra} (${d(a.ra,b.ra)})  dosed ${b.moved}`);
