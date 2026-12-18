/* High-powered version. The league's two receivers differ by only about 10 rating points, so 32 clubs cannot
   settle it. Make the SECOND receiver far better than the first and see whether the ball follows him.
   If share is set by slot and not by the man, a 90 at WR2 still catches less than a 60 at WR. That is exactly
   Ian's "every pixel should be determined by their rating". */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
function run(seed,flip){
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  const before={wr:R[2].r, wr2:R[3].r};
  if(flip){ /* make WR2 far the better man, rating AND profile together */
    const p=R[3], K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p);
    const b4=p.r; p.r=Math.min(99,b4+30); p.at=K.map(k=>base[k]+(p.r-b4)); p.ar=p.r;
    const q=R[2], K2=A.attrKeys(A.attrGrp(q)), b2=A.attrOf(q);
    const c4=q.r; q.r=Math.max(40,c4-15); q.at=K2.map(k=>b2[k]+(q.r-c4)); q.ar=q.r; }
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const a=R[2].st2||{}, b=R[3].st2||{};
  return {wr:R[2].r, wr2:R[3].r, reca:a.rec||0, recb:b.rec||0, before:before};
}
[5,123456,7].forEach(sd=>{
  const n=run(sd,false), f=run(sd,true);
  const sh=x=>x.reca+x.recb?((x.recb/(x.reca+x.recb))*100).toFixed(1)+'%':'n/a';
  console.log('    seed '+String(sd).padStart(6)+':');
  console.log('      as generated: WR '+n.wr+' caught '+n.reca+',  WR2 '+n.wr2+' caught '+n.recb+'   WR2 share '+sh(n));
  console.log('      WR2 made far better: WR '+f.wr+' caught '+f.reca+',  WR2 '+f.wr2+' caught '+f.recb+'   WR2 share '+sh(f));
  console.log('      '+(sh(n)===sh(f)?'>>> IDENTICAL: the ball does not follow the better man':'>>> share moved'));
});
