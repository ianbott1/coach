/* Hypothesis: the three men drawn beside the tackle only move the sim when the tackle is HURT, which is why
   seed 5 came back byte-identical (411 points to 411, 94 pancakes to 94) while three other seeds moved.
   Measured, not assumed: count the games slot 4 missed in each seed. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
[5,123456,7,99].forEach(sd=>{
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick']});
  A.newDynasty('Denver',sd,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam;
  let hurt4=0, steps=0;
  let n=0; while(n++<400){ A.doAdvance(); steps++;
    const H=(A.SEA.inj&&A.SEA.inj[my])||[];
    if(H.some(e=>e&&e.idx===4&&e.w>0))hurt4++;
    if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  console.log('    seed '+String(sd).padStart(6)+': the tackle at slot 4 was carrying an injury on '+hurt4+' of '+steps+' steps');
});
