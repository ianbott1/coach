/* The score flashed on a result card must be one the game REALLY stood at.
   The card draws a partial score for 1500ms before the real one, but only for a player who has set live matches to
   "never" (99_app.js:1498-1507). Stored hh/ah come from a hash over the FINAL score (80_season.js:260), each side
   shrunk independently, so the pair need not lie on the game's own progression. Measured on the published build
   over one season a club: 309 of 426 games across the seven flashed a scoreline that never happened, EVERY game in
   both footballs and both basketballs.
   Engine 58 takes a real scoreline from the game's own ledger instead (`drives`, sh/sa running totals, which sits on
   the user's own games: exactly the games a card is drawn for). Older engines keep the hash, so a played season is
   unchanged.
   FAILS ON THE PUBLISHED BUILD by design.
     node test/reveal-true.js [sport]        last line: MATCH or MISMATCH */
const path=require('path');
const {load}=require(path.join(__dirname,'harness.js'));
const PAGES={mlb:'baseball-coach-pro',nhl:'hockey-coach-pro',nba:'basketball-coach-pro',ncaab:'basketball-coach',epl:'soccer-coach',nfl:'football-coach-pro',cfb:'football-coach'};
const SPORTS=(process.argv.slice(2).filter(a=>PAGES[a]));
/* all seven by default: the first version listed four, and football, which was 100% invented before the fix and
   whose ledger is the one shaped differently, went unmeasured because of it */
const LIST=SPORTS.length?SPORTS:['mlb','nba','nhl','epl','ncaab','nfl','cfb'];
const DIST=process.env.DIST||'dist/site';
let bad=0, checks=0;
function one(sp){
  const A=load({file:path.resolve(DIST,PAGES[sp]+'.html'),
    expose:['newDynasty','SEA','S','doAdvance','live','liveTick','answerLive','NAMES','halfReveal58','ENGINE_V']});
  const TEAM=(A.NAMES&&A.NAMES.length?A.NAMES[7]||A.NAMES[0]:'Boston');
  A.newDynasty(TEAM,5,'T');
  let guard=0;
  while(A.SEA.phase!=='done'&&guard++<700){ A.doAdvance();
    let n=0; while(A.live&&!A.live.done&&n++<900){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  const MY=A.S.myTeam;
  let seen=0, never=0, noPath=0; const miss=[];
  A.SEA.weeks.forEach(W=>(W.games||[]).forEach(g=>{
    if(!g||g.hp==null||g.hh===undefined)return;
    if(g.home!==MY&&g.away!==MY)return;
    const D=g.drives; if(!D||!D.length)return;
    /* The test must NOT rebuild the path with the engine's own formula, or the two agree while both are wrong:
       that is how a first version passed football while the engine was summing running totals into 196-409.
       Build it both ways, keep the reading that ends at the final score, and SAY SO when neither does. */
    const walk=mode=>{ const P=[]; let h=0,a=0;
      for(const d of D){ if(!d)continue;
        if(d.sh!=null&&d.sa!=null){ h=d.sh; a=d.sa }
        else if(d.h!=null&&d.a!=null){ if(mode==='total'){ h=d.h; a=d.a } else { h+=d.h; a+=d.a } }
        else continue;
        if(h||a)P.push([h,a]) }
      if(!P.length)return null;
      const L=P[P.length-1];
      return (L[0]===g.hp&&L[1]===g.ap)?P:null };
    const P=walk('total')||walk('add');
    if(!P){ noPath++; return }
    const hv=(typeof A.halfReveal58==='function')?A.halfReveal58(g):null;
    const sh=hv?hv.h:g.hh, sa=hv?hv.a:g.ah;   /* the card's own fields (99_app.js, halfReveal58); it read the pair this once was, and called every card undefined */
    seen++; if(!P.some(([x,y])=>x===sh&&y===sa)){ never++; if(miss.length<2)miss.push(`${sh}-${sa} shown, the game went ${P.map(x=>x.join('-')).join(' ')}`) }
  }));
  checks++;
  /* the engine 58 fallback is deliberate: where the ledger offers no usable scoreline the hash stands, so allow a
     few, but not the wholesale invention the published build does */
  const cap=Math.max(2,Math.round(seen*0.05));
  const ok=seen>0&&never<=cap;
  console.log(`  ${ok?'ok   ':'FAIL '}${sp}: ${seen} cards, ${never} flashed a score the game never stood at (cap ${cap})${noPath?`, ${noPath} games' ledgers do not reach the final score either way`:''}`);
  miss.forEach(m=>console.log('         '+m.slice(0,150)));
  if(!seen){ console.log(`  FAIL ${sp}: no card measured, so nothing was checked`); bad++ }
  if(!ok)bad++;
}
LIST.forEach(one);
if(checks<LIST.length){ console.log('MISMATCH (a sport did not run)'); process.exit(1) }
console.log(bad?`MISMATCH ${bad} of ${checks} sports flash a score that never happened`:`MATCH every flashed score is one the game really stood at (${checks} sports)`);
process.exit(bad?1:0);
