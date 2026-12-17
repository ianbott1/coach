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
  let rf=0,ra=0,gs=0,hf=0,ha=0;
  A.SEA.weeks.forEach(W=>(W.games||[]).forEach(g=>{ if(!g||g.hp==null)return;
    const mine=g.home===my?'h':(g.away===my?'a':null); if(!mine)return; gs++;
    if(mine==='h'){ rf+=g.hp; ra+=g.ap } else { rf+=g.ap; ra+=g.hp }
    /* HITS, from the innings' own running total, which is the last `hits` entry (round 165: it is cumulative) */
    const D=g.innings||g.inn||[]; if(D.length){ const L=D[D.length-1];
      if(L&&L.hits!=null){ /* one running total a game; split is not carried, so count it as the game's hits */ hf+=0 } }
  }));
  /* the at-bat ledger carries the hits per side: ev entries with hit=1 */
  A.SEA.weeks.forEach(W=>(W.games||[]).forEach(g=>{ if(!g||g.hp==null)return;
    const mine=g.home===my?'home':(g.away===my?'away':null); if(!mine)return;
    (g.innings||[]).forEach(d=>(d.ev||[]).forEach(e=>{ if(!e||!e.hit)return;
      if(e.side===mine)hf+=e.hit; else ha+=e.hit })) }));
  const rec=A.SEA.rec[my]||[0,0];
  return {w:rec[0]|0,l:rec[1]|0,rf,ra,gs,moved,hf,ha};
}
const a=season(0), b=season(DOSE);
if(a.gs!==b.gs)console.log(`  NOTE games played differ: ${a.gs} vs ${b.gs}`);
const d=(x,y)=>`${y-x>=0?'+':''}${y-x}`;
console.log(`PAIR ${KEY} +${DOSE} seed ${SEED} ${CLUB}: wins ${a.w}->${b.w} (${d(a.w,b.w)})  runs for ${a.rf}->${b.rf} (${d(a.rf,b.rf)})  against ${a.ra}->${b.ra} (${d(a.ra,b.ra)})  HITS for ${a.hf}->${b.hf} (${d(a.hf,b.hf)})  against ${a.ha}->${b.ha} (${d(a.ha,b.ha)})  dosed ${b.moved}`);
