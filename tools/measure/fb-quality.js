/* Is there a QUALITY path for a lineman: does a BETTER tackle win more games?
   The first attempt could not answer it. Raising slot 4's rating by +20 made the team worse in three seeds of four
   (-1, -6, -2 wins) and the QB control came back IDENTICAL in two, which is incoherent as a quality signal. The
   reason is that one football season is a sample of one, and ANY perturbation reshuffles the random stream, so
   "this season moved" tells you nothing about whether the thing you changed matters.
   So: means over many seeds, with 2SE, and a NULL CONTROL that provably cannot matter. Slot 39 is the fourth-tier
   reserve at position 9; fbShapeOf takes the first fit man, measured to be slot 4 (or 14) at the line and never
   24 or 34, so a deep reserve enters nothing. If the null control moves the mean as much as the line does, then
   this whole method measures reshuffling and not quality, and it must say so. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
const UP=+(process.env.UP||20), N=+(process.env.SEEDS||8);
function run(seed,slot){
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  if(slot!=null&&R[slot]){ const p=R[slot], K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p);
    if(K.length&&base){ const b4=p.r; p.r=Math.min(99,b4+UP); p.at=K.map(k=>base[k]+(p.r-b4)); p.ar=p.r } }
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const rec=(A.SEA.rec&&A.SEA.rec[my])||[0,0]; let pf=0;
  (A.SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(x=>{ if(!x||x.hp==null)return;
    if(x.home===my)pf+=x.hp; else if(x.away===my)pf+=x.ap }));
  return {w:rec[0]||0,pf:pf};
}
const seeds=[5,123456,7,99,2024,31337,811,1234,77,404,909,606].slice(0,N);
const arms={'LINE slot 4':4,'QB slot 0':0,'NULL reserve slot 39':39};
const out={}; Object.keys(arms).forEach(k=>out[k]=[]);
seeds.forEach(sd=>{ const base=run(sd,null);
  Object.keys(arms).forEach(k=>{ const r=run(sd,arms[k]); out[k].push(r.w-base.w) }) });
console.log('    raising r AND attributes together by +'+UP+' (gap unchanged), '+N+' seeds, paired');
Object.keys(arms).forEach(k=>{ const v=out[k], n=v.length, m=v.reduce((a,b)=>a+b,0)/n;
  const sd=Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1)), se=sd/Math.sqrt(n);
  console.log('      '+k.padEnd(22)+' wins mean '+(m>=0?'+':'')+m.toFixed(2).padStart(6)
    +'  SD '+sd.toFixed(2)+'  2SE '+(2*se).toFixed(2)
    +'   '+(Math.abs(m)>2*se?'REAL':'not detectable')+'   deltas '+JSON.stringify(v)); });
