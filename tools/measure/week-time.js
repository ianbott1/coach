/* How long one press of Sim takes, in each game: the median and the worst of the first n steps, headless and without
   a screen. The number depends on the machine: compare two builds run one after the other.
     node tools/measure/week-time.js <dist> <n> lg ...      PROF=1 names the functions that took it */
const {load}=require('../../test/harness.js'),path=require('path');
const F={nfl:'football-coach-pro',cfb:'football-coach',nba:'basketball-coach-pro',ncaab:'basketball-coach',nhl:'hockey-coach-pro',epl:'soccer-coach',mlb:'baseball-coach-pro'};
const [,,dist,n,...L]=process.argv; for(const lg of L.length?L:Object.keys(F)){ const A=load({file:path.join(dist,F[lg]+'.html'),expose:['S','SEA','NAMES','newDynasty','simAdvance']}); A.newDynasty(A.NAMES[7],5,'T'); const T=[];
  for(let i=0;i<+n&&A.SEA.phase!=='done';i++){ const t=process.hrtime.bigint(); A.simAdvance(); T.push(Number(process.hrtime.bigint()-t)/1e6) } T.sort((a,b)=>a-b); console.log(`${lg}: median ${Math.round(T[T.length>>1])} ms, worst ${Math.round(T[T.length-1])} ms over ${T.length}`) }
