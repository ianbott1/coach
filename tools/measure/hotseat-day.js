/* Instinct: "Pass-and-play day is off by one. Coach 2's button said Play Sep 29 when their first game was Sep 30."
   In a daily league a coach's day off is skipped, and advLabel names the date of that coach's NEXT game instead of
   the step's date. That branch is switched off in a hot seat (!isHotSeat()), and buttonLabel then names the step's
   own date whether or not this coach's team plays that day. S.myTeam is swapped per coach by loadCoach, so the
   branch would read the right team.
   This walks a two-coach save and compares, for every advance, the date on the button with the date of the active
   coach's next game.
     node tools/measure/hotseat-day.js            dist
     DIST=. node tools/measure/hotseat-day.js     the published build */
const path=require('path'); const {load}=require('./../../test/harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const GAMES=[['mlb','baseball-coach-pro.html','NY Yankees','Boston'],['nba','basketball-coach-pro.html','Boston','New York'],
  ['nhl','hockey-coach-pro.html','Boston','Montreal']];
let bad=0, tot=0;
for(const [id,f,TA,TB] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','advLabel','live','liveTick','answerLive']});
  A.newDynasty(TA,99,'A',[{team:TA,name:'Coach A'},{team:TB,name:'Coach B'}]);
  const off=[], jumps=[]; tot=0;
  for(let step=0;step<60;step++){
    if(!A.SEA||A.SEA.phase!=='week')break;
    const who=(A.S.turn||0)+1, team=A.S.myTeam;
    let lab=''; try{ lab=String(A.advLabel()).replace(/<[^>]+>/g,'').trim() }catch(e){ lab='(threw)' }
    // the date this coach's team actually next plays, from the schedule
    const nx=A.SEA.sched.filter(x=>x.week>=A.SEA.step&&(x.home===team||x.away===team)).sort((x,y)=>x.week-y.week)[0];
    const want=nx?A.LEAGUE.dates[nx.week]:null;
    const said=/^Play (.+)$/.exec(lab);
    if(want&&said&&said[1]!==want){ off.push(`coach ${who} (${team}) step ${A.SEA.step}: the button said "${lab}" and their next game is ${want}`); }
    tot++;
    const was=A.SEA.step;
    try{ A.doAdvance() }catch(e){ break }
    /* what the button DID: a jump to this coach's next game, or one day on. The label can only be right if it
       names the day the press actually takes them to. */
    if(want&&said&&said[1]!==want&&off.length&&jumps.length<5)
      jumps.push(`coach ${who} pressed at step ${was} and landed on step ${A.SEA.step} (${A.LEAGUE.dates[A.SEA.step]||'?'}), their game was ${want}`);
    let g=0; while(A.live&&!A.live.done&&g++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  }
  bad+=off.length;
  console.log(`${id}: ${off.length} of ${tot} buttons named a day their coach was not playing`);
  off.slice(0,4).forEach(x=>console.log('   '+x));
  jumps.forEach(x=>console.log('   where it went: '+x));
}
console.log(`\n${bad} buttons named the wrong day`);
