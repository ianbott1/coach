/* Round 149: does the club head-to-head ledger bank EVERY game, once, across seasons?

   Why a count and not a hash: a golden fingerprint cannot tell a 2-2 record from a 4-4 one, so it cannot prove
   the ledger accumulates correctly. The only honest check is arithmetic. After each summer the games recorded
   across S.h2h must equal the games this club has actually played, and the aggregate's own count (gn) must
   agree with it. A double count, a dropped postseason or a season banked twice all break one of those sums.

   This test exists because h2hBank was reached only from the hot-seat branch of the offseason, so a solo career
   banked nothing at all: on the published build every group below reads 0 banked against a real games total. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist','site');
const CASES=[["football-coach-pro.html","nfl","Kansas City"],["football-coach.html","cfb","Alabama"]];
const SEASONS=3;
let groups={banked:0, aggregate:0, once:0}, fails=[];
function note(g,ok,msg){ groups[g]++; if(!ok)fails.push(g+": "+msg) }

for(const [file,lg,team] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick',
    'answerLive','commitOffseason','h2hGames']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  let played=0;
  for(let s=0;s<SEASONS;s++){
    let n=0;
    while(n<500&&!(A.S.off&&A.S.off.picks)){ try{ A.doAdvance() }catch(e){ break } n++;
      let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
    /* A trap worth the ten minutes it cost: from the second summer the coach's job is open (userOpen), and
       commitOffseason REFUSES to advance while no destination is chosen, without throwing. A probe that swallows
       that reads the same season's games over and over: pro football reported 17, 34 then 51 games played against
       a ledger stuck at 17, which looked exactly like a ledger that banks once and stops. Choose to stay. */
    const act=(A.S.off&&A.S.off.act)||{};
    if(act.userOpen&&(A.S.off.move===null||A.S.off.move===undefined))A.S.off.move=my;
    /* the season's own games, counted the way the ledger walks them, BEFORE the summer banks them */
    let mine=0; try{ mine=(A.h2hGames(my)||[]).length }catch(e){}
    played+=mine;
    const yBefore=A.SEA.year;
    try{ A.commitOffseason() }catch(e){}
    if(A.SEA.year===yBefore){ console.log(`  ${lg} season ${s+1}: the summer did not advance, so the walk is void`); process.exit(1) }
    const H=(A.S&&A.S.h2h)||{};
    let rec=0, agg=0, neg=0;
    Object.keys(H).forEach(k=>{ const r=H[k]||{};
      rec+=(r.w||0)+(r.l||0)+(r.d||0);
      agg+=(r.gn||0);
      if((r.w||0)<0||(r.l||0)<0||(r.d||0)<0)neg++ });
    note('banked', rec===played, `${lg} season ${s+1}: ledger holds ${rec} games, the club played ${played}`);
    note('aggregate', agg===played, `${lg} season ${s+1}: aggregate counted ${agg}, the club played ${played}`);
    note('once', neg===0, `${lg} season ${s+1}: ${neg} clubs with a negative tally`);
    console.log(`  ${lg} after summer ${s+1}: played ${played}, ledger ${rec}, aggregate ${agg}`);
  }
}
const empty=Object.keys(groups).filter(g=>!groups[g]);
console.log(`  groups: ${Object.keys(groups).map(g=>g+" "+groups[g]).join(", ")}`);
if(empty.length){ console.log("  FAIL empty groups: "+empty.join(",")); process.exit(1) }
if(fails.length){ console.log("  MISMATCH"); fails.slice(0,8).forEach(f=>console.log("    "+f)); process.exit(1) }
console.log("  MATCH: every game banked once, and the aggregate agrees");
