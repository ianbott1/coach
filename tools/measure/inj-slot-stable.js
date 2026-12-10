/* round 146: does an injury's slot get reused by a fit replacement? Compare the name recorded ON the injury
   entry (e.who, written at 20_engine.js:317) with the man who occupies that slot now (R[e.idx].n). If they
   differ, hl-hurt's hurt set is holding the REPLACEMENT's name, which is why a fit man reads as hurt. */
const path=require('path');const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:'/Users/ianbott/football-coach-new/dist/basketball-coach-pro.html',settable:['live'],
  expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive']});
A.newDynasty('Orlando',5,'T');
let diff=0,same=0,shown=0;
for(let g=0;g<20&&A.SEA.phase==='week';g++){
  const my=A.S.myTeam, R=A.SEA.roster[my], L=A.SEA.talent.inj[my]; const taken=new Set(L.map(e=>e.idx));
  for(let i=0;i<R.length;i++){ const pl=R[i]; if(pl&&!taken.has(i)){ L.push({m:0,w:3,k:pl.p,idx:i,who:pl.n,rating:pl.r}); break } }
  A.doAdvance(); if(!A.live)continue;
  A.SEA.talent.active(my).forEach(e=>{ const now=A.SEA.roster[my][e.idx];
    if(now&&String(now.n)!==String(e.who)){ diff++; if(shown++<4)console.log('  slot '+e.idx+': hurt man "'+e.who+'", but that slot now holds "'+now.n+'"') }
    else same++ });
  let m=0; while(A.live&&!A.live.done&&m++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
}
console.log('  entries whose slot now holds a DIFFERENT man: '+diff+'; still the same man: '+same);
console.log(diff?'SLOT REUSED':'SLOT STABLE');
