/* Round 150: is a career milestone that the game RECORDED ever actually shown?

   noteGame writes every crossed milestone into SEA.miles. milestoneNews then showed only
   x.step===SEA.step-1, the single step just played. A plain advance covers several steps
   whenever the league has off days, so in baseball, which the testers complained about,
   milestones were recorded and silently thrown away: "the 50th home run, the 100th, and
   the 1,000th strikeout all passed with no announcement."

   Why a count and not a hash: a golden fingerprint cannot tell "48 headlines" from "52",
   and cannot tell WHICH ones were lost. The only honest check is to walk a season the way
   a player does, collect every headline the news desk ever returned, and compare that
   against what the engine recorded for the coach's own club.

   Groups:
     shown    every milestone recorded for YOUR club was shown at some stop (the fault)
     jump     a milestone recorded on a step the advance skipped over is still announced
     stable   drawing the news twice at one stop shows the same set, not an empty second
              draw (the news desk runs on every render, so a plain "seen" flag would break
              this; the step tag is what makes it safe)
   On ENGINE_NOW=49 the same build must MISS at least one, or this test is not measuring
   the thing it exists for. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist');
const OLD=(+(process.env.ENGINE_NOW||50))<50;
const CASES=[["baseball-coach-pro.html","mlb","Seattle",120],["hockey-coach-pro.html","nhl","Boston",90]];
let groups={shown:0,jump:0,stable:0}, fails=[];
const note=(g,ok,msg)=>{ groups[g]++; if(!ok)fails.push(g+": "+msg) };

for(const [file,lg,team,STOPS] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','newDynasty','doAdvance','live','liveTick',
    'answerLive','milestoneNews','ENGINE_V']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam, seen=new Set(); let jumped=0, jumpHits=0, stableChecked=0;
  for(let n=0;n<STOPS;n++){
    const before=A.SEA.step;
    try{ A.doAdvance() }catch(e){ break }
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ }
    const jump=A.SEA.step-before;
    let first=[]; try{ first=(A.milestoneNews(my)||[]).map(x=>x.h) }catch(e){}
    /* the render-safety case: the news desk runs again on the very same stop */
    let second=[]; try{ second=(A.milestoneNews(my)||[]).map(x=>x.h) }catch(e){}
    if(first.length){ stableChecked++;
      note('stable', first.join('|')===second.join('|'),
        `${lg}: a second draw at step ${A.SEA.step} showed ${second.length} of ${first.length}`); }
    first.forEach(h=>seen.add(h));
    if(jump>1){ jumped++;
      /* did anything of YOURS land on a step this advance skipped over? */
      const skipped=(A.SEA.miles||[]).filter(x=>x.team===my&&x.step>=before&&x.step<A.SEA.step-1);
      if(skipped.length){ jumpHits++;
        const ok=skipped.every(x=>[...seen].some(h=>h.indexOf(x.n)>=0&&h.indexOf(String(x.at))>=0));
        note('jump', OLD?!ok:ok, `${lg}: ${skipped.length} on skipped steps, shown=${ok}`); } }
  }
  const mine=(A.SEA.miles||[]).filter(x=>x.team===my);
  const missed=mine.filter(x=>![...seen].some(h=>h.indexOf(x.n)>=0&&h.indexOf(String(x.at))>=0));
  console.log(`  ${lg}: engine ${A.ENGINE_V}, ${(A.SEA.miles||[]).length} milestones recorded, ${mine.length} yours, `
    +`${seen.size} headlines shown, ${missed.length} of yours never shown; ${jumped} multi-step advances`);
  missed.forEach(x=>console.log(`    never shown: ${x.n} reaches ${x.at} ${x.label} (step ${x.step})`));
  if(!mine.length){ fails.push(`${lg}: no milestones for your club at all, so nothing was measured`); }
  else note('shown', OLD?missed.length>0:missed.length===0,
    `${lg}: ${missed.length} of ${mine.length} recorded for your club were never shown`);
}
console.log('  groups: '+Object.keys(groups).map(k=>k+' '+groups[k]).join(', '));
const empty=Object.keys(groups).filter(k=>!groups[k]);
if(empty.length){ console.log('MISMATCH a group never ran: '+empty.join(', ')); process.exit(1) }
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length+' failed'); process.exit(1) }
console.log(OLD?'MATCH on engine 49 a recorded milestone is still thrown away, as it was'
  :'MATCH every milestone the game records for your club is announced, sim-ahead or not');
