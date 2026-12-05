/* A shared seat's advance button says what the press does (round 137; Instinct: "Pass-and-play day is off by one.
   Coach 2's button said Play Sep 29 when their first game was Sep 30", and a card headed "NEXT UP OCT 17" over a
   button reading "PLAY OCT 16").
   In a daily league a solo coach's days off are skipped and the button names the date of the game it takes them to.
   A shared seat cannot do that, because the other coaches play the days in between, so skipIdleDays returns on
   isHotSeat and the step can sit on a day this coach does not play. The button then named that date with "Play".
   This test does not check the date on the button, which was the first thing I reached for and would have passed a
   label that still promised a game. It checks the label against what the press actually does, measured in the same
   loop: a coach who has a game is offered Play, a coach with none who is not last hands the device on (and the step
   stays where it is), and the last coach with none sims the day (and the step moves).
   Groups: play (a coach with a game is still offered Play), pass (the hand-over label, and the press really hands
   over), sim (the sim label, and the press really moves the day), reach (baseball and hockey met the no-game case
   at all, or this test proves nothing).
     node test/hotseat-day.js        last line: MATCH or MISMATCH
     DIST=. node test/hotseat-day.js   the published build: pass and sim fail in baseball and hockey */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const GAMES=[['mlb','baseball-coach-pro.html','NY Yankees','Boston'],['nba','basketball-coach-pro.html','Boston','New York'],
  ['nhl','hockey-coach-pro.html','Boston','Montreal']];
const ran={play:0,pass:0,sim:0,reach:0}, hurt={play:0,pass:0,sim:0,reach:0};
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=14)console.log('  FAIL '+m)}};
for(const [id,f,TA,TB] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','advLabel','coachCount',
    'live','liveTick','answerLive']});
  A.newDynasty(TA,99,'A',[{team:TA,name:'Coach A'},{team:TB,name:'Coach B'}]);
  let plays=0,passes=0,sims=0,hurtWas=bad;
  for(let k=0;k<60;k++){
    if(!A.SEA||A.SEA.phase!=='week')break;
    const who=(A.S.turn||0), n=A.coachCount(), team=A.S.myTeam, last=who>=n-1;
    let has=false; try{ has=!!A.SEA.nextGame(team) }catch(e){}
    let lab=''; try{ lab=strip(A.advLabel()) }catch(e){ lab='(threw)' }
    const was=A.SEA.step, wasTeam=team, day=A.LEAGUE.dates[was]||'';
    /* what the label promises */
    if(has){ plays++; ok('play',/^Play /.test(lab),`${id}: coach ${who+1} (${team}) plays on ${day} and the button said "${lab}"`) }
    else if(!last){ passes++; ok('pass',lab==='Pass it over',`${id}: coach ${who+1} (${team}) has no game on ${day} and is not last, so the button should hand over, not say "${lab}"`) }
    else { sims++; ok('sim',lab==='Sim '+day,`${id}: coach ${who+1} (${team}) has no game on ${day} and is last, so the button should read "Sim ${day}", not "${lab}"`) }
    try{ A.doAdvance() }catch(e){ break }
    const liveRan=!!A.live, liveMine=!!(A.live&&(A.live.g&&(A.live.g.home===wasTeam||A.live.g.away===wasTeam)));
    let g=0; while(A.live&&!A.live.done&&g++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    /* what the press did: the half the first version of this test left out */
    if(!has&&!last){
      ok('pass',A.SEA.step===was,`${id}: "${lab}" by coach ${who+1} moved the day from ${day} to ${A.LEAGUE.dates[A.SEA.step]||'?'}, so a hand-over label is wrong`);
      ok('pass',A.S.myTeam!==wasTeam,`${id}: "${lab}" by coach ${who+1} left ${wasTeam} in the seat, so nothing was handed over`);
    }
    if(!has&&last)ok('sim',A.SEA.step>was,`${id}: "${lab}" by the last coach left the day on ${day}, so nothing was simmed`);
    /* the Play class had no outcome check at all, which CLAUDE.md and ARCHITECTURE claimed it did: a press offered
       as Play has to do one of the three things a press can do, and where it starts a game that game is this
       coach's. A coach whose game a later coach hosts (laterRival) hands over instead of playing, so the three are
       a disjunction and not one expected outcome. */
    if(has){
      ok('play',liveRan||A.S.myTeam!==wasTeam||A.SEA.step>was,
        `${id}: "${lab}" by coach ${who+1} started no game, handed over to nobody and left the day on ${day}`);
      if(liveRan)ok('play',liveMine,`${id}: "${lab}" by coach ${who+1} (${wasTeam}) started a game ${wasTeam} is not in`);
    }
  }
  /* baseball and hockey are where the fault was measured; pro basketball's two-coach schedule never met it, so
     requiring it there would fail for the wrong reason */
  if(id!=='nba')ok('reach',passes+sims>0,`${id}: no coach ever faced a day off in a shared seat, so the case this test exists for was never reached`);
  console.log(`  ${bad>hurtWas?'FAIL':'ok  '} ${id}: ${plays} Play, ${passes} hand-over, ${sims} sim labels checked`);
}
console.log(Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
process.exit(0);
