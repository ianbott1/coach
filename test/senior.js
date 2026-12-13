/* Round 151 builds 6 and 7: senior night and the veteran's last game.
   Tier 1 thread 4 asked for both and the source had neither.

   HOW IT FAILS on the published build: seniorCapture does not exist there, so `before`
   and `after` stay 0 and the run exits non-zero. Run with DIST=<published dir>.

   The two fire at DIFFERENT moments, each measured, and the test judges each by its own:
     college, BEFORE the last home game (the ceremony is pre-kickoff)
     pro,      AFTER it (a week label does not identify a fixture when football plays 17
               games across 18 weeks and hockey numbers by day up to 191)
   A college night that fired after, or a pro farewell that fired early, both FAIL. */
const path=require('path');
const {load}=require('./harness.js');
const DIST=process.env.DIST||'dist';
const BUDGET=+(process.env.BUDGET||420);
const CASES=[
  ['football-coach.html','Alabama','cfb','senior'],
  ['basketball-coach.html','Duke','ncaab','senior'],
  ['football-coach-pro.html','Chicago','nfl','farewell'],
  ['hockey-coach-pro.html','Boston','nhl','farewell'],
  ['basketball-coach-pro.html','Boston','nba','farewell'],
  ['baseball-coach-pro.html','Boston','mlb','farewell'],
  ['soccer-coach.html','Arsenal','epl','none'],
];
let G={before:0,after:0,named:0,honest:0,quiet:0,oldest:0}, bad=[];
const say=(...a)=>console.log(...a);
for(const [file,team,lg,want] of CASES){
  let A;
  try{ A=load({file:path.resolve(DIST,file),
    expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','LEAGUE',
            'signingOn','signingHTML','signingPlay','signingClose']}) }
  catch(e){ bad.push(`${lg}: load failed ${e.message}`); continue }
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  const homeTotal=(A.SEA.sched||[]).filter(g=>g&&g.home===my).length;
  const homePlayed=()=>{ let n=0; (A.SEA.weeks||[]).forEach(w=>(w.games||[]).forEach(g=>{ if(g&&g.home===my)n++ })); return n };
  let fired=null;
  for(let i=0;i<BUDGET;i++){
    const before=homePlayed();
    try{ A.doAdvance() }catch(e){ break }
    if(A.signingOn&&A.signingOn()&&A.S.sign&&(A.S.sign.kind==='senior'||A.S.sign.kind==='farewell')){
      const Gs=A.S.sign, html=A.signingHTML();
      A.signingPlay();
      let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ }
      fired={kind:Gs.kind,men:Gs.men.slice(),before:before,after:homePlayed(),html:html};
      break;
    }
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ }
    if(A.signingOn&&A.signingOn())A.signingClose();
    if(A.S.off)break;
  }
  if(want==='none'){
    /* An expectation of zero needs its own evidence: soccer must be silent BECAUSE no man
       qualifies, not because the feature is broken. MEASURED: its oldest man is 31, and
       the shared retirement curve is 0 below 32. */
    const R=(A.SEA.roster[my]||[]).filter(Boolean);
    const old=R.map(p=>p.age||0).sort((a,b)=>b-a)[0]||0;
    const vets=R.filter(p=>(p.age||0)>=33).length;
    if(!fired&&!vets)G.quiet++;
    else bad.push(`${lg}: expected silence with no qualifying man, got ${fired?'a night':'silence'} with ${vets} aged 33+ (oldest ${old})`);
    say(`  ${lg}: silent, oldest man ${old}, ${vets} aged 33+`);
    continue;
  }
  if(!fired){ bad.push(`${lg}: no ${want} in ${BUDGET} advances (${homePlayed()} of ${homeTotal} home games)`); continue }
  if(fired.kind!==want){ bad.push(`${lg}: got a ${fired.kind}, wanted a ${want}`); continue }
  if(want==='senior'){
    /* before: this advance plays the last home game, and none remain after it */
    if(fired.after===homeTotal&&homeTotal-fired.before===1)G.before++;
    else bad.push(`${lg}: senior night at ${fired.before} -> ${fired.after} of ${homeTotal}, not the last home game`);
  }else{
    /* after: every home game was already played when it fired */
    if(fired.before>=homeTotal)G.after++;
    else bad.push(`${lg}: farewell at ${fired.before} of ${homeTotal} home games, one is still to come`);
  }
  /* the men are real and on the roster */
  const now=((A.SEA.roster||{})[my]||[]).map(p=>p&&p.n);
  if(fired.men.length&&fired.men.every(m=>m&&m.n))G.named++;
  else bad.push(`${lg}: the night named nobody`);
  /* THE CLAIM. The copy once read "That was the last time this crowd sees him", which is
     FALSE exactly when the season goes well and the team plays home play-off games.
     Nothing failed and no test caught it, because every other group asks whether the
     screen appears, not whether it tells the truth. */
  const txt=fired.html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
  if(/was the last time/i.test(txt))bad.push(`${lg}: the screen claims "was the last time", which a play-off run makes false`);
  else if(/few play on/i.test(txt))bad.push(`${lg}: the screen claims "few play on", a probability it does not know (0.18 at an adjusted 33)`);
  else G.honest++;
  /* and the one claim it DOES make about the men is checkable: the list is sorted oldest
     first, so the man it calls the oldest must be the oldest who qualifies. */
  if(fired.kind==='farewell'){
    const ages=fired.men.map(m=>m.age||0);
    const sorted=ages.slice().sort((a,b)=>b-a);
    if(JSON.stringify(ages)===JSON.stringify(sorted))G.oldest++;
    else bad.push(`${lg}: the men are not oldest-first (${JSON.stringify(ages)}), so "the oldest man" may name the wrong one`);
  }else G.oldest++;
  say(`  ${lg}: ${fired.kind}, ${fired.men.length} men, home games ${fired.before} -> ${fired.after} of ${homeTotal}`);
}
say(`  groups: before ${G.before}, after ${G.after}, named ${G.named}, honest ${G.honest}, quiet ${G.quiet}, oldest ${G.oldest}`);
const empty=Object.keys(G).filter(k=>!G[k]);
if(empty.length){ say(`MISMATCH: ${empty.join(', ')} never ran`); process.exit(1) }
if(bad.length){ say('MISMATCH'); bad.slice(0,8).forEach(x=>say('  FAIL '+x)); process.exit(1) }
say('MATCH');
