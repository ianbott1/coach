/* The one user-visible site of the engine-59 receiver work, measured on its own. scoreText in 70_watch names the
   man who caught a touchdown with a flat coin flip on 58 (rng.r()<0.62?2:3): a 99 and a 48 were named equally
   often. Season catch totals cannot see this, because the bulk of catches come from the drive clip's B.tw, which
   already weights by route running and hands. So count the TOUCHDOWN CATCHES themselves (st2.ctd), with the better
   man at slot 3 against the slot's own 62/38 bias toward slot 2.
   Control: FB_RCV_K=0 against a higher K, BOTH at engine 59, so the four-man line and everything else is held. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
function season(seed,K,gap){
  process.env.ENGINE_NOW='59'; if(K!=null)process.env.FB_RCV_K=String(K); else delete process.env.FB_RCV_K;
  const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp','ENGINE_V']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='always';
  const R=A.SEA.roster[A.SEA.userTeam];
  if(gap){ const set=(p,to)=>{ const K2=A.attrKeys(A.attrGrp(p)), b=A.attrOf(p), b4=p.r;
      p.r=to; p.at=K2.map(k=>b[k]+(to-b4)); p.ar=p.r };
    set(R[2],Math.max(40,70-gap/2)); set(R[3],Math.min(99,70+gap/2)) }
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const a=((R[2]||{}).st2||{}).ctd||0, b=((R[3]||{}).st2||{}).ctd||0;
  return {a:a,b:b,share:a+b?b/(a+b):null,r2:R[2].r,r3:R[3].r};
}
const GAP=+(process.env.GAP||40), SEEDS=(process.env.SEEDS||'5,7,123456').split(',').map(Number);
console.log('    TOUCHDOWN catches. the better man is at slot 3, against the slot\'s own 38% bias. gap '+GAP+'.');
const A=[],B=[];
SEEDS.forEach(s=>{ const x=season(s,0,GAP), y=season(s,8,GAP);
  if(x.share!=null)A.push(x.share); if(y.share!=null)B.push(y.share);
  console.log('    seed '+String(s).padStart(6)+'   K=0: '+x.a+'/'+x.b+' TDs = '+(x.share==null?'n/a':(x.share*100).toFixed(0)+'%')
    +'    K=8: '+y.a+'/'+y.b+' TDs = '+(y.share==null?'n/a':(y.share*100).toFixed(0)+'%')) });
const m=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length*100:0;
console.log('    MEAN of the better man\'s touchdown catches:  K=0 '+m(A).toFixed(1)+'%   K=8 '+m(B).toFixed(1)+'%');
console.log('    '+(m(B)>m(A)+5?'>>> the touchdown now goes to the better man':'>>> NO EFFECT: do not claim one'));
