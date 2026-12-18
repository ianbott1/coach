/* THE DECISIVE TEST of a finding much bigger than the line. Raising one man's rating by +20 with his profile
   unchanged moved nothing (line mean -0.88, QB mean -0.25, both not detectable, 5 and 6 of 8 seeds exactly zero),
   while a reserve who enters nothing gave exactly 0.00 in all eight, so the probe is sound.
   That says this football engine responds to a player's PROFILE and not his RATING. If that is true, then a club
   whose every man is twenty points better should win no more games. That is the test. If a whole roster dosed +20
   wins no more, the finding is real and it is far more important than the tight end.
   Control in the same run: the same +20 applied as a PROFILE change (attributes up, rating held), which the first
   sweep showed is worth about six wins at this size, so a null cannot be the probe failing. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
const UP=+(process.env.UP||20), N=+(process.env.SEEDS||6);
function run(seed,mode){
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  let hit=0;
  if(mode){ R.forEach(p=>{ if(!p||p.r==null)return;
    const K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p); if(!K.length||!base)return;
    if(mode==='rating'){ const b4=p.r; p.r=Math.min(99,b4+UP); p.at=K.map(k=>base[k]+(p.r-b4)); p.ar=p.r }
    else { p.at=K.map(k=>base[k]+UP); p.ar=p.r }      /* profile: attributes up, rating held */
    hit++ }) }
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const rec=(A.SEA.rec&&A.SEA.rec[my])||[0,0]; let pf=0;
  (A.SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(x=>{ if(!x||x.hp==null)return;
    if(x.home===my)pf+=x.hp; else if(x.away===my)pf+=x.ap }));
  return {w:rec[0]||0,pf:pf,hit:hit};
}
const seeds=[5,123456,7,99,2024,31337].slice(0,N);
const arms={'WHOLE ROSTER, rating +20 (profile held)':'rating','WHOLE ROSTER, profile +20 (rating held)':'profile'};
const out={}; Object.keys(arms).forEach(k=>out[k]=[]);
let men=0;
seeds.forEach(sd=>{ const base=run(sd,null);
  Object.keys(arms).forEach(k=>{ const r=run(sd,arms[k]); men=r.hit; out[k].push(r.w-base.w) }) });
console.log('    every man on the club dosed +'+UP+' ('+men+' men), '+N+' seeds, paired');
Object.keys(arms).forEach(k=>{ const v=out[k], n=v.length, m=v.reduce((a,b)=>a+b,0)/n;
  const sd=Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1)), se=sd/Math.sqrt(n);
  console.log('      '+k.padEnd(40)+' wins mean '+(m>=0?'+':'')+m.toFixed(2).padStart(6)
    +'  2SE '+(2*se).toFixed(2)+'   '+(Math.abs(m)>2*se?'REAL':'NOT DETECTABLE')+'   '+JSON.stringify(v)); });
