/* round 147. Muse: her match's only goal "happened between calls and 'Skip to next call' jumped straight past
   it to full time. In Full Match mode, the player never saw the goal." The cardinal sin, in her words.

   The claim this counts: driving a whole match with nothing but Skip, every goal is either watched (the skip
   had already stopped) or stops the skip. So stops-that-carried-a-goal == goals in the match. On the released
   build a goal between two calls is crossed inside one skip, so the count falls short, and that gap IS the bug.
     DIST=. node tools/measure/skip-goal.js      (released build: must FALL SHORT)
     node tools/measure/skip-goal.js             (this build: every goal accounted for)
   last line: SKIPGOAL seen <x> of <y> goals over <m> matches */
const path=require('path');const {load}=require('./../../test/harness.js');
const LG=process.env.LG||'soccer-coach';
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),LG+'.html');
const SEEDS=(process.env.SEEDS||'5,11,23,42').split(',').map(Number);
let goals=0, seen=0, matches=0, rows=[], stops=0;
for(const sd of SEEDS){
  const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive',
    'skipLive','NAMES','SPORT']});
  A.newDynasty(process.env.CLUB||'Barnsley',sd,'Skip');
  for(let adv=0;adv<6&&A.SEA.phase==='week';adv++){
    A.doAdvance();
    if(!A.live)continue;                           // a free week: nothing to watch
    matches++;
    let mSeen=0, last=0, guard=0;
    while(A.live&&!A.live.done&&guard++<4000){
      if(A.live.ask){ A.answerLive(A.live.ask.dp.opts[0][0]); continue }
      const before=(A.live.lastH||0)+(A.live.lastA||0);
      A.skipLive();                                // the ONLY thing driving this match
      if(!A.live){ break }
      const after=(A.live.lastH||0)+(A.live.lastA||0);
      stops++;
      if(after>before)mSeen+=after-before;         // this stop carried goals: the player was shown them
      last=after;
    }
    goals+=last; seen+=mSeen;
    rows.push('seed '+sd+': '+last+' goals, '+mSeen+' shown'+(last>mSeen?('  <-- '+(last-mSeen)+' crossed inside a skip'):''));
    break;                                         // one match a seed is enough
  }
}
rows.forEach(r=>console.log('        '+r));
console.log('  matches: '+matches+', stops: '+stops+', goals: '+goals+', goals the player was shown: '+seen);
const ok=matches>0&&goals>0&&seen>=goals;
if(!matches)console.log('  FAIL no match was ever played: the probe measured nothing');
if(matches&&!goals)console.log('  FAIL no goals in any match: the probe cannot tell the builds apart');
console.log('SKIPGOAL seen '+seen+' of '+goals+' goals over '+matches+' matches'+(ok?'  ALL SEEN':'  MISSED '+(goals-seen)));
process.exit(ok?0:1);
