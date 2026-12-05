/* An absence is counted in the club's own games (round 137; Muse: "Injuries are counted in game days. Out 105 more
   game days should be games").
   The number an injury carries is steps. A step is a calendar day in the three daily leagues and a matchday in
   soccer, which a cup tie makes two of, so neither is one game of the club's. An earlier pass built the relabel
   Muse asked for and reverted it, because calling 194 steps "194 games" makes a true statement false; the fix is to
   count the club's own games inside those steps instead. Measured across every club over 40 steps: pro basketball
   read "out 105 more game days" where the club had 73 games, which is Muse's own figure (383 absences, mean 16.5
   steps too many, worst 75); baseball 321, mean 14.2, worst 109; hockey 333, mean 34.9, worst 194; soccer 2129,
   mean 7.9, worst 50, and there the word was false as well as the number unhelpful.
   The two football leagues keep weeks: a step is a week there, so the statement is true, their gap is bye weeks
   alone (716 absences, mean 0.9, worst 13), and changing them would be a change of idiom, not a correction. This
   test holds that line from both sides.
   Groups: games (a league with outInGames counts the club's games and says so), word (it says game or games, never
   a day or a match), weeks (a league without the flag is untouched), reach (absences were there to read).
     node test/injury-games.js        last line: MATCH or MISMATCH
     DIST=. node test/injury-games.js   the published build: games and word fail in all four */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const GAMES=[['nba','basketball-coach-pro.html','Orlando'],['nhl','hockey-coach-pro.html','Vegas'],
  ['mlb','baseball-coach-pro.html','Seattle'],['epl','soccer-coach.html','Arsenal'],
  ['nfl','football-coach-pro.html','Denver'],['cfb','football-coach.html','Alabama']];
const ran={games:0,word:0,weeks:0,reach:0}, hurt={games:0,word:0,weeks:0,reach:0};
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=14)console.log('  FAIL '+m)}};
for(const [id,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','injuryHTML','stepWord',
    'live','liveTick','answerLive']});
  A.newDynasty(team,5,'T');
  /* which leagues owe a game count is a decision about the sport, never LEAGUE.outInGames: keyed on the flag, the
     games and word groups did not run at all on the build that lacks it, so this test said MATCH on the build it
     exists to fail. That is the same mistake the slate test made, and it is in CLAUDE.md. */
  const flag=['nba','nhl','mlb','epl'].indexOf(id)>=0, hurtWas=bad;
  let read=0;
  for(let k=0;k<26&&A.SEA&&A.SEA.phase==='week';k++){
    Object.keys(A.SEA.rec||{}).forEach(t=>{
      let act=[]; try{ act=(A.SEA.talent.active(t)||[]).filter(e=>e&&e.w&&!e.susp) }catch(e){ return }
      if(!act.length)return;
      let h=''; try{ h=String(A.injuryHTML(act,t)) }catch(e){ return }
      const subs=[...h.matchAll(/<div class="psub">([\s\S]*?)<\/div>/g)]
        .map(m=>m[1].replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim());
      // one row per entry, in the order injuryHTML was handed them
      subs.forEach((txt,i)=>{
        const e=act[i]; if(!e)return;
        const m=/^out (\d+) more (.+?)(?: rated|$)/.exec(txt);
        if(!m)return;                                     // "out for the season" says no number: nothing to check
        read++;
        const said=+m[1], unit=m[2].trim();
        const g=A.SEA.sched.filter(x=>x.week>=A.SEA.step&&x.week<A.SEA.step+e.w&&(x.home===t||x.away===t)).length;
        if(flag){
          /* where the club has no game left in the spell there is nothing to count, and the step count stands */
          if(g>0){
            ok('games',said===g,`${id}: ${t} reads "out ${said} more ${unit}" and the club has ${g} games in the ${e.w} steps`);
            ok('word',/^games?$/.test(unit),`${id}: ${t} reads "out ${said} more ${unit}", which is not the club's games`);
          }
        }else{
          ok('weeks',said===e.w&&unit===A.stepWord(e.w),
            `${id}: ${t} reads "out ${said} more ${unit}" where this league should still read "${e.w} more ${A.stepWord(e.w)}"`);
        }
      });
    });
    try{ A.doAdvance() }catch(e){ break }
    let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  }
  ok('reach',read>0,`${id}: no absence printed a number at all in 26 steps, so nothing here was tested`);
  console.log(`  ${bad>hurtWas?'FAIL':'ok  '} ${id}: counts in games ${flag}, ${read} numbered absences read`);
}
console.log(Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
process.exit(0);
