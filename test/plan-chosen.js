/* The plan played is the plan chosen (round 137, Grokbot: "the plan played was not the plan selected" in college
   football game 10 and pro basketball game 2). Nothing else on the card matters if this is not true, so it is
   measured on every surface that records or reports the plan, and through the button's own code path rather than by
   setting the variable:
     chosen     the pregame button's handler sets plan, S.planNow and S.planStep and saves. After the game the step's
                own record (S.plans), the kept figures (S.planPre), the live bar during the game and the postgame
                line must all name that plan.
     covered    every game the user plays must have a postgame line. plan-line.js skips a game whose figures were
                never kept, without counting it, so a game that lost its line would not have shown there.
     confirm    the mid-game plan buttons are a two-tap confirm (round 120). One tap arms, a tap inside 250ms is
                ignored on purpose so a double-tap cannot confirm, and a tap after it commits. Grokbot's pro
                basketball case ("Shorten selected, in-game said Balanced") is what a rejected double-tap leaves, so
                all three steps are measured in all seven sports.
     node test/plan-chosen.js [page prefix]      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const GAMES=[['football-coach.html','Alabama'],['football-coach-pro.html','Denver'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Vegas'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
/* round 137: this waited out the 250ms floor with a busy loop, which is the trap test/hk-ot.js records: under the
   tier's eight processes a wall-clock wait is not the wait you asked for. The arm's own timestamp is set instead, so
   the rule is measured and the clock is not. */
const armAt = (A,ms)=>{ if(A.PLAN_ARM)A.PLAN_ARM={p:A.PLAN_ARM.p,ck:A.PLAN_ARM.ck,at:Date.now()-ms} };
let bad=0; const ran={chosen:0,covered:0,confirm:0};
const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; if(bad<=12)console.log('  FAIL '+m)}};
const only=process.argv[2];

for(const [f,t] of GAMES){ if(only&&!f.startsWith(only))continue;
  const A=load({file:path.join(DIST,f),settable:['plan','flash','live','PLAN_ARM'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','plan','PLAN_ARM',
            'planKey','planFor','save','planLineHTML','PLANS','livePlanLabel','livePlanNow','livePlanOk','liveExtra',
            'pressPlanMidGame','planArmed']});
  A.newDynasty(t,5,'T');
  const P=['safe','balanced','aggressive']; let played=0;
  for(let k=0;k<12&&A.SEA.phase==='week';k++){
    const want=P[k%3];
    /* exactly what the pregame button does (99_app.js:4325), so a change to the handler that the records do not
       follow shows up here */
    A.plan=want; A.S.planNow=want; A.S.planStep=A.SEA.step; A.save();
    A.doAdvance();
    const wasLive=!!A.live, during=A.live?A.livePlanNow():null;
    let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    if(!wasLive)continue;                       // no game of mine at that step: the plan carries to the next one
    /* the step the game was played at, which is not always the step the plan was chosen at: an off day or a bye is
       skipped inside the advance */
    const step=A.flash&&A.flash.step!=null?A.flash.step:null; if(step==null)continue;
    const half=A.flash&&A.flash.cup?1:0; played++;
    const rec=A.S.plans?A.S.plans[A.planKey(step,half)]:undefined;
    const pre=A.S.planPre?A.S.planPre[A.SEA.year+':'+A.planKey(step,half)]:null;
    const line=strip(A.planLineHTML(step,half)||'');
    ok('chosen',rec===want,`${f} game ${k}: chose ${want} and the step's record says ${rec}`);
    ok('chosen',!pre||pre.p===want,`${f} game ${k}: chose ${want} and the kept figures say ${pre&&pre.p}`);
    ok('chosen',!during||during===want,`${f} game ${k}: chose ${want} and the live bar said ${during}`);
    ok('covered',!!line,`${f} game ${k}: played on ${want} and got no postgame line`);
    if(line){ /* the line names two plans, so take the one it names first: the plan it says you started on */
      let named=null, at=1e9;
      for(const key of Object.keys(A.PLANS)){ const L=A.livePlanLabel(key); if(!L)continue;
        const i=line.indexOf(L); if(i>=0&&i<at){ at=i; named=key } }
      ok('chosen',named===want,`${f} game ${k}: chose ${want} and the postgame names ${named}: "${line.slice(0,90)}"`) }
  }
  ok('covered',played>=6,`${f}: only ${played} games of the user's own were judged`);
  /* the mid-game confirm, in a game that is still running */
  { A.plan='balanced'; A.doAdvance();
    if(A.live){ let m=0; while(A.live&&!A.live.done&&!A.live.ask&&m++<3)A.liveTick();
      if(A.live.ask)A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]);
      if(!A.live.done){
        const cands=Object.keys(A.PLANS).concat(Object.keys(A.liveExtra?A.liveExtra():{}))
          .filter(x=>x!==A.livePlanNow()&&A.livePlanOk(x));
        const tg=cands[0];
        if(tg){ const was=A.livePlanNow();
          A.pressPlanMidGame(tg);
          ok('confirm',A.planArmed(tg),`${f}: one tap on ${tg} does not arm it, so the confirm can never be given`);
          ok('confirm',A.livePlanNow()===was,`${f}: one tap on ${tg} changed the plan with no confirm`);
          armAt(A,60); A.pressPlanMidGame(tg);
          ok('confirm',A.livePlanNow()===was,`${f}: a second tap 60ms after the first confirmed ${tg}, which is the double-tap round 120 rejects`);
          ok('confirm',A.planArmed(tg),`${f}: a rejected double-tap disarmed ${tg}, so the screen stops asking`);
          armAt(A,300); A.pressPlanMidGame(tg);
          ok('confirm',A.livePlanNow()===tg,`${f}: a tap after the gap did not take: the plan is still ${A.livePlanNow()}`);
          ok('confirm',!A.planArmed(tg),`${f}: ${tg} is still armed after it was confirmed`) } } }
    while(A.live&&!A.live.done){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() } }
}
const counts=`chosen ${ran.chosen}, covered ${ran.covered}, mid-game confirm ${ran.confirm}`;
for(const k of Object.keys(ran))if(!ran[k]){console.log(`MISMATCH the ${k} check never ran (${counts})`);process.exit(1)}
const n=Object.values(ran).reduce((a,b)=>a+b,0);
console.log(bad?`MISMATCH ${bad} of ${n} checks (${counts})`:`MATCH ${n} checks (${counts}): the plan played is the plan chosen`);
process.exit(bad?1:0);
