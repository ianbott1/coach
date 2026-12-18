/* Measure FB_STAR59 instead of choosing it. The share a receiver takes is ws(i)*star(i), slot base times a rating
   multiplier 1+((r-58)/22)*K. On 58 K is 0.25 and the slot wins. This sweeps K and reports two things:
     EXTREME: a 99 at the second spot against a 48 at the first, which must clearly favour the better man.
     NORMAL : the league's own spread, about ten rating points, which must stay a modest tilt and not a landslide.
   FB_STAR_K in the environment overrides the gate, so no rebuild is needed per value. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST=process.env.DIST||'dist';
function run(seed,K,flip){
  process.env.FB_STAR_K=String(K);
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='never';
  const R=A.SEA.roster[A.SEA.userTeam];
  const set=(p,to)=>{ const K2=A.attrKeys(A.attrGrp(p)), b=A.attrOf(p), b4=p.r;
    p.r=to; p.at=K2.map(k=>b[k]+(to-b4)); p.ar=p.r };
  if(flip==='extreme'){ set(R[3],99); set(R[2],48) }
  if(flip==='normal'){ set(R[3],R[2].r+10) }        /* the better man is the SECOND receiver by ten points */
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const a=(R[2].st2||{}).rec||0, b=(R[3].st2||{}).rec||0;
  return a+b?b/(a+b):null;
}
const KS=(process.env.KS||'0.25,0.6,0.95,1.4').split(',').map(Number);
console.log('    K      a 99 against a 48      the league\'s own +10');
KS.forEach(K=>{
  const ex=[5,123456,7].map(s=>run(s,K,'extreme')).filter(v=>v!=null);
  const no=[5,123456,7].map(s=>run(s,K,'normal')).filter(v=>v!=null);
  const m=v=>v.length?(v.reduce((a,b)=>a+b,0)/v.length*100).toFixed(1)+'%':'n/a';
  console.log('    '+String(K).padEnd(6)+' '+m(ex).padStart(10)+'            '+m(no).padStart(10)
    +(K===0.25?'   <- engine 58 today':''));
});
