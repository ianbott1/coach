/* round 146: hl-hurt.js failed on this build because its soccer case vanished (0 of 27 games with someone
   hurt, against 3 of 26 before). One walk cannot tell a broken injury system from an unlucky seed, so walk
   several seeds the same way hl-hurt does, the same length on both builds, and report three things:
     hurtG   its own metric: a game where EITHER club has a man in talent.active
     mineG   games where MY club has a man in talent.active (active(t) returns [] for a club with no list,
             so a continental opponent reports nobody hurt and this separates that from a real drop)
     injMine entries in talent.inj[my] at the end, healed ones included: were my men ever hurt at all
   Same seeds, same length, one run each side, per CLAUDE.md.
     DIST=<dir> node tools/measure/sc-hurt-rate.js    last line: RATE <hurtG>/<games> ... */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const SEEDS=(process.env.SEEDS||'5,7,11,42,123456').split(',').map(Number);
const N=Number(process.env.N||40);
let G=0,H=0,M=0,EU=0,INJ=0;
for(const sd of SEEDS){
  const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','NAMES']});
  A.newDynasty('Arsenal',sd,'T');
  let games=0,hurtG=0,mineG=0,euG=0;
  for(let g=0;g<N&&A.SEA.phase==='week';g++){
    A.doAdvance(); if(!A.live)continue; games++;
    const gm=A.live.g, my=A.S.myTeam;
    const act=t=>{ try{ return A.SEA.talent.active(t)||[] }catch(e){ return [] } };
    if(act(gm.home).length||act(gm.away).length)hurtG++;
    if(act(my).length)mineG++;
    if(A.NAMES.indexOf(gm.home)<0||A.NAMES.indexOf(gm.away)<0)euG++;
    let m=0; while(A.live&&!A.live.done&&m++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  }
  const il=(A.SEA.talent.inj&&A.SEA.talent.inj[A.S.myTeam])||[];
  console.log(`  seed ${sd}: ${games} games, ${hurtG} with someone hurt, ${mineG} with one of MINE hurt, ${euG} against a club outside the league, ${il.length} entries in my injury list`);
  G+=games; H+=hurtG; M+=mineG; EU+=euG; INJ+=il.length;
}
console.log(`  TOTAL ${G} games: hurtG ${H}, mineG ${M}, outside-league games ${EU}, my injury entries ${INJ}`);
console.log(`RATE ${H}/${G} = ${(100*H/G).toFixed(1)}% of games had someone hurt; mine ${M}/${G} = ${(100*M/G).toFixed(1)}%`);
