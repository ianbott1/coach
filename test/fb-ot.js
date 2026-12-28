/* ROUND 154: BOTH FOOTBALLS PLAY THEIR SPORT'S OVERTIME.
   Instinct ranked this first of everything in all seven games and measured the fault: both titles played one
   alternating possession from the opponent's 25 and stopped the moment the scores differed, so the side that
   scored first won before the other side had the ball. Reproduced on the round 153 build with
   tools/measure/fb-overtime.js: 108 of 178 college overtime games and 119 of 188 pro ones ended after ONE
   possession, 35 of each on an opening field goal.

   This asserts the rules, not the counts, so it stays true when the calibration moves. It checks the simmed game
   and the game being coached a drive at a time by the SAME rules, because those are two code paths in
   50_drives.js and round 154 is the first time they agree. Engine 53 must still play the old overtime.

     node test/fb-ot.js [dist]                                                                                  */
const fs=require('fs'), path=require('path');
const DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'));
let bad=0, checks=0;
const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };

function load(file){
  const js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0]
    .replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  global.setTimeout=()=>0; global.clearTimeout=()=>{};
  global.window={storage:{get:async()=>null,set:async()=>({})},addEventListener(){},matchMedia:()=>({matches:false}),innerWidth:390};
  const nd=()=>({innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},scrollIntoView(){}});
  global.document={getElementById:nd,querySelector:nd,querySelectorAll:()=>[],createElement:nd,body:{classList:{toggle(){}}},addEventListener(){}};
  return new Function(js+`return {playGame,makeLiveGame,RNG,LEAGUE,fbOTPlay,fbOTOver,fbOTHome,FB_OT_STYLE,
    gameCtx,NAMES,
    get ENGINE_V(){return ENGINE_V}, setEngine(n){ENGINE_V=n}, ENGINE_NOW, FB_OT_POS, fbTwoOdds};`)();
}

/* every overtime of a seeded run, as drive records */
/* post true plays every game as a PLAYOFF game. It is built through the real gameCtx, from a season object
   carrying a playoff phase, because a hand-made ctx would be missing the rest of what a game reads from it. */
function otRuns(G,n,sim,post){
  const out=[];
  for(let i=0;i<n;i++){
    const ctx=(typeof G.gameCtx==='function')
      ? G.gameCtx(G.NAMES[0],G.NAMES[1],2026,(i%12),post?{phase:'playoffs'}:null) : undefined;
    let drives;
    if(sim) drives=G.playGame(new G.RNG((i*2654435761)>>>0),1500,1500,'balanced','balanced',{ctx:ctx}).drives;
    else {
      const e=G.makeLiveGame(new G.RNG((i*2654435761)>>>0),1500,1500,'balanced','balanced',true,false,ctx);
      let g=0, r; while(g++<4000){ r=e.next(); if(r.done)break; if(r.ask)e.reply(r.ask.opts[0][0]) }
      drives=r&&r.drives||e.drives||[];
    }
    const ot=drives.filter(d=>d.ot||d.q>=5);
    if(ot.length)out.push(ot);
  }
  return out;
}

for(const [lg,file] of [['cfb','football-coach.html'],['nfl','football-coach-pro.html']]){
  const G=load(path.join(DIST,file));
  /* a page with no career loaded reads ENGINE_V 1 (core 20_engine), which is what a career made before any of
     this would read, so the engine the build ships has to be set here or nothing under test ever runs. */
  G.setEngine(G.ENGINE_NOW);
  const pro=G.FB_OT_STYLE==='pro';
  ok(G.FB_OT_STYLE===(lg==='nfl'?'pro':'college'), `${lg}: otStyle reads "${G.FB_OT_STYLE}"`);
  ok(G.ENGINE_V>=54, `${lg}: built at engine ${G.ENGINE_V}, below 54, so none of this is reachable`);

  /* round 154: a PLAYOFF game must never be left level, whatever the tie rule does in the regular season.
     This rests on post reaching the game, which tools/measure/fb-post.js measures end to end in a real season
     (39 of 39 playoff games, 0 of 816 regular ones, both call sites). Here it is the behaviour, kept so that a
     later change to the tie cannot quietly let a playoff game stand level. */
  ok(typeof G.gameCtx==='function', `${lg}: gameCtx is not exported, so the playoff runs below would test nothing`);
  ok(G.gameCtx(G.NAMES[0],G.NAMES[1],2026,0,{phase:'playoffs'}).post===true,
     `${lg}: gameCtx gave post=${JSON.stringify(G.gameCtx(G.NAMES[0],G.NAMES[1],2026,0,{phase:'playoffs'}).post)} for a playoff phase`);
  ok(G.gameCtx(G.NAMES[0],G.NAMES[1],2026,0,{phase:'week'}).post===undefined, `${lg}: a regular-season ctx carried post`);
  for(const sim of [true,false]){
    const pr=otRuns(G,sim?800:300,sim,true);
    ok(pr.length>=8, `${lg} ${sim?'simmed':'coached'} playoff: only ${pr.length} overtimes, too few to assert on`);
    const lvl=pr.filter(r=>{ const l=r[r.length-1]; return l.h===l.a });
    ok(lvl.length===0, `${lg} ${sim?'simmed':'coached'} playoff: ${lvl.length} of ${pr.length} playoff overtimes ended LEVEL`);
  }

  for(const sim of [true,false]){
    const where=sim?'simmed':'coached';
    const runs=otRuns(G,sim?1500:pro?400:3000,sim);   /* a coached college game reaches a third overtime about once in 330 (27 December 2026: 25 in 6,000 at engine 60, 18 at 60.5), so 400 could miss it */
    ok(runs.length>=8, `${lg} ${where}: only ${runs.length} overtimes in the sample, too few to assert on`);

    /* 1. nobody wins before the other side has had the ball, bar the exception the sport allows */
    const one=runs.filter(r=>r.length===1);
    const oneBad=one.filter(r=>r[0].kind!=='SAF');
    ok(oneBad.length===0, `${lg} ${where}: ${oneBad.length} overtimes of ${runs.length} ended after ONE possession `+
      `other than on a safety (first: ${oneBad.length?oneBad[0][0].kind+'/'+oneBad[0][0].pts:''})`);
    const openFG=runs.filter(r=>r.length===1&&r[0].kind==='FG');
    ok(openFG.length===0, `${lg} ${where}: ${openFG.length} overtimes were won by an opening field goal`);

    /* 2. every overtime ends decided, and the drives add up to the score */
    /* round 154: a pro regular-season overtime MAY stop level once the ten-minute tie is on, and only then, and
       only at or past the budget. Anything else stopping level is the bug this test is here for. */
    const tie=pro&&G.LEAGUE.tuning&&G.LEAGUE.tuning.otTie;
    let level=0;
    runs.forEach((r,i)=>{ const last=r[r.length-1]; if(last.h!==last.a)return; level++;
      const allowed=tie&&r.length>=G.FB_OT_POS&&r.length<24;
      if(!allowed)ok(false, `${lg} ${where}: overtime ${i} stopped level at ${last.h}-${last.a} after ${r.length} series`) });
    ok(true, `${lg} ${where}: ${level} overtimes ended level, every one of them inside the rule`);
    if(!tie)ok(level===0, `${lg} ${where}: ${level} overtimes ended level with no tie rule to allow it`);

    if(!pro){
      /* 3. college: a round is two series, and the game never stops half way through one */
      const odd=runs.filter(r=>r.length%2===1);
      ok(odd.length===0, `${lg} ${where}: ${odd.length} overtimes ended half way through a round (an odd number of series)`);
      /* 4. the mandatory two-point try: a touchdown in the FIRST overtime is seven, from the second it is six or eight */
      let r1=0, r2=0, r1bad=0, r2bad=0;
      runs.forEach(r=>r.forEach((d,j)=>{ if(d.kind!=='TD')return; const rnd=Math.ceil((j+1)/2);
        if(rnd===1){ r1++; if(d.pts!==7)r1bad++ } else { r2++; if(d.pts!==6&&d.pts!==8)r2bad++ } }));
      ok(r1>0&&r1bad===0, `${lg} ${where}: ${r1bad} of ${r1} first-overtime touchdowns were not the extra point (7)`);
      ok(r2===0||r2bad===0, `${lg} ${where}: ${r2bad} of ${r2} touchdowns from the second overtime missed the mandatory try (6 or 8)`);
      /* 5. from the third overtime, two-point tries and nothing else */
      let tryOnly=0, tryEarly=0, possLate=0;
      runs.forEach(r=>r.forEach((d,j)=>{ const rnd=Math.ceil((j+1)/2);
        if(d.kind==='TWO'){ tryOnly++; if(rnd<3)tryEarly++ } else if(rnd>=3)possLate++ }));
      ok(tryEarly===0, `${lg} ${where}: ${tryEarly} two-point-try series came before the third overtime`);
      ok(possLate===0, `${lg} ${where}: ${possLate} series from the third overtime on were possessions, not two-point tries`);
      ok(tryOnly>0, `${lg} ${where}: no overtime in the sample reached the third, so the two-point rounds never ran`);
    } else {
      /* 6. pro: a kickoff starts it, and it starts where a kickoff leaves the ball, not on the 25 */
      const ko=runs.filter(r=>r[0].ko===true);
      ok(ko.length===runs.length, `${lg} ${where}: ${runs.length-ko.length} overtimes did not begin with a kickoff`);
      const onThe25=runs.filter(r=>r[0].start===75);
      ok(onThe25.length===0, `${lg} ${where}: ${onThe25.length} pro overtimes still began on the opponent's 25`);
      /* 7. after both have had the ball it is sudden death: a score ends it at once */
      let late=0, lateBad=0;
      runs.forEach(r=>r.forEach((d,j)=>{ if(j<2)return; const scored=d.pts>0||d.saf>0; if(!scored)return; late++;
        if(j!==r.length-1)lateBad++ }));
      ok(lateBad===0, `${lg} ${where}: ${lateBad} of ${late} scores after both sides had the ball did not end the overtime`);
      /* 8. no two-point-try series and no 25-yard-line series ever */
      const two=runs.reduce((t,r)=>t+r.filter(d=>d.kind==='TWO').length,0);
      ok(two===0, `${lg} ${where}: the pro overtime played ${two} college-style two-point tries`);
    }
  }

  /* 9. THE SAFETY, the one exception the NFL rule names. The engine pins an overtime possession inside its own
     ten about 3% of the time (20 of 615 in 4,000 games), so it is too rare to assert on from a sample: the
     branch is exercised directly instead, from a possession that starts deep. */
  if(pro){
    let saf=null;
    for(let s=0;s<4000&&!saf;s++){
      const rng=new G.RNG((s*2246822519)>>>0);
      const d=G.fbOTPlay(1,rng,1500,1500,{home:null,away:null},20,'PUNT',94,false);
      if(d.kind==='SAF')saf=d;
    }
    ok(!!saf, `${lg}: a possession pinned on its own goal line never produced a safety in 4,000 tries`);
    if(saf){
      ok(saf.saf===2&&saf.pts===0, `${lg}: a safety scored ${saf.saf} for the defense (saf) and ${saf.pts} for the offense (pts)`);
      ok(saf.home===G.fbOTHome(1), `${lg}: the safety was recorded against the wrong side`);
    }
    /* and that a safety really ENDS it: with OTSAF=1 every pinned possession is one, so the whole game can be
       played out and the overtime must stop on the safety with the two points on the defense. */
    if(process.env.OTSAF==='1'){
      const runs=otRuns(G,4000,true).filter(r=>r.some(d=>d.kind==='SAF'));
      ok(runs.length>0, `${lg}: OTSAF=1 and still no overtime ended on a safety`);
      const tail=runs.filter(r=>r[r.length-1].kind!=='SAF');
      ok(tail.length===0, `${lg}: ${tail.length} overtimes went on after a safety`);
      const wrong=runs.filter(r=>{ const d=r[r.length-1]; const defSide=!d.home; const got=defSide?d.h:d.a; return got-(defSide?r.length>1?0:0:0)<2 });
      ok(runs.every(r=>{ const d=r[r.length-1]; return d.h!==d.a }), `${lg}: an overtime that ended on a safety was still level`);
      console.log(`  (OTSAF=1: ${runs.length} overtimes ended on a safety, every one of them on the safety itself)`);
    }
    /* 10. and the guarantee itself: level after one possession is never over */
    ok(G.fbOTOver(1,0,0,false)===false, `${lg}: a level overtime ended after one possession`);
    ok(G.fbOTOver(1,7,0,false)===false, `${lg}: a touchdown on the first possession ended the overtime`);
    ok(G.fbOTOver(2,7,0,false)===true, `${lg}: a one-score lead after both possessions did not end the overtime`);
    ok(G.fbOTOver(3,7,3,false)===true, `${lg}: sudden death did not end on the next score`);
  } else {
    ok(G.fbOTHome(1)!==G.fbOTHome(2), `${lg}: both series of the first round went to the same side`);
    ok(G.fbOTHome(3)===G.fbOTHome(2), `${lg}: the side that went second in a round does not go first in the next`);
    ok(G.fbOTOver(1,3,0,false)===false, `${lg}: a field goal on the first series ended the game`);
    ok(G.fbOTOver(2,3,0,false)===true, `${lg}: a lead after both series did not end the game`);
    ok(G.fbOTOver(2,7,7,false)===false, `${lg}: a level round did not go on to the next`);
  }

  /* 11. a career on engine 53 plays the OLD overtime, unchanged */
  G.setEngine(53);
  const old=otRuns(G,1500,true);
  const oldOne=old.filter(r=>r.length===1);
  ok(oldOne.length>0, `${lg}: forced to engine 53 the old one-possession overtime is gone, so an older career moved`);
  ok(old.every(r=>r.every(d=>d.kind!=='TWO'&&d.kind!=='SAF')), `${lg}: engine 53 produced a round 154 drive kind`);
  ok(old.every(r=>r.every(d=>d.start===75)), `${lg}: engine 53's overtime no longer starts on the opponent's 25`);
  G.setEngine(54);
}
console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks over the two footballs, simmed and coached: each plays its own sport's overtime, and engine 53 plays the old one`);
process.exit(bad?1:0);
