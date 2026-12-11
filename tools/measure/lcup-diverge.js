/* round 146: WHERE do the two builds first part company? Walks the pre-cup build and the new one one advance at
   a time and compares a fingerprint after each, so the answer is a step number and a field, not a theory. Two
   guesses have already been wrong (the per-game rollback, then a dropped lrng).
     node tools/measure/lcup-diverge.js      WITHOUT=<dir> WITH=<dir> CLUB=<club> */
const path=require('path');const {load}=require('./../../test/harness.js');
const mk=dir=>load({file:path.join(dir,'soccer-coach.html'),
  expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','LEAGUE']});
const club=process.env.CLUB||'Everton';
const A=mk(process.env.WITHOUT), B=mk(process.env.WITH);
A.newDynasty(club,5,'T'); B.newDynasty(club,5,'T');
const fp=X=>{
  const S=X.SEA, inj=S.talent&&S.talent.inj;
  let hurt=0; if(inj)Object.keys(inj).forEach(k=>hurt+=(inj[k]||[]).length);
  let elo=0; Object.keys(S.elo||{}).forEach(k=>elo+=S.elo[k]);
  const lg=[]; (S.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{ if(!g.cup)lg.push(g.home+g.hp+'-'+g.ap+g.away) }));
  const cu=[]; (S.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{ if(g.cup&&g.euro===undefined&&g.lcup===undefined)cu.push(g.home+g.hp+'-'+g.ap+g.away) }));
  return { step:S.step, half:S.half?1:0, hurt:hurt, elo:Math.round(elo*1000)/1000,
    lgN:lg.length, lg:lg.join('|'), cuN:cu.length, cu:cu.join('|'),
    rng:(S.rng&&S.rng.a)||0, trng:(S.talent&&S.talent.rng&&S.talent.rng.a)||0 };
};
const step=X=>{ X.doAdvance(); let t=0;
  while(X.live&&!X.live.done&&t++<9000){ X.live.ask?X.answerLive(X.live.ask.dp.opts[0][0]):X.liveTick() } };
/* ALIGN BY SEASON POSITION, never by advance count. A Carabao week makes the new build take two advances for
   one step, so after N advances the two builds are at different points in the season: the first run of this
   probe reported "step 6 vs 5, half 0 vs 1" and nothing else, which is the two calendars out of phase and not a
   leak. CLAUDE.md records the trap: two columns measured on runs of different lengths are not a comparison.
   So walk each build to the END of its own regular season and compare there. */
const toEnd=X=>{ let n=0; while(X.SEA.phase==='week'&&n<400){ step(X); n++ } return n };
const na=toEnd(A), nb=toEnd(B);
const a=fp(A), b=fp(B);
console.log('  advances to the end of the regular season: without '+na+', with '+nb+'  (steps '+a.step+' vs '+b.step+')');
const show=(name,x,y)=>{
  if(x===y){ console.log('  '+name+': IDENTICAL'); return 0 }
  const X=x.split('|'), Y=y.split('|');
  let i=0; while(i<X.length&&i<Y.length&&X[i]===Y[i])i++;
  console.log('  '+name+': differs at '+i+' of '+X.length+'/'+Y.length+'  "'+(X[i]||'(none)')+'" vs "'+(Y[i]||'(none)')+'"');
  return 1 };
let bad=0;
bad+=show('league results',a.lg,b.lg);
bad+=show('FA Cup ties',a.cu,b.cu);
if(a.hurt!==b.hurt){ console.log('  men out at season end: '+a.hurt+' vs '+b.hurt); bad++ } else console.log('  men out at season end: IDENTICAL ('+a.hurt+')');
if(a.elo!==b.elo){ console.log('  elo sum: '+a.elo+' vs '+b.elo); bad++ } else console.log('  elo sum: IDENTICAL');
const C=B.SEA.lcup;
console.log('  the cup: round '+(C&&C.next)+', ties opened '+Object.keys((C&&C.open)||{}).length+', err '+((C&&C.err)||0));
console.log('DIVERGE '+(bad?('FOUND in '+bad+' field(s)'):'NONE: the cup changes nothing else'));
