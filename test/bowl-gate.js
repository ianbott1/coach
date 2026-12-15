/* A postseason can only promise the games this team can still play (round 137; Muse: "at 5-7 the page still said the
   bowl target will take a postseason run"). The goal line counted every phase the league has, and in the step between
   the regular season and the field being drawn every team counted as selectable, so a college team whose season was
   over at 5-7 was told its eight-win target "will take a postseason run", and so was a 3-9 one. A bowl needs six wins
   and a team outside the twelve-team bracket plays exactly one bowl, so college football declares minWins and
   bowlMax and the line counts from those.
     node test/bowl-gate.js      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
let bad=0; const ran={over:0,mid:0,field:0,real:0,other:0};
const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; if(bad<=10)console.log('  FAIL '+m)}};
const PAGES={cfb:'football-coach.html',nfl:'football-coach-pro.html',ncaab:'basketball-coach.html',
  nba:'basketball-coach-pro.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html',mlb:'baseball-coach-pro.html'};

const A=load({file:path.join(DIST,PAGES.cfb),
  expose:['S','SEA','NAMES','U','newDynasty','teamCardHTML','expectations','LEAGUE']});
A.newDynasty(A.NAMES[0],4,'T');
const my=A.S.myTeam;
const line=()=>{ const h=strip(A.teamCardHTML(my,A.SEA.poll.rankMap(),(A.SEA.oc&&A.SEA.oc[my])||null));
  const m=h.match(/Target[^.]*\.|[0-9]+ wins[^.]*\./); return m?m[0]:'' };
const setRec=(w,l,target)=>{ A.SEA.rec[my]=[w,l]; A.S.expNow=Object.assign({},A.expectations(),{w:target}) };

/* mid-season: a team that cannot reach six wins has no postseason to run */
let g=0; while(A.SEA.phase==='week'&&g++<20){
  A.SEA.advance();
  const left=A.SEA.sched.filter(x=>x.week>=A.SEA.step&&(x.home===my||x.away===my)).length;
  if(left===0||left>3)continue;
  setRec(2,A.SEA.step-2,8);
  const t=line();
  ok('mid',!/postseason run/.test(t),`2 wins with ${left} games left, target 8: "${t}"`);
  break }
/* run the regular season out: the step Muse was looking at, the field not yet drawn */
let h=0; while(A.SEA.phase==='week'&&h++<20)A.SEA.advance();
ok('over',A.SEA.phase!=='week',`the regular season never ended (phase ${A.SEA.phase})`);
for(const [w,l] of [[5,7],[3,9],[0,12]]){
  setRec(w,l,8); const t=line();
  ok('over',!/postseason run/.test(t),`${w}-${l} with no games left, target 8: "${t}"`);
  ok('over',/missed|out of reach/.test(t),`${w}-${l} with no games left does not read as missed: "${t}"`) }
/* Once the field is drawn, a bowl-eligible team outside it can add one bowl win and no more. This group uses a real
   record, not a set one: the bowl pool is built from the season actually played (_select), so a team whose wins were
   faked after selection is not in it and every assertion about its bowl would pass vacuously. The first write of this
   test did exactly that and reported MATCH 16 while the three claims below never ran. */
const bowlTeam=()=>{ for(const [t,st] of [['Duke',2],['Vanderbilt',2],['Iowa State',3]]){
    const B=load({file:path.join(DIST,PAGES.cfb),settable:['flash','live'],
      expose:['S','SEA','NAMES','U','newDynasty','doAdvance','teamCardHTML','expectations','LEAGUE','live','liveTick','answerLive','flash']});
    B.newDynasty(t,st,'T'); let n=0;
    while(B.SEA.phase!=='done'&&n++<60){ B.doAdvance(); let m=0;
      while(B.live&&!B.live.done&&m++<6000){ B.live.ask?B.answerLive(B.live.ask.dp.opts[B.live.ask.dp.opts.length-1][0]):B.liveTick() }
      const inP=(B.SEA.bowlPairs||[]).some(x=>x.a===t||x.b===t), inF=(B.SEA.field||[]).indexOf(t)>=0;
      if(inP&&!inF&&B.SEA.phase==='bowls')return [B,t] } }
  return [null,null] };
const [B,bt]=bowlTeam();
if(!B)ok('field',false,'no candidate college team finished bowl-eligible and outside the twelve-team field, so the bowl-only case was never measured');
else { const bw=B.SEA.rec[bt][0];
  const bline=()=>{ const h=strip(B.teamCardHTML(bt,B.SEA.poll.rankMap(),(B.SEA.oc&&B.SEA.oc[bt])||null));
    const m=h.match(/Target[^.]*\.|[0-9]+ wins[^.]*\./); return m?m[0]:'' };
  const target=v=>{ B.S.expNow=Object.assign({},B.expectations(),{w:v}) };
  ok('field',bw>=6,`${bt} is in the bowl pool on ${bw} wins, below the six the pool needs`);
  target(bw+1); let t1=bline();
  ok('field',/1 to go/.test(t1),`${bt} at ${bw} wins with one bowl to play, target ${bw+1}, is one win away: "${t1}"`);
  ok('field',!/postseason run/.test(t1),`${bt} needs one win from one bowl and is told it will take a run: "${t1}"`);
  ok('field',/bowl win/.test(t1),`${bt} needs one win from one bowl and the line does not name the bowl: "${t1}"`);
  target(bw+3); let t3=bline();
  ok('field',!/postseason run/.test(t3),`${bt} needs three from one bowl and is promised a run: "${t3}"`);
  ok('field',/missed|out of reach/.test(t3),`${bt} needs three from one bowl and the target does not read as missed: "${t3}"`) }
/* and Muse's own case with a real record, not a set one: a 5-7 team is in no bowl pool, so its season is over. It is
   judged at both steps that follow the regular season, because only the first of them fails on the published build:
   at the conference championships the selection window is still open and every team counts as selectable, which is
   what told Muse's 5-7 team it needed a run; by bowl season selection has closed and the old line was already right. */
{ const C=load({file:path.join(DIST,PAGES.cfb),settable:['flash','live'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','teamCardHTML','expectations','live','liveTick','answerLive','flash']});
  /* Round 154: Purdue at 3 stars USED to finish 5-7 under this walk, which is why it was Muse's case. Football's
     an engine 54 change moved it and it now finishes 7-5, bowl eligible (measured: this test's previous version
     MATCHes at ENGINE_NOW=53, so the cause is in engine 54; NOT isolated to the overtimes), so every assertion below
     was about a club that no longer has the state the case needs. Measured on engine 54 under THIS walk, playing
     every game and answering with the last option: Purdue at 2 stars finishes 3-9 and Northwestern at 2 stars 4-8,
     both with no bowl and in no pool, while Vanderbilt and Rutgers both land on 6-6. Same club, one star lower,
     a record it really earns. */
  C.newDynasty('Purdue',2,'T');
  const step=()=>{ C.doAdvance(); let m=0;
    while(C.live&&!C.live.done&&m++<6000){ C.live.ask?C.answerLive(C.live.ask.dp.opts[C.live.ask.dp.opts.length-1][0]):C.liveTick() } };
  let n=0; while(C.SEA.phase==='week'&&n++<40)step();
  const w=C.SEA.rec.Purdue[0];
  const pline=()=>{ const h=strip(C.teamCardHTML('Purdue',C.SEA.poll.rankMap(),(C.SEA.oc&&C.SEA.oc.Purdue)||null));
    const m=h.match(/Target[^.]*\.|[0-9]+ wins[^.]*\./); return m?m[0]:'' };
  ok('real',w<6,`Purdue finished on ${w} wins, so it is bowl eligible and is not Muse's case`);
  C.S.expNow=Object.assign({},C.expectations(),{w:w+3});
  for(const want of ['titles','bowls']){ let g=0; while(C.SEA.phase!==want&&C.SEA.phase!=='done'&&g++<6)step();
    ok('real',C.SEA.phase===want,`college football never reached the ${want} phase (phase ${C.SEA.phase})`);
    const inP=(C.SEA.bowlPairs||[]).some(x=>x.a==='Purdue'||x.b==='Purdue');
    ok('real',!inP,`Purdue is in a bowl pool on ${w} wins at the ${want} phase`);
    const t=pline();
    ok('real',!/postseason run/.test(t),`Purdue finished ${w}-${12-w} with no bowl and at the ${want} phase is promised a run: "${t}"`);
    ok('real',/missed|out of reach/.test(t),`Purdue finished ${w}-${12-w} with no bowl and at the ${want} phase the target does not read as missed: "${t}"`) } }
/* and no other league declares these, so none of their lines can move */
for(const lg of Object.keys(PAGES)){ if(lg==='cfb')continue;
  const B=load({file:path.join(DIST,PAGES[lg]),expose:['LEAGUE']});
  const P=(B.LEAGUE&&B.LEAGUE.post)||{};
  ok('other',P.minWins==null&&P.bowlMax==null,`${lg} now declares minWins/bowlMax, so its goal line has moved too`) }

const counts=`mid-season ${ran.mid}, season over ${ran.over}, field drawn ${ran.field}, real record ${ran.real}, other leagues ${ran.other}`;
for(const k of Object.keys(ran))if(!ran[k]){console.log(`MISMATCH the ${k} check never ran (${counts})`);process.exit(1)}
const n=Object.values(ran).reduce((a,b)=>a+b,0);
console.log(bad?`MISMATCH ${bad} of ${n} checks (${counts})`:`MATCH ${n} checks (${counts}): a postseason promises only the games it can give`);
process.exit(bad?1:0);
