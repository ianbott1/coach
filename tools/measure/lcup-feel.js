/* round 146: is the Carabao Cup BELIEVABLE? A cup scored straight off Elo would be won by the strongest club
   nearly every time and a fourth-tier club would never beat a top-flight one, which is not what this
   competition is famous for. So: who wins it over several seeds, how many giant-killings a season, and do the
   three trophies go to one club more often than chance.
     node tools/measure/lcup-feel.js      last line: FEEL <seeds> seeds */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const SEEDS=(process.env.SEEDS||'1,5,123456,777').split(',');
const club=process.env.CLUB||'Everton';
let rows=[], upsTot=0, seasons=0, sweep=0;
for(const sd of SEEDS){
  const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','CONF','DIVS']});
  /* the SEED is the second argument: newDynasty(team,seed,coachName,roster) (99_app.js:1094). Passing it
     fourth meant every run used seed 5 and the fourth argument was taken as a roster, so "four seeds" was one
     season measured four times, which is why Arsenal won all three trophies in every row. */
  A.newDynasty(club,+sd,'T');
  for(let g=0;g<400&&A.SEA.phase==='week';g++){ A.doAdvance();
    let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  const tier=t=>{ const d=A.DIVS[A.CONF[t]]; return d?d.tier:0 };
  const C=A.SEA.lcup||{};
  /* a giant-killing: the winner of a tie is at least two tiers below the club it beat */
  let ups=0, byTier={};
  Object.keys(C.res||{}).forEach(i=>{ (C.res[i]||[]).forEach(r=>{
    const w=(r.hp>r.ap)?r.home:(r.ap>r.hp)?r.away:null; if(!w)return;
    const l=(w===r.home)?r.away:r.home;
    if(tier(w)-tier(l)>=2)ups++;
  }) });
  (C.draws&&C.draws[0]||[]).forEach(p=>p.forEach(t=>{ byTier[tier(t)]=(byTier[tier(t)]||0)+1 }));
  const fa=(A.SEA.cup&&A.SEA.cup.winner)||null, eu=(A.SEA.euro&&A.SEA.euro.champion)||null, lc=C.winner||null;
  const all3=(fa&&fa===lc)?1:0;
  sweep+=all3; upsTot+=ups; seasons++;
  rows.push({seed:sd, lc:lc, lcTier:lc?tier(lc):'-', fa:fa, eu:eu, ups:ups,
    err:C.err||0, mine:(A.SEA.lcup&&A.NAMES)?null:null});
  console.log('  seed '+sd+': Carabao '+lc+' (tier '+(lc?tier(lc):'-')+'), FA Cup '+fa+', Europe '+eu
    +'   giant-killings '+ups+', err '+(C.err||0));
}
console.log('  ---');
console.log('  seasons '+seasons+', giant-killings per season '+(seasons?(upsTot/seasons).toFixed(1):'-')
  +', the same club won BOTH domestic cups in '+sweep+' of '+seasons);
const winners=rows.map(r=>r.lc).filter(Boolean);
console.log('  Carabao winners: '+winners.join(', '));
console.log('  distinct winners: '+new Set(winners).size+' of '+winners.length);
console.log('FEEL '+seasons+' seeds');
