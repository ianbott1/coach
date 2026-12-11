/* round 146 Build 2: a WHOLE season in the new competitions, knockouts and the summer included. Every probe so
   far stopped at 40 advances, which reaches the 8 league-phase nights and NONE of the knockout, which sits at
   weeks 35 to 44. So the play-off, last 16, quarter-finals, semi-finals and the final have never run in a
   Europa or Conference career, nor has the rollover into season two.
     node tools/measure/euro-full.js     last line: FULL <pass> of <n>
   Exits non-zero on any failure. */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const CLUBS=(process.env.CLUBS||'Chelsea,Tottenham Hotspur').split(',');
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
for(const club of CLUBS){
  const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','commitOffseason','S']});
  let threw=null, legs=0, koRounds=0;
  try{
    A.newDynasty(club,5,'T');
    /* the whole season: keep advancing while the season has anywhere to go */
    for(let g=0;g<200;g++){
      const before=A.SEA.step;
      A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
      const E=A.SEA.euro;
      if(E&&E.ko)koRounds=Object.keys(E.ko).length;
      /* counted ONCE at the end, not here: accumulating inside the advance loop re-counts every leg already
         played on every later advance, which reported 409 and 643 legs for a competition that has at most a
         few dozen. The round count and the champion were the only sound numbers in that run. */
      if(A.SEA.phase!=='week'&&A.SEA.step===before&&g>50)break;
      if(A.SEA.champion&&A.SEA.phase!=='week')break;
    }
  }catch(e){ threw=e.message+' | '+(e.stack||'').split('\n')[1] }
  const E=A.SEA&&A.SEA.euro, comp=E?E.comp:'(none)';
  legs=0; if(E&&E.ko)Object.keys(E.ko).forEach(k=>{ (E.ko[k].ties||[]).forEach(ti=>{ legs+=(ti.legs||[]).length }) });
  ck(club+' walked a whole season without throwing',!threw,threw||'ok');
  ck(club+' stayed in its competition',comp==='uel'||comp==='uecl',comp);
  ck(club+' reached the knockout',koRounds>0,koRounds+' rounds, '+legs+' legs played');
  ck(club+' crowned a European champion',!!(E&&E.champion),(E&&E.champion)||'none');
  ck(club+' logged no European errors',!(E&&E.err),(E&&E.err)||0);
  console.log('  '+club+': comp '+comp+', step '+(A.SEA&&A.SEA.step)+', phase '+(A.SEA&&A.SEA.phase)
    +', ko rounds '+koRounds+', legs '+legs+', champion '+((E&&E.champion)||'none')+', err '+((E&&E.err)||0));
}
console.log('FULL '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
