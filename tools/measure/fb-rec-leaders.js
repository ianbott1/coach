/* Realism gate for the rating-driven share. Raising the star coefficient also concentrates the ball: the weights
   are [ws(2)*star(2), ws(3)*star(3), 1-ws(2)-ws(3)], and that last bucket (everyone else: the back, the tight end,
   the depth) is FIXED at 0.55, so a bigger star multiplier takes catches off it. Ian would notice a league where
   one man catches 200 balls and nobody else catches any.
   Reports, per engine: the league's leading receiver, the top two's combined share of their club's completions,
   and the spread, over a full simmed season of 32 clubs. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
function season(K){
  if(K!=null)process.env.FB_STAR_K=String(K); else delete process.env.FB_STAR_K;
  const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick']});
  A.newDynasty('Denver',5,'T'); A.S.watchMode='never';
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const recs=[], shares=[];
  Object.keys(A.SEA.roster||{}).forEach(t=>{ const R=A.SEA.roster[t]; if(!R)return;
    const a=((R[2]||{}).st2||{}).rec||0, b=((R[3]||{}).st2||{}).rec||0;
    const cmp=((R[0]||{}).st2||{}).cmp||0;
    if(a)recs.push(a); if(b)recs.push(b);
    if(cmp>50)shares.push((a+b)/cmp) });
  recs.sort((x,y)=>y-x);
  const mean=v=>v.length?v.reduce((s,x)=>s+x,0)/v.length:0;
  return {lead:recs[0]||0, fifth:recs[4]||0, med:recs[Math.floor(recs.length/2)]||0,
    share:mean(shares), n:recs.length};
}
const KS=(process.env.KS||'0.25,0.95').split(',').map(Number);
console.log('    K       league leader   5th   median   top two\'s share of completions');
KS.forEach(K=>{ const r=season(K);
  console.log('    '+String(K).padEnd(7)+' '+String(r.lead).padStart(10)+'  '+String(r.fifth).padStart(5)
    +'  '+String(r.med).padStart(6)+'   '+(r.share*100).toFixed(1)+'%'+(K===0.25?'   <- engine 58 today':'')) });
