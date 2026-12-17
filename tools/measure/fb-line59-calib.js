/* League-level calibration of engine 59's four-man line, against 58.
   test/calibrate.js CANNOT do this job: it builds its season object directly and never creates a dynasty, so
   ENGINE_V stays at the page's initial 1 and no engine gate fires at all. Run on both engines it printed identical
   output line for line, which is the very trap its own header records from round 164. The dynasty path is the only
   route that sets ENGINE_V (newDynasty takes it from ENGINE_NOW, which the build reads from the environment).
   Reported: league points per game and the SPREAD of club wins, which is what a change to a shape term can move. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST=process.env.DIST||'dist', PAGE=process.env.PAGE||'football-coach-pro.html';
const SEEDS=+(process.env.SEEDS||4), TEAM=process.env.TEAM||'Denver';
const wins=[], ppg=[];
let eng=null;
for(let s=0;s<SEEDS;s++){
  const seed=[5,123456,7,99,2024,31337][s];
  const A=load({file:path.resolve(DIST,PAGE),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','ENGINE_V']});
  A.newDynasty(TEAM,seed,'T'); A.S.watchMode='never'; eng=A.ENGINE_V;
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  let pts=0,g=0;
  (A.SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(x=>{ if(!x||x.hp==null)return; pts+=x.hp+x.ap; g++ }));
  if(g)ppg.push(pts/g);
  Object.keys(A.SEA.rec||{}).forEach(t=>{ const r=A.SEA.rec[t]; if(r)wins.push(r[0]||0) });
}
const stat=v=>{ const n=v.length, m=v.reduce((a,b)=>a+b,0)/n;
  return {n:n,m:m,sd:Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1))} };
const W=stat(wins), P=stat(ppg);
console.log('    engine '+eng+', '+SEEDS+' seasons of '+PAGE.replace('.html',''));
console.log('      points per game, league   mean '+P.m.toFixed(2)+'   (ARCHITECTURE target ~54 pro, ~54 college)');
console.log('      club wins                 mean '+W.m.toFixed(2)+'   SD '+W.sd.toFixed(2)+'   over '+W.n+' club-seasons');
