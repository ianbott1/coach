/* round 146 Build 2: three gaps left open by probes that LOOKED finished.
   1. euro-roll.js stopped 3 advances into season two and the first European night is week 4, which is exactly
      where the Talent.eff crash lived. So season two has never played a European match.
   2. the label probe only ever printed week 4, so no KNOCKOUT label was measured, and the fallback still
      lowercases any title that is not one of the three short names.
   3. the history entry's comp was never asserted at all.
     node tools/measure/euro-s2.js      last line: S2 <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const club=process.env.CLUB||'Chelsea';
const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES',
  'commitOffseason','LEAGUE','CONF','DIVS','euro2Qualified']});
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
const labels=new Set(), bad=[];
const season=(tag)=>{ let ko=0, champ=null, threw=null;
  try{
    for(let g=0;g<220&&A.SEA.phase==='week';g++){
      A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
      if(A.SEA.half){ let lab=''; try{ lab=A.SEA.buttonLabel() }catch(e){ lab='THREW '+e.message }
        const mine=(A.SEA.sched||[]).filter(x=>x.week===A.SEA.step&&x.cup&&(x.home===A.S.myTeam||x.away===A.S.myTeam));
        const e=mine.find(x=>x.euro!==undefined);
        if(e){ labels.add(tag+' w'+A.SEA.step+' "'+e.title+'" -> "'+lab+'"');
          /* a label must not be all lower case where it names a competition or a proper round */
          if(/^Play (the|in the) [a-z]/.test(lab)&&!/last 16|play-off|quarter|semi|final|round/.test(lab))bad.push(lab) } }
      const E=A.SEA.euro; if(E&&E.ko)ko=Math.max(ko,Object.keys(E.ko).length);
    }
    for(let g=0;g<40&&A.SEA.phase!=='week';g++){ A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
      if(A.S.off)break }
    champ=(A.SEA.euro&&A.SEA.euro.champion)||null;
  }catch(e){ threw=e.message+' | '+(e.stack||'').split('\n')[1] }
  return {ko,champ,threw} };
A.newDynasty(club,5,'T');
const s1=season('s1'); const comp1=A.SEA.euro&&A.SEA.euro.comp;
ck('season one did not throw',!s1.threw,s1.threw||'ok');
let sumThrew=null; try{ if(A.S.off)A.commitOffseason() }catch(e){ sumThrew=e.message }
ck('the summer did not throw',!sumThrew,sumThrew||'ok');
/* the history entry's comp, asserted for the first time */
const H=(A.S&&A.S.history)||[]; const last=H[H.length-1];
const hc=last&&last.league&&last.league.euro?last.league.euro.comp:null;
ck('the history entry records its competition',hc===comp1,'history "'+hc+'" season "'+comp1+'"');
/* season two, all the way through its knockout */
for(let g=0;g<12&&A.SEA.phase!=='week'&&!A.S.off;g++)A.doAdvance();
const comp2=A.SEA.euro&&A.SEA.euro.comp;
const s2=season('s2');
ck('season two did not throw',!s2.threw,s2.threw||'ok');
ck('season two played its knockout',s2.ko>0,s2.ko+' rounds');
ck('season two crowned a champion',!!s2.champ,s2.champ||'none');
ck('every label reads properly',bad.length===0,bad.length+' bad: '+bad.slice(0,3).join(' / '));
ck('a knockout label was measured',[...labels].some(l=>!/w4 |w6 |w9 |w12 |w16 |w19 |w22 |w24 /.test(l)),
  [...labels].length+' labels seen');
console.log('  season one '+comp1+' (ko '+s1.ko+', champion '+(s1.champ||'none')+'), history comp '+hc);
console.log('  season two '+comp2+' (ko '+s2.ko+', champion '+(s2.champ||'none')+')');
[...labels].slice(0,14).forEach(l=>console.log('    '+l));
console.log('S2 '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
