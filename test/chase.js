/* Round 150 build 4: can a man closing on a career milestone be kept off his own team page?

   The testers reported a hitter who finished six short of 200 home runs with no word said,
   and a 250-point countdown that ticked 16, 12, 7, 2 and then went quiet. The milestone code
   was not the cause. starsHTML shows four stories, two in pro football, sorted by the
   player's RATING, so a career chase competes with a hot streak and a mood and loses to any
   four better-rated team-mates with anything at all to say.

   Measured on engine 49, one season each: baseball 348 of 470 chase-steps crowded out,
   hockey 223 of 333, pro football 198 of 247. The men never shown once were Micah Villa at
   ONE home run from 50, Owen Pike at TWO from 250 points (the testers' own countdown) and
   Isaiah Hoffmann at one interception from 10.

   Groups:
     closest  on every step with a chase on the roster, the CLOSEST chaser is on the page.
              This is the claim; engine 49 fails it 64 of 120 steps in baseball and 43 of 100
              in hockey, and engine 50 is 0.
     cap      the page never draws more rows than its own slot count, so reserving slots for
              the chase did not widen it
     variety  the chase does not take the whole page: over the season, form and mood stories
              still appear, which is why only half the slots are reserved
   On ENGINE_NOW=49 the closest group must FAIL, and this test asserts that it does rather
   than merely reporting it. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist');
const OLD=(+(process.env.ENGINE_NOW||50))<50;
const CASES=[["baseball-coach-pro.html","mlb","Seattle",60,4],
             ["hockey-coach-pro.html","nhl","Boston",60,4],
             ["football-coach-pro.html","nfl","Kansas City",30,2]];
let groups={closest:0,cap:0,variety:0}, fails=[], lostAll=0;
const note=(g,ok,msg)=>{ groups[g]++; if(!ok)fails.push(g+": "+msg) };

for(const [file,lg,team,STEPS,slots] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive',
    'nextMilestone','POS','LEAGUE','starsHTML','ENGINE_V']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  let withChase=0, lost=0, chatter=0, worst=null, maxRows=0;
  for(let i=0;i<STEPS;i++){
    try{ A.doAdvance() }catch(e){ break }
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ }
    const R=A.SEA.roster[my]||[], hurt={}; A.SEA.talent.active(my).forEach(e=>hurt[e.idx]=e);
    const inWin=[];
    R.forEach((p,k)=>{ if(!p||hurt[k])return; const P=A.POS[k%A.POS.length].p, nm=A.nextMilestone(p,P);
      if(nm&&nm.left<=Math.max(3,nm.at*0.15))inWin.push({n:p.n,left:nm.left,at:nm.at,label:nm.label,r:p.r}) });
    let html=''; try{ html=A.starsHTML(my) }catch(e){}
    const rows=(html.match(/class="prow2 feat"/g)||[]).length;
    if(rows>maxRows)maxRows=rows;
    /* A row that is on the page for a chase carries its own clause, "<n> from <at> career
       <label>", written by starsHTML into the fnote. So a step kept its variety when at
       least one row has no such clause: that row is there for form, mood or a last year.
       Detecting it by the clause and not by the man's name, because the name sits in
       class="pname" and the first version of this looked for <b>, found nothing anywhere,
       and reported that the chase had taken the whole page in all three sports. */
    if(rows){ const parts=html.split('class="prow2 feat"').slice(1);
      if(parts.some(r=>!/\d+ from \d+ career /.test(r)))chatter++ }
    if(!inWin.length)continue;
    withChase++;
    inWin.sort((a,b)=>a.left-b.left);
    const top=inWin[0];
    if(html.indexOf(top.n)<0){ lost++; if(!worst||top.left<worst.left)worst=Object.assign({},top,{step:i+1,rivals:inWin.length}) }
  }
  lostAll+=lost;
  if(!withChase){ fails.push(`${lg}: no step had a chase on the roster, so nothing was measured`); continue }
  note('closest', OLD?lost>0:lost===0,
    `${lg}: the closest chaser was off the page on ${lost} of ${withChase} steps`+(worst?` (worst ${worst.n}, ${worst.left} from ${worst.at} ${worst.label}, ${worst.rivals} chasing)`:''));
  note('cap', maxRows<=slots, `${lg}: the page drew ${maxRows} rows where its cap is ${slots}`);
  note('variety', chatter>0, `${lg}: no form or mood story appeared on any step, so the chase took the whole page`);
  console.log(`  ${lg}: engine ${A.ENGINE_V}, ${withChase} steps with a chase, closest off the page ${lost}, most rows ${maxRows}/${slots}, steps with other news ${chatter}`
    +(worst?`\n      worst: ${worst.n} (${worst.r}), ${worst.left} from ${worst.at} ${worst.label}, ${worst.rivals} chasing`:''));
}
console.log('  groups: '+Object.keys(groups).map(k=>k+' '+groups[k]).join(', '));
const empty=Object.keys(groups).filter(k=>!groups[k]);
if(empty.length){ console.log('MISMATCH a group never ran: '+empty.join(', ')); process.exit(1) }
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length+' failed'); process.exit(1) }
console.log(OLD?`MATCH on engine 49 the closest chaser is crowded off his own team page (${lostAll} steps)`
  :'MATCH the man closest to a career milestone is never crowded off his own team page');
