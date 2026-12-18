/* Acceptance for the rating-weighted receiver pick, measured through the real pipeline (fbRcvPick lives inside a
   closure, so it cannot be called directly: CLAUDE.md's rule is that the formula is not the measurement anyway).
   Same seeds both sides, games WATCHED (watchMode always), so the live ledger path is the one under test.
   The better man is put at slot 3, the weaker at slot 2, so any gain for slot 3 is the rating working against the
   slot's own 62/38 bias. Reports the better man's share of the pair's catches on each engine. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
/* CORRECTED: the earlier version compared engine 58 against 59, which also switches on the four-man line, so the
   two arms played different drives and the reading was meaningless. The control is FB_RCV_K=0 against a higher K,
   BOTH at engine 59: K=0 makes the logistic tilt reduce exactly to the old threshold, so the line change and
   everything else is held constant and only the rating tilt varies. */
function season(seed,K,gap){
  process.env.ENGINE_NOW='59'; if(K!=null)process.env.FB_RCV_K=String(K); else delete process.env.FB_RCV_K;
  const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp','ENGINE_V']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='always';
  const R=A.SEA.roster[A.SEA.userTeam];
  if(gap){ const set=(p,to)=>{ const K=A.attrKeys(A.attrGrp(p)), b=A.attrOf(p), b4=p.r;
      p.r=to; p.at=K.map(k=>b[k]+(to-b4)); p.ar=p.r };
    set(R[2],Math.max(40,70-gap/2)); set(R[3],Math.min(99,70+gap/2)) }
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const a=((R[2]||{}).st2||{}).rec||0, b=((R[3]||{}).st2||{}).rec||0;
  return {eng:A.ENGINE_V, a:a, b:b, r2:R[2].r, r3:R[3].r, share:a+b?b/(a+b):null};
}
const GAP=+(process.env.GAP||40), SEEDS=(process.env.SEEDS||'5,7,123456,99').split(',').map(Number);
console.log('    the BETTER man is at slot 3, against the slot\'s own 38% bias. gap '+GAP+' rating points.');
const out={58:[],59:[]};
SEEDS.forEach(s=>{
  const x=season(s,0,GAP), y=season(s,8,GAP);
  out[58].push(x.share); out[59].push(y.share);
  console.log('    seed '+String(s).padStart(6)+'   K=0: '+x.a+'/'+x.b+' = '+(x.share*100).toFixed(1)+'%'
    +'    K=8: '+y.a+'/'+y.b+' = '+(y.share*100).toFixed(1)+'%');
});
const m=v=>{ const f=v.filter(x=>x!=null); return f.length?f.reduce((a,b)=>a+b,0)/f.length*100:0 };
console.log('    MEAN share for the better man:  K=0 '+m(out[58]).toFixed(1)+'%   K=8 '+m(out[59]).toFixed(1)+'%');
console.log('    '+(m(out[59])>m(out[58])+3?'>>> the ball now follows the better man':'>>> NO CLEAR EFFECT: do not claim one'));
