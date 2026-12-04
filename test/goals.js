/* The team page's goal line and seat badge tell the truth mid-season, in all
   three games: a target is never "out of reach" while enough games remain;
   a team winning at least 80% and on pace for its target is never "Under
   pressure" (found in basketball at 19-2: the badge graded an unfinished
   season as a missed tournament; the goal line counted 12 games left minus
   games played, a college football season).
     node test/goals.js     last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');
const mk=()=>{const m={exports:{}};new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);return m.exports.load};
const D=f=>path.join(process.env.DIST||path.join(__dirname,'..','dist'),f);   // DIST=dir to test other builds
const CASES=[[D('football-coach.html'),['Alabama','Ohio State','Rice','Kent State']],
             [D('football-coach-pro.html'),['Buffalo','Kansas City','Carolina','NY Jets']],
             [D('basketball-coach.html'),['Houston','Duke','Gonzaga','Coppin State']]];
/* round 137: counted per check, because one check firing is no evidence that another did. This test printed
   MATCH on 0 checks for rounds, and a single total would have hidden it again: the arithmetic check alone fires on
   nearly every view, so a total above zero says nothing about the Under-pressure rule the test exists for. */
let bad=0; const ran={reach:0,arith:0,pressure:0}; let checks=0;
const ok=(k,c,m)=>{ran[k]++; checks++; if(!c){bad++; if(bad<=8)console.log('  FAIL '+m)}};
for(const [file,teams] of CASES) for(const [k,team] of teams.entries()){
  const api=mk()(file); api.newDynasty(team,40+k,'T'); const W=api.LEAGUE_WEEKS?api.LEAGUE_WEEKS():null;
  let g=0;
  while(api.SEA.phase==='week'&&g++<60){
    api.doAdvance(); let n=0; while(api.live&&!api.live.done&&n++<800){api.live.ask?api.answerLive(api.live.ask.dp.opts[0][0]):api.liveTick()}
    const E=api.SEA, my=api.S.myTeam, [w,l]=E.rec[my]; if(w+l<3)continue;
    const h=api.view('team').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    const left=E.sched.filter(x=>x.week>=E.step&&(x.home===my||x.away===my)).length;
    const m=h.match(/(\d+) wins is out of reach now/);
    if(m)ok('reach',+m[1]-w>left, `${path.basename(file)} ${my} ${w}-${l}: "${m[1]} wins is out of reach" with ${left} games left`);
    /* round 137: this read "46 more wins from the 47 expected" and "Target of 47 wins", wording round 72 replaced,
       so tgt was always undefined and the Under-pressure check never ran. Measured on both builds: MATCH 0 checks.
       The live wording is "Target: 7 wins, 5 to go." and the branches around it. */
    const tgt=(h.match(/Target: (\d+) wins/)||h.match(/(\d+) wins reached/)||h.match(/(\d+) wins of the /)||
               h.match(/(\d+) wins is out of reach/)||h.match(/Target of (\d+) wins missed/)||[])[1];
    /* the goal line's own arithmetic: the wins asked, less the wins held, is what it says is left */
    const to=h.match(/Target: (\d+) wins, (\d+) to go/);
    if(to)ok('arith',+to[2]===+to[1]-w, `${path.basename(file)} ${my} ${w}-${l}: "Target: ${to[1]} wins, ${to[2]} to go"`);
    const pace=w/(w+l)*(w+l+left);
    if(w/(w+l)>=0.8&&tgt&&pace>=+tgt&&w+l>=6)ok('pressure',!/Under pressure/.test(h)||/HOT SEAT/.test(h), `${path.basename(file)} ${my} ${w}-${l} (on pace for ${pace.toFixed(0)}, target ${tgt}): "Under pressure"`);
  }
}
/* a test that checks nothing prints MATCH: this one did, for rounds, because its anchors had gone stale. The
   Under-pressure rule is the reported bug this test was written for, so the test fails if that check never fired,
   whatever the total says. "reach" is allowed to be 0: these twelve careers never put a target out of reach. */
const counts=`reach ${ran.reach}, arithmetic ${ran.arith}, under-pressure ${ran.pressure}`;
for(const k of ['arith','pressure'])if(!ran[k]){
  console.log(`MISMATCH the ${k} check never ran (${counts}): the wording this test anchors on has moved`);process.exit(1)}
console.log(bad?`MISMATCH ${bad} of ${checks} checks failed (${counts})`
  :`MATCH ${checks} checks (${counts}): goal lines and seat badges tell the truth`);
process.exit(bad?1:0);
