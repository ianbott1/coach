/* Does the offensive line move the SIMULATION? CLAUDE.md records this as UNMEASURED and warns against concluding
   either way, because the two obvious levers are fake: attrOf derives a fresh object per call, and .r is no lever
   since fbShapeOf sums a GAP between an attribute and the man's own rating.
   The real lever, proved in the control first: write p.at and set p.ar===p.r, which is the one branch of attrOf
   that returns a stored array. Measured on the tackle: str 73->109, rbk 69->105 at a +36 dose, and the club's
   blocking shape 0.146->2.954.
   Paired design: the same seed and club, once undosed and once dosed, one season each, so the only difference is
   the line. The dose is VERIFIED AGAIN AT THE END of every season, because a dose silently dropped mid-season
   would read exactly like "the line does not matter", which is the false-negative shape this file exists to avoid. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST=process.env.DIST||'/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
const PAGE=process.env.PAGE||'football-coach-pro.html';
const DOSE=+(process.env.DOSE||36), SEEDS=+(process.env.SEEDS||6);
/* Which of the four carries it? LINE=4 is the rated starter; LINE=14,24,34 are the three the XI draws beside
   him, who record no stat of their own. If only slot 4 moves the sim, the other three are decorative and rating
   them is a real feature; if all four move it, the line already has its weight and the work is labelling. */
const LINE=(process.env.LINE||'4,14,24,34').split(',').map(Number);
function season(seed,dose){
  const A=load({file:path.resolve(DIST,PAGE),
    expose:['newDynasty','SEA','S','doAdvance','POS','attrOf','attrKeys','attrGrp','ENGINE_V','live','answerLive','liveTick']});
  A.newDynasty('Denver',seed,'T');
  A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  let applied=0;
  if(dose){ LINE.forEach(i=>{ const p=R[i]; if(!p)return;
    const K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p); if(!K.length||!base)return;
    p.at=K.map(k=>base[k]+DOSE); p.ar=p.r; applied++ }) }
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  /* the dose must STILL be live at the end, or a null is meaningless */
  let held=0;
  if(dose)LINE.forEach(i=>{ const p=R[i]; if(p&&Array.isArray(p.at)&&p.ar===p.r)held++ });
  const rec=(A.SEA.rec&&A.SEA.rec[my])||[0,0];
  let pf=0,pa=0,g=0;
  (A.SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(x=>{ if(!x||x.hp==null)return;
    if(x.home===my){pf+=x.hp;pa+=x.ap;g++} else if(x.away===my){pf+=x.ap;pa+=x.hp;g++} }));
  const ot=R[4], st=ot&&ot.st2?ot.st2:null;
  return {w:rec[0]||0,l:rec[1]||0,pf:pf,pa:pa,g:g,applied:applied,held:held,
          pan:st&&st.pan!=null?st.pan:null, ska:st&&st.ska!=null?st.ska:null};
}
console.log('    dose +'+DOSE+' on slots '+LINE.join(',')+', '+SEEDS+' seeds, paired, one season each');
const seeds=[5,123456,7,99,2024,31337,811,1234].slice(0,SEEDS);
seeds.forEach(sd=>{
  const a=season(sd,false), b=season(sd,true);
  if(b.applied!==LINE.length||b.held!==LINE.length){
    console.log('    seed '+sd+': DOSE NOT HELD (applied '+b.applied+', still live '+b.held+') - result discarded'); return }
  console.log('PAIR line +'+DOSE+' seed '+sd+' Denver: wins '+a.w+'->'+b.w+' ('+(b.w-a.w>=0?'+':'')+(b.w-a.w)+')'
    +'  points for '+a.pf+'->'+b.pf+' ('+(b.pf-a.pf>=0?'+':'')+(b.pf-a.pf)+')'
    +'  against '+a.pa+'->'+b.pa+' ('+(b.pa-a.pa>=0?'+':'')+(b.pa-a.pa)+')'
    +'  pancakes '+a.pan+'->'+b.pan+'  sacks allowed '+a.ska+'->'+b.ska+'  dosed '+b.held);
});
