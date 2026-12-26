/* One number before the game (round 137 Tier 1, Grokbot's first item and its round 19 goal 1).

   The card for the plan you picked, the postgame line and the game page chart's start all answer the same question,
   "what was your chance before this game", and all three must give the same number. They did not: oddsHTML takes its
   chance under planFree (99_app.js:2717), which pins the plan to balanced so the card cannot move as the player
   clicks through the plans (round 110, deliberate, and the flat card stays). planPreNow stored R(P[plan]), the
   plan's own chance, and both planLineHTML and gpWinChart then printed that as what the card had shown. So on any
   non-balanced plan whose fit is worth a point or more, the card said one thing and the game said another, both
   labelled "before the game". Grokbot measured a contradiction in 42 watched games across all seven sports.

   This test plays each sport on a non-balanced plan and reads the two numbers off the rendered screens, the card's
   own text and the postgame's own text, not the functions behind them.
     node test/one-number.js        last line: MATCH or MISMATCH
     DIST=. node test/one-number.js   against the published build */
const path=require('path');const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const PAGES=[['football-coach.html','cfb'],['football-coach-pro.html','nfl'],['basketball-coach.html','ncaab'],
             ['basketball-coach-pro.html','nba'],['hockey-coach-pro.html','nhl'],['soccer-coach.html','epl'],
             ['baseball-coach-pro.html','mlb']];
const txt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&middot;/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
/* the card's own number, read out of the rendered next-up card: one figure, or soccer's W/D/L */
const cardPct=h=>{ const m=String(h||'').match(/class="opct">([\s\S]*?)<\/span>/); if(!m)return null;
  const t=txt(m[1]); const w=t.match(/W\s*(\d+)%/); if(w)return +w[1];
  const p=t.match(/(\d+)%/); return p?+p[1]:null };
/* every percentage the postgame plan line quotes */
const postLine=h=>{ const m=String(h||'').match(/class="planpost">([\s\S]*?)<\/div>/); if(!m)return null;
  const t=txt(m[1]); return {t, pct:(t.match(/\d+(?=%)/g)||[]).map(Number)} };

let bad=0, seen=0, lines=[]; const ran={post:0,chart:0};
const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; if(bad<=10)console.log('  FAIL '+m)}};
/* the chart's start, out of the rendered game page: "start N% <team>". Your side's chance home or away since round 176 (Grokbot: "start 22% Washington" under Detroit's own game) */
const chartPct=h=>{ const m=String(h||'').match(/start (\d+)%/); return m?+m[1]:null };

for(const [page,lg] of PAGES){
  const A=load({file:path.join(DIST,page),
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','myTeamView','heroResult','plan','flash','gpWinChart'],
    settable:['plan']});
  A.newDynasty(A.NAMES[0],7,'T');
  let g=0, got=0, post=0;
  /* played past the regular season where the sport has a postseason, because Grokbot's third value came from a
     play-off (card 17, live bar 20, postgame 31) and the cup and postseason cards are a different call site */
  while(A.SEA.phase!=='summer'&&A.SEA.phase!=='done'&&g++<60&&got<8){
    /* a plan that is not balanced, alternated so a sport suited to one still gets the other */
    A.plan=g%2?'aggressive':'safe';
    const card=cardPct(A.myTeamView());
    A.doAdvance(); let n=0; while(A.live&&!A.live.done&&n++<900){A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick()}
    const pl=postLine(A.heroResult());
    if(card==null||!pl)continue;
    got++; seen++;
    /* every game read is judged, whether or not it quotes anything: a test that only checks the games with a number
       in them passes on nothing the moment the number goes (round 137, the goals.js lesson) */
    const sgn=pl.t.match(/[+-]\s?\d+|\b(?:added|been)\s+\d+/);
    ok('post', !pl.pct.length && !sgn,
      `${lg} game ${g}: the card says ${card}%, the postgame says "${pl.t.slice(0,118)}"`);
    if((pl.pct.length||sgn)&&lines.length<7)lines.push(`${lg} ${card} against ${(pl.pct.join(' and ')||sgn[0])}`);
    /* the chart's start, drawn off the same kept figure, must be the card's number too */
    const st=A.flash&&A.flash.step, W=st!=null&&A.SEA.weeks?A.SEA.weeks[st]:null;
    /* round 146: soccer plays TWO games at one step (a league match and a midweek tie), and this find took the
       first of them whichever the screen was showing, so the card and the chart could describe different games.
       CLAUDE.md records this trap and its fix: pick by !!g.cup===!!flash.cup. Before this round soccer's weeks
       held one game apiece in the stretch this test walks, so the bug was real and unreachable. */
    const fc=!!(A.flash&&A.flash.cup);
    const gm=W&&W.games?W.games.find(x=>(x.home===A.S.myTeam||x.away===A.S.myTeam)&&(x.drives||[]).length&&!!x.cup===fc):null;
    if(gm){ const cp=chartPct(A.gpWinChart(gm,st));
      if(cp!=null){ const want=card;
        ok('chart', Math.abs(cp-want)<=1, `${lg} game ${g}: the card says ${card}% for ${A.S.myTeam}, the chart starts at ${cp}% (wanted ${want})`) } }
    post++;
  }
  console.log(`  ${lg.padEnd(6)} ${got} games on a non-balanced plan`);
}
const counts=`postgame ${ran.post}, chart ${ran.chart}`;
if(seen<14){console.log(`MISMATCH only ${seen} games could be read (${counts}): the card or the postgame line did not render`);process.exit(1)}
for(const k of ['post','chart'])if(!ran[k]){console.log(`MISMATCH the ${k} check never ran (${counts}): the screen it reads has moved`);process.exit(1)}
console.log(bad?`MISMATCH ${bad} of ${ran.post+ran.chart} checks quote a second number before the game (${counts}) (${lines.join(' | ')})`
  :`MATCH ${ran.post+ran.chart} checks across ${PAGES.length} sports (${counts}): one number before the game`);
process.exit(bad?1:0);
