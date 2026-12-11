/* round 146: the Carabao Cup's teeth. Because the cup is ISOLATED, adding it must change NOTHING else: the same
   seed must give the same league table, the same FA Cup, the same European results and the same men out, with
   the cup and without it. A "real" cup could never pass this; that is the trade, and this probe is the proof.
   WITHOUT=<dir> the pre-cup build, WITH=<dir> the new one. Three clubs: one that enters at round one (second
   tier), one at round two (top flight, no Europe), one at round three (European).
     node tools/measure/lcup-teeth.js      last line: TEETH <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const A_=process.env.WITHOUT, B_=process.env.WITH;
const CLUBS=(process.env.CLUBS||'Leeds United,Everton,Chelsea').split(',');
const N=+(process.env.N||46);
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
const run=(dir,club)=>{
  const A=load({file:path.join(dir,'soccer-coach.html'),
    expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','LEAGUE']});
  A.newDynasty(club,5,'T');
  const out=[];
  for(let g=0;g<N*3&&A.SEA.phase==='week';g++){
    A.doAdvance();
    let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    /* men out, per step, for every club: the number a real cup would move */
    const inj=A.SEA.talent&&A.SEA.talent.inj;
    let hurt=0; if(inj)Object.keys(inj).forEach(k=>hurt+=(inj[k]||[]).length);
    out.push(hurt);
  }
  const S=A.SEA;
  /* league games only: no cup of any kind */
  const lg=[]; (S.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{
    if(!g.cup)lg.push(g.home+' '+(g.hp||0)+'-'+(g.ap||0)+' '+g.away) }));
  const fac=[]; (S.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{
    if(g.cup&&g.euro===undefined&&g.lcup===undefined)fac.push(g.home+' '+(g.hp||0)+'-'+(g.ap||0)+' '+g.away) }));
  const eu=[]; (S.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{
    if(g.euro!==undefined)eu.push(g.home+' '+(g.hp||0)+'-'+(g.ap||0)+' '+g.away) }));
  const lc=(S.sched||[]).filter(g=>g.lcup!==undefined).length;
  return { league:lg.join('|'), facup:fac.join('|'), euro:eu.join('|'), hurt:out.join(','),
    table:(A.NAMES||[]).map(t=>t+':'+(S.rec&&S.rec[t]||[]).join('-')).join(','),
    cupWinner:(S.cup&&S.cup.winner)||null, euroChampion:(S.euro&&S.euro.champion)||null,
    lcupTies:lc, lcupWinner:(S.lcup&&S.lcup.winner)||null, lcupErr:(S.lcup&&S.lcup.err)||0,
    steps:S.step, lgN:lg.length, facN:fac.length, euN:eu.length };
};
for(const club of CLUBS){
  const a=run(A_,club), b=run(B_,club);
  ck(club+': every league result identical',a.league===b.league,a.lgN+' vs '+b.lgN+' games');
  ck(club+': the league table identical',a.table===b.table,'tables differ');
  ck(club+': every FA Cup tie identical',a.facup===b.facup,a.facN+' vs '+b.facN+' ties');
  ck(club+': the FA Cup winner identical',a.cupWinner===b.cupWinner,a.cupWinner+' vs '+b.cupWinner);
  ck(club+': every European result identical',a.euro===b.euro,a.euN+' vs '+b.euN+' games');
  ck(club+': the European champion identical',a.euroChampion===b.euroChampion,a.euroChampion+' vs '+b.euroChampion);
  ck(club+': men out per step identical',a.hurt===b.hurt,'injury curves differ');
  ck(club+': the cup exists only in the new build',a.lcupTies===0&&b.lcupTies>0,a.lcupTies+' vs '+b.lcupTies+' ties');
  ck(club+': the cup logged no errors',!b.lcupErr,b.lcupErr);
  console.log('  '+club+': '+b.lgN+' league, '+b.facN+' FA Cup, '+b.euN+' European, '+b.lcupTies
    +' Carabao ties; cup winner '+b.cupWinner+', Europe '+b.euroChampion+', Carabao '+b.lcupWinner);
}
console.log('TEETH '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
