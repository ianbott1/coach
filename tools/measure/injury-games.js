/* SUPERSEDED by injury-observed.js, and kept only as the record of how this went wrong. Every figure this probe
   prints was computed with the same window outGamesIn uses, so an error in that window passed it, and it did: the
   sizes it gave went into FEEDBACK twice and were wrong both times. Measure this by observation instead.
   Muse: "Injuries are counted in game days. Out 105 more game days should be games."
   The number an injury carries is steps, and a step in the daily leagues is a calendar day, so relabelling it
   "games" would make a true statement false: hockey's regular season is 194 steps and 84 games. The fix the code's
   own note calls for is to count the club's own games inside those steps. This measures the distance between the
   two numbers, which is the size of what a reader is being told wrong.
     node tools/measure/injury-games.js            dist
     DIST=. node tools/measure/injury-games.js     the published build */
const path=require('path'); const {load}=require('./../../test/harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const GAMES=[['mlb','baseball-coach-pro.html','Seattle'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['nfl','football-coach-pro.html','Denver']];
for(const [id,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','stepWord','injSeason','live','liveTick','answerLive']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam; let word='';
  try{ word=A.stepWord(5) }catch(e){ word='(threw)' }
  let seen=0, worst=0, sum=0, egs=[], skipped=0;
  for(let k=0;k<60&&A.SEA&&A.SEA.phase==='week';k++){
    /* every club, not just mine: one club had nobody hurt for 40 straight steps in hockey while seven men were out
       across the league, and the screens that print this (rosterOf, weekNews) are drawn for any club */
    const clubs=Object.keys(A.SEA.roster||{});
    clubs.forEach(t=>{
      let act=[]; try{ act=A.SEA.talent.active(t)||[] }catch(e){ return }
      act.forEach(e=>{ if(!e||!e.w)return;
        /* an absence that reads "out for the season" never shows a number, so counting it inflates every figure
           here. My first pass did, which is why the sizes quoted in the docs were too big. */
        let season=false; try{ season=!!A.injSeason(e.w) }catch(err){}
        if(season){ skipped++; return }
        const to=A.SEA.step+e.w;
        const g=A.SEA.sched.filter(x=>x.week>=A.SEA.step&&x.week<to&&(x.home===t||x.away===t)).length;
        seen++; const d=e.w-g; sum+=d; if(d>worst)worst=d;
        if(egs.length<3&&d>2)egs.push(`"out ${e.w} more ${word}" is ${g} game${g===1?'':'s'} for ${t}`) }) });
    try{ A.doAdvance() }catch(err){ break }
    let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  }
  console.log(`${id}: unit word "${word}" | ${seen} absences that SHOW a number, mean overstatement ${seen?(sum/seen).toFixed(1):0} steps, worst ${worst}; ${skipped} more read "out for the season" and show none`);
  egs.forEach(x=>console.log('   '+x));
}
