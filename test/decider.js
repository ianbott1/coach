/* Round 150 build 2: the night before the game that ends your season.

   Both testers asked for it: "No Game 7 dressing room, no senior night, no veteran's last
   game", and Muse's Winnipeg, whose Game 6 elimination "looked exactly like a November
   game". The result card said where a series stood AFTER a game; nothing said what the
   next one was.

   The case is CONSTRUCTED, not waited for, which is this project's own hard-won rule: a
   probe that played whole careers reached an elimination night once in basketball and
   never in baseball, because a coach who answers every live question with the first
   option finishes 61-101. So the series state is built directly and the morale tick is
   run over a queued play-off result.

   It also measures the silence, which is the harder half: at two defeats from the end
   nothing must be raised, or the moment cries wolf and stops meaning anything.

   Groups:
     fires  one more defeat ends it  -> the room gets the moment
     quiet  two defeats from the end -> nothing is raised
     last   level with one to play   -> the wording is the last-one wording
     face   the captain YOU named is the man on his feet
   On ENGINE_NOW=49 'fires' must raise nothing, or the test is not measuring its subject. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist');
const OLD=(+(process.env.ENGINE_NOW||50))<50;
/* file, league, club, a round key and the wins it takes (basketball/hockey first to 4,
   baseball's wild card best of three) */
const CASES=[["basketball-coach-pro.html","nba","Boston","r3",4],
             ["hockey-coach-pro.html","nhl","Boston","r2",4],
             ["baseball-coach-pro.html","mlb","Seattle","wc",2]];
let groups={fires:0,quiet:0,last:0,face:0}, fails=[];
const note=(g,ok,msg)=>{ groups[g]++; if(!ok)fails.push(g+": "+msg) };

for(const [file,lg,team,round,need] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive',
    'pplNote','pplStep','talkText','talkOpts','ENGINE_V','serNeed','POS']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  /* a few steps so the room, the elo table and the rosters are real */
  for(let i=0;i<4;i++){ try{ A.doAdvance() }catch(e){ break }
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
  const opp=Object.keys(A.SEA.roster).find(t=>t!==my);
  const starter=(A.SEA.roster[my]||[]).filter(Boolean)[0];
  const want=A.serNeed(round);
  if(want!==need)fails.push(`${lg}: serNeed(${round}) is ${want}, expected ${need}`);

  /* build an elimination night: opp one win from taking the series */
  /* SEA.phase is a GETTER with no setter (core 80_season line 69), so `SEA.phase="post"`
     is accepted and does nothing: pplNote then stamps the queued game po:false and the
     play-off case never arrives. The first version of this test did exactly that and read
     as a feature that was never wired up. Set the flag the phase would have set. */
  const stage=(ow,yw,cap)=>{
    A.SEA.series={}; A.SEA.series[round]=[{hi:my,lo:opp,w:{[opp]:ow,[my]:yw},games:[],winner:null,side:"East"}];
    const P=A.SEA.ppl; P.pend=null; P.last=-99; P.asked={}; P.ppress=0; P.q=[];
    P.cap=P.cap||{}; if(cap&&starter)P.cap[my]=starter.n; else delete P.cap[my];
    A.pplNote(A.SEA,{home:my,away:opp,winner:opp,loser:my,margin:6});
    if(!P.q.length)throw new Error("nothing queued, so nothing was measured");
    P.q[P.q.length-1].po=true;
    A.pplStep(A.SEA,"post",A.SEA.step);
    return A.SEA.ppl.pend;
  };

  const a=stage(need-1,need-2,false);
  note('fires', OLD?!(a&&a.k==="decider"):!!(a&&a.k==="decider"),
    `${lg}: at ${need-1}-${need-2} the pending talk was ${a?a.k:"none"}`);
  let shown="";
  if(a&&a.k==="decider"){ const t=A.talkText(a); shown=(t.h||"")+" | "+(t.b||"").replace(/<[^>]*>/g,"");
    note('fires', /season is over/i.test(shown), `${lg}: wording did not say the season is over: ${shown.slice(0,70)}`);
    note('fires', (A.talkOpts(a)||[]).length>=3, `${lg}: ${(A.talkOpts(a)||[]).length} lines to pick, wanted 3`); }

  const b=stage(need-2,0,false);
  note('quiet', !(b&&b.k==="decider"), `${lg}: a moment was raised at ${need-2} wins, two from the end`);

  const c=stage(need-1,need-1,false);
  const ct=c&&c.k==="decider"?A.talkText(c):null;
  note('last', OLD?!ct:!!(ct&&/last one/i.test((ct.h||"")+(ct.b||""))),
    `${lg}: level with one to play read ${ct?(ct.h||"").slice(0,40):"nothing"}`);

  const d=stage(need-1,need-2,true);
  const dt=d&&d.k==="decider"?A.talkText(d):null;
  note('face', OLD?!dt:!!(dt&&d.n===starter.n&&/captain you named/.test(dt.b||"")),
    `${lg}: the man on his feet was ${d?d.n:"nobody"}, wanted ${starter?starter.n:"?"}`);

  console.log(`  ${lg}: engine ${A.ENGINE_V}, need ${want} in ${round}; ${a&&a.k==="decider"?"raised":"silent"} at the brink, `
    +`${b&&b.k==="decider"?"RAISED":"silent"} two out`);
  if(shown)console.log(`    ${shown.slice(0,142)}`);
}
console.log('  groups: '+Object.keys(groups).map(k=>k+' '+groups[k]).join(', '));
const empty=Object.keys(groups).filter(k=>!groups[k]);
if(empty.length){ console.log('MISMATCH a group never ran: '+empty.join(', ')); process.exit(1) }
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length+' failed'); process.exit(1) }
console.log(OLD?'MATCH on engine 49 the night before elimination is still an ordinary night'
  :'MATCH lose-and-it-is-over gets the room, two-from-the-end does not, and the captain you named stands up');
