/* Which man does the OL position actually contribute, week by week? fbShapeOf takes fbOn(R,4,H,0), the first FIT
   man, and H comes from SEA.talent.active(t), not SEA.inj: my injury probe read the wrong structure and found 0.
   If slot 4 steps aside in the three seeds that moved and never in seed 5, the anomaly is explained. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
[5,123456,7,99].forEach(sd=>{
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','fbOn','POS']});
  A.newDynasty('Denver',sd,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  const seen={};
  let n=0; while(n++<400){
    let H=null; try{ H=A.SEA.talent?new Set(A.SEA.talent.active(my).map(x=>x.idx)):null }catch(e){}
    const j=A.fbOn(R,4,H,0);
    seen[j]=(seen[j]||0)+1;
    A.doAdvance();
    if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  console.log('    seed '+String(sd).padStart(6)+': the OL slot contributing, by step: '+JSON.stringify(seen));
});
