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

let bad=0, checks=0, seen=0, lines=[];
const ok=(c,m)=>{checks++; if(!c){bad++; if(bad<=10)console.log('  FAIL '+m)}};
for(const [page,lg] of PAGES){
  const A=load({file:path.join(DIST,page),
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','myTeamView','heroResult','plan','flash','render','__nodes'],
    settable:['plan']});
  A.newDynasty(A.NAMES[0],7,'T');
  let g=0, got=0;
  while(A.SEA.phase==='week'&&g++<30&&got<6){
    /* a plan that is not balanced, alternated so a sport suited to one still gets the other */
    A.plan=g%2?'aggressive':'safe';
    const card=cardPct(A.myTeamView());
    A.doAdvance(); let n=0; while(A.live&&!A.live.done&&n++<900){A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick()}
    const post=postLine(A.heroResult());
    if(card==null||!post)continue;
    got++; seen++;
    if(!post.pct.length)continue;   /* nothing quoted: nothing to contradict */
    const off=post.pct.filter(p=>p!==card);
    ok(off.length===0, `${lg} game ${g}: the card says ${card}%, the postgame quotes ${post.pct.join('% and ')}% ("${post.t.slice(0,110)}")`);
    if(off.length&&lines.length<7)lines.push(`${lg} ${card} against ${off.join(' and ')}`);
  }
  console.log(`  ${lg.padEnd(6)} ${got} games read on a non-balanced plan`);
}
if(seen<14){console.log(`MISMATCH only ${seen} games could be read: the card or the postgame line did not render`);process.exit(1)}
console.log(bad?`MISMATCH ${bad} of ${checks} games quote a second number before the game (${lines.join(' | ')})`
  :`MATCH ${checks} games across ${PAGES.length} sports: one number before the game, on a non-balanced plan`);
process.exit(bad?1:0);
