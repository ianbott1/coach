/* The objective card has to keep up with the season (round 137, Instinct: hockey "still said Make the playoffs and
   win a round after two rounds had been won", and a conference-final defeat read "Season over: out of the playoffs").
   Two measurements:
     clause   the board's objective, read off the team card at every step of the playoffs. Pro basketball, baseball,
              pro football and college basketball rewrite it as it is met; hockey was the one league that never
              wrote the clause at all, so its words could not move. Once a round is won the card must say so.
     round    a series defeat that ends the season must name the round it ended in. "Out of the playoffs" is false of
              a team that won two rounds first.
     node test/objective-card.js      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&ndash;/g,'-').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
let bad=0; const ran={clause:0,round:0,other:0};
const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; if(bad<=10)console.log('  FAIL '+m)}};

const A=load({file:path.join(DIST,'hockey-coach-pro.html'),settable:['flash','live','plan'],
  expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','heroResult',
          'teamCardHTML','expectations','LEAGUE']});
A.newDynasty('Vegas',5,'T');
const my=A.S.myTeam;
const card=()=>strip(A.teamCardHTML(my,A.SEA.poll.rankMap(),(A.SEA.oc&&A.SEA.oc[my])||null));
const exp0=A.expectations(my), words=String(exp0.l||'').replace(/[.]$/,'');
const want=exp0.par>=2.2?2:exp0.par>=1.3?1:0;
let overLine='', wonSeen=0, clauseAfterWin=[], seriesLoss=null;
for(let k=0;k<400&&A.SEA.phase!=='done';k++){
  A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
  if(!A.flash||A.flash.type!=='post')continue;
  /* flash carries only {type,step,cup} in the postseason, so my series is found the way the screen finds it: the
     series this team is in, in the round being played */
  const mine=[]; for(const r of Object.keys(A.SEA.series||{}))
    for(const x of (A.SEA.series[r]||[]))if(x&&x.w&&x.w[my]!==undefined)mine.push([r,x]);
  const decided=mine.filter(([r,x])=>x.winner);
  const nowWon=decided.filter(([r,x])=>x.winner===my).length;
  const hero=strip(A.heroResult());
  if(nowWon>wonSeen){ wonSeen=nowWon; clauseAfterWin.push([wonSeen,card()]) }
  else if(wonSeen>0)clauseAfterWin.push([wonSeen,card()]);
  const lost=decided.find(([r,x])=>x.winner&&x.winner!==my);
  if(lost&&!seriesLoss){ const g=lost[1].games[lost[1].games.length-1];
    seriesLoss={round:lost[0],title:g&&g.title}; overLine=hero }
}
/* the objective, once a round has been won */
ok('clause',wonSeen>0,`${my} won no playoff round, so the card could not be judged after one (phase ${A.SEA.phase})`);
if(wonSeen>0){ const [n,c]=clauseAfterWin[clauseAfterWin.length-1];
  ok('clause',!!c,'the team card drew no goal line at all in the playoffs');
  ok('clause',c.indexOf(words)<0,`after ${n} round(s) won the card still reads its October words: "${words}"`);
  ok('clause',/round[s]? won: done|Still to do|but out before|Into the playoffs/.test(c),
    `after ${n} round(s) won the card says nothing about the playoffs: "${c.slice(0,160)}"`);
  if(n>=want&&want>0)ok('clause',/won: done/.test(c),`${n} rounds won meets a par of ${exp0.par} and the card does not say done: "${c.slice(0,160)}"`);
  /* and Instinct's own case, which this test did not reach on its own: the board that asks for a round won. Vegas is
     given a par of 0.4 (make the playoffs), so the "done" wording was skipped by want>0 and the complaint went
     unmeasured. The par is set to each tier in turn on the finished season, which is what the card reads. */
  for(const [par,re,what] of [[1.3,/won: done/,'a round won'],[2.2,/out before you could reach the conference final|reach the conference final/,'a conference final']]){
    A.S.expNow=Object.assign({},A.expectations(),{par:par,w:(A.SEA.rec[my]||[0])[0]});
    const c2=card();
    ok('clause',re.test(c2),`asked for ${what} (par ${par}) after ${n} round(s) won, the card reads: "${c2.slice(0,200)}"`) } }
/* the defeat that ended it */
ok('round',!!seriesLoss,'the season ended without a series defeat, so the round wording was not judged');
if(seriesLoss){ const fin=seriesLoss.round==='r4';
  ok('round',/Season over/.test(overLine),`the series defeat in ${seriesLoss.round} did not end the season on screen: "${overLine.slice(0,140)}"`);
  if(!fin){ ok('round',!/out of the playoffs/.test(overLine),`out in ${seriesLoss.title} reads "out of the playoffs": "${overLine.slice(0,140)}"`);
    const nm=String(seriesLoss.title||'').replace(/^[^·]*·\s*/,'').replace(/,\s*game\s*\d+\s*$/i,'').trim();
    ok('round',nm&&overLine.indexOf(nm)>=0,`out in ${seriesLoss.title} does not name the round ("${nm}"): "${overLine.slice(0,140)}"`) }
  else ok('round',/beaten in the final|final/.test(overLine),`a final defeat reads "${overLine.slice(0,140)}"`) }
/* and every league that writes a clause still writes one */
for(const [f,n] of [['basketball-coach-pro.html','nba'],['baseball-coach-pro.html','mlb'],['football-coach-pro.html','nfl'],
  ['basketball-coach.html','ncaab'],['hockey-coach-pro.html','nhl']]){
  const B=load({file:path.join(DIST,f),expose:['LEAGUE']});
  ok('other',typeof (B.LEAGUE.goals&&B.LEAGUE.goals.clauseLine)==='function',`${n} no longer writes a clause line, so its objective card cannot update`) }

const counts=`clause ${ran.clause}, round named ${ran.round}, leagues ${ran.other}`;
for(const k of Object.keys(ran))if(!ran[k]){console.log(`MISMATCH the ${k} check never ran (${counts})`);process.exit(1)}
const n=Object.values(ran).reduce((a,b)=>a+b,0);
console.log(bad?`MISMATCH ${bad} of ${n} checks (${counts})`:`MATCH ${n} checks (${counts}): the objective card keeps up with the season`);
process.exit(bad?1:0);
