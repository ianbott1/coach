/* round 147. Muse: her match's only goal "happened between calls and 'Skip to next call' jumped straight past
   it to full time. In Full Match mode, the player never saw the goal." The cardinal sin, in her words.

   HOW THIS MEASURES, and the first version got it wrong. A skip pushes many stretches at once and stops on the
   last of them, so the stretch a skip STOPS on is the one the player is looking at; every stretch it pushed on
   the way past was crossed unseen. So: walk the finished drive list, find every stretch where the score rose,
   and ask whether that stretch was one a skip stopped on. The first version instead diffed the score around
   each skipLive call, which silently credited nothing when a call interrupted, and reported an identical 14 of
   16 on both builds: a probe that cannot tell the builds apart is worthless, and this one said so only because
   the stop count moved 26 -> 39 underneath an unchanged verdict.
     DIST=. node tools/measure/skip-goal.js      (released build: goals crossed)
     node tools/measure/skip-goal.js             (this build: none crossed)
   last line: SKIPGOAL <crossed> goals crossed inside a skip, of <goals> over <m> matches */
const path=require('path');const {load}=require('./../../test/harness.js');
const LG=process.env.LG||'soccer-coach';
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),LG+'.html');
const SEEDS=(process.env.SEEDS||'5,11,23,42').split(',').map(Number);
const scoreOf=d=>{ const h=d&&d.sh!==undefined?d.sh:(d&&d.h), a=d&&d.sa!==undefined?d.sa:(d&&d.a);
  return (h===undefined||a===undefined)?null:[h||0,a||0] };
let goals=0, crossed=0, matches=0, stopsAll=0; const rows=[];
for(const sd of SEEDS){
  const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive',
    'skipLive','NAMES','SPORT']});
  A.newDynasty(process.env.CLUB||'Barnsley',sd,'Skip');
  for(let adv=0;adv<6&&A.SEA.phase==='week';adv++){
    A.doAdvance();
    if(!A.live)continue;                              // a free week
    matches++;
    const stops=new Set(); let drives=null, guard=0;
    while(A.live&&!A.live.done&&guard++<4000){
      if(A.live.ask){ A.answerLive(A.live.ask.dp.opts[0][0]);
        if(A.live)stops.add((A.live.drives||[]).length-1);   // a call is watched too: its stretch is seen
        continue }
      A.skipLive();
      if(!A.live)break;
      drives=A.live.drives||drives;
      stops.add(drives.length-1);                     // the stretch the skip stopped ON is the one seen
    }
    if(!drives)continue;
    /* what counts as a missed moment depends on the sport, exactly as the fix does. In soccer and hockey every
       goal is one. In the high-scoring sports a basket is not an event, so the claim there is that no LEAD
       CHANGE is crossed, and the stretches-seen count is reported so it is visible that Skip stays a skip
       rather than stopping every other possession. Asserting "no point crossed" in basketball would fail a
       build that is behaving exactly as designed, which is how a probe makes a correct build look broken. */
    const ANY={soccer:1,hockey:1}[(A.SPORT&&A.SPORT.id)||'']?true:false;
    let h=0,a=0,mg=0,mc=0,ml=0,mlc=0;
    drives.forEach((d,i)=>{ const s=scoreOf(d); if(!s)return;
      const made=(s[0]-h)+(s[1]-a), was=h-a, now=s[0]-s[1]; h=s[0]; a=s[1];
      if(made>0){ mg+=made; if(!stops.has(i))mc+=made }
      if(made>0&&((was>0)!==(now>0)||(was<0)!==(now<0))){ ml++; if(!stops.has(i))mlc++ } });
    goals+=mg; crossed+=(ANY?mc:mlc); stopsAll+=stops.size;
    rows.push('seed '+sd+': '+mg+(ANY?' goals':' points, '+ml+' lead changes')+', '+stops.size+' stretches seen'+
      ((ANY?mc:mlc)?('  <-- '+(ANY?mc:mlc)+' crossed inside a skip'):'  none crossed'));
    break;
  }
}
rows.forEach(r=>console.log('        '+r));
console.log('  matches: '+matches+', stretches seen: '+stopsAll+', scores: '+goals+', missed moments crossed: '+crossed);
if(!matches)console.log('  FAIL no match played: the probe measured nothing');
if(matches&&!goals)console.log('  FAIL no goals at all: the probe cannot tell the builds apart');
const ok=matches>0&&goals>0&&crossed===0;
console.log('SKIPGOAL '+crossed+' missed moments crossed, of '+goals+' scores over '+matches+' matches'+(ok?'  NONE CROSSED':'  CROSSED '+crossed));
process.exit(ok?0:1);
