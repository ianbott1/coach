/* round 147, and it exists because my own commit message made a claim no probe of mine could see. I wrote that
   the subtle part of the Skip fix was clearing live.ff BEFORE the playback and highlight decisions (99_app.js
   338-340, which all test !live.ff), because clearing it after would halt the skip on the goal's stretch and
   still show nothing. skip-goal.js scores that wrong placement exactly 0 too, so it cannot tell the two apart.

   This can. When a clip is going to play, the app holds the score, the run of play and the goal's flash until
   the clip is over, by setting live.hold (round 66, Ian: "a goal was told before the ball went in"). So at a
   stop the fix caused, live.hold being set IS the goal being shown rather than told. Run this on the build as
   it stands and again with the clear moved after the decisions: the second scores ~0 holds.
   last line: SKIPCLIP <held> of <stops> goal-stops hold the score for the clip */
const path=require('path');const {load}=require('./../../test/harness.js');
const LG=process.env.LG||'soccer-coach', CLUB=process.env.CLUB||'Barnsley';
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),LG+'.html');
const SEEDS=(process.env.SEEDS||'5,11,23,42,77').split(',').map(Number);
let stops=0, held=0, matches=0, anyStop=0, anyHeld=0, cap=null, pbo=null;
for(const sd of SEEDS){
  const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','skipLive','hlCan','pbOn','HL','HL_SPORT','S']});
  A.newDynasty(CLUB,sd,'Clip');
  for(let adv=0;adv<6&&A.SEA.phase==='week';adv++){
    A.doAdvance(); if(!A.live)continue; matches++;
    let guard=0, was=0;
    while(A.live&&!A.live.done&&guard++<4000){
      if(A.live.ask){ A.answerLive(A.live.ask.dp.opts[0][0]); continue }
      A.skipLive();
      if(!A.live)break;
      anyStop++; if(A.live.hold)anyHeld++;                       // ANY stop, to tell a blind probe from a real fault
      if(cap===null){ try{ cap=!!A.hlCan() }catch(e){ cap='threw' } try{ pbo=!!A.pbOn() }catch(e){ pbo='threw' } }
      const now=A.live.ffScore||0;
      if(now>was){ stops++; if(A.live.hold)held++; was=now }     // a stop the score rule caused
    }
    break;
  }
}
console.log('  matches: '+matches+', goal-stops: '+stops+', of which hold the score for the clip: '+held);
console.log('  ALL stops: '+anyStop+', of which hold: '+anyHeld+'   hlCan(): '+cap+'   pbOn(): '+pbo);
if(anyHeld===0)console.log('  NOTE: no stop of ANY kind holds the score, so this probe is BLIND here, not reporting a fault');
if(!stops)console.log('  FAIL no goal-stop happened: this build has no score rule, or the probe measured nothing');
const ok=stops>0&&held>0;
console.log('SKIPCLIP '+held+' of '+stops+' goal-stops hold the score for the clip'+(ok?'  CLIP PLAYS':'  NO CLIP'));
process.exit(ok?0:1);
