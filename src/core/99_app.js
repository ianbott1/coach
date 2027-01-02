/* ============ state ============ */
/* Each game keeps its own save slots. All three games live on one website,
   so they share the browser's storage: the slots used to be shared too, and a
   game could list (and overwrite) another game's saves. College football
   keeps the original keys, so its saves are untouched. */
const SAVE_KEYS={cfb:"fbcoach-v2", nfl:"fbcoach-pro-v2", ncaab:"bbcoach-v1", nba:"bbcoach-pro-v1", nhl:"hkcoach-pro-v1", epl:"sccoach-v1", mlb:"bscoach-pro-v1"};
const LEGACY_KEY="fbcoach-v2";
const KEYBASE=SAVE_KEYS[LEAGUE.id]||LEGACY_KEY;
const NSLOTS=3;
let slot=1;
const KEYFOR=n=>KEYBASE+"-slot"+n;
let S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,plans:{}};
let plan="balanced", reveal=null, revealTimer=null;
/* round 71: a floor under the finish (Muse, priority 3: college basketball asked nothing after half-time in ten straight
   games, baseball's World Series Game 7 nothing after the 3rd, football no fourth-quarter call in several). In a close
   game's late window (SPORT.lateFloor: when it starts, and what close is) the first call that comes up is yours,
   whatever the gate would have said; it's graded as any call is, and "close either way" when it was. One a game. */
const LATE_FLOOR_ON=true;
function ffLateStop(L){
  try{ if(!L||typeof SPORT==="undefined"||!SPORT.lateFloor)return false;
    const F=SPORT.lateFloor, D=L.drives||[], d=D[D.length-1]; if(!d||!F.late(D,d))return false;
    const h=d.sh!==undefined?d.sh:d.h, a=d.sa!==undefined?d.sa:d.a; return Math.abs((h||0)-(a||0))<=(F.skip||F.close) }catch(e){ return false } }   // round 88: Skip's own margin where a finish turns within one stretch (basketball)
/* round 147. Muse, 10 December 2026, on soccer: her match's only goal "happened between calls and 'Skip to next
   call' jumped straight past it to full time. In Full Match mode, the player never saw the goal." Her words for
   it are the cardinal sin, and all three reviewers put staging the decisive moment first in the whole suite.
   Skip already stops once for a close finish (ffLateStop, round 79, after Ian saw it jump to the final of a
   one-score game) and once for an overtime. It now also stops when the score moves, so a skip can never cross
   a goal: "Skip to next call" becomes "jump to the next big moment", which is what all three asked for.
   Per sport, because a stop at every basket would make Skip useless: in soccer and hockey every goal stops it,
   since every goal there decides something; elsewhere only a score that changes who is ahead, or a swing big
   enough to be an event in itself (a touchdown, a grand slam). */
const FF_SCORE_ANY={soccer:1,hockey:1};
const FF_SCORE_SWING={football:6,baseball:3,basketball:99};   // 99: a lead change and nothing else
function ffScoreStop(L,pH,pA){
  try{
    if(!L||!L.eng||typeof SPORT==="undefined")return false;
    const h=L.eng.h||0, a=L.eng.a||0, p0=pH||0, p1=pA||0;
    if(h===p0&&a===p1)return false;                      // nothing was scored in this stretch
    if(FF_SCORE_ANY[SPORT.id])return true;
    const was=p0-p1, now=h-a;
    if((was>0)!==(now>0)||(was<0)!==(now<0))return true;  // who is ahead changed
    return Math.max(h-p0,a-p1)>=(FF_SCORE_SWING[SPORT.id]||99);
  }catch(e){ return false } }
function lateFloorDue(L,any){
  try{ if(!LATE_FLOOR_ON||!L||L.h2h||L.lateShown||typeof SPORT==="undefined"||!SPORT.lateFloor)return false;
    const F=SPORT.lateFloor, D=L.drives||[], d=D[D.length-1]; if(!d||!F.late(D,d))return false;
    const h=d.sh!==undefined?d.sh:d.h, a=d.sa!==undefined?d.sa:d.a; return Math.abs((h||0)-(a||0))<=F.close }catch(e){ return false } }
/* ---- hot seat ----
   Several people can share one save, each coaching their own program in the
   same world. Only one is "active" at a time: their state is swapped onto S so
   the rest of the game needs no changes at all. */
const COACH_FIELDS=["myTeam","phn","keepStaff","career","plans","calls","promos","fires","featured","featuredLast","callLedger","deploy","planDef","tac","chLog",
                    "history","expNow","readTally","film","lifeCalls","storyYr","rivals","callCareer","train","saga","mem","dl","reel","hof","mgr","riv"];   // round 111: the people's stories   // round 87: training focus   // round 41: the season story

function coachCount(){ return (S.coaches&&S.coaches.length)||1 }
function isHotSeat(){ return coachCount()>1 }
function activeCoach(){ return (S.coaches&&S.coaches[S.turn||0])||null }

function stashCoach(){
  if(!S.coaches)return;
  const c=S.coaches[S.turn||0]; if(!c)return;
  COACH_FIELDS.forEach(k=>{c[k]=S[k]});
}
function loadCoach(i){
  if(!S.coaches||!S.coaches[i])return;
  S.turn=i;
  COACH_FIELDS.forEach(k=>{S[k]=S.coaches[i][k]});
  if(!S.history)S.history=[];
}
/* Old single-coach saves become a one-man hot seat. */
function ensureCoaches(){
  if(S.coaches&&S.coaches.length)return;
  S.coaches=[{}]; S.turn=0;
  COACH_FIELDS.forEach(k=>{S.coaches[0][k]=S[k]});
}

let live=null;          // a game being played out right now
let handoffNotes={};    // hot seat: team -> the coach who deferred a game against it
let handoff=false;      // showing the "pass the device" screen
let owlTaps=0;

/* ---- head to head ----
   When two coaches in a hot seat meet, the game is played once, on the later
   coach's turn, and each coach calls their own side. The earlier coach picks
   a plan and hands over without playing. */
function coachIndexOf(team){
  if(!S.coaches)return -1;
  if(team===S.myTeam)return S.turn||0;
  return S.coaches.findIndex((c,i)=>i!==(S.turn||0)&&c.myTeam===team);
}
function opponentOf(g){ return g?(g.home===S.myTeam?g.away:g.home):null }
/* Both coaches' plans and featured players, applied to one game. */
function h2hElo(g,step,oj){
  const keepU=SEA.userTeam, keepF=SEA.featured, oc=S.coaches[oj];
  SEA.userTeam=null; SEA.featured=null; const keepDep=SEA.deploy, keepTac=SEA.tac; SEA.deploy=null; SEA.tac=null;
  const e0=SEA.matchupElo(g,"balanced");
  SEA.userTeam=S.myTeam; SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;
  const e1=SEA.matchupElo(g,plan);
  SEA.userTeam=oc.myTeam; SEA.featured=(oc.featured===undefined?null:oc.featured); SEA.deploy=oc.deploy||null; SEA.tac=oc.tac||null;
  const e2=SEA.matchupElo(g,(oc.plans&&oc.plans[step])||"balanced");
  SEA.userTeam=keepU; SEA.featured=keepF; SEA.deploy=keepDep; SEA.tac=keepTac;
  return {h:e1.h+e2.h-e0.h, a:e1.a+e2.a-e0.a};
}

/* Answers belong to a season as well as a week. Keyed by step alone, season
   three replays season one's decisions and silently answers everything. */
function callKey(step,year){ return (year||SEA.year)+":"+step; }
/* The gameplan, by step and by half: a cup week plays its league game and its tie as two halves of one step, and each
   can be played with a different plan (round 59: a league game played on "safe", then the cup tie simmed on
   "balanced", overwrote the step's one plan, and a reload replayed the tie another way: 3-1 came back 0-0, and the
   season went its own way from there). Saves from before keep one plan a step. */
function planKey(step,half){ return half?step+"#1":step }
/* round 72: the first highlights setting, named for what it shows in each sport ("Goals only" meant little in baseball:
   Instinct) */
function hlGoalsLabel(){ return (typeof HL_SPORT!=="undefined"&&HL_SPORT.goalsLabel)||"Goals only" }
/* review round (playtest: "Every chance" and "Full match" on basketball's, hockey's, football's and baseball's live
   screens): each sport names its own modes; soccer keeps these */
/* soccer's "side", everyone else's "team" (review round: "a top side" in pro basketball) */
function sideWord(){ return typeof LEAGUE!=="undefined"&&LEAGUE.text&&LEAGUE.text.unit==="club"?"side":"team" }
/* round 136 (Ian): "club" is soccer's word; the other six say "team" */
function clubWord(){ return typeof LEAGUE!=="undefined"&&LEAGUE.text&&LEAGUE.text.unit==="club"?"club":"team" }
function hlAllLabel(){ return (typeof HL_SPORT!=="undefined"&&HL_SPORT.allLabel)||"Every chance" }
function hlFullLabel(){ return (typeof HL_SPORT!=="undefined"&&HL_SPORT.fullLabel)||"Full match" }
/* round 151 (Ian, 0.2: "Team and tactics should be available outside of the game so you can set your default
   team and tactics going into each game"). Before this a plan was yours for ONE game and the next kickoff went
   back to the assistant, so a coach who always plays it safe had to say so every week. S.planDef is the standing
   order, and it lives in S, never in the universe: a season already recorded keeps the plan it was played on,
   because the engine still reads S.plans and nothing else, so a rewatch of an old game is unchanged when the
   default changes later. S.plans is cleared each summer (the summer commit below); the standing order is not. */
function planDef(){ const d=S.planDef; return d&&typeof PLANS!=="undefined"&&PLANS[d]?d:null }
/* round 172 (engine 63): a gameplan you have never touched resolves to YOUR ASSISTANT, not to Balanced. Measured
   20 Dec (tools/measure/plan-cost.js, six seasons a cell): Balanced collects a fit of 0 for every club, since
   bsFitZ returns 0 for it, while the plan a roster suits collects BS17.e*|z|. Arizona leans contact and wins 66.7
   on the default against 79.0 on Small ball; Minnesota leans power and wins 59.8 against 77.8 on Swing for the
   fences. The league's lean is centred (93 of 180 club-seasons lean power), so EVERY club has a better plan than
   the default and only the direction changes: the default was a 12-to-18-win tax on not choosing. It also split
   the two ways of not engaging, since Sim ahead has written "auto" since round 89 (:4536) while a weekly advance
   kept Balanced, against the rule that a player who sims is not punished. Below 63, Balanced, so no released
   career moves. Picking Balanced by hand still plays Balanced; like every other plan it reverts to the standing
   order, or now to the assistant, at the next game. */
function planAutoV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=63 }
function planAuto(){ return planAutoV()?"auto":"balanced" }
const PLAN_AUTO_L="Assistant", PLAN_AUTO_D="Your assistant sets tonight's plan from the matchup.";
/* planFor is the REPLAY reader: line 819 replays every recorded step through it, so it answers with the record and
   nothing else. A step with no stored key replaying under today's standing order would be the round-110 fault over
   again, where a 3-1 came back 0-0. The standing order is applied where a plan is CHOSEN, not where one is read. */
function planFor(step,half){ const P=S.plans||{}; return (half&&P[step+"#1"]!==undefined?P[step+"#1"]:P[step])||"balanced" }

function liveSeed(step){
  if(MOM&&MOM.m)return MOM.m.seed;   /* The Moment (98_moment): its own dice */
  return ((S.seasonSeed^0x9E37)+step*7919)>>>0;
}

function startLive(g,step,slot){
  if(MOM&&MOM.as); else if(MOM||!S.open||S.open.t)tally(MOM?"moment":"play");   /* the opening (98_opening) counts when you take over */
  // round 112 (baseball, engine 26): deadline day's computer deals before your game, as the season makes them before
  // its games (80_season _adv). Your opponent took the field with a man he'd traded away that morning, and his line
  // fell out of the box score. Nothing is drawn, so the deals are the same ones a step later; other sports keep theirs
  // round 136 (football, engine 44): the same (Green Bay at New England, deadline day: a touchdown caught live by the receiver New
  // England traded on that day, afterwards credited to the man who came in for him: test/fb-live-names)
  if(SEA.phase==="week"&&!SEA.half&&step===SEA.step&&((typeof bsV26==="function"&&bsV26())||(SPORT.id==="football"&&ENGINE_V>=44))&&typeof cpuDeadline==="function")cpuDeadline(SEA);
  if(typeof lgStart==="function"&&!MOM)lgStart(g,step);
  const oj=isHotSeat()?coachIndexOf(opponentOf(g)):-1;
  const h2h=oj>=0&&oj<(S.turn||0);                 // an earlier coach waited for this one
  const e=h2h?h2hElo(g,step,oj):SEA.matchupElo(g,plan);
  const rng=new RNG(liveSeed(step));
  const userIsHome=(g.home===S.myTeam);
  const oppPlan=h2h?((S.coaches[oj].plans&&S.coaches[oj].plans[step])||"balanced"):oj>=0?"balanced":cpuPlanOf(opponentOf(g),userIsHome?e.a-e.h:e.h-e.a);   // round 89: the computer's plan for its shape
  /* round 146: a cup-shaped game is not always a knockout. Soccer's European league phase is a TABLE, where a
     draw is a legitimate result worth a point, and a first leg settles nothing either; both are pushed cup:true
     because they need a cup's plumbing, and `!!g.cup` then had the match engine play extra time and penalties in
     them. Measured over eight careers before the fix: all 8 level league-phase ties went to penalties, and 1 of
     14 first legs. A competition can now answer for its own game; returning null keeps the old rule exactly. */
  const knock=(()=>{ if(MOM)return true; const C=LEAGUE&&LEAGUE.cup;
    if(C&&C.knockFor){ const v=C.knockFor(g); if(v!=null)return !!v }
    return SEA.phase!=="week"||!!g.cup })(), ctx=wxCtx(g,step,typeof gameCtx==="function"?gameCtx(g.home,g.away,SEA.year,step,SEA):undefined); if(MOM&&ctx)ctx.mom=1;
  const ckey0=callKey(step)+(slot?"#"+slot:""); if(!MOM&&!h2h&&typeof phSet==="function")phSet(ctx,g,step,ckey0);   /* a big game: a star may be hurt in it (59_playhurt) */
  let pm=((S.planMid&&S.planMid[ckey0])||[]).map(x=>x.slice());   // round 68: plan changes made in this game
  // round 100: the game starts on the plan its card shows. A change of your own made before the first possession of
  // a game begun again (a reload, a quit) is a pregame choice, and the card has the say now (Grokbot: the card
  // showed Work it inside at 55%, the game played Shorten the game at 32%, and it was lost)
  const fresh=!(S.planMid&&S.planMid[ckey0]);
  if(!h2h&&pm.length){ const side=userIsHome?"home":"away", kept=pm.filter(x=>!(x[0]===0&&x[1]===side&&x[3]!=="pref"));
    if(kept.length!==pm.length){ pm=kept; S.planMid=S.planMid||{}; S.planMid[ckey0]=pm.map(x=>x.slice()) } }
  // round 120 (testers: Go deep "resets every game"): the rotation you last chose carries into your next game, from its
  // first possession, kept with the game's own changes (so a reload plays it the same)
  if(!h2h&&fresh&&ENGINE_V>=34&&S.rotPref&&S.rotPref!=="normal"&&typeof LEAGUE!=="undefined"&&/^(nba|ncaab)$/.test(LEAGUE.id)){ const side=userIsHome?"home":"away";
    pm.push([0,side,"act:rot:"+S.rotPref,"pref"]); S.planMid=S.planMid||{}; S.planMid[ckey0]=pm.map(x=>x.slice()) }
  // round 122 (engine 35): soccer, who makes your changes, from the first stretch and kept with the game's own moves
  if(!h2h&&fresh&&ENGINE_V>=35&&S.subMode&&S.subMode!=="asst"&&typeof SC_CM!=="undefined"&&SC_CM[S.subMode]){ const side=userIsHome?"home":"away";
    pm.push([0,side,"act:cm:"+S.subMode,"pref"]); S.planMid=S.planMid||{}; S.planMid[ckey0]=pm.map(x=>x.slice()) }
  /* engine 60.97: baseball, whose pitches you call: the choice you last made, from the first pitch */
  if(!h2h&&fresh&&!MOM&&typeof bpOn==="function"&&bpOn()&&S.pbpPref&&S.pbpPref!=="off"){ const side=userIsHome?"home":"away";
    pm.push([0,side,"act:pbp:"+S.pbpPref,"pref"]); S.planMid=S.planMid||{}; S.planMid[ckey0]=pm.map(x=>x.slice()) }
  /* football, whose plays you call (football/59_every.js): the same */
  if(!h2h&&fresh&&!MOM&&typeof fbeOn==="function"&&fbeOn()&&!(typeof isHotSeat==="function"&&isHotSeat()) /* two on one device: one coach's choice was the other's too, with no row to turn it off */&&S.snapPref&&S.snapPref!=="none"){ const side=userIsHome?"home":"away";
    pm.push([0,side,"act:snaps:"+S.snapPref,"pref"]); S.planMid=S.planMid||{}; S.planMid[ckey0]=pm.map(x=>x.slice()) }
  live={pm:pm,g:g, step:step, slot:slot||0, ckey:callKey(step)+(slot?"#"+slot:""), hurt0:(()=>{ const o={}; try{ [g.home,g.away].forEach(t=>{ o[t]=new Set(SEA.talent.active(t).map(x=>x.idx)) }) }catch(e){} return o })(),   // round 121: who was hurt for this game (a clip drawn after the week turns names that day's men)
        eng:makeLiveGame(rng,e.h,e.a,
              userIsHome?plan:oppPlan, userIsHome?oppPlan:plan,
              h2h?{home:true,away:true}:userIsHome,
              // a knockout (a postseason game, a cup tie): extra time and
              // penalties in soccer, sudden death in hockey, not a draw or a
              // shootout. Without it a level play-off left no winner.
              knock, ctx, pm),
        args:[e.h,e.a,userIsHome?plan:oppPlan,userIsHome?oppPlan:plan,h2h?{home:true,away:true}:userIsHome,knock,ctx,pm],
        drives:[], ask:null, done:false,
        paused:(S.watchStep===true), userIsHome:userIsHome,
        h2h:h2h?{coach:oj,team:opponentOf(g)}:null};
  live.rt=MOM||h2h||typeof rtMake!=="function"?null:rtMake(g);   /* a decision of yours that is out there today (94_return) */
  if(typeof phHurt0==="function"){ PH_FB=null; phHurt0(live) }
  if(live.eng)live.eng.plog=true;   // round 101: the game on screen keeps its possession log for the full match (no replay does)
  // replay any answers already recorded for this week
  live.replay=((S.calls&&S.calls[live.ckey])||[]).slice();
  live.ri=0;
  /* round 174 (Muse: "a reload loses the match"): the calls were kept and the same match was played, but from the first
     whistle, with nothing said. Reopened, it goes straight to the stretch you left (liveMark, written as each one starts,
     because a save is too heavy for that). */
  if(MOM&&MOM.as); /* the All-Star Game (98_allstar): from the first whistle, and kept nowhere */ else if(MOM){ live.back=Math.max(1,MOM.from||MOM.m.at)+1; live.kicked=true }   /* taken over where it stands: straight to the first call, not the stretch before it (five minutes of soccer to sit through) */
  else if(!h2h){ if(S.liveAt===live.ckey){ live.back=Math.max(1,liveMark()); if(live.back>1||live.replay.length)live.kicked=true; else live.back=0 } else { S.liveAt=live.ckey; liveMark(0); try{ save() }catch(e){} } }
  if(opnLive()){ live.back=Math.max(S.open.at+1,live.back||0); live.kicked=true }   /* the opening (98_opening): taken over where it stands */
  if(MOM&&MOM.sim)return;   /* played at once, out of sight (98_allstar) */
  reveal=null; watch=null;
  liveTick();
}

function syncTail(r){ if(r&&Array.isArray(r.drives)&&r.drives.length>live.drives.length&&r.drives.slice(0,live.drives.length).every((d,i)=>d===live.drives[i]))
  for(let i=live.drives.length;i<r.drives.length;i++)live.drives.push(r.drives[i]) }
/* round 78: the score the live screen shows: the engine's, or while an overtime handed back at the end is still being
   played out on screen, the last stretch shown (college basketball said FINAL at the regulation score, then the hub
   showed an overtime result nobody watched: Muse, 3 of 10) */
function liveH(){ return live&&live.tailShow?live.tailShow.h:live.eng.h }
function liveA(){ return live&&live.tailShow?live.tailShow.a:live.eng.a }
/* Round 154 (Instinct, 14 December evening: "the header showed a new score one step before the narration and stats,
   while the panel still read 0-0 and 1-0"). While a stretch is being played back, live.pb.d is a SYNTHETIC partial
   object that is not in live.drives, so indexOf gives -1 and a panel cutting at it drew nothing while the board
   read the real score. Measured in hockey: 130 of 884 frames with the board at 1 and the panel at 0. Core already
   guarded this with if(i>=0); soccer and hockey did not. -1 now means every completed drive, which is what
   live.hold.n holds, so the two surfaces agree. */
function pbUpto(){ if(!live||!live.pb||!live.pb.d)return live&&live.drives?live.drives.length:0;
  const i=live.drives.indexOf(live.pb.d); return i>=0?i:live.drives.length }
function presentAsk(r,floorCall){
      if(lateFloorDue(live,true))live.lateShown=true;   // round 71: the late window has had its call
      live.ff=false;                            // skipping stops at your next call
      try{ document.querySelectorAll(".goalflash").forEach(d=>d.remove()) }catch(e){}   // round 174 (Grokbot): GRAND SLAM! lay over the pitching change it led to
      // round 100: the score a call showed, for the stretch it came in (baseball asks inside an inning)
      if(r.mine!=null&&r.theirs!=null)live.askScore={n:live.drives.length,h:live.userIsHome?r.mine:r.theirs,a:live.userIsHome?r.theirs:r.mine};
      if(typeof HL!=="undefined")HL.bigFor=null;   /* round 111: the call screen reflows the page; the full match scrolls back to its field after it */
      live.ask={dp:r.ask, mine:r.mine, theirs:r.theirs, q:r.q,
                team:r.side?(r.side==="home"?live.g.home:live.g.away):S.myTeam, at:Date.now(), floor:!!floorCall};
      live.ask.hot=callHotZones();   // read from the screen that is still up: render() is about to replace it
      render();
      // round 100 (Grokbot, soccer on a phone: "call screens land scrolled to the bottom, so the read is off-screen"): a
      // new call opens at its top when the page was scrolled away from it
      try{ const c=document.querySelector(".callbox"); if(c&&c.getBoundingClientRect){ const q=c.getBoundingClientRect(); if(document.querySelector(".callph"))window.scrollTo(0,0); else if(q.top<0||q.top>window.innerHeight*0.55)c.scrollIntoView({block:"start",behavior:"auto"}) } }catch(e){}
}
/* round 101: the full match plays back what the engine logged (HL_SPORT.playback gives its length on screen). A stretch
   whose start was already shown (a call came inside it) plays on from where it stopped (live.pbSeen). */
/* round 111: a speed change inside a stretch takes hold at once. A stretch now runs minutes on Slow; the old length ran on
   to its end. The stretch keeps its place: the same point of the same clip, or the same share of the play. */
function pbRescale(){ if(typeof M3!=="undefined"&&M3.rp)m3HoldEnd(true); if(typeof hlRescale==="function")try{ hlRescale() }catch(e){}
  const P=live&&live.pb; if(!P||live.done||!P.d||typeof HL_SPORT==="undefined")return;
  const el=P.frozen!=null?P.frozen:mNow()-P.at, d=P.d; let el2, ms2;
  if(HL_SPORT.evPB&&d._ev&&typeof hlEvPlan==="function"){ const o=d._ev, i0=o.seg.findIndex(q=>el<q.at+q.ms), i=i0<0?o.seg.length-1:i0, q=o.seg[i], t=q.ms?Math.max(0,Math.min(1,(el-q.at)/q.ms)):1;
    delete d._ev; const n=hlEvPlan(live,d), q2=n.seg[i]||n.seg[n.seg.length-1]; el2=q2.at+t*q2.ms; ms2=n.tot }
  else { const m=HL_SPORT.playback(live,d,P.from,P.to); if(!m)return; el2=el/Math.max(1,P.ms)*m; ms2=m }
  if(P.stop!=null)P.stop=HL_SPORT.playAt?HL_SPORT.playAt(live,d,P.to,ms2):P.stop/Math.max(1,P.ms)*ms2; P.ms=ms2; if(P.frozen!=null)P.frozen=el2; else { P.at=mNow()-el2; if(live.timer&&!live.paused){ clearTimeout(live.timer); live.timer=setTimeout(liveTick,mWait(Math.max(0,pbEnd(P)-el2)+hlLate())) } } }
/* round 111 (Muse: "the live scoreboard read 22-10 at 13:02 while Run of Play already listed 29-13 at 10:00"): the run of
   play lists what the screen has shown, not the stretch still playing or the ones held behind it */
function liveShown(){ if(typeof live==="undefined"||!live)return []; let n=live.drives.length;
  if(!live.done){ if(live.pb&&live.pb.d){ const i=live.drives.indexOf(live.pb.d); if(i>=0)n=Math.min(n,i) } if(live.hold&&typeof live.hold.n==="number")n=Math.min(n,live.hold.n) }
  return live.drives.slice(0,n) }
/* a call asked inside a stretch: the stretch as far as the call, which the score on its card already has in it (basketball's last calls stood at 131-134 over stats that added up to 117-125) */
function liveAskPart(){ try{ const a=live&&live.ask, e=live&&live.eng; if(!a||live.done||a.mine==null||typeof e.partial!=="function")return null; const d=e.partial(); return d&&Array.isArray(d.pl)&&d.pl.length&&!live.drives.some(x=>x.seg===d.seg&&!x.ot===!d.ot)?d:null }catch(x){ return null } }
/* 31 December 2026 (Muse: the live screen contradicted its own score). The header moves when a goal goes in; the run of play and the stats waited for the end of its stretch, five minutes of play later. These are
   the stretches shown, and of the one being shown the part up to its last goal the board has: never one the board has not. Its `part` is the stretch itself */
function liveShownNow(){ const D=liveShown(), H=typeof live!=="undefined"&&live&&!live.ask&&!live.done?live.hold:null, d=H&&(live.drives[H.n]||live.cutD);   /* cutD: the page is drawn with the stretch left out (render0) */
  if(SPORT.id==="baseball"){ const q=liveAskPart(), a=live&&live.ask; if(q&&q.sh!=null){ const up=a.team===live.g.home, h=(up?a.mine:a.theirs)-q.sh, w=(up?a.theirs:a.mine)-q.sa; if(h>=0&&w>=0)return D.concat([Object.assign({},q,{h:h,a:w})]) } }
  if(!d||D.length!==H.n||!Array.isArray(d.ev)||d.so||d.sh==null)return D;
  const w={home:H.h-(d.sh-(d.h||0)),away:H.a-(d.sa-(d.a||0))}; if(!(w.home>0||w.away>0))return D;
  let k=-1; const n={home:0,away:0}; for(let i=0;i<d.ev.length;i++){ const e=d.ev[i]; if(e.k!=="goal")continue; if(n[e.side]>=w[e.side])break; n[e.side]++; k=i; if(n.home>=w.home&&n.away>=w.away)break }
  if(k<0)return D; const at=d.ev[k], p=Object.assign({},d,{ev:d.ev.slice(0,k+1),part:d,upTo:at});
  if(Array.isArray(d.sv))p.sv=d.sv.filter(s=>s.m<at.m||s.m===at.m&&typeof hkEvT==="function"&&hkEvT(s)<hkEvT(at,live.drives));
  if(d.st){ const q=D.filter(x=>x.st).slice(-1)[0], z=sd=>{ const o=q?q.st[sd]:[0,0], g=p.ev.filter(e=>e.k==="goal"&&e.side===sd&&!e.og).length; return [o[0]+g,o[1]+g] }; p.st={home:z("home"),away:z("away")} }
  return D.concat([p]) }
function pbOn(){ return typeof hlMode==="function"&&hlMode()==="full"&&typeof HL_SPORT!=="undefined"&&typeof HL_SPORT.playback==="function"&&typeof hlCan==="function"&&hlCan() }
function pbFrom(d){ const S0=live.pbSeen; return S0&&S0.seg===d.seg?S0.n:0 }
function pbScoreAt(d,i,h,a){ const q=i>0&&d.pl&&d.pl[i-1]; return q&&q.h!=null?[q.h,q.a]:[h,a] }
/* the score as the picture had it when it stopped: the stretch's start and the trips shown since */
/* where the stretch began, once part of it has been shown: the score a call was asked at has those trips in it already */
function pbBase(d,i,h,a){ if(!i||d.sh==null||typeof HL_SPORT.playPts!=="function")return [h,a]; const q=HL_SPORT.playPts(d,d.pl.length); return [d.sh-q[0],d.sa-q[1]] }
function pbHeld(d,i,h,a){ if(!i||typeof HL_SPORT.playPts!=="function")return [h,a]; const q=HL_SPORT.playPts(d,i); return [h+q[0],a+q[1]] }
function pbEnd(P){ return P.stop!=null?P.stop:P.ms }
function pbPartialStart(r,floorCall){
  if(!pbOn()||live.paused||!live.eng||typeof live.eng.partial!=="function")return false;
  const D=live.eng.partial(); if(!D||!Array.isArray(D.pl))return false;
  const from=pbFrom(D), to=D.pl.length; if(to<=from)return false;
  if(MOM||opnLive()){ const c=live.momCall; if(!c||c.n!==live.drives.length||/^(close|chase|timeout|fouls|tied)$/.test(c.k)){ live.pbSeen={seg:D.seg,n:to}; return false } }   /* The Moment: straight to the first play you call in a stretch, and from there every one is seen */
  const d=Object.assign({},D,{pl:D.pl.slice(0,to),partial:true}), [h0,a0]=pbBase(d,from,...pbScoreAt(d,from,live.lastH||0,live.lastA||0));
  const ms=HL_SPORT.playback(live,d,from,to); if(!ms)return false;
  /* it stops at the call, and starts where the last one stopped */
  const PA=HL_SPORT.playAt, st=PA?PA(live,d,to,ms):ms, off=PA?PA(live,d,from,ms):0; if(st-off<300)return false;
  const [h1,a1]=pbHeld(d,from,h0,a0); live.hold={n:live.drives.length,h:h1,a:a1,clock:null}; live.pb={d:d,at:mNow()-off,ms:ms,stop:st,h0:h0,a0:a0,from:from,to:to,frozen:null};
  live.pbSeen={seg:D.seg,n:to}; live.askPend={r:r,floorCall:floorCall};
  render(); live.timer=setTimeout(liveTick,mWait(Math.max(0,live.pb.at+st-mNow())+hlLate()+hlStopLeft())); return true }
/* round 101: a sport whose full match plays a stretch as clips (football's drives) shows the stretch up to a call before
   asking it: the drive to its fourth down, or the drive and its touchdown before the two-point call (HL_SPORT.leadUp).
   The stretch, pushed after the answer, plays on from there. */
function hlLeadUpStart(r,floorCall){
  if(live.paused||typeof hlMode!=="function"||typeof HL_SPORT==="undefined"||typeof HL_SPORT.leadUp!=="function"||typeof hlCan!=="function"||!hlCan()||typeof hlPlay!=="function")return false;
  /* 31 December 2026 (Ian: "you currently don't see every play you call, which I think you should right?"): short of the full match, the plays you called yourself are shown all the same, and only those (HL_SPORT.called) */
  if(typeof HL_SPORT.koFirst==="function"&&/^(full|all)$/.test(hlMode())){ let K=null; try{ K=HL_SPORT.koFirst(live,r) }catch(e){ K=null }
    if(K){ live.koShown=K.ko; /* The Moment starts with your call, not with a kick (Ian, 31 December 2026) */ if(!(typeof MOM!=="undefined"&&MOM&&MOM.scr==="live"&&!(MOM.calls||[]).length)){ render(); const tok={leadUp:true}; HL.pending={drive:tok,clips:K.clips}; const ms=hlPlay(live,tok); if(ms){ live.askPend={r:r,floorCall:floorCall}; live.timer=setTimeout(liveTick,ms); return true } HL.pending=null } } }
  const own=hlMode()!=="full"; if(own&&(hlMode()==="off"||typeof HL_SPORT.called!=="function"||!HL_SPORT.called(live,r)))return false;
  let U=null; try{ U=HL_SPORT.leadUp(live,r) }catch(e){ U=null } if(own&&U&&U.key&&!HL_SPORT.called(live,r,U)){ live.leadShown=U.key; return false } if(!U||!U.clips||!U.clips.length)return false;
  if(own)U.clips.forEach(c=>c.own=1);
  if(U.hold)live.hold={n:live.drives.length,h:live.lastH||0,a:live.lastA||0,clock:null};
  render();
  const tok={leadUp:true}; HL.pending={drive:tok,clips:U.clips}; const ms=hlPlay(live,tok);
  if(!ms){ HL.pending=null; if(U.hold)live.hold=null; return false }
  live.leadShown=U.key; live.askPend={r:r,floorCall:floorCall}; live.timer=setTimeout(liveTick,ms); return true }
function liveTick(){
  if(live&&live.wk9){ live.wk9(); return }   /* the rest of the week was coming in: finish it now */
  // the overtime tail, one stretch at a time, then the final whistle
  if(live&&live.tailQ&&!live.done){ if(live.timer){clearTimeout(live.timer);live.timer=null}
    if(live.ff||!live.tailQ.length){ while(live.tailQ.length)live.drives.push(live.tailQ.shift()); live.tailQ=null; live.tailShow=null; if(gradeSoon())return; live.done=true; finishLive(); return }
    const d=live.tailQ.shift(); live.drives.push(d);
    const h=d.sh!==undefined?d.sh:d.h, a=d.sa!==undefined?d.sa:d.a; if(h!==undefined&&a!==undefined)live.tailShow={h:h,a:a};
    render(); if(!live.paused)live.timer=setTimeout(liveTick,liveGap()); return }
  if(live&&live.grading){ { const pm=typeof m3PfPlay==="function"?m3PfPlay():0; if(pm){ if(live.timer)clearTimeout(live.timer); live.timer=setTimeout(liveTick,mWait(pm)); return } }   /* the call of the night, once more (97_proof3d) */ live.grading=0; live.graded=1; live.done=true; GRADE.until=0; try{ finishLive() }finally{ GRADE.memo=null } return }
  if(live&&live.finishing){ if(live.timer)clearTimeout(live.timer); if(live.hold&&typeof hlRelease==="function")hlRelease(true); { const im=typeof ijLast==="function"?ijLast():0; if(im){ render(); live.timer=setTimeout(liveTick,im); return } } { const cm=typeof m3Close==="function"?m3Close():0; if(cm){ render(); live.timer=setTimeout(liveTick,cm); return } } live.finishing=false; if(gradeSoon())return; live.done=true; finishLive(); return }
  /* round 174 (measured on the live pages: football's Pause let the play run on, and Play then went to the next drive and threw the
     rest of this one away): a clip stops where it is, and goes on from there */
  if(live&&live.hlStop&&!live.done){ live.hlStop=false; if(typeof HL!=="undefined"&&HL.cur&&!live.paused&&!live.ff){ if(live.timer)clearTimeout(live.timer); live.timer=setTimeout(liveTick,hlRest()+liveGap()); return } }
  // round 99: a stretch whose moments were still to come (Full match) plays them now: after a pause, or a step
  if(live&&live.leadPend&&!live.done){ const d=live.leadPend; live.leadPend=null;
    if(!live.ff&&live.drives[live.drives.length-1]===d){ if(live.timer){clearTimeout(live.timer);live.timer=null}
      const hm=typeof hlPlay==="function"?hlPlay(live,d):0; if(!hm&&live.hold&&typeof hlRelease==="function")hlRelease();
      if(!live.paused)live.timer=setTimeout(liveTick,Math.max(400,hm)); return } }
  if(live&&live.pb&&!live.done){ const P=live.pb;
    if(P.frozen!=null&&!live.paused&&!live.ff){ if(live.timer)clearTimeout(live.timer); P.at=mNow()-P.frozen; const left=mWait(Math.max(0,pbEnd(P)-P.frozen)+hlLate()); P.frozen=null; live.timer=setTimeout(liveTick,left); return }   // play on from where it stopped
    live.pb=null }
  if(live&&live.hold&&typeof hlRelease==="function")hlRelease(true);
  if(live&&live.askPend&&!live.done){ const A=live.askPend; live.askPend=null; if(live.timer){clearTimeout(live.timer);live.timer=null} presentAsk(A.r,A.floorCall); return }
  if(!live||live.done)return;               // a click after the final whistle: the game is already recorded
  if(live.timer){clearTimeout(live.timer);live.timer=null}
  if(!live.kicked){                       // a beat on the empty field first
    live.kicked=true; sfx("start");
    render();
    if(!live.paused){live.timer=setTimeout(liveTick,(typeof m3Open==="function"&&m3Open())||650);return}   // the full match in 3D opens on the ground and the line-ups (97_show3d)
    return;
  }
  const W0=live.weigh||null; live.weigh=null;
  /* hockey's challenge: the referee gives the answer, the engine takes it in (the score with it), and only then the break */
  if(!W0&&!live.rq&&rvAns()){ const z=rvPic(); if(z){ render(); live.timer=setTimeout(liveTick,z); return } live.rq=live.eng.next() }
  if(!W0&&!rvWait()){ const im=typeof ijTick==="function"&&!(live.bbq&&live.bbq.i>0&&live.bbq.i<live.bbq.q.length&&!(live.brk&&live.brk[live.bbq.n]))/* not between two of the plays being shown again */?ijTick():0; if(im){ render(); live.timer=setTimeout(liveTick,im); return }   /* a man down (97_hurt) */ const bm=typeof m3Break==="function"?m3Break():0; if(bm){ render(); live.timer=setTimeout(liveTick,bm); return } }   /* the full match in 3D: a quarter, half or period that has just ended says so (97_ending3d) */
  let guard=0, fresh=null;
  while(guard++<(live.ff||live.back?4000:200)){
    const r=W0&&guard===1?W0.r:live.rq||live.eng.next(); live.rq=null;
    // a period the engine plays inside its finish (hockey's overtime, a shoot-out) is in its drive list but
    // was never handed back one stretch at a time: a played 3-4 overtime loss was recorded and replayed as
    // 3-3 at 54 minutes (Instinct)
    if(r.done){ live.engDone=true; const k0=live.drives.length; syncTail(r);
      // round 67: overtime and a shoot-out are in the tail the engine hands back at the end; their highlights play
      // before the final whistle (Ian: a 5-4 shoot-out win he never saw)
      // the screen may still be the overtime call, with no pitch: the live view is drawn first, the score held
      const tail=live.drives.slice(k0); let hm=0;
      if(live.ff&&!live.ffLate&&tail.length){ live.ff=false; live.ffLate=true }   // round 79: an overtime is a close finish: Skip stops for it
      if(!live.ff&&tail.length&&typeof hlPlayTail==="function"&&typeof hlCan==="function"&&hlCan()){
        live.hold={n:k0,h:live.lastH||0,a:live.lastA||0}; live.ask=null; render(); hm=hlPlayTail(live,tail); if(!hm)live.hold=null; else if(live.hold&&live.hold.clock)render() }   // round 89: the tail's first clip set the held clock after the page was drawn (a shootout read "END OF 3RD")
      if(hm){ live.finishing=true; live.timer=setTimeout(liveTick,hm); gradeWarm(); return }
      // no highlights to play it (college basketball's court, Very Fast): the tail plays as stretches (round 78)
      if(!live.ff&&tail.length){ live.drives.length=k0; live.tailQ=tail.slice(); live.tailShow={h:live.lastH||0,a:live.lastA||0}; render();
        if(!live.paused)live.timer=setTimeout(liveTick,liveGap()); return }
      { const im=typeof ijLast==="function"?ijLast():0; if(im){ live.finishing=true; render(); live.timer=setTimeout(liveTick,im); gradeWarm(); return } }   /* the man the week rules out went down in it (97_hurt) */
      { const cm=typeof m3Close==="function"?m3Close():0; if(cm){ live.finishing=true; render(); live.timer=setTimeout(liveTick,cm); gradeWarm(); return } }   /* the full match in 3D ends with the hands shaken and the score (97_ending3d) */
      if(gradeSoon())return; live.done=true; finishLive(); return }
    if(r.ask){
      if(live.ri<live.replay.length){          // answered before, keep going
        live.eng.reply(live.replay[live.ri++]);
        continue;
      }
      if(MOM&&!MOM.coach&&MOM.as||MOM&&!MOM.as||opnLive()){ const pre=MOM&&MOM.as||live.drives.length<opnAt(), v=impactDefault(r.ask);   /* The Moment: his until you take over, and then every one is yours but those that never matter */
        if(pre||neverAsk(r.ask.k)){ const k=live.ckey, j=live.replay.length; S.calls=S.calls||{}; S.calls[k]=(S.calls[k]||[]).concat([v]); S.callAuto=S.callAuto||{}; S.callAuto[k]=(S.callAuto[k]||[]).concat([j]);
          live.replay.push(v); live.ri=live.replay.length; live.eng.reply(v); continue }
        live.back=0; if(opnWait()){ presentAsk(r,true); return } if(!live.ff&&pbPartialStart(r,true))return; if(!live.ff&&hlLeadUpStart(r,true))return; presentAsk(r,true); return }
      // a situation call in a decided game goes to your assistant (core 94: callInReach)
      // the floor (round 50): in a one-score game the crunch-time read is the player's, never gated: "the gate should filter
      // the trivial; it must not confiscate the climax" (Muse). A read is judged on the evidence, not the replays.
      const floorCall=r.ask.k==="close"&&typeof CLOSE_FLOOR!=="undefined"&&Math.abs((r.mine||0)-(r.theirs||0))<=CLOSE_FLOOR||lateFloorDue(live);
      const four=ENGINE_V>=59.5&&r.ask.k==="fourth";   /* next engine: a fourth down is weighed like the rest (5 of 20 pro football stops were level) */
      if(!floorCall&&typeof SPREAD_KINDS!=="undefined"&&(SPREAD_KINDS[r.ask.k]||GATE_KINDS[r.ask.k]||four)&&live.args&&!live.h2h){
        const j=live.replay.length, meH=r.side?r.side==="home":live.g.home===S.myTeam;
        const W=W0&&W0.r===r?W0:{r:r,M:new Map()}, L=live;
        if(W!==W0)W.fn=()=>{ const p=GATE_KINDS[r.ask.k]?callInReach(L.args,liveSeed(L.step),L.replay,meH,j):0.5;
          return [p,p<GATE_LO||p>GATE_HI||neverAsk(r.ask.k)||(SPREAD_ON&&(SPREAD_KINDS[r.ask.k]||four||r.ask.spread)&&callSpread(L.args,liveSeed(L.step),L.replay,meH,j,r.ask.opts,r.ask)<SPREAD_MIN)] };
        const wv=weighSlice(W,W!==W0&&!live.ff&&!live.back&&!live.paused&&weighCan()?8:0);
        if(!wv){ live.weigh=W; live.timer=setTimeout(()=>weighPump(L,W),0); return }
        const p=wv[0]; if(wv[1]){ const v=impactDefault(r.ask), k=live.ckey||callKey(live.step);
          S.calls=S.calls||{}; S.calls[k]=(S.calls[k]||[]).concat([v]);
          S.callAuto=S.callAuto||{}; S.callAuto[k]=(S.callAuto[k]||[]).concat([j]);
          // the rare decisions say so when the assistant takes them (round 46: both testers met neither foul trouble nor
          // the back-to-back goalie in a week of play, and couldn't tell rare from missing)
          if(ANNOUNCE_KINDS[r.ask.k]){ const AS={fouls:"sit",gstart:"backup"}, o=(r.ask.opts||[]).find(x=>x[0]===v&&!/assistant/i.test(x[1]))||(r.ask.opts||[]).find(x=>x[0]===AS[r.ask.k]); /* left to him: he sits a star in foul trouble, starts the backup */ live.autoNote={h:r.ask.k==="gstart"?"Second night of a back-to-back":(r.ask.h||""), l:o?o[1]:"", at:live.drives.length, rule:r.ask.k==="fouls"&&typeof foulRule==="function"?foulRule():""} }
          // round 113 (Muse: "decisions taken on the player's behalf that were never shown to the player"): every call the
          // assistant takes is a line in the play by play, with what he did and why it was his
          try{ const o2=(r.ask.opts||[]).find(x=>x[0]===v&&!/assistant/i.test(x[1])), why=p<GATE_LO?"the game's out of reach":p>GATE_HI?"the game's won":neverAsk(r.ask.k)?"his call in this league":"close either way";
            const F=live.feed=live.feed||[], K=live.feedK=live.feedK||{}, key="au|"+live.drives.length+"|"+j; if(!K[key]){ K[key]=1;
              F.push({k:key,m:"Staff",team:S.myTeam,text:`Your assistant: ${String(r.ask.h||r.ask.q||"a call").replace(/[.?!:]+$/,"")}: ${o2?o2[1]:"his usual"} (${why})`,big:"asst"});
              const el=document.getElementById&&document.getElementById("pbp"); if(el&&typeof hlFeedRows==="function")el.innerHTML=hlFeedRows() } }catch(e){}
          live.replay.push(v); live.ri=live.replay.length; live.eng.reply(v); continue } }
      // round 101: a call inside a stretch (baseball's innings) waits while the full match plays the stretch up to it
      if(!live.ff&&pbPartialStart(r,floorCall))return;
      if(!live.ff&&hlLeadUpStart(r,floorCall))return;
      presentAsk(r,floorCall);
      return;
    }
    // the score before this stretch (kept here: drives record it differently by sport,
    // and football's don't carry sh/sa, which made every drive look like a score)
    let pH=live.lastH||0, pA=live.lastA||0;
    // round 100 (Muse: after a call in the middle of an inning the scoreboard stepped back to the inning's start, "6th
    // inning, tied 2-2" then "Top of the 6th, 1-2"): a call inside this stretch already showed its score, so the held
    // score starts there, never behind it
    { const q=live.askScore; if(q&&q.n===live.drives.length&&q.h>=pH&&q.a>=pA&&q.h<=live.eng.h&&q.a<=live.eng.a){ pH=q.h; pA=q.a } }
    /* round 147: cleared HERE, before the playback and highlight decisions below, which all test !live.ff.
       Stopping after them would halt the skip on the goal's stretch and still not show the goal. */
    if(live.ff&&ffScoreStop(live,pH,pA)){ live.ff=false; live.ffScore=(live.ffScore||0)+1 }
    live.drives.push(r.drive); fresh=r.drive;
    if(!live.back)liveMark(live.drives.length); else { if(live.ri<live.replay.length||live.drives.length<live.back){ live.lastH=live.eng.h; live.lastA=live.eng.a; continue } live.back=0 }
    // round 66: when a highlight will play this stretch, the page keeps the score, the run of play and the goal's
    // sound and flash as they were until the clip is over (Ian: a goal was told before the ball went in). hlRelease
    // shows them.
    // round 101: a sport that plays the stretch back possession by possession (basketball's full match) holds the score
    // for the whole stretch and moves it as each basket drops (HL_SPORT.playback: its length on screen, or 0)
    const pbF=pbFrom(r.drive), pbMs=!live.ff&&!live.paused&&pbOn()?HL_SPORT.playback(live,r.drive,pbF):0;
    if(pbMs){ const [h0,a0]=pbBase(r.drive,pbF,...pbScoreAt(r.drive,pbF,pH,pA)); const [h1,a1]=pbHeld(r.drive,pbF,h0,a0), of=pbF&&HL_SPORT.playAt?HL_SPORT.playAt(live,r.drive,pbF,pbMs):0; live.hold={n:live.drives.length-1,h:h1,a:a1,clock:null}; live.pb={d:r.drive,at:mNow()-of,ms:pbMs,h0:h0,a0:a0,from:pbF,frozen:null}; r.drive.pbShown=true }
    else if(!live.ff){ if(typeof hlWillPlay==="function"&&hlWillPlay(live,r.drive))live.hold={n:live.drives.length-1,h:pH,a:pA,clock:typeof hlHeadClock==="function"&&HL.pending&&HL.pending.clips?hlHeadClock(HL.pending.clips[0]):null}; else feelSpell(live,pH,pA) }
    live.pbSeen=null;
    live.lastH=live.eng.h; live.lastA=live.eng.a;
    // round 79: skipping stops for a close finish, so it's watched, not told (Ian: Skip jumped to the final of a one-score
    // game); once a game, at the sport's own late window
    if(live.ff&&!live.ffLate&&ffLateStop(live)){ live.ff=false; live.ffLate=true }
    if(live.ff)continue;                       // skipping: on to the next call or the final whistle
    break;
  }
  render();
  if(fresh&&live.pb&&live.pb.d===fresh&&!live.done&&!live.ask){ if(!live.paused)live.timer=setTimeout(liveTick,mWait(Math.max(0,live.pb.at+live.pb.ms-mNow())+hlLate()+hlStopLeft())); return }   /* from when it began, not from when it had been got ready: the wait for that was added on at the end, with the last picture held */
  /* round 99 (Ian: "Full match is not showing the full match"): in Full match the stretch is played before its moments, as
     a game is: the play runs with the score as it stood, then the stretch's goals and chances come at its end and the
     score moves with them, then the next stretch. (Elsewhere the moments play first, as before.) */
  if(fresh&&live.hold&&!live.pb&&!live.done&&!live.ask&&!live.paused&&typeof hlMode==="function"&&hlMode()==="full"&&typeof HL_SPORT!=="undefined"&&HL_SPORT.ambient&&(!HL_SPORT.collapseIdle||HL_SPORT.leadIn)&&typeof hlCan==="function"&&hlCan()){   // round 100: basketball too (Grokbot: "a chunked text slideshow")
    const gap=liveGap(), lead=Math.round(gap*0.6), mine=fresh; live.leadPend=mine;
    live.timer=setTimeout(()=>{ if(!live||live.done||live.paused||live.ask||live.drives[live.drives.length-1]!==mine||live.leadPend!==mine)return; live.leadPend=null;
      const hm2=typeof hlPlay==="function"?hlPlay(live,mine):0; if(!hm2&&live.hold&&typeof hlRelease==="function")hlRelease();
      live.timer=setTimeout(liveTick, Math.max(gap-lead,hm2)) }, lead);
    return }
  // the stretch's highlights play, and the next stretch waits for them (core 97_highlights; 0 where there are none)
  const hm=fresh&&typeof hlPlay==="function"?hlPlay(live,fresh):0;
  if(!hm&&live.hold&&typeof hlRelease==="function")hlRelease();   // nothing played after all: show it now
  if(!live.paused&&!live.done&&!live.ask){
    live.timer=setTimeout(liveTick, Math.max(liveGap(),hm));
  }
}
/* your game plan, changed mid-game: from the next stretch, recorded so a reload or a replay plays it the same */
const isSubPm=x=>/^(sub|act):/.test(String(x[2]));   // round 108: a change on the bench rides with the plan changes (round 111: and a sport's own buttons, act:)
function livePlanNow(){ if(!live)return plan; const side=live.userIsHome?"home":"away", c=(live.pm||[]).filter(x=>x[1]===side&&!isSubPm(x)); return c.length?c[c.length-1][2]:(live.args?live.args[live.userIsHome?2:3]:plan) }
/* round 107: a change of plan in a live game takes a second tap on the same button. One tap arms it, and the
   arming lapses after a few seconds or on a tap anywhere else (Grokbot: a click meant for Full match landed on
   Shorten the game as the screen moved, and the plan changed with nothing said) */
let PLAN_ARM=null; const PLAN_ARM_MS=4000;
/* round 137 (Grokbot: "a tap meant for Very Fast became a graded Trap the ball handler", reported in four sports and
   measured in five of the seven): when a call comes up the live screen's own controls go with it, and a call option
   can land on the very pixel the thumb was already travelling to. The 700 ms deadline on the call buttons covers the
   swap itself and nothing after it. Measured on the published build, soccer: the pixel of "Take the game to them"
   came to hold "Overload the right", and tapping it was graded at +900 ms, +2 s and +3.5 s. Only +150 ms was blocked.
   So the pixels those controls held are remembered as the call opens, and a call option tapped inside one of them
   asks for a second tap instead of being graded.
   The zone stays hot for as long as the call is up, rather than for a few seconds. The first version expired after
   PLAN_ARM_MS on the reasoning that a plan change has that long to make its second tap, which was wrong twice over:
   PLAN_ARM_MS is referenced nowhere (planArmed has no clock at all, since round 120 took the expiry out), so a plan
   stays armed until the next press, and there is no measured moment at which a reach is safely over. The cost is one
   extra tap on an option that happens to sit where a control was, and it is paid only there. */
const CALL_HOT_SEL="[data-speed],[data-shw],[data-whl],[data-hlm],.wbtn,[data-midplan],[data-midsub],[data-midact],#wleave,#wtactics";
const CALL_ARM_FLOOR=250;             // a floor, as a plan change has, so one quick double tap of the same reach cannot confirm
function callHotZones(){ const out=[]; try{ if(!document.querySelectorAll)return out;
  document.querySelectorAll(CALL_HOT_SEL).forEach(e=>{ if(!e.getBoundingClientRect)return; const r=e.getBoundingClientRect();
    /* only what the window shows: a thumb cannot be on its way to a pixel that is off screen, and counting those made
       the first version of the probe report ten collisions a player could never have made */
    if(r.width&&r.height&&r.bottom>0&&r.top<(window.innerHeight||0))out.push([r.left,r.top,r.right,r.bottom]) }) }catch(e){}
  return out }
function callInHot(x,y){ const h=live&&live.ask&&live.ask.hot; if(!h||x==null||y==null)return false;
  for(let i=0;i<h.length;i++){ const z=h[i]; if(x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3])return true } return false }
/* armed in place, with no re-render: redrawing would move the page under the thumb once more, which is the fault itself */
/* when the tap was made, not when a busy page got round to it: on a slow machine two taps half a second apart were handled together and the second was thrown away (Muse: "Tap again feels like a fight") */
function tapAt(ev){ const n=Date.now(), t=ev&&ev.timeStamp, o=typeof performance!=="undefined"&&performance.now?performance.now():0; return t>0&&o>0&&t<=o+1&&o-t<20000?n-(o-t):n }
function callArmInPlace(b,lab,at){ if(b.dataset.callarm)return;
  const was=b.innerHTML, al=b.getAttribute&&b.getAttribute("aria-label");
  b.dataset.callarm=String(at||Date.now()); b.innerHTML="Tap again: "+esc(lab); b.classList.add("armed");
  if(al)b.setAttribute("aria-label","Tap again: "+lab);
  setTimeout(()=>{ if(b.dataset.callarm){ delete b.dataset.callarm; b.innerHTML=was; b.classList.remove("armed");
    if(al)b.setAttribute("aria-label",al) } },12000) }
function callNeedsSecond(b,ev){
  if(!live||!live.ask||!b||!b.dataset)return false;
  const t=tapAt(ev);
  if(b.dataset.callarm){ if(t-(+b.dataset.callarm||0)<CALL_ARM_FLOOR)return true; delete b.dataset.callarm; return false }
  const x=ev&&ev.clientX!=null?ev.clientX:null, y=ev&&ev.clientY!=null?ev.clientY:null;
  if(x==null||y==null||(!x&&!y))return false;              // a keyboard answer, or a scripted click with no point
  if(!callInHot(x,y))return false;
  const o=((live.ask.dp&&live.ask.dp.opts)||[]).filter(q=>String(q[0])===String(b.dataset.call))[0];
  /* asked once a call: whoever has been told to tap again has seen the card, and a tap on another answer after it is his choice */
  if(live.ask.told&&t-live.ask.told>600)return false;
  live.ask.told=t; callArmInPlace(b,o?String(o[1]):"this call",t); return true }
// round 108: a sport's extra live instructions (soccer: all-out attack, park the bus), engine 22
function liveExtra(){ return typeof LIVE_EXTRA!=="undefined"&&(typeof ENGINE_V==="undefined"||ENGINE_V>=22)?LIVE_EXTRA:{} }
function livePlanOk(p){ return !!(PLANS[p]||liveExtra()[p]) }
function livePlanLabel(p){ return (PLANS[p]||liveExtra()[p]||{}).l||p }
// round 120 (every tester: "a confirm that expires in seconds"): the second tap's ask stays until you answer it, tap
// something else, or the game ends
function planArmed(p){ return !!(PLAN_ARM&&PLAN_ARM.p===p&&live&&PLAN_ARM.ck===live.ckey) }
function pressPlanMidGame(p){
  if(!live||live.done||!livePlanOk(p)||live.h2h)return; if(livePlanNow()===p){ PLAN_ARM=null; render(); return }
  if(planArmed(p)&&Date.now()-PLAN_ARM.at>=250){ PLAN_ARM=null; setPlanMidGame(p); return }
  if(planArmed(p))return;
  PLAN_ARM={p:p,at:Date.now(),ck:live.ckey}; render();
  }
/* round 108 (engine 22): a change of your own on the bench, any time: fresh legs in one unit from the next stretch.
   The engine says what's left (soccer: two, as your assistant makes; once you make one he leaves the bench to you).
   Two taps, as a plan change; recorded with the plan changes so a reload makes it at the same moment. */
const LIVE_UNITS=[["0","at the back"],["1","in midfield"],["2","up front"]];
function liveSubsOn(){ return !!(live&&!live.done&&!live.h2h&&live.eng&&typeof live.eng.subNow==="function"&&live.eng.S&&(typeof ENGINE_V==="undefined"||ENGINE_V>=22)) }
function liveSubsLeft(){ const side=live.userIsHome?"home":"away"; return live.eng.subsLeft(side)-(live.pm||[]).filter(x=>x[1]===side&&String(x[2]).indexOf("sub:")===0&&!(live.eng.pmOn&&live.eng.pmOn.has(x))).length }   // made as its stretch starts (the pm wrapper keeps them)
function pressSubMidGame(u){ if(!liveSubsOn()||liveSubsLeft()<=0||live.ask)return; const p="sub:"+u;
  if(planArmed(p)&&Date.now()-PLAN_ARM.at>=250){ PLAN_ARM=null; setSubMidGame(u); return } if(planArmed(p))return;
  PLAN_ARM={p:p,at:Date.now(),ck:live.ckey}; render();
  }
/* round 111: a sport's own buttons in a live game (basketball: Call a timeout), from the engine's actsFor(side):
   [{id, l, left}]. Two taps, as a plan change; made as the next stretch starts (the pm wrapper), once */
function liveActsOn(){ return !!(live&&!live.done&&!live.h2h&&live.eng&&typeof live.eng.actsFor==="function") }
function liveActPend(id){ const side=live.userIsHome?"home":"away"; return (live.pm||[]).some(x=>x[1]===side&&x[2]==="act:"+id&&!(live.eng.pmOn&&live.eng.pmOn.has(x)))||id==="to"&&!!live.toNow&&!!live.askPend }
function pressActMidGame(id){ if(!liveActsOn()||live.ask||liveActPend(id))return; const p="act:"+id;
  { const side=live.userIsHome?"home":"away", A=live.eng.actsFor(side,!!live.pb).find(a=>a.id===id); if(!A||A.on||(A.left!=null&&!(A.left>0)))return }
  if(planArmed(p)&&Date.now()-PLAN_ARM.at>=250){ PLAN_ARM=null; setActMidGame(id); return } if(planArmed(p))return;
  PLAN_ARM={p:p,at:Date.now(),ck:live.ckey}; render();
  }
function setActMidGame(id){ if(!liveActsOn())return; const side=live.userIsHome?"home":"away", n=live.drives.length, A=live.eng.actsFor(side,!!live.pb).find(a=>a.id===id)||(typeof live.eng.actOk==="function"&&live.eng.actOk(side,id)?{}:null);   // round 121: a named change from the team page
  if(!A||(A.left!=null&&!(A.left>0))||A.on||liveActPend(id))return;
  if(A.now&&live.pb&&actNow(side,id))return;
  live.pm.push([n+((id.indexOf("snaps:")===0||id.indexOf("pbp:")===0 /* baseball's pitches: the same */)&&(live.askPend||live.ask)?1:0) /* a call is waiting, so the possession under way is already this one: from the next, as the button says. Stamped with this one, a game played again had the change before that possession and the answers went to other questions (31 December 2026) */,side,"act:"+id]); if(id.indexOf("rot:")===0)S.rotPref=id.slice(4); if(id.indexOf("cm:")===0)S.subMode=id.slice(3); if(id.indexOf("pbp:")===0)S.pbpPref=id.slice(4); if(id.indexOf("snaps:")===0)S.snapPref=id.slice(6);   // round 120: remembered for your next game
  S.planMid=S.planMid||{}; S.planMid[live.ckey]=live.pm.map(x=>x.slice()); save(); render() }
/* 31 December 2026: something of yours in the middle of a stretch that is being watched (basketball's timeout). The stretch was played out before it was shown, so the game is played again to the trip on the screen with
   the call in it (the same seed, the same answers: everything already seen is the same, and that is checked), and what follows is played with what you change. False: it waits for the next stretch, as before */
function actNow(side,id){ const P=live.pb, D=P&&P.d; if(!P||P.frozen!=null&&!live.paused||!D||!Array.isArray(D.pl)||!live.args||typeof HL_SPORT.playAt!=="function"||live.h2h||live.toNow&&live.askPend)return false;
  const el=P.frozen!=null?P.frozen:mNow()-P.at, n=P.stop!=null?live.drives.length:live.drives.length-1; let k=0; while(k<D.pl.length&&HL_SPORT.playAt(live,D,k,P.ms)<=el)k++; if(k<1||n<0||k>=D.pl.length)return false;
  const x=[n,side,"act:"+id+"@"+k], no=()=>{ const i=live.pm.indexOf(x); if(i>=0)live.pm.splice(i,1); return false }; live.pm.push(x); let e=null, r=null, G=[], ri=0;
  try{ e=makeLiveGame(new RNG(liveSeed(live.step)),...live.args); e.plog=true; for(let g=0;g<4000;g++){ r=e.next(); if(r.done)break; if(r.ask){ if(ri<live.replay.length){ e.reply(live.replay[ri++]); continue } break } if(r.drive)G.push(r.drive) } }catch(err){ return no() }
  const Q=e&&r&&r.ask&&typeof e.partial==="function"?e.partial():null, K=v=>JSON.stringify(v); if(!Q||!Array.isArray(Q.pl)||G.length!==n||ri!==live.replay.length)return no();
  if(G.some((d,i)=>d.sh!==live.drives[i].sh||d.sa!==live.drives[i].sa)||Q.pl.length<k||Q.pl.some((q,i)=>K(q)!==K(D.pl[i])))return no();
  live.eng=e; live.drives.length=n; live.ri=live.replay.length; P.to=Q.pl.length; P.stop=HL_SPORT.playAt(live,D,P.to,P.ms); live.pbSeen={seg:Q.seg,n:P.to}; live.askPend={r:r,floorCall:true}; live.toNow=1; if(live.hold)live.hold.n=n;
  if(live.timer)clearTimeout(live.timer); live.timer=live.paused?null:setTimeout(liveTick,mWait(Math.max(0,P.at+P.stop-mNow())+hlLate()));
  S.planMid=S.planMid||{}; S.planMid[live.ckey]=live.pm.map(y=>y.slice()); save(); render(); return true }
function liveActsHTML(){ if(!liveActsOn())return ""; const side=live.userIsHome?"home":"away", A=live.eng.actsFor(side,!!live.pb); if(!A.length)return "";
  // grouped by a.grp (a line above the group's buttons); a.on: the one in force; a.left: how many are left
  const G=[]; A.forEach(a=>{ const g=G.find(x=>x.k===(a.grp||"")); if(g)g.a.push(a); else G.push({k:a.grp||"",a:[a]}) });
  const pendAny=id=>liveActPend(id)||(/:/.test(id)&&A.some(b=>b.id!==id&&b.grp&&b.grp===(A.find(c=>c.id===id)||{}).grp&&liveActPend(b.id)));
  return G.map(g=>`${g.k?`<div class="fnote" style="margin:6px 0 4px">${esc(g.k)}</div>`:""}<div class="wspeed" style="margin-top:6px">${g.a.map(a=>{ const pend=liveActPend(a.id), arm=planArmed("act:"+a.id), off=(a.left!=null&&!(a.left>0))||pend||a.on||pendAny(a.id);
    return `<button class="spbtn${arm?" armed":""}" id="ma-${a.id.replace(/[^a-z0-9]/gi,"-")}" data-midact="${esc(a.id)}"${a.on!=null?` aria-pressed="${!!a.on}"`:""}${off&&!a.on?" disabled":""}>${pend?esc(a.pend||"Called: at the next break"):(arm?"Tap again: ":"")+esc(a.l)+(a.left!=null&&!a.gone?` (${a.left} left)`:"")}</button>` }).join("")}</div>`).join("") }
function setSubMidGame(u){ if(!liveSubsOn()||liveSubsLeft()<=0)return; const side=live.userIsHome?"home":"away", n=live.drives.length;
  if((live.pm||[]).some(x=>x[0]===n&&x[1]===side&&x[2]==="sub:"+u))return;
  live.pm.push([n,side,"sub:"+u]);   // made as the next stretch starts (the engine's pm wrapper), so never twice
  S.planMid=S.planMid||{}; S.planMid[live.ckey]=live.pm.map(x=>x.slice()); save(); render() }
function liveSubsHTML(){ if(!liveSubsOn())return ""; const side=live.userIsHome?"home":"away", E=live.eng.S[side].E, left=liveSubsLeft();
  const legs=v=>{ const n=Math.round(v*100); return `<span class="lgs${n<60?" low":n<75?" mid":""}">${n}</span>` };
  return `<div class="fnote" style="margin:6px 0 4px">Changes: ${left?`${left} left`:"none left"}${left&&!live.eng.bench?.[side]?" (your assistant makes them at 60' and 70' unless you do)":""}. Legs now:</div>
    <div class="wspeed">${LIVE_UNITS.map(([u,l])=>`<button class="spbtn${planArmed("sub:"+u)?" armed":""}" id="ms-${u}" data-midsub="${u}"${left>0?"":" disabled"}>${planArmed("sub:"+u)?"Tap again: ":""}Fresh legs ${l} ${legs(E[+u])}</button>`).join("")}</div>` }
function setPlanMidGame(p){
  if(!live||live.done||!livePlanOk(p)||live.h2h)return; const side=live.userIsHome?"home":"away"; if(livePlanNow()===p)return;
  const n=live.drives.length; for(let i=live.pm.length-1;i>=0;i--)if(live.pm[i][0]===n&&live.pm[i][1]===side&&!isSubPm(live.pm[i]))live.pm.splice(i,1);
  live.pm.push([n,side,p]); setLivePlan(live.eng,side,p);
  if(typeof p==="string"&&p.indexOf("act:rot:")===0)S.rotPref=p.slice(8);   // round 120: remembered for your next game
  S.planMid=S.planMid||{}; S.planMid[live.ckey]=live.pm.map(x=>x.slice()); save(); render() }
/* the bar under the live game: your plan from here, and how much of the game to watch */
function livePlanBarHTML(){
  if(!live||live.done||typeof PLANS==="undefined")return "";
  const cur=livePlanNow(), HLM=[["goals",hlGoalsLabel()],["key","Key moments"],["all",hlAllLabel()],["full",hlFullLabel()],["off","Off"]];
  return `<div class="liveplan" style="margin:8px 16px 2px">${guideNote("live",GUIDE_LIVE)}${live.h2h?"":`<div class="fnote" style="margin-bottom:4px">Game plan from here${(live.pm||[]).some(x=>String(x[2]).indexOf("act:")!==0)?" (changed in this game)":""}</div>
    <div class="wspeed">${Object.keys(PLANS).concat(Object.keys(liveExtra())).map(k=>`<button class="spbtn${planArmed(k)?" armed":""}" id="mp-${k}" data-midplan="${k}" aria-pressed="${cur===k}">${planArmed(k)?"Tap again: ":""}${esc(livePlanLabel(k))}</button>`).join("")}</div>${liveSubsHTML()}${liveActsHTML()}`}
    ${typeof hlCan==="function"&&hlCan()?`<div class="fnote" style="margin:6px 0 4px">Highlights</div>
    <div class="wspeed">${HLM.filter(([v])=>v!=="full"||(typeof HL_SPORT!=="undefined"&&HL_SPORT.ambient)).map(([v,l])=>`<button class="spbtn" id="hl-${v}" data-hlm="${v}" aria-pressed="${hlMode()===v}">${l}</button>`).join("")}</div>${typeof shwMuch==="function"&&typeof m3Kind==="function"&&m3Kind()?`<div class="fnote" style="margin:8px 0 4px">Shows before, at the break and after</div><div class="wspeed">${[["","Whole show"],["short","Short"],["off","None"]].map(([v,l])=>`<button class="spbtn" data-shw="${v}" aria-pressed="${shwMuch()===v}">${l}</button>`).join("")}</div>`:""}`:""}</div>` }
function liveGap(){
  // a full match: the pitch keeps playing between the moments, so each stretch takes long enough to watch (round 68)
  if(typeof hlMode==="function"&&hlMode()==="full"&&typeof HL_SPORT!=="undefined"&&HL_SPORT.ambient&&typeof hlCan==="function"&&hlCan())return Math.round(Math.max(1200,(HL_SPORT.fullMs||4200)/Math.sqrt(speedMult())));   // round 99: each sport its own length (Ian: "Full match is not showing the full match")
  if(typeof liveGapFor==="function")return liveGapFor(live,speedMult());   // the sport paces it (soccer: by what happened)
  const n=DRIVES_PER_TEAM*2;
  // round 107: Slow is slow enough to study. A whole rewatch took 7.2s of rows over the speed (21s on Slow), where the
  // live game takes minutes (Instinct: on Slow the clock went from 16:15 to 8:00 in about six seconds, some eight times
  // the live Slow pace). Now 30s at Fast, about 70s at Normal and 110s on Slow; Very fast as quick as before.
  const m=speedMult(); return Math.max(120,Math.min(4000,Math.round((m>=2?7200/m:30000/Math.pow(m,1.2))/n)));
}
function answerLive(v){
  if(!live||live.done||!live.ask)return;    // a second click on a call already answered
  S.calls=S.calls||{};
  const k=live.ckey||callKey(live.step);
  S.calls[k]=(S.calls[k]||[]).concat([v]); S.liveAt=k;
  live.replay.push(v); live.ri=live.replay.length;
  if(MOM){ const o=(live.ask.dp.opts||[]).find(x=>x[0]===v); MOM.calls.push({h:String(live.ask.dp.h||""),l:o?String(o[1]):"",v:v,k:live.ask.dp.k}); }
  if(MOM||opnLive())live.momCall={n:live.drives.length,k:live.ask.dp.k};
  if(v==="rest"&&live.ask.dp&&live.ask.dp.k==="rest")live.restAt=(live.drives||[]).length;   // round 99: the clips put the backups on from here
  if(typeof m3PfAsk==="function")m3PfAsk(live.ask.dp,v);
  live.eng.reply(v);
  live.ask=null; sfx("tap");
  save(); liveTick();
}
let liveEndedAt=0;
/* round 107: a tap that began on the game screen and ends after the game has ended is not a tap on the screen that
   followed. Ending a game and drawing its result can take a second or more on a phone, and the tap's click comes after
   it, onto whatever now sits under the finger: Play, at the spot of Skip (Grokbot, baseball at 390px: one Skip in the
   eighth, and the next game's first pitch; its result card never showed). The 1.2s wait alone measured from the start
   of the ending, so a slow ending used it up. Keyboard and scripted clicks carry no press and are let through. */
let LAST_PD={at:0,id:""};
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("pointerdown",e=>{ const b=e.target&&e.target.closest?e.target.closest("button"):null; LAST_PD={at:Date.now(),id:b?b.id:""} },true);
function strayTap(e){ return !!(e&&e.detail>0&&LAST_PD.at&&LAST_PD.at<=liveEndedAt&&Date.now()>=liveEndedAt) }
/* the grading of your calls, a slice at a time (the replays: core 94, GRADE). gradeWarm starts it when the engine has finished, under the closing scenes; gradeSoon waits for what is left between the whistle and the
   result. Anything that asks for the next tick meanwhile (a tap, a key, a test walking the game) finishes it there and then */
/* a call is weighed the same way before it stops the game (27 December 2026: the second look held the page for 0.9 s in soccer): eight thousandths of a second at a time while the picture runs on. The replays are the same and so is the
   answer. Any other tick meanwhile (a tap, a key, a test) finishes the sum there and then */
function weighCan(){ return typeof performance!=="undefined"&&typeof document!=="undefined"&&!!(document.body&&document.body.appendChild)&&typeof MessageChannel!=="undefined" }
function weighSlice(W,ms){ const keep=GRADE.memo, u=GRADE.until; GRADE.memo=W.M; GRADE.did=0; GRADE.until=ms?performance.now()+ms:0; try{ return W.fn() }catch(e){ if(e===GRADE)return null; throw e }finally{ GRADE.memo=keep; GRADE.until=u } }
function weighPump(L,W){ if(live!==L||L.weigh!==W||L.done)return; L.timer=null; if(weighSlice(W,8))liveTick(); else L.timer=setTimeout(()=>weighPump(L,W),0) }
function gradeCan(L){ return !!(L&&!L.graded&&!L.h2h&&L.args&&(L.replay||[]).length&&typeof callImpact==="function"&&typeof performance!=="undefined"&&typeof document!=="undefined"&&document.body&&document.body.appendChild&&typeof MessageChannel!=="undefined") }
function gradeWarm(){ const L=live; if(!gradeCan(L)||L.gradeRun)return; L.gradeRun=1;
  const meHome=L.g.home===S.myTeam, seed=liveSeed(L.step), ans=yourAnswers(L.replay,(S.callAuto||{})[L.ckey||callKey(L.step)]), M=GRADE.memo=new Map(), ch=new MessageChannel(); let note=null;
  const off=()=>{ if(note&&note.parentNode)note.parentNode.removeChild(note); note=null; ch.port1.onmessage=null; ch.port1.close() };
  const go=()=>{ if(live!==L||GRADE.memo!==M||L.graded){ if(GRADE.memo===M)GRADE.memo=null; off(); return } GRADE.did=0; GRADE.until=performance.now()+(L.grading?16:4); let more=false; try{ if(typeof callVerdicts==="function")callVerdicts(L.args,seed,ans,meHome); callImpact(L.args,seed,ans,meHome) }catch(e){ if(e===GRADE)more=true } GRADE.until=0;
    if(more){ if(L.grading){ if(!note&&Date.now()-L.grading>250){ note=document.createElement("div"); note.className="gradenote"; note.setAttribute("role","status"); note.textContent=(LEAGUE.id==="epl"?"Full time":"That's the game")+". Your staff are going over your calls."; document.body.appendChild(note) } ch.port2.postMessage(0) } else setTimeout(go,12); return }
    off(); L.gradeDone=1; if(L.grading)liveTick() };
  ch.port1.onmessage=go; setTimeout(go,0) }
function gradeSoon(){ const L=live; if(!gradeCan(L))return false; if(L.timer){ clearTimeout(L.timer); L.timer=null } gradeWarm(); L.grading=Date.now(); if(L.gradeDone)liveTick(); return true }
function finishLive(){ liveEndedAt=Date.now(); try{ document.querySelectorAll(".goalflash").forEach(d=>d.remove()) }catch(e){}   // round 121 (Instinct: a GOAL banner over the post-game screen)
  if(view!=="team"&&view!=="scores")view="team";   // the result card lives on the team page: a game started from Dynasty ended there, with no card (Grokbot)
  if(live.finished)return;                  // once per game, however it's reached
  S.liveAt=null; opnEnd();
  // round 93: a game is recorded only once its engine has finished. Muse saw college basketball's season-end card at
  // 65-71 while the game was tied, and it then went to four overtimes (not reproduced in 155 live games); whatever
  // reaches here early, the rest is played out first (the remaining calls your assistant's, as Skip leaves them)
  if(!live.engDone){ if(live.tailQ){ while(live.tailQ.length)live.drives.push(live.tailQ.shift()); live.tailQ=null; live.tailShow=null }
    let guard=0; while(guard++<4000){ const r=live.eng.next(); if(r.done){ syncTail(r); break }
      if(r.ask){ const v=r.ask.opts[r.ask.opts.length-1][0]; live.eng.reply(v); S.calls=S.calls||{}; const k=live.ckey||callKey(live.step);
        S.callAuto=S.callAuto||{}; S.callAuto[k]=(S.callAuto[k]||[]).concat([(S.calls[k]||[]).length]); S.calls[k]=(S.calls[k]||[]).concat([v]); continue }
      if(r.drive)live.drives.push(r.drive) }
    live.engDone=true; live.done=true; if(typeof console!=="undefined")console.warn("finishLive before the final whistle: played out") }
  live.finished=true; if(typeof lvKeep==="function")lvKeep(live); if(typeof reelKeep==="function")reelKeep(live);   /* the best of what you saw, for the season's reel (core 94_reel) */
  const g=live.g;
  feelFinal(live);
  const meHome=(g.home===S.myTeam);
  const played={team:S.myTeam, other:(meHome?g.away:g.home),
              mine:(meHome?live.eng.h:live.eng.a),
              theirs:(meHome?live.eng.a:live.eng.h),
              drives:live.drives.map((d,di)=>{ const all44=ENGINE_V>=44&&typeof HL_SPORT!=="undefined"&&typeof HL_SPORT.recAll==="function"; if(!d||!(d.pl||d.pbShown||d._ev||all44))return d; const {pl,_pb,pbShown,_ev,...r}=d;
                // round 136 (football, engine 44): one ledger. Every drive keeps its plays, shown or not (the box credits them as
                // the live panel counted them), and the drives after you rested your starters say so (d.rs: your side)
                // the live drive reads the record's names (d.by, set when the season credits the copy), not the day's injuries after
                if(all44){ const pn=HL_SPORT.recAll(live,d); if(pn&&pn.length)r.pn=pn; if(live.restAt!=null&&di>=live.restAt)r.rs=meHome?"h":"a";
                  if(!d.by)try{ Object.defineProperty(d,"by",{get:()=>r.by,configurable:true,enumerable:false}) }catch(e){} return r }
                // round 101: the full match's possession log stays with the live game, not the save; a stretch it played
                // back keeps the men it showed scoring (roster slots), and the box score credits them
                if(pbShown&&typeof HL_SPORT!=="undefined"&&typeof HL_SPORT.namesOf==="function"){ try{ const pn=HL_SPORT.namesOf(live,d); if(pn&&pn.length)r.pn=pn }catch(e){} }
                if(pbShown&&typeof HL_SPORT!=="undefined"&&HL_SPORT.evPB&&typeof hlEvNames==="function"){ try{ const pn=hlEvNames(live,d); if(pn&&pn.length)r.pn=pn }catch(e){} }
                return r })};
  if(LEAGUE.tracksOT){played.ot=live.eng.ot||0; played.so=!!live.eng.so}
  if(live.eng.rest&&live.eng.rest[meHome?"home":"away"])played.rested=true;   // starters rested: fewer knocks this week (Season._resolve)
  if(typeof phAfter==="function"){ const z=phAfter(live.eng); if(z)played.hurt={t:z.side==="home"?g.home:g.away,i:z.i,n:z.n,w:z.w}; phEnd(live); phKeep(live) }
  if(g.cup)played.cup=true;
  // was each call the better percentage play? (sports that judge their calls:
  // the same game replayed from that moment with each answer, many times)
  if(typeof callVerdicts==="function"&&!live.h2h&&live.args){
    const AU=(S.callAuto||{})[live.ckey||callKey(live.step)]||[];
    const V=callVerdicts(live.args,liveSeed(live.step),yourAnswers(live.replay,AU),meHome);
    if(V.judged)played.judged=V.judged;
    if(V.close)played.close=V.close;               // the nearest thing to a graded call, for a quiet game's debrief
    if(V.closes&&V.closes.length)played.closes=V.closes;   // every call made that the replays couldn't separate: listed, not graded (Grokbot: 5 calls, 3 lines)
    if(V.length)live.eng.log=(live.eng.log||[]).concat(V.map(v=>Object.assign({side:meHome?"home":"away"},v))) }
  // what your calls did: the same game with the assistant's call, and its worth over many replays
  if(!live.h2h&&live.args&&(live.replay||[]).length&&typeof callImpact==="function"){
    const I=callImpact(live.args,liveSeed(live.step),yourAnswers(live.replay,(S.callAuto||{})[live.ckey||callKey(live.step)]),meHome);
    // where a graded call is the same call, its replays decide both lines: two samples of the same
    // question disagreed in words (Grokbot, three reports)
    I.forEach(c=>{ const v=(live.eng.log||[]).find(x=>x.k==="call"&&x.h===c.h&&x.rk&&x.rk[c.pk]!==undefined&&x.rk[c.dk]!==undefined);
      if(v){ c.worth=Math.round((v.rk[c.pk]-v.rk[c.dk])*10)/1000;
        // the headline judges the call as the bullets do, against the best option (Grokbot: "A strong call" above
        // "As good as any", "A good call" beside a cross)
        const ks=Object.keys(v.rk), top=Math.max(...ks.map(k=>v.rk[k])); c.q=v.rk[c.pk]-top; c.sp=top-Math.min(...ks.map(k=>v.rk[k])); if(v.best)c.qb=v.best }   // round 107: the best option's name, for what a lost call is measured against
      else if(played.closes&&played.closes.some(x=>x.h===c.h)){ c.q=0; c.sp=0 } });
    if(I.length){ played.impact=I;
      const C=careerCalls(true);   // round 71: one career count, kept, only ever added to
      const L=S.callLedger=S.callLedger||{}, Y=L[SEA.year]=L[SEA.year]||{n:0,worth:0};
      I.forEach(c=>{Y.n++; Y.worth=Math.round((Y.worth+c.worth)*1000)/1000; if(Number.isFinite(c.worth)){ C.n++; C.w=Math.round((C.w+c.worth)*1000)/1000 } });
      Object.keys(L).forEach(y=>{ if(+y<SEA.year-1)delete L[y] }) } }
  // your reads, and whether they were right (sports whose engines keep a log)
  if(live.eng.log){ const side=meHome?"home":"away", R=opnMine(live.eng.log).filter(x=>x.side===side);
    if(R.length){ played.reads=R.map(x=>{ const y=Object.assign({},x); delete y.side; return y });
      const T=S.readTally=S.readTally||{n:0,right:0,yr:{},v:110}, Y=T.yr[SEA.year]=T.yr[SEA.year]||{n:0,right:0,fair:0,v:110};
      if(!T.v)T.v=110;   // round 110: counted under the three outcomes from here
      // reads only: a call is priced in wins against your assistant (the ledger), not right or wrong (Instinct: "11 of 11
      // right (100%)" above a call that cost 6 games in 100). A read the screen couldn't show isn't counted.
      R.forEach(x=>{ if(!readGraded(x))return; T.n++; Y.n++; if(x.right){T.right++; Y.right++} else if(readFair(x)){T.fair=(T.fair||0)+1; Y.fair=(Y.fair||0)+1} });
      /* round 140: the prep call's own record, kept apart from the in-game reads. Round 139 measured this one call
         as the biggest decision of the night (following the report beats leaving it to your assistant by +1.4 in
         college basketball to +10.6 in baseball win-probability points a game, over 336 states in the seven), and
         nothing on screen said so. What the card shows before you choose is this: your own three records, not
         advice and not a number out of the engine. A split report (unclear) had no favourite to follow, so it is
         not counted either way. */
      { const PR=R.filter(x=>x.k==="prep"&&!x.unclear);
        if(PR.length){ const PT=T.prep=T.prep||{}, PY=PT[SEA.year]=PT[SEA.year]||{};
          const won=played.mine>played.theirs, drew=played.mine===played.theirs;
          PR.forEach(x=>{ const b=x.waited?"asst":x.followed?"fol":"own", o=PY[b]=PY[b]||{n:0,w:0,d:0};
            o.n++; if(won)o.w++; else if(drew)o.d++ });
          Object.keys(PT).forEach(y=>{ if(+y<SEA.year-1)delete PT[y] }) } } } }   // round 71: not a report left to the assistant
  // soccer: a drawn game, or who won a shoot-out (from your side: mine / theirs)
  if(LEAGUE.draws){played.draw=!!live.eng.draw;
    if(live.eng.pens)played.pens=((live.eng.pens==="home")===(live.g.home===S.myTeam))?"mine":"theirs"}
  if(MOM&&MOM.as){ asEnd(played); return }
  if(MOM){ momEnd(played); return }   /* The Moment ends here: no season for it to go into */
  SEA.forcedList=SEA.forcedList||[];
  SEA.forcedList.push(played);
  // keep it in the save: a reload must replay this result, not re-simulate
  S.played=S.played||{};
  const pk=callKey(live.step);
  S.played[pk]=(S.played[pk]||[]).concat([JSON.parse(JSON.stringify(played))]);
  if(!live.h2h&&typeof recordStory==="function")recordStory(played,g,live.step,meHome);   // the Film Room, the night's comeback (round 41)
  const step=live.step;
  live.result={hp:live.eng.h,ap:live.eng.a,
               mine:(g.home===S.myTeam?live.eng.h:live.eng.a)};
  // a second game of yours this step (a midweek cup tie): play it live too.
  // In a hot seat, a tie against a coach who comes later this turn waits for
  // them (they play it, both calling), as league meetings do
  if(SEA.phase==="week"&&SEA.gamesFor){
    const mine=SEA.gamesFor(S.myTeam,step), done=(S.played[pk]||[]).filter(p=>p.team===S.myTeam&&(!LEAGUE.splitCup||!!p.cup===!!SEA.half)).length;
    if(mine.length>done){ const nx=mine[done];
      if(isHotSeat()&&coachIndexOf(opponentOf(nx))>(S.turn||0))handoffNotes[opponentOf(nx)]={vs:S.myTeam, coach:S.career.name};
      else { live=null; save(); startLive(nx,step,done); return } }
  }
  // in a hot seat, hand over before the week is resolved
  if(isHotSeat() && (S.turn||0) < coachCount()-1){
    paneToResult();                               /* round 137: the second handover site, the one that hands on with a
                                                     game still to play. The other is in doAdvance. */
    stashCoach();
    live=null; plan=planDef()||planAuto();   /* round 151: the next game starts on your standing order */
    loadCoach((S.turn||0)+1);
    handoff=true; save(); render(); return;
  }
  resolveWeek(step);
}

/* A cup night (the second part of a split cup week) that none of the
   coaches' teams is in: play it straight away, nobody needs to press for it. */
function skipCupNight(){
  if(!LEAGUE.splitCup||!SEA.half||SEA.phase!=="week")return;
  const teams=isHotSeat()?S.coaches.map((c,i)=>i===(S.turn||0)?S.myTeam:c.myTeam):[S.myTeam];
  if(teams.some(t=>SEA.gamesFor(t,SEA.step).length))return;
  SEA.userTeam=S.myTeam; SEA.advance(); clinchAfter(); S.steps++;
}
/* Everyone has had their turn: play out the rest of the league. */
function resolveWeek(step){
  handoffNotes={};
  SEA.userTeam=S.myTeam;
  const wasCup=!!SEA.half, wasPost=SEA.phase!=="week", ph0=SEA.phase;
  const end=()=>weekDone(step,wasCup,wasPost,ph0);
  if(weekSlow(end))return;
  SEA.advance(); end();
}
/* 1 January 2027: after the whistle the page stood still while the rest of the week was played (2.7 s in college football, on the last picture of the show). The same games in the same order, one at a time with a picture
   between them; a tap, a key or a test that asks for the next tick finishes them there and then (liveTick) */
function weekSlow(end){ const L=live; if(!L||!L.finished||!weighCan())return false;
  const E=SEA, it=E.advSteps(), ch=new MessageChannel(), t0=Date.now(), cov=document.createElement("div"); let note=null, over=false; cov.style.cssText="position:fixed;inset:0;z-index:60"; document.body.appendChild(cov);   /* nothing is pressed while the week is half played */
  const off=()=>{ over=true; L.wk9=null; if(cov.parentNode)cov.parentNode.removeChild(cov); ch.port1.onmessage=null; ch.port1.close() };
  const go=all=>{ if(over)return; if(SEA!==E){ off(); return } if(live!==L||document.hidden)all=true; /* a tab nobody looks at is given a moment a second */ const u=performance.now()+12; let d=false; while(!(d=it.next().done)&&(all||performance.now()<u)); if(d){ off(); end(); return }
    if(!note&&Date.now()-t0>200){ note=document.createElement("div"); note.className="gradenote"; note.setAttribute("role","status"); note.textContent="The other results are coming in."; cov.appendChild(note) }
    setTimeout(()=>{ if(!over)ch.port2.postMessage(0) },0) };
  L.wk9=()=>go(true); ch.port1.onmessage=()=>go(false); go(false); return true }
function weekDone(step,wasCup,wasPost,ph0){
  clinchAfter();
  SEA.forcedList=[]; SEA.forced=null;
  S.steps++;
  skipCupNight();
  skipOffDaysNow();
  if(isHotSeat())plan=planDef()||planAuto();               // one coach: your gameplan stays as you set it
  if(wasPost&&LEAGUE.postAhead)LEAGUE.ui.afterAdvance(ph0);   /* March: the bracket follows a round you watched as it does one you simmed */
  paneToResult();
  flash={type:wasPost?"post":"week",step:step,cup:wasCup};     // a live playoff game gets its result card too
  // on a phone the result card is on the Team view: a game finished from Scores showed only the bracket (Instinct,
  // round 42: "a playoff win without an ending")
  if(!isWide())view="team";
  if(isHotSeat()){ stashCoach(); loadCoach(0) }
  save(); render();
}

/* Skip: the game runs on at once to your next call, which you still make (Grokbot: one tap of Skip jumped to
   the final score and your assistant took the calls, graded as yours). With no call left it's the final whistle. */
function skipLive(){
  if(!live||live.done||live.ask)return;
  if(live.timer){clearTimeout(live.timer);live.timer=null}
  live.kicked=true; live.ff=true; liveTick();
}
function endLive(){
  if(live&&live.wk9){ live.wk9(); return }
  if(live&&live.tailQ){ while(live.tailQ.length)live.drives.push(live.tailQ.shift()); live.tailQ=null; live.tailShow=null }   // (an overtime still being shown: all of it)
  const was=live;                              // finishing can start your next game (a cup tie): keep that one
  if(live&&live.timer)clearTimeout(live.timer);
  if(live&&!live.done){                        // skip: run the rest instantly
    live.skipped=true; live.done=true;
    let guard=0;
    while(guard++<400){
      const r=live.eng.next();
      if(r.done){ live.engDone=true; syncTail(r); break }
      // a skipped game's remaining calls take the neutral option (the last:
      // stay the course, play it straight), not the aggressive first one
      // your assistant's, and not graded as yours (Grokbot: a skipped read was graded on the card)
      if(r.ask){ const v=r.ask.opts[r.ask.opts.length-1][0]; live.eng.reply(v);
        S.calls=S.calls||{};const k=live.ckey||callKey(live.step);
        S.callAuto=S.callAuto||{}; S.callAuto[k]=(S.callAuto[k]||[]).concat([(S.calls[k]||[]).length]);
        S.calls[k]=(S.calls[k]||[]).concat([v]); continue }
      live.drives.push(r.drive);
    }
    finishLive();
  }
  if(live===was)live=null; render();
}
let wide=false;
function isWide(){try{return window.innerWidth>=1024}catch(e){return false}}
let U=null, SEA=null, view="team", flash=null;

const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const el=id=>document.getElementById(id);

function snap(u){return JSON.parse(JSON.stringify(u))}

/* promoting a backup. An injury belongs to the player, not the slot: if the
   starter is hurt, his injury goes to the bench with him and stops costing
   the team (his replacement is the starter now, and in the team's strength).
   Promotions saved before Nov 2026 (plain numbers) replay as they were played:
   the injury stayed on the slot (Muse: "promote the healthy backup and the
   roster shows him as OUT"). */
function swapDepth(sea,i,team){
  const cu=typeof cuV==="function"&&cuV(); if(i&&i.ev){ if(typeof evReplay==="function")evReplay(sea,i.ev,team||S.myTeam); return }   /* college basketball: which early-season tournament (88_events) */ if(i&&i.mv)return mvReplay(sea,i.mv,team||S.myTeam);   /* minors, waivers, loans (63_moves) */ if(cu&&i&&(i.cu||i.ck||i.cd))return cuReplay(sea,i,team||S.myTeam);   /* who steps in (60_callups) */
  swapDepth0(sea,i,team); if(cu&&sea.talent)(i&&i.tr?NAMES:[team||S.myTeam]).forEach(t=>cuRe(sea.talent,t)) }   /* what each absence costs, for the line-up as it is now */
function swapDepth0(sea,i,team){
  const tm=team||S.myTeam;   // round 84: whose move it is (a shared seat replays every coach's)
  if(i&&i.tr){ if(typeof tdApply==="function")tdApply(sea,i.tr); return }   // round 83: a trade, kept in its place among the day's moves
  // round 82: two roles traded (baseball's staff: a starter to the closer's job and back), kept like a promotion
  if(typeof i==="object"&&i.j!==undefined){ const R=sea.roster&&sea.roster[tm], a=i.i, b=i.j; if(!R||!R[a]||!R[b])return;
    /* round 172 (engine 63): stamp each man's OWN position before he moves. The codebase derives a position from
       the SLOT (p.p||POS[i%POS.length].p), which is sound only while a man sits in his own column, and every
       seating before this engine did (a promotion swaps i with i+POS.length and leaves i%POS.length alone). So
       this instant is the last one at which his slot still names him, and it must be stamped BEFORE the swap and
       before `before` is read, so both strength readings count the same men the same way. */
    if(typeof oopStamp==="function"){ oopStamp(R,a); oopStamp(R,b) }
    const before=rosterElo(R), t=R[a]; R[a]=R[b]; R[b]=t; sea.talent.base[tm]+=rosterElo(R)-before;
    (sea.talent.inj[tm]||[]).forEach(e=>{ if(e.idx===a)e.idx=b; else if(e.idx===b)e.idx=a }); return }
  const moveInj=typeof i==="object"; if(moveInj)i=i.i;
  const R=sea.roster&&sea.roster[tm];
  if(!R||!R[i]||!R[BK(i)])return;
  // by the change, not recomputed: the season's strength isn't rosterElo alone, so a swap and a swap back left it
  // somewhere else (Muse: a restored lineup read 83% then 66%; college football 33% then 28%, and stayed there)
  const before=rosterElo(R), t=R[i]; R[i]=R[BK(i)]; R[BK(i)]=t;
  sea.talent.base[tm]+=rosterElo(R)-before;
  if(moveInj)(sea.talent.inj[tm]||[]).forEach(e=>{
    if(e.idx===i){ e.idx=BK(i); e.m0=e.m; e.m=0 }
    else if(e.idx===BK(i)){ e.idx=i; if(e.m0!=null){ e.m=e.m0; delete e.m0 } } });
}

/* Featuring and ice time change how your games play from the moment you
   choose, so each change is kept with the step it was made at: a reload
   replays every game with the choice that was in force when it was played.
   (Only the latest was kept, and every simmed game replayed with it: records
   drifted between loads, 77-5 to 71-11; the title screen's summary, written
   at the last save, disagreed until the career was opened. Muse.) With no
   log for this season the choice hasn't changed since it began. */
function noteChoice(k,was,now){
  // logged in the offseason too, after the last game (so never applied to one): with no log for the
  // season, a reload replays it with today's choice from the first game, and featuring someone new
  // in the offseason rewrote last season (Grokbot: the final card went 54-28 to 53-29; measured in
  // four games, hockey by 13 wins)
  if(!SEA)return;
  // (called after the change: "was" is what held since the season began)
  if(!S.chLog||S.chLog.year!==SEA.year)S.chLog={year:SEA.year, ch:[],
    f0:k==="f"?(was===undefined?null:was):(S.featured===undefined?null:S.featured), d0:k==="d"?(was||null):(S.deploy||null),
      t0:k==="t"?(was||null):(S.tac||null)};   /* round 151: your tactical axes, kept the same way */
  S.chLog.ch.push({s:SEA.step, h:SEA.half?1:0, k:k, v:now===undefined?null:JSON.parse(JSON.stringify(now))});
}
/* round 110 (Grokbot: "Plans carry over silently, and PLAY can bypass the plan card": a game started on Work it inside
   without the card being seen): a plan kept from an earlier game, not chosen for this one, is asked about on the first
   tap of Play or Sim game ("Keep Take risks?"); the second plays it. Balanced, a plan picked today, a shared seat or a
   game with no card aren't asked. */
function planCarried(){ try{ if(isHotSeat()||!SEA||!PLANS[plan]||plan==="balanced"||S.off)return false;
  // only before a game you play: not on "Enter the offseason" (the season is done) or "Sim to your next game, or the
  // end" (a postseason round without you: the coordinator, after an eliminated pro basketball team's last game)
  if(SEA.phase==="done"||spectating())return false; const g=SEA.phase==="week"?cardGame(S.myTeam):null; if(SEA.phase==="week"&&!g)return false;
  const st=g?g.week:SEA.step; return !(S.planStep!=null&&S.planStep>=st)&&S.planOk!==SEA.year+":"+st }catch(e){ return false } }
// round 120 (testers in all seven: the "Keep ... Tap again" banner covered Play, expired, and stuck): no second tap. The
// Play button names the plan it starts on (round 100), and the card shows it; that is the check
function planConfirm(b,go){ return go() }
/* a confirm on the page itself: the first tap turns the button into the
   question, the second does it. Browser dialogs (confirm) can be blocked or
   dismissed without a word, and then the button just does nothing (Muse: "Make a
   change" never worked, and sim-ahead kept stopping on it). */
function tapTwice(b,ask,fn){
  if(b.dataset.armed==="1"){ delete b.dataset.armed; fn(); return }
  b.dataset.armed="1"; const was=b.innerHTML, lab=b.getAttribute&&b.getAttribute("aria-label"); b.innerHTML=ask; b.classList.add("armed");
  if(lab)b.setAttribute("aria-label",ask);           // a screen reader hears the question too
  // a destructive ask (erase, abandon, a trade) disarms itself after 12 s, as a safety; the gameplay asks that testers saw
  // expire (the plan's second tap, Keep the plan) no longer use this (round 120)
  setTimeout(()=>{ if(b.dataset.armed==="1"){ delete b.dataset.armed; b.innerHTML=was; b.classList.remove("armed"); if(lab)b.setAttribute("aria-label",lab) } },12000);   // round 113 (Grokbot: "reverts in about 5 seconds, which is too tight")
}
function fireCoord(side){
  if(!SEA.fireCoordinator(S.myTeam,side))return;
  S.fires=S.fires||{};
  const k=stepKey();
  S.fires[k]=S.fires[k]||[];
  S.fires[k].push(side);
  save(); render(); if(side.indexOf(":")<0&&rlV()&&typeof stfHire==="function"&&typeof document!=="undefined"&&document.body&&document.body.appendChild)stfHire(side);
}

function swapRoles(a,b){
  if(typeof memBench==="function")memBench();
  S.promos=S.promos||{}; const k=stepKey(); S.promos[k]=S.promos[k]||[]; S.promos[k].push({i:a,j:b});
  swapDepth(SEA,{i:a,j:b}); save(); render() }
// [team, promotions, firings] for each coach, in turn order (one coach: just yours)
/* where in the season a choice is kept: soccer plays a cup week in two goes on one step, the league match and the midweek tie, and a choice made between them (a man featured, a tactic, a man started) was replayed on a reload
   from before the first: a season came back 10-0 that had been played 7-0 (27 December 2026). Entries from before then stay where they were */
function stepKey(){ return SEA.half?SEA.step+"#1":SEA.step }
function coachMoves(){ if(!isHotSeat())return [[S.myTeam,S.promos,S.fires]];
  return S.coaches.map((c,j)=>j===(S.turn||0)?[S.myTeam,S.promos,S.fires]:[c.myTeam,c.promos,c.fires]) }
function promote(i){
  if(typeof memBench==="function")memBench();   /* who was starting before it (core 94_memory) */
  S.promos=S.promos||{};
  const k=stepKey();
  S.promos[k]=S.promos[k]||[];
  S.promos[k].push({i:i});
  swapDepth(SEA,{i:i});
  save(); render();
}

/* round 93: careers banked before this counted one game too many a season (Instinct, all seven: 177 games, Career 178);
   once per universe, each banked season gives its game back (players gone from the rosters keep their lines) */
function carFix(u){ if(!u||u.carFix)return; Object.keys(u.roster||{}).forEach(t=>(u.roster[t]||[]).forEach(p=>{ if(p&&p.car&&p.car.yrs)p.car.g=Math.max(0,(p.car.g||0)-p.car.yrs) })); u.carFix=1 }
function rebuild(){
  if(S&&S.myTeam&&typeof careerCalls==="function")careerCalls(true);   // round 71: the career count is fixed as the career opens, then only added to
  plan=(!S.coaches||S.coaches.length<2)&&S.planNow?S.planNow:"balanced";   // the gameplan you last chose
  carFix(S.uStart); U=snap(S.uStart);
  syncConf(U);
  atEngine(U.engV,()=>attrSync(U));   // round 87: a career from before attributes gets them now, from its players as they are (no draws)
  NAMES.forEach(t=>distinctStaff(U,t)); distinctLeague(U);   // saves from before names were kept distinct
  U.userTeam=S.myTeam;
  if(S.schedLock&&S.schedLock.year===U.year)U.schedLock=S.schedLock;
  SEA=new Season(U,S.seasonSeed);
  SEA.humans=isHotSeat()?S.coaches.map(c=>c.myTeam):[S.myTeam];   // round 85: clubs the computer's deadline deals leave alone
  mvInit(SEA,U);   /* the men below (63_moves) */
  if(SEA._lock&&!(S.schedLock&&S.schedLock.year===U.year)){ S.schedLock=SEA._lock; lockNew=true }   // kept from now on
  delete U.schedLock;
  SEA.userTeam=S.myTeam;
  SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;
  SEA.talkLog=S.talks||null;   // round 111: your answers to the people's questions, replayed where they were given (core 93_morale)
  // a save from before Nov 2026 past its first season can't tell this season's promotions and firings from last
  // season's: they're dropped (a lost one is redone in a tap; a stale one fired a coordinator for a whole season)
  if(S.choiceYear!==SEA.year){ if(S.choiceYear!==undefined||(S.history&&S.history.length)){ S.promos={}; S.fires={} } S.choiceYear=SEA.year }
  const CL=S.chLog&&S.chLog.year===SEA.year?S.chLog:null;   // the choices as they were made (noteChoice)
  if(CL){ SEA.featured=CL.f0; SEA.deploy=CL.d0; SEA.tac=CL.t0 }
  for(let n=0;n<S.steps;n++){
    const i=SEA.step, first=!SEA.half;          // the step being played (a cup week's two parts share one)
    if(CL)CL.ch.forEach(c=>{ if(c.s===i&&!c.h===first){ if(c.k==="f")SEA.featured=c.v; else if(c.k==="t")SEA.tac=c.v; else SEA.deploy=c.v } });
      /* round 151: the kinds are named now. The old `else` took everything that was not "f", so a tactical change
         would have been applied to the ice time and every game after it replayed on the wrong shares. */
    // round 84: every coach's promotions, trades and firings, in turn order (a shared seat dropped the other coach's
    // on a reload: measured, his strength came back 19 elo off in pro basketball)
    { const ck=stepKey(); coachMoves().forEach(([tm,P,F])=>{ if(P&&P[ck])P[ck].forEach(k=>swapDepth(SEA,k,tm)); if(F&&F[ck])F[ck].forEach(sd=>SEA.fireCoordinator(tm,sd)) }) }
    const ans=(S.calls&&S.calls[callKey(i,SEA.year)+(SEA.half?"#1":"")])||[]; let ai=0;
    const pl=S.played&&S.played[callKey(i,SEA.year)];
    // recorded answers replay a game only for old saves that kept no live
    // results; where results are kept, any other game of yours that step
    // (a cup tie simulated in a hot seat) was played without them
    SEA.decideHook=(ans.length&&!(pl&&pl.length))?(()=>ans[ai++]||"normal"):null;
    SEA.plan=planFor(i,SEA.half);
    SEA.forcedList=pl?JSON.parse(JSON.stringify(pl)):[];
    /* engine 60.95: an answer is given on the day it was given. It waited here for your own next game, so on the days between the league's middle was a hair off what it had been (measured by test/press.js: 0.04 on a reload in basketball) */
    if(pcOn()){ pcOpen(SEA); const T=SEA.ppl&&SEA.ppl.pend, a=T&&!T.done&&S.talks&&S.talks[T.y+":"+T.id]; if(a)applyTalk(SEA,T,a) }
    SEA.advance();
    SEA.forcedList=[]; SEA.forced=null;
  }
  if(typeof bsLobMark==="function")bsLobMark();   /* 60.985, baseball: the days still to come of a season already begun */
  // round 107: and the moves made on the day still to play (a man started, a trade, a coordinator fired before this
  // week's game): the loop replays each day's moves only before playing it, so these were lost on a reload and the depth
  // chart went back (measured: ten promotions before week 1, none there after a reload)
  { const i=stepKey(); coachMoves().forEach(([tm,P,F])=>{ if(P&&P[i])P[i].forEach(k=>swapDepth(SEA,k,tm)); if(F&&F[i])F[i].forEach(sd=>SEA.fireCoordinator(tm,sd)) }) }
  SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;   // and now, what's chosen now
  // round 111: a question already answered on the day still to play (the loop answers each when its step is played)
  if(pcOn()&&!S.mgr&&!isHotSeat())S.mgr=mgrNew();
  pcOpen(SEA);   // engine 60.95: the day before the season (core 93_press)
  if(SEA.ppl&&SEA.ppl.pend&&!SEA.ppl.pend.done){ const T=SEA.ppl.pend, a=S.talks&&S.talks[T.y+":"+T.id]; if(a)applyTalk(SEA,T,a) }
    /* round 151: the live game's plan comes from this module variable, and planFor is what knows the order of
       precedence: the choice you made for THIS step, else your standing order, else balanced. Before this the two
       disagreed, so a standing order was stored, shown as set, and then ignored at kickoff. */
    /* round 151: a career opens on its standing order unless a plan was already chosen for the step in hand. Read
       the record directly, never through planFor, which is the replay reader and has to stay a pure read. */
    plan=(S.plans&&S.plans[planKey(SEA.step,SEA.half)])||planDef()||planAuto();
    SEA.plan=plan;
  replayCarousel();
  auditTrophies();
  carryTrades();   // round 85: a reload after the season's end, the same
  if(LEAGUE.afterRebuild)LEAGUE.afterRebuild(U);   // a league's own step once the season is back (pro football: an open offseason's contracts)
}
// the season's trades into next season's rosters, once, as soon as the season is over (round 85: before, at the summer's
// commit only, so the offseason's screens showed the man you'd traded away on your re-sign list, and a re-sign choice
// kept by slot fell on the man who'd taken his place)
// round 87: training focus, by coach: {team: {group: attribute}} (yours, and every coach's in a shared seat)
function trainFocus(){ const o={}; if(isHotSeat())(S.coaches||[]).forEach((c,i)=>{ const T=i===(S.turn||0)?S.train:c.train; if(T)o[i===(S.turn||0)?S.myTeam:c.myTeam]=T });
  else if(S.train)o[S.myTeam]=S.train; return o }
function carryTrades(){ if(SEA&&SEA.phase==="done"&&typeof tdCarry==="function"){ tdCarry(U); if(typeof cuCarry==="function")cuCarry(U); mvCarry(U) } }
/* Opening the offseason runs the league's coaching carousel, and it changes the league itself:
   head coaches hired and fired, coordinators hired away, every coach's record. A reload rebuilt
   the league from the season's start without it, so a coordinator hired away was still on your
   staff (Grokbot) and the next season began from another league (measured: head coaches,
   coordinators, rankings and history all differed). Replayed here with the same dice and the
   same inputs, kept when it first ran (older saves work them out again). */
function replayCarousel(){
  if(!SEA||SEA.phase!=="done")return;
  const yr=SEA.year, my=S.myTeam; let users;
  if(isHotSeat()){ if(!(S.carousel&&S.carousel.year===yr))return; users=S.carousel.users }
  else{ if(!(S.off&&S.off.year===yr))return; users=S.off.act&&S.off.act.users }
  if(!users){
    if(isHotSeat()){ users={}; S.coaches.forEach((c,i)=>{ const cur=i===(S.turn||0), t=cur?my:c.myTeam, H=(cur?S.history:c.history)||[];
      users[t]=missedTwiceFor(t,H,(cur?S.expNow:c.expNow)||expectations(t)) }) }
    else users={[my]:missedTwice(my,S.expNow||expectations())};
  }
  const rng=new RNG((S.seasonSeed^(U.year*7919))>>>0);
  recordCoaches(U,SEA.rec,SEA.champion,SEA.confChampions(),SEA.year,SEA.drw);
  offseasonCoaching(U,rng,SEA.rec,SEA.elo,users);
}
/* trophies the record can check, checked against it: a save from before a fix keeps a trophy it
   never earned (Muse: Century, "win 100 games", shown at 60.95 career wins). Only ones the record
   decides outright: the rest were earned in a moment the save doesn't keep. */
function auditTrophies(){
  const C=S.career; if(!C||!C.ach||!SEA||!S.myTeam)return;
  if(C.ach.century&&careerNow(C).w<ACH_CENT())delete C.ach.century;   // (round 60: per league; an earned one from the old 100 goes too)
}

let replaceAsk=false;        // the title screen asking which career a new one replaces (all slots full)
let lockNew=false;           // a schedule lock made on this load, not yet saved (rebuild)
let saveOK=null;                     // did the last save land? null = not tried yet
/* Saves are coalesced: calls made in the same burst share one save, of the
   state as it stands when it runs (compressing a long career takes a
   moment). In a browser it runs after the screen has drawn. */
let savePending=null;
/* One career, two tabs (or windows): each save bumps a revision kept beside
   it, and a tab only saves over the revision it last read or wrote. A tab left
   open on an older state wiped newer progress without a word (measured:
   six games gone), which testers saw as careers "coming back" after an
   erase, title summaries a season behind, and a playoff series that changed
   on reload. Now the older tab stops saving and says so. */
let saveRev=null, staleTab=false, saveFail=false;
const REVKEY=n=>KEYFOR(n)+"-rev";
/* which of two copies of a save is further along (round 50; store.get asks when the database and localStorage
   disagree): revisions by number; careers by season, then by steps played. Anything unreadable: the database's. */
const savePos=v=>{ const d=JSON.parse(lzwUnpack(v)); if(!d||!d.myTeam)return null;
  return [(d.seasonNow&&d.seasonNow.year)||0, (d.history||[]).length, +d.steps||0] };
const pickMemo=new Map();
store.pick=function(dv,lv,k){
  if(/-rev/.test(k)||/^\d+$/.test(dv)&&/^\d+$/.test(lv))return (+lv||0)>(+dv||0)?1:0;
  const mk=k+"|"+dv.length+"|"+lv.length; if(pickMemo.has(mk))return pickMemo.get(mk);
  let w=0; try{ const a=savePos(dv), b=savePos(lv); if(a&&b){ for(let i=0;i<3;i++){ if(b[i]!==a[i]){ w=b[i]>a[i]?1:0; break } } } }catch(e){ w=0 }
  pickMemo.set(mk,w); return w };
async function readRev(n){ try{ const r=await store.get(REVKEY(n)); return r?(+r.value||0):0 }catch(e){ return null } }
async function claimSlot(n){ saveRev=await readRev(n); staleTab=false }
async function bumpRev(n){ const v=(await readRev(n))+1; try{ await store.set(REVKEY(n),String(v)) }catch(e){} return v }
/* a save that didn't land is said at once, not only on the way out: the browser's storage for these six games is
   full (every career, every game, one allowance) or blocked */
/* a live game's label: once it's over, the series state it carried (where the series stood before the game) goes
   (round 56: "SERIES TIED 1-1" above "Series 2-1: you lead" on the final card: Muse) */
function liveLabel(g){ const l=g&&g.label||""; return live&&live.done?l.split(" \u00b7 ")[0]:l }
/* the offseason's season (round 56: baseball's is the winter, "the start of summer" read wrong: Instinct) */
/* what a margin means in this sport (round 60: the words were football's, 3 points close, 21 a rout, 28 never in doubt,
   38 the week's blowout; a hockey or soccer side "lost a heartbreaker" by three, and nothing was ever routed) */
/* how long a run must be to be news (round 60: three straight losses was a slide and four a story in a 12-game season,
   and in 162 games that's most weeks): two more over 50+ games a season, one more over 20+ */
function gamesPerTeam(){ try{ return SEA.sched.length*2/NAMES.length }catch(e){ return 12 } }
function RUN(n){ const G=gamesPerTeam(); return n+(G>50?2:G>20?1:0) }
function MG(k){ const D={close:3,rout:21,crush:28,blow:38}; const M=(typeof SPORT!=="undefined"&&SPORT.margins)||{}; return M[k]!==undefined?M[k]:D[k] }
function OFFW(){ return (LEAGUE.text&&LEAGUE.text.offWord)||"summer" }
/* a regular-season series (round 57, baseball): "Game 2 of 3 · you took the first", from the games already played in it */
function serLine(ng,my){
  const done=SEA.sched.filter(x=>x.ser===ng.ser&&x.week<ngWeek(ng)), res=[];
  done.forEach(x=>{ const W=SEA.weeks[x.week]; const g=W&&(W.games||[]).find(y=>y.home===x.home&&y.away===x.away); if(g&&g.winner)res.push(g.winner===my) });
  const w=res.filter(Boolean).length, l=res.length-w, where=ng.home===my?"at home":"on the road";
  const so=!res.length?"the series opens":w===l?`series level ${w}-${l}`:w>l?`you lead ${w}-${l}`:`you trail ${l}-${w}`;
  return `Game ${ng.sg} of ${ng.sn} ${where} &middot; ${so}`;
}
function ngWeek(ng){ return ng.week!==undefined?ng.week:SEA.step }
/* the postseason's last round (round 56: "beaten in the final" asked whether the team that beat you went on to win it all, so a
   Division Series loss to the eventual champion read as a final: Instinct) */
/* round 137 (Instinct: a conference-final defeat read "Season over: out of the playoffs, 2-4 in the series"): a team
   that went out in the conference final was in the playoffs, and deep in them. The round is in the game's own title
   ("East \u00b7 Conference Final, game 3"), which every series sport writes the same way, so the line names where the
   season ended without each league having to declare it twice. */
function seriesRoundName(g){ const t=String((g&&g.title)||""); if(!t)return null;
  const s=t.replace(/^[^\u00b7]*\u00b7\s*/,"").replace(/,\s*game\s*\d+\s*$/i,"").trim();
  return s&&s.length<40?s:null }
function finalRound(){ const P=LEAGUE.post&&LEAGUE.post.phases; return P&&P.length?String(P[P.length-1]).replace(/g\d+$/,""):null }
/* what the browser said when it refused (round 56): the error's name, and the storage in use against the allowance */
function saveWhy(){ const F=store.lastFail; if(!F)return " (the disk may be nearly full)";
  const mb=b=>b>=1e9?(b/1e9).toFixed(1)+" GB":Math.round(b/1e6)+" MB";
  return ` (it said: ${esc(F.why)}${F.quota?`; storage in use: ${mb(F.used||0)} of ${mb(F.quota)}`:""})` }
function saveFailHTML(){ return saveFail&&!staleTab?`<div class="staletab" id="savefail" role="alert"><b>This career isn't saving.</b> ${store.kind()==="none"?"This browser is blocking storage (private browsing often does). Download a backup now so nothing is lost.":store.kind()==="database"?`This browser refused the save${saveWhy()}. Download a backup now so nothing is lost, and tell us what it said.`:"This browser's older storage for these games is full: every career in all six games shares one allowance. Download a backup now so nothing is lost, then erase a career you don't need from the title screen."}
  <button class="skip small" id="savefailbk">Download a backup</button></div>`:"" }
/* once a season, as it's banked: a career lives only in this browser; a file keeps it safe (Muse: "nothing ever
   points at" the backup) */
function backupNagHTML(){ if(!S||!S.myTeam||S.h2h||S.backedUp===SEA.year||(S.history||[]).length<1)return "";
  return `<div class="bknag"><b>Season banked.</b> Your career lives in this browser's storage, which can be cleared or fill up. A backup file keeps it safe.
    <span class="bkbtns"><button class="skip small" id="offbk">Download a backup</button><button class="skip small" id="offbkno">Not now</button></span></div>` }
function staleTabHTML(){ return newerHTML()+saveFailHTML()+(staleTab?`<div class="staletab" id="staletab" role="alert">This career was changed in another tab or window, so this one has stopped saving.
  <button class="skip small" id="stalego">Reload to pick up where it is now</button></div>`:"") }
function save(){
  if(MOM){ if(!MOM.as)momKeep(); return Promise.resolve(false) }   /* The Moment is no career: nothing of it goes near a slot. Its own go is kept (98_moment) */
  if(typeof asNote==="function")asNote(); if(typeof memSync==="function")memSync(); if(typeof rivSync==="function")rivSync();   /* (and the other clubs' coaches, 94_rivals) */   /* what your players will remember of the games since the last save (core 94_memory) */
  if(savePending)return savePending;
  savePending=(async()=>{
    if(typeof requestAnimationFrame==="function")
      await new Promise(r=>{ requestAnimationFrame(()=>setTimeout(r,0)); setTimeout(r,400) });   /* round 174: a covered tab draws no picture, and saved nothing until it was looked at again */
    else await Promise.resolve();
    savePending=null;
    // no career open, nothing to save. The title screen's "How to play" called save() on Skip, and
    // with no career it wrote an empty one over slot 1 (slot's default): the slot-1 wipes, found by
    // Grokbot in the code and reproduced in four games. Never again from anywhere.
    if(!S||!S.myTeam)return false;
    if(staleTab)return false;
    if(saveRev!==null&&S.myTeam){ const cur=await readRev(slot);
      if(cur!==null&&cur!==saveRev){ staleTab=true; render(); return false } }
    S.league=LEAGUE.id;                                   // every save says which game it's from
    if(SEA&&S.myTeam&&SEA.rec&&SEA.rec[S.myTeam])S.seasonNow={year:SEA.year,rec:recStr(S.myTeam),played:SEA.rec[S.myTeam][0]+SEA.rec[S.myTeam][1]+((SEA.drw&&SEA.drw[S.myTeam])||0),done:SEA.phase==="done",
      w:SEA.rec[S.myTeam][0],l:SEA.rec[S.myTeam][1],d:(SEA.drw&&SEA.drw[S.myTeam])||0,banked:!!(S.off&&S.off.year===SEA.year),champ:SEA.phase==="done"&&SEA.champion===S.myTeam};
  try{saveOK=!!(await store.set(KEYFOR(slot),lzwPack(saveText(S))))}catch(e){saveOK=false}
    if(saveOK&&S.myTeam)saveRev=await bumpRev(slot);
    if(saveFail!==!saveOK){ saveFail=!saveOK; render() }
    return saveOK;
  })();
  return savePending;
}
/* The active coach's stash in S.coaches holds a copy of S.history (and it
   is S.history that's current): saved as a marker, not a second copy, and
   restored on load. A 30-season basketball save was 9.2 MB, a third of it
   this duplicate. */
function saveText(S){
  if(!S.coaches||!S.coaches.length)return JSON.stringify(S);
  const t=S.turn||0, cs=S.coaches.map((c,i)=>i===t&&c&&c.history?Object.assign({},c,{history:"@S.history"}):c);
  return JSON.stringify(Object.assign({},S,{coaches:cs}));
}
function unsaveDup(d){
  (d.coaches||[]).forEach(c=>{ if(c&&c.history==="@S.history")c.history=d.history });
  return d;
}
/* which game a save belongs to: new saves say; older ones are told apart by
   their players (pro players have contracts; basketball players play PG-C) */
/* round 107: the summer plan's hire is the candidate rated best of those shown, not the first listed (Instinct: the plan
   had picked a man marked "in over his head", and the season began at -37 with a prompt to fire him). By the grade the
   screen shows; level grades, the first. Nothing is drawn. */
const STAFF_GRADE_RANK=["in over his head","unproven","solid","highly regarded","one of the best"];
function staffDefault(L){ if(!L||!L.length||typeof ENGINE_V!=="undefined"&&ENGINE_V<21)return null;
  const rk=c=>{ const g=String(c.grade||""); for(let i=STAFF_GRADE_RANK.length-1;i>=0;i--)if(g.indexOf(STAFF_GRADE_RANK[i])===0)return i; return 1 };
  let b=0; L.forEach((c,i)=>{ if(rk(c)>rk(L[b]))b=i }); return b }
function saveLeague(d){
  if(!d)return null;
  if(d.league)return d.league;
  const R=d.uStart&&d.uStart.roster; if(!R)return "cfb";
  for(const t in R){const ps=(R[t]||[]).filter(x=>x).map(x=>x.p), p=(R[t]||[]).find(x=>x); if(!p)continue;
    if(ps.indexOf("GK")>=0||ps.indexOf("ST")>=0)return "epl";     // soccer: goalkeepers and strikers
    if(ps.indexOf("G")>=0||ps.indexOf("LW")>=0)return "nhl";      // hockey: wingers and goalies (it has a C too)
    if(ps.indexOf("SS")>=0||ps.indexOf("SP")>=0)return "mlb";     // baseball: shortstops and starting pitchers (it has a C too)
    const hoops=["PG","SG","SF","PF","C"].indexOf(p.p)>=0;      // basketball positions first:
    if(hoops)return p.k?"nba":"ncaab";                            // pro basketball has contracts too
    return p.k?"nfl":"cfb"}
  return "cfb";
}
/* Move other games' saves out of the old shared slots into their own game's
   slots (first free one), once, whichever game is opened first. A save is
   removed from the old slot only after its copy has been written. */
let slotsMoved=false;
async function moveForeignSaves(){
  if(slotsMoved)return; slotsMoved=true;
  for(let n=1;n<=NSLOTS;n++){
    try{
      const r=await store.get(LEGACY_KEY+"-slot"+n); if(!r)continue;
      const lg=saveLeague(JSON.parse(lzwUnpack(r.value)));
      if(!lg||lg==="cfb"||!SAVE_KEYS[lg])continue;
      let dest=null;
      for(const m of [n].concat([1,2,3].filter(x=>x!==n))){
        if(!(await store.get(SAVE_KEYS[lg]+"-slot"+m))){dest=m;break}
      }
      if(!dest)continue;                              // nowhere to put it: leave it where it is
      const ok=await store.set(SAVE_KEYS[lg]+"-slot"+dest,r.value);
      const back=ok&&await store.get(SAVE_KEYS[lg]+"-slot"+dest);
      if(back&&back.value===r.value)await store.delete(LEGACY_KEY+"-slot"+n);
    }catch(e){}
  }
}
/* saves from before a finished game was recorded only once: drop the extra
   copies, and count the tally again from the games that are left */
/* a read that counts in the tallies: not a split report, not a call, not one left to the assistant, not a followed report,
   not a surprise after following the screen (round 93: one rule for the season's tally, the month's and the repair; the
   month's counted reads the season's didn't, so hockey's months didn't add up to its season) */
/* round 110: every read you make counts, in one of three outcomes (Muse: the tally left out reads the text called wrong;
   Instinct: "Right read: they surprised you" reads as right and wrong at once). Right; fair (you went with the evidence,
   the report's favourite or what tonight's numbers showed, and the night went the other way); wrong. A read left to
   your assistant or one the screen couldn't show isn't yours to count. */
function readFair(x){ return !!x&&!x.right&&!x.unclear&&((x.k==="prep"&&x.followed)||((x.k==="read"||x.k==="goalie")&&x.fe)) }
function readGraded(x){ return !(x.unclear||x.k==="call"||x.waited) }
/* the rule before round 110, for the tallies kept under it (a duplicate's reads come back out as they went in) */
function readGradedOld(x){ return !(x.unclear||x.k==="call"||x.waited||(x.k==="prep"&&x.followed)||(x.k==="read"&&x.fe&&!x.right)) }
function repairPlayed(d){
  if(!d||!d.played)return d;
  const T=d.readTally;
  Object.keys(d.played).forEach(k=>{ const seen=new Set(), yr=k.split(":")[0];
    d.played[k]=d.played[k].filter(p=>{ const id=p.team+"|"+p.other+"|"+!!p.cup+"|"+p.mine+"-"+p.theirs;
      if(!seen.has(id)){seen.add(id); return true}
      // a copy: take its reads back out of the tally they inflated
      if(T)(p.reads||[]).forEach(x=>{ if(!(T.v>=110?readGraded(x):readGradedOld(x)))return; if(T.v>=110&&readFair(x)){ T.fair=Math.max(0,(T.fair||0)-1); const Y0=T.yr&&T.yr[yr]; if(Y0)Y0.fair=Math.max(0,(Y0.fair||0)-1) } T.n--; if(x.right)T.right--; const Y=T.yr&&T.yr[yr]; if(Y){Y.n--; if(x.right)Y.right--} });
      return false }) });
  if(T){ T.n=Math.max(0,T.n); T.right=Math.max(0,Math.min(T.right,T.n)) }
  return d;
}
/* null only when the slot is truly empty. A save that's there but won't open
   (damaged, or another game's) comes back as {broken} and is never shown as
   "Empty": an empty-looking slot invites a new career, which writes over it
   (Muse: two careers gone from slots that read Empty). */
async function loadSlot(n){
  await moveForeignSaves();
  let r=null; try{ r=await store.get(KEYFOR(n)) }catch(e){ return {broken:"storage"} }
  if(!r||!r.value)return null;
  try{ const d=unsaveDup(JSON.parse(lzwUnpack(r.value)));
    if(saveLeague(d)!==LEAGUE.id)return {broken:"another game's career"};   // never open another game's save
    return repairPlayed(migrateSave(d)) }catch(e){ return {broken:"damaged",err:String(e&&e.message||e)} }
}
/* One copy per game of the career you last opened, taken as it's opened: if
   its slot is ever found empty or unreadable, the title screen offers it back. */
const BAKKEY=()=>KEYBASE+"-lastopened";
async function keepCopy(n){ try{ const r=await store.get(KEYFOR(n)); if(r&&r.value)await store.set(BAKKEY(),JSON.stringify({n:n,at:Date.now(),v:r.value})) }catch(e){} }
async function readCopy(){ try{ const r=await store.get(BAKKEY()); if(!r)return null; const c=JSON.parse(r.value);
  const d=unsaveDup(JSON.parse(lzwUnpack(c.v))); return d&&d.myTeam?{n:c.n,at:c.at,v:c.v,team:d.myTeam,coach:(d.career&&d.career.name)||"",seasons:(d.history||[]).length}:null }catch(e){ return null } }
/* backups: a career saved as a file you keep, and opened again from it. A
   browser's storage can be cleared; a file on your computer or phone can't. */
function downloadBackup(){
  try{
    const text=lzwPack(saveText(Object.assign({},S,{league:LEAGUE.id}))), blob=new Blob([text],{type:"text/plain"});
    const a=document.createElement("a"), yr=(SEA&&SEA.year)||"";
    a.href=URL.createObjectURL(blob); a.download=`${LEAGUE.id}-${(S.myTeam||"career").replace(/[^A-Za-z0-9]+/g,"-")}-${yr}.coach`;
    document.body.appendChild(a); a.click(); setTimeout(()=>{try{URL.revokeObjectURL(a.href); a.remove()}catch(e){}},500);
    return true }catch(e){ return false }
}
/* round 107: a backup straight from a slot on the title screen (Muse, Nov 23: back on the title screen with a college
   football career and no export in sight; the only one was under "?" inside the career) */
async function downloadSlot(n){
  try{ const r=await store.get(KEYFOR(n)); if(!r||!r.value)return false;
    const d=unsaveDup(JSON.parse(lzwUnpack(r.value))); if(!d||!d.myTeam)return false; d.league=saveLeague(d);
    const text=lzwPack(saveText(d)), blob=new Blob([text],{type:"text/plain"});
    const a=document.createElement("a"), yr=(d.seasonNow&&d.seasonNow.year)||(d.uStart&&d.uStart.year)||"";
    a.href=URL.createObjectURL(blob); a.download=`${LEAGUE.id}-${String(d.myTeam).replace(/[^A-Za-z0-9]+/g,"-")}-${yr}.coach`;
    document.body.appendChild(a); a.click(); setTimeout(()=>{try{URL.revokeObjectURL(a.href); a.remove()}catch(e){}},500);
    return true }catch(e){ return false }
}
/* a backup file's text to a career, or null if it isn't one of this game's */
function readBackup(text){
  try{ const d=unsaveDup(JSON.parse(lzwUnpack(String(text).trim())));
    if(!d||!d.myTeam||saveLeague(d)!==LEAGUE.id)return null; return repairPlayed(migrateSave(d)) }catch(e){ return null }
}
async function restoreBackup(file,into){
  const text=await file.text(), d=readBackup(text);
  if(!d){ alert("That file isn't a backup from this game."); return false }
  slot=into; saveRev=null; staleTab=false; S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); await save(); render(); return true;
}
async function allSlots(){
  const out=[];
  for(let n=1;n<=NSLOTS;n++){
    const d=await loadSlot(n);
    if(d&&d.broken){ out.push({n:n,broken:d.broken}); continue }
    // in the offseason the finished season is already in the career: take it out of "earlier seasons"
    // (it read "69-13 · 2 earlier seasons (183-63)" for 114-50: Muse)
    const N=d&&d.seasonNow, bk=N&&N.banked&&N.w!==undefined, C=d&&d.career&&(bk?{w:d.career.w-N.w,l:d.career.l-N.l,d:(d.career.d||0)-(N.d||0)}:d.career);
    out.push(d&&d.myTeam?{n:n,team:d.myTeam,year:(d.uStart&&d.uStart.year)||2026,
      coach:(d.career&&d.career.name)||"",seasons:(d.history||[]).length,
      rec:C?(LEAGUE.draws?`${C.w}-${C.d||0}-${C.l}`:C.w+"-"+C.l):"",
      // a title just won counts before the offseason banks it (round 50: "1x champion" after the second title: Muse)
      titles:(d.career?d.career.titles:0)+(N&&N.done&&N.champ&&!N.banked?1:0),
      now:d.seasonNow&&d.seasonNow.played?d.seasonNow:null}:{n:n,empty:true});
  }
  // the copy of the last career opened, offered back when its slot is empty or unreadable
  const c=await readCopy(), at=c&&out.find(x=>x.n===c.n);
  if(c&&at&&(at.empty||at.broken))at.copy={team:c.team,coach:c.coach,seasons:c.seasons,at:c.at};
  return out;
}

const COACH_FIRST=["Ray","Mack","Dale","Kent","Lane","Deion","Marcus","Hugh","Bronco",
"Kalani","Sonny","Jesse","Willie","Herm","Brent","Curt","Vic","Sherman","Fran","Bo"];
function newDynasty(team,seed,coachName,roster){
  /* the lists of names as they were until this engine: The Moment's games were found with them, and some things come off a name. Football's list of men's names had a woman's in it;
     and the coaches' surnames were those of real coaches, so "Kirk Ferentz" was hitting coach at Boston (1 January 2027) */
  if(!(NEW_ENG&&NEW_ENG<60.9995))return newDynasty1(team,seed,coachName,roster);
  const A=OLD_NAMES.filter(x=>x[0]), put=(A,f,t)=>A.forEach(x=>{ const i=x[0].indexOf(x[f]); if(i>=0)x[0][i]=x[t] });
  put(A,2,1); try{ return newDynasty1(team,seed,coachName,roster) }finally{ put(A,1,2) } }
const OLD_NAMES=[[SPORT.id==="football"&&typeof PNAMES_F!=="undefined"?PNAMES_F:null,"Leilani","Keanu"]].concat(
  [["Petrino","Petrakis"],["Kiffin","Kirwan"],["Ferentz","Ferrante"],["Pelini","Pellerin"],["Cristobal","Corrales"],["Satterfield","Satterlee"],["Stallings","Stanfill"],["Bowden","Bowers"]].map(x=>[LAST].concat(x)),
  [["Dabo","Dale"],["Kirby","Kent"],["Jimbo","Jesse"],["Sherrone","Sherman"]].map(x=>[COACH_FIRST].concat(x)));
function newDynasty1(team,seed,coachName,roster){
  const rng0=new RNG(seed^0x5f3a);
  const people = (roster&&roster.length) ? roster
    : [{team:team, name:coachName||(rng0.pick(COACH_FIRST)+" "+rng0.pick(LAST))}];
  const mk=(p)=>({
    myTeam:p.team,
    career:{name:p.name||(rng0.pick(COACH_FIRST)+" "+rng0.pick(LAST)),
            rep:0,w:0,l:0,titles:0,confs:0,fired:0,
            stops:[{team:p.team,from:2026,w:0,l:0,titles:0}]},
    plans:{}, calls:{}, promos:{}, fires:{}, featured:null, history:[], expNow:null
  });
  S={seed:seed,uStart:null,seasonSeed:0,steps:0,origProgram:null,
     coaches:people.map(mk), turn:0, guide:!(roster&&roster.length>1)&&!GUIDE_SEEN.__off};   // the coach's notes, for a new career (not a hot seat)
  COACH_FIELDS.forEach(k=>{S[k]=S.coaches[0][k]});
  /* built on the career's own engine: ENGINE_V still held the last career's, or 1 in a page just opened, so one club and one seed gave two different careers
     (27 December 2026: baseball's relievers under other names) */
  if(ENGINE_NOW>=60)COACH_ID=1; const u=ENGINE_NOW>=60?atEngine(NEW_ENG||ENGINE_NOW,()=>newUniverse(seed)):newUniverse(seed); syncConf(u);
  S.coaches.forEach(c=>{ if(c.career&&c.career.stops[0])c.career.stops[0].from=u.year;
    u.coach[c.myTeam]={id:0,n:c.career.name,q:0,t:0,hired:true,you:true,
                       w:0,l:0,titles:0,confs:0,fired:0,stops:[]};
  });
  NAT_ENG=u.engV; distinctLeague(u); distinctNewcomers(u,new Set()); NAT_ENG=0;   // college: one first name and one surname a roster (core 21_names); round 115: names by origin on the career's engine
  u.schedV=4;                                            // a schedule drawn the same way every time (schedOrder); 3: round 71's spreads; 4: round 79, no back-to-back sets (baseball)
  u.engV=NEW_ENG||ENGINE_NOW;                                     // round 71: new careers on the current engine
  if(typeof sportAdopt==="function")sportAdopt(u);
  atEngine(u.engV,()=>attrSync(u));                      // round 87: every player's attributes (core 93_attrs); round 130: on the career's engine (soccer's engine 43 carries its own set)
  S.uStart=snap(u); S.origProgram=snap(u.program);
  S.seasonSeed=(seed*2654435761)>>>0 % 2147483647;
  rebuild(); S.expNow=expectations(); pcAim(); skipOffDaysNow(); if(OPN_NEXT)S.open={at:OPN_NEXT.at,step:SEA.step,y:SEA.year}; save(); view="team"; if(!OPN_NEXT)render();
  if(!MOM&&!OPN_TRY)tally("career");
}

/* ============ advance ============ */
/* a team's record as text: W-L, or the league's own (hockey: W-L-OTL) */
/* the season's unit in words: a week in college and pro football; a night (and
   game days) in the long pro seasons */
function WK(){ return LEAGUE.text.week||"week" }
/* "for the season" only when it is: the rest of the regular season (14 was a football season's weeks, and in basketball
   "out for the season" sat beside "out 10 more game days" on one screen: Muse, round 50) */
/* round 137: once the regular season is over there is no season left to be out for, and left below is pinned at 1,
   so this answered yes to every absence: a man out one game in the playoffs read "out for the season". */
function injSeason(w){ if(SEA&&LEAGUE.weeks&&SEA.step>=LEAGUE.weeks)return false;
  const left=(SEA&&LEAGUE.weeks)?Math.max(1,LEAGUE.weeks-SEA.step):14; return w>=Math.min(left,LEAGUE.weeks||14) }
/* an injury's length on a badge, short (Ian: "Out 10w" in basketball). Round 137: this printed raw steps with the
   word "games" on it in the three daily leagues, which is the round 50 complaint in two characters less: "OUT 45
   games" on a man who misses 37 of them. It counts the club's games now, like every other site, and falls back to
   days, which a step in a daily league is. FIVE screens draw this badge and all five pass the club now: the starter
   and backup rows here, the team page (core 93_teampage), baseball's pitching staff card (baseball 75_screens) and
   hockey's rest of the squad (leagues/nhl 97_deepviews). The last two were passing no club at all, so the staff
   card printed "OUT 31d" where the roster screen beside it said 28 games. Hockey's deep rows cannot show it at all
   (pickInjuredPos only ever picks a starter, and only soccer and pro football go deeper: 1,367 absence-days over
   200 hockey steps, every one a starter), so that one is consistency and not a fault anyone could see. The first
   three went in grep-verified and a run found the fourth at once, which is the whole argument for drawing the badge
   in a test (test/injury-games.js, group screen). */
/* round 143 (Muse, "one source of truth"): where injSeason says a man's season is over, the badge says so too.
   It used to print a count while the injury report and the sim summary beside it, both of which have run through
   injSeason since round 137, said "out for the season": measured on the 9 December build, 45 men carried both at
   once (`tools/measure/inj-badge.js`), worst a soccer man reading "OUT 54w" on a season 38 matches long. The rule
   lives here, so all five screens that draw this badge agree without being changed. */
function outFor(n,team){ if(typeof injSeason==="function"&&injSeason(n))return "season";
  const g=outGamesIn(n,team);
  if(g!=null)return `${g} ${g===1?"game":"games"}`;
  return LEAGUE.daily?`${n}d`:`${n}w` }
function stepWord(n){ const w=LEAGUE.text.stepWord||(LEAGUE.text.week?"game day":"week"); return n===1?w:w+(/h$/.test(w)?"es":"s") }   // round 117: soccer's "match" ("game day" is football's: epl-screens)
/* round 137 (Muse: "Injuries are counted in game days. Out 105 more game days should be games"). The number an
   absence carries is steps, and a step is a calendar day in the three daily leagues, so relabelling it "games"
   makes a true statement false: hockey's regular season is 194 steps and 84 games. An earlier pass built that
   relabel, reverted it for that reason, and left a note asking for the real fix: count the club's own games inside
   those steps, and say "games" only of that count.
   MEASURED BY OBSERVATION, not by recomputing this window (tools/measure/injury-observed.js): it reads the number
   off the roster screen's own markup, then plays one advance at a time to the end of the regular season and counts
   the games the club really played before the man came back. Over every club, the number the screen showed was
   right for this many absences, published build then this one:
     hockey     0 of 19  ->  19 of 19   (published mean 28.8 steps out, worst "out 97 game days" for 42 games)
     baseball   0 of 19  ->  19 of 19   (published mean 7.3, worst "out 78 game days" for 62 games)
     basketball 14 of 23 ->  23 of 23   (published mean 1.1, worst "out 45 game days" for 37 games)
   Both columns are one run each at ADV=400, the same seed, to the end of the regular season: an earlier version of
   this note had the published column from a shorter run, which made its zeros partly inferred and understated the
   worst case ("out 81 game days" for 35).
   The two football leagues are left alone on purpose: a step is a week there, so "weeks" is true, and it is the
   unit a football coach thinks in. Their gap is bye weeks alone (105 of 130 exact, worst 1).
   Soccer is NOT in this, and the measurement is why: a cup week is two advances on one step, so an absence there is
   counted in match-parts and "matches" is close to true (284 of 298 exact). Counting games made it worse, 263 of
   298, and wrong around a cup half. The flag went on there for an afternoon on an idiom argument and came off on a
   measurement; src/leagues/epl/05_league.js carries that note.
   Where the fixture list cannot answer, the step count stands with a word that is true of a step. Two cases, both
   measured: a spell outliving the fixture list prints the games it has left in the regular season, and that is the
   number of games the man really missed (Edmonton, "out 67 games", 67 missed); a spell with no games left to count
   at all falls back, which happened once in the 82 absences that run saw across the three leagues (61 ran their
   course, 21 were still out when the regular season ended), on a man hurt at the last step, and printed "out 105
   game days" (Muse's own string) until the fallback was given "days". Muse's number is not a coincidence: two men
   read "out 105 game days" on the published build, and the one with no games left to count is the one it survived
   on.
   LEAGUE.outInGames is set on the three leagues where the number misleads, so which they are is greppable and not
   inferred from a flag that means something else. */
/* from: the day the spell is being counted from, today unless a caller says otherwise. The sim digest reports an
   injury that happened earlier in the block it just played, and prints the length it had on that day, so its window
   starts on that day and not on today's step. */
function outGamesIn(n,team,from){
  if(!LEAGUE.outInGames||!SEA||!SEA.sched||!n||!team)return null;
  const s0=(from==null?SEA.step:from), to=s0+n; let g=0;
  for(let i=0;i<SEA.sched.length;i++){ const x=SEA.sched[i];
    if(x.week>=s0&&x.week<to&&(x.home===team||x.away===team))g++ }
  return g||null;                                   // 0 left is no answer, not "out 0 more games"
}
/* the number and its unit apart, so each caller keeps its own word order: "out 12 games", "suspended for 3 more
   matches", "about 12 games". Returning the pair already joined gave "out 12 games more", which is why this is a
   pair and not a string */
/* round 172 (Grokbot's item 5, "one injury truth, identical on hub, roster and player page"). MEASURED, pro
   football, test/inj-three-surfaces.js: a man 60 steps out read "OUT 60 WEEKS" on the hub while his own page and
   the injury report said "out for the season". That is Muse's round 143 complaint still live on one screen.
   The cause: THREE of this function's four callers (the injury report at 3087, the stop at 3712 and the offseason
   note at 4664) each guard with injSeason themselves, and the hub's starters row was the one that forgot. Rather
   than add a fourth copy of the guard, the answer now travels WITH the unit, so a fifth caller cannot forget it.
   The three existing guards short-circuit before reading .season, so none of them changes behaviour. */
function outUnit(n,team,from){ const g=outGamesIn(n,team,from);
  const over=(typeof injSeason==="function")?!!injSeason(n):false;
  if(g!=null)return {n:g,w:g===1?"game":"games",season:over};
  /* no games to count: the playoffs, or a spell the fixture list runs out under. stepWord says "game day" in a
     daily league, and a step there is a calendar day whether a game falls on it or not, so the fallback says "day".
     This is the one place Muse's "out 105 more game days" survived the fix. */
  if(LEAGUE.outInGames&&LEAGUE.daily)return {n:n,w:n===1?"day":"days",season:over};
  return {n:n,w:stepWord(n),season:over} }
/* a career's record: W-D-L where games can be drawn */
function careerRec(C,team,from,to){ const o=yourOTL(team,from,to); return o!==null?`${C.w}-${C.l-o}-${o}`:LEAGUE.draws?`${C.w}-${C.d||0}-${C.l}`:`${C.w}-${C.l}` }
/* hockey: your overtime losses, which careers and stops never kept (losses include them; Dynasty
   read 44-40 for a 44-31-9 season: Grokbot). Each season you coached saved its record as
   W-L-OTL, and the season being played counts too until it is banked. null outside hockey. */
function yourOTL(team,from,to){
  if(!LEAGUE.tracksOT||LEAGUE.draws||!LEAGUE.recText)return null;
  let o=0;
  (S.history||[]).forEach(h=>{ if(!h||(team&&h.team!==team)||(from!==undefined&&h.year<from)||(to!==undefined&&h.year>to))return;
    const m=/^\d+-\d+-(\d+)$/.exec(h.rec||""); if(m)o+=+m[1] });
  // this season's, unless its entry is already in the history: in the offseason its wins and losses are
  // in the career but its entry isn't written yet (Instinct: the offseason career read 41-43, three seasons)
  const inBook=(S.history||[]).some(h=>h&&h.year===SEA.year&&h.team===S.myTeam&&/^\d+-\d+-\d+$/.test(h.rec||""));
  if(SEA&&SEA.otl&&!inBook&&(!team||team===S.myTeam)&&(from===undefined||SEA.year>=from)&&(to===undefined||SEA.year<=to))o+=SEA.otl[S.myTeam]||0;
  return o;
}
/* the career so far including the season being played: a season is added to
   the career when the offseason opens, so mid-season (and after the last
   game, before the offseason) the career alone read 0-0 */
function careerNow(C){
  const my=S.myTeam, banked=S.off&&S.off.year===SEA.year;
  if(!SEA||!SEA.rec||!SEA.rec[my]||banked)return C;
  // the regular season, as the franchise's all-time line counts it (round 46: soccer's and hockey's careers took in
  // their play-off games, the all-time line didn't, and the two disagreed for every play-off season)
  const r=(SEA.regRec||SEA.rec)[my]; return Object.assign({},C,{w:C.w+r[0],l:C.l+r[1],d:(C.d||0)+((SEA.drw&&SEA.drw[my])||0)});
}
function ordinal(n){return n+(n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th")}
function recStr(t){ return LEAGUE.recText?LEAGUE.recText(t,SEA):SEA.rec[t][0]+"-"+SEA.rec[t][1] }
/* a record, with draws where the game has them (W-D-L) */
function wdl(w,l,d){ return LEAGUE.draws?`${w}-${d||0}-${l}`:`${w}-${l}` }
/* a season's record from the history book's table: [w,l,rank,draws] in soccer, [w,l,rank,,otl] in
   hockey (losses include overtime ones). Hockey's Dynasty and top-ten rows read 44-40, without
   the overtime losses (Grokbot); entries written before they were kept fall back on the record
   saved for the coach's own team. */
function histRec(r,h,t){
  if(!r)return "";
  if(LEAGUE.recText&&!LEAGUE.draws){
    if(r[4]!==undefined)return `${r[0]}-${r[1]-r[4]}-${r[4]}`;
    if(h&&h.rec&&(h.team===t)&&/^\d+-\d+-\d+$/.test(h.rec))return h.rec;
  }
  return wdl(r[0],r[1],r[3]);
}
function recFmt(t,r){ return LEAGUE.recText?LEAGUE.recText(t,SEA,r):r[0]+"-"+r[1] }
/* how many ranked teams wear a number: the top 25 in college, fewer in a 30-team league */
const RANK_TOP=(LEAGUE.rankTop||25);
/* where a team stands, in a word: table position where the league has a
   table (soccer: "7th"), otherwise its number if it wears one */
function standTag(t,rk){
  if(LEAGUE.position){const p=LEAGUE.position(t);return p?ordinal(p):"\u2014"}
  return rk[t]<=RANK_TOP||LEAGUE.rankAll?"#"+rk[t]:"NR";
}
/* "Sim game": play this one game without watching it, whatever the setting.
   Shown beside the main button, in the bottom bar and in the desktop side
   panel (on a laptop the side panel is where the buttons are). */
function simGameButton(id){
  if(!SEA||SEA.phase==="done"||(S.watchMode||"all")==="never"||prefersReduced()||(live&&!live.done))return "";
  const ug=SEA.phase==="week"?SEA.nextGame(S.myTeam):SEA.postMatchup(S.myTeam);
  return ug?`<button class="skip" id="${id}">Sim game</button>`:"";
}
let simOnce=false;
function simAdvance(){ simOnce=true; try{ doAdvance() }finally{ simOnce=false } }
/* A league with a game every calendar day (LEAGUE.skipIdle) plays through
   the days you don't play: the button always takes you to your next game. */
function skipIdleDays(){
  // round 72: and every league's opening week: a season never opens on a week with no game of yours (the Premier League
  // starts a week after the Football League: Arsenal's first click "did nothing": Instinct; a college team's week 0)
  const opening=SEA&&SEA.step===0&&SEA.phase==="week";
  if((!LEAGUE.skipIdle&&!opening)||isHotSeat()||live)return;
  let g=0; const from=SEA.step;
  while(SEA.phase==="week"&&!SEA.nextGame(S.myTeam)&&g++<30){
    if(SEA.step>from&&typeof dlDay==="function"&&dlOpen())return true;   /* deadline day on a day off, reached from an earlier one (hockey, stopped for an offer): it was played through unseen (27 December 2026) */
    // the same bookkeeping as any advance: a reload replays exactly S.steps steps
    SEA.userTeam=S.myTeam; SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;
    SEA.advance(); clinchAfter(); S.steps++;
  }
}
/* round 110: a league with a game most days plays your days off as soon as your game ends, not on the next Play. The
   card read the next game's chance on the day off, and Play then played those days (other results, knocks, a goalie's
   rest) and started the game on other numbers (Muse, hockey: 47/52 read, 53/57 played, a third set on the result card).
   It stops on a day you can still act on: the last day to trade, or a day a club comes to you with an offer. The same
   steps in the same order, earlier: a reload replays S.steps as before. */
function skipOffDaysNow(){
  if(!LEAGUE.skipIdle||isHotSeat()||!SEA||SEA.phase!=="week")return;
  let g=0;
  while(SEA.phase==="week"&&!SEA.nextGame(S.myTeam)&&g++<30){
    try{ if(typeof tdState==="function"&&tdState().open&&((typeof tdLastOpen==="function"&&SEA.step===tdLastOpen())||(typeof tdIncoming==="function"&&tdIncoming())))break }catch(e){}
    SEA.userTeam=S.myTeam; SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;
    SEA.advance(); clinchAfter(); S.steps++;
  }
}
/* In the postseason, a round with no game of yours is the league's, not
   yours: the button sims on until you play again or it's over (it used to
   say "Play the Super Bowl" to a 5-12 team, and walk an eliminated team
   through every remaining game of every series one click at a time). */
function spectating(){
  return SEA&&SEA.phase!=="week"&&SEA.phase!=="done"&&!isHotSeat()&&SEA.postMatchup&&!SEA.postMatchup(S.myTeam);
}
/* round 120 (Ian: "not clear how you get out of the game to check your team or standings, and then resume"): leave a
   live game paused and use the rest of the app; a bar on every page brings you back, and Play takes you back to it */
let liveAway=false, tacticsOpen=false;
let seatPick=null;   /* round 172 (engine 63): the slot whose "someone else here" list is open */
/* round 121 (Ian: "click on the players to see their player card and then go back to the game"): a name in the live
   stats pauses the game and opens his page; the bar on every page brings you back. Delegated (the stats are redrawn
   in place about once a second) */
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("click",e=>{ const x=e.target&&e.target.closest?e.target.closest("[data-lsp]"):null; if(!x||!live||live.done||MOM)return;
  const [tm,sn]=x.dataset.lsp.split("|"), R=(SEA.roster&&SEA.roster[tm])||[], p=x.dataset.lsn?R.find(q=>q&&q.n===x.dataset.lsn):R.find(q=>q&&String(q.n).split(" ").slice(-1)[0]===sn); if(!p)return;   /* round 136: by his full name where the panel gives it (hockey 44: a goalie's surname opened a skater's page) */
  leaveLive(); try{ window.scrollTo(0,0) }catch(e2){} playerSel={team:tm,name:p.n}; render(); try{ window.scrollTo(0,0) }catch(e2){} atTopNext(); });   // round 121: the team page (sportTacticsView); round 137: at the top before the draw as well as after
function leaveLive(){ if(!live||live.done)return; if(MOM&&MOM.as){ asLeave(); return } if(MOM){ momKeep(); momDrop(); MOM.scr="menu"; MOM.pick=MOM.id; render(); return } live.leavePause=!live.paused; if(!live.paused)live.hlStop=true; live.paused=true; if(live.timer){clearTimeout(live.timer);live.timer=null} if(live.pb&&live.pb.frozen==null)live.pb.frozen=mNow()-live.pb.at;
  liveAway=true; if(view!=="team"&&view!=="stand"&&view!=="scores")view="team"; render(); try{ window.scrollTo(0,0) }catch(e){} }
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.classList&&e.target.classList.contains("lsp")){ e.preventDefault(); e.target.click() } });
/* round 152 (Ian, item 3: "leave the game and come back"). Leaving pauses the match, which is what the button
   promises ("The game waits, paused, until you come back"), but coming back only put the pages back: live.paused
   stayed true, the timer stayed cleared and the playback clock stayed frozen, so the match sat there. Measured at
   a break in football: paused true and no timer after backToLive, still so 1.5s later, and answering the call
   moved one drive and stopped again. Coming back now resumes exactly as the Pause button does, and only when the
   pause was the leaving and not the player's own. */
function backToLive(){ if(!live||live.done){ liveAway=false; render(); return } liveAway=false; tacticsOpen=false; gameSel=null; playerSel=null;
  if(live.leavePause){ live.leavePause=false; live.paused=false; S.watchStep=false; try{ if(typeof save==="function")save() }catch(e){}
    /* a break IS a call, so coming back to one lands on the call and waits for the answer: unpause, but let
       answerLive start the clock again. Ticking here played a drive with the call still on screen. */
    if(!live.ask){ try{ window.scrollTo(0,0) }catch(e){} liveTick(); return } }
  render(); try{ window.scrollTo(0,0) }catch(e){} }
/* round 137: when a result arrives, the pane it lands in has to be the result's, not whatever page was open when you
   pressed Play. The game page, the player page and the team page all outrank `view` in the render chain, so a box
   score opened before an advance stayed up with the new result beside it in the side panel. Grokbot reported it in
   every sport he checked ("it keeps the game 1 box score, or the last player page opened, while the left side shows
   the new result") and it reproduces on the path he played, his own game run to its end, in all seven. Every site
   that sets `flash` calls this. He asked for the pane to be repointed at the game just played: it is cleared
   instead, because your own result comes first by design (round 42) and a box score would give away a score the
   half reveal is still holding back. */
function paneToResult(){ gameSel=null; playerSel=null; archSel=null; tacticsOpen=false }
function liveAwayBar(){ if(!liveAway||!live||live.done)return ""; const g=live.g, h=live.eng?live.eng.h:0, a=live.eng?live.eng.a:0;
  return `<div class="cand on" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0"><div><b>Your game is paused</b> &middot; ${esc(g.away)} ${a}&ndash;${h} ${esc(g.home)}</div><button class="advance" id="wback" style="flex:0 0 auto">Back to the game</button></div>` }
/* your match this step was begun, a call answered, and the page then closed: it is still to finish */
function liveMark(n){ if(MOM)return 0; try{ const k="coach_at_"+LEAGUE.id+"_"+slot, id=S.liveAt+"|"+S.seasonSeed+"|"+S.myTeam+"|"; if(n!==undefined){ localStorage.setItem(k,id+n); return n } const v=localStorage.getItem(k)||""; return v.indexOf(id)===0?+v.slice(id.length)||0:0 }catch(e){ return 0 } }
function liveKept(){ return !!(S.liveAt&&!live&&SEA&&!isHotSeat()&&S.liveAt.split("#")[0]===callKey(SEA.step)&&!!SEA.half===/#1$/.test(S.liveAt)) }
function advLabel(){
  if(liveAway&&live&&!live.done||liveKept())return "Back to the game";
  if(spectating())return "Sim to your next game, or the end";
  // a daily league skips your days off: name the date of the game it takes you to (Instinct: "PLAY OCT 16" under "NEXT UP OCT 17")
  if(LEAGUE.skipIdle&&LEAGUE.dates&&SEA.phase==="week"&&!isHotSeat()&&!SEA.nextGame(S.myTeam)){
    const nx=SEA.sched.filter(x=>x.week>SEA.step&&(x.home===S.myTeam||x.away===S.myTeam)).sort((x,y)=>x.week-y.week)[0];
    if(nx&&typeof dlAhead==="function"&&dlAhead(SEA.step,nx.week))return "Go to deadline day";
    if(nx&&LEAGUE.dates[nx.week])return `Play ${LEAGUE.dates[nx.week]}`;
  }
  /* round 137 (Instinct: a coach's button read "PLAY OCT 16" under a card headed "NEXT UP OCT 17"): in a shared seat
     the day belongs to the league and not to one coach, so skipIdleDays stands aside (it returns on isHotSeat) and the
     step can sit on a day this coach does not play. The button went on naming that date with "Play" while the card
     beside it named their real next game, which cardGame finds for them. Measured on the published build: 39 of 180
     buttons across the three daily leagues named a day their coach was not playing (nhl 35 of 60, mlb 4 of 60, nba 0
     of 60). The press cannot jump to their next game the way a solo seat does, because the other coaches play the days
     in between, so the label names what the press actually does: hand the device on, or sim the day where this coach is
     the last to act. Measured, not assumed: a press by a coach who is not last leaves SEA.step where it was.
     Keyed on LEAGUE.daily and not LEAGUE.skipIdle: pro basketball sets the first and not the second, so keyed on
     skipIdle it was left out of the fix altogether, and its 0 of 60 in the measurement meant the case was never
     reached in 60 presses and not that the label was right. A club there has three open dates in 82 fixtures, and
     in a shared seat 60 presses is about 30 days, so the case has to be built rather than waited for: its first
     open date is step 46 for Boston and 42 for New York, and played up to one of those the published build fails
     both labels, the hand-over and the sim. test/hotseat-day.js builds it that way and no longer exempts pro
     basketball from its reach guard. */
  if(LEAGUE.daily&&LEAGUE.dates&&SEA.phase==="week"&&isHotSeat()&&!SEA.nextGame(S.myTeam)){
    if((S.turn||0)<coachCount()-1)return "Pass it over";          // the same words as the screen it brings up
    if(LEAGUE.dates[SEA.step])return `Sim ${LEAGUE.dates[SEA.step]}`;
  }
  /* 31 December 2026 (Ian, soccer: "It said no games this week but then still let me click play game without showing my game"): with no game of yours the button said Play and the day. The Premier League starts a week after the Football League, so an Arsenal's first press went to the next week and played nothing; a week of cup ties
     alone said it too. It says what the press does */
  if(SEA.phase==="week"&&LEAGUE.dates&&!isHotSeat()&&!SEA.nextGame(S.myTeam)){ const mine=x=>x.home===S.myTeam||x.away===S.myTeam, nx=SEA.sched.filter(x=>x.week>SEA.step&&mine(x)).sort((x,y)=>x.week-y.week)[0];
    if(LEAGUE.splitCup&&!SEA.half&&SEA.sched.some(x=>x.week===SEA.step&&x.cup&&mine(x)))return "On to your cup tie"; if(SEA.step===0&&nx&&LEAGUE.dates[nx.week])return `Play ${LEAGUE.dates[nx.week]}`;   /* the same press plays through to it and opens it (skipIdleDays): "Go to" read as if it did not */ return SEA.buttonLabel().replace(/^Play /,"Sim ") }
  return SEA.buttonLabel();
}
function simPostOn(ph){
  let g=0, was=ph;
  while(SEA.phase!=="week"&&SEA.phase!=="done"&&g++<300){
    was=SEA.phase;
    SEA.userTeam=S.myTeam; SEA.advance(); clinchAfter(); SEA.forcedList=[]; SEA.forced=null; S.steps++;
    if((LEAGUE.post.stopAfter||["selection"]).indexOf(was)>=0){ view="scores"; break }     // a moment to see, not sim past: Selection Sunday, the field
    // (and shown: the click stopped there with the team page still up, so it looked like nothing happened: Grokbot)
    if(SEA.phase!=="done"&&SEA.postMatchup(S.myTeam))break;
  }
  LEAGUE.ui.afterAdvance(was);                  // the views follow the last round played (Selection Sunday's field)
  paneToResult(); flash={type:"post"}; reveal=null; save(); render();
}
/* an old copy (round 48): the site's version.json names every game's current build; a page whose own stamp differs
   was served from the browser's cache, and says so once, with a reload that asks for the new one */
/* opened from the home screen there is no address bar, so the first screen has the way back to the other games */
function onHomeScreen(){ try{ return /^https?:/.test(location.protocol)&&(navigator.standalone===true||matchMedia("(display-mode: standalone)").matches) }catch(e){ return false } }
function versionCheck(){
  try{ if(typeof fetch!=="function"||!/^https?:/.test(location.protocol))return;
    const me=(location.pathname.split("/").pop()||"").split("?")[0]; if(!me)return;
    fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(V=>{
      if(!V||!V[me]||V[me]===BUILD_ID)return; window.__newer=V[me]; render() }).catch(()=>{});
  }catch(e){}
}
function newerHTML(){ return window.__newer?`<div class="savefail"><b>A newer version of this game is out.</b> Your browser opened an older copy (build ${esc(BUILD_ID)}; the current one is ${esc(window.__newer)}). <button class="skip small" onclick="location.replace(location.pathname+'?v='+window.__newer)">Load the new one</button> Your careers carry over.</div>`:"" }
/* soccer: a title, promotion or relegation settled by the week just played (95_story clinchCheck) */
function clinchAfter(){ tallyWeek(); if(typeof clinchCheck==="function"&&S.myTeam)try{ clinchCheck(S.myTeam) }catch(e){} }
function doAdvance(){
  /* signing day never wedges a career or a test walk: any advance closes it. The screen is
     a moment, not a gate. */
  try{ if(S&&S.sign&&!S.sign.done)S.sign.done=true }catch(e){}
  try{ prDone() }catch(e){}   /* every answer was given in the press room: they count, whether you got up or not */
  if(S&&S.sel&&typeof selClose==="function")selClose();   /* the selection show, the same: a moment, not a gate */
  /* round 151: senior night comes BEFORE the last home game, so it does not pre-empt the
     result card. It returns true when it fires, and then this advance does not happen:
     the night's own "Play the game" button calls doAdvance again. */
  try{ if(typeof seniorCapture==="function"&&seniorCapture()){ if(simOnce)S.sign.once=1; save(); render(); return } }catch(e){}
  if(liveAway&&live&&!live.done){ backToLive(); return }   // round 120: a paused game comes first
  scoreWk=null;                                   // Scores follows the new week
  if(skipIdleDays()){ paneToResult(); flash=null; save(); render(); return }
  if(SEA.phase==="done"){ openOffseason(); return; }
  const before=SEA.step;
  const ph=SEA.phase;
  S.plans=S.plans||{}; if(liveKept()&&PLANS[S.plans[planKey(before,SEA.half)]])plan=S.plans[planKey(before,SEA.half)];   /* round 174: a match already begun goes on with the plan it began on */
  S.plans[planKey(before,SEA.half)]=plan;
  if(live&&live.done)live=null;               // last game is over; don't block the next
  ensureCoaches();
  SEA.userTeam=S.myTeam;
  SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;
    /* round 151: the live game's plan comes from this module variable, and planFor is what knows the order of
       precedence: the choice you made for THIS step, else your standing order, else balanced. Before this the two
       disagreed, so a standing order was stored, shown as set, and then ignored at kickoff. */
    SEA.plan=plan;
  // your first game this step not yet played (a cup week has two; a reload
  // between them picks up at the second)
  const doneN=(S.played&&S.played[callKey(before)]||[]).filter(p=>p.team===S.myTeam&&(!LEAGUE.splitCup||!!p.cup===!!SEA.half)).length;
  const mineNow=(SEA.phase==="week"&&SEA.gamesFor)?SEA.gamesFor(S.myTeam,before):null;
  if(mineNow&&doneN&&doneN>=mineNow.length&&!isHotSeat()){ resolveWeek(before); return }
  const ug=(SEA.phase==="week")?(mineNow?mineNow[doneN]||null:SEA.nextGame(S.myTeam))
          :(SEA.phase!=="done"?SEA.postMatchup(S.myTeam):null);
  if(spectating()){ simPostOn(ph); return }
  if(ug)planPreKeep(before,SEA.half,ug);   // round 95: the plan you kick off with and its worth, as the card showed it
  const wantLive = ug && SEA.roster && (!prefersReduced()||S.open&&S.open.t&&liveKept()) && (S.watchMode||"all")!=="never" && !simOnce;
  // meeting a coach who comes later this turn: they play it, with both of you calling
  const laterRival = isHotSeat() && ug && coachIndexOf(opponentOf(ug)) > (S.turn||0);
  if(wantLive && !live && laterRival){ handoffNotes[opponentOf(ug)]={vs:S.myTeam, coach:S.career.name}; }
  else if(wantLive && !live){
    startLive(ug, before, SEA.half?1:(mineNow?doneN:0));
    return;                                    // the game is played in the viewer
  }
  // no live game to play (a bye, or watching turned off): still hand over
  if(isHotSeat() && (S.turn||0) < coachCount()-1){
    S.plans[before]=plan;
    paneToResult(); stashCoach(); live=null; plan=planDef()||planAuto();   /* round 151: the next game starts on your standing order */
    loadCoach((S.turn||0)+1);
    handoff=true; save(); render(); return;
  }
  SEA.userTeam=S.myTeam;
  const wasCup=!!SEA.half;
  SEA.advance(); clinchAfter();
  SEA.forcedList=[]; SEA.forced=null;
  S.steps++;
  skipCupNight();
  skipOffDaysNow();
  if(isHotSeat())plan=planDef()||planAuto();
  if(isHotSeat()){ stashCoach(); loadCoach(0) }
  LEAGUE.ui.afterAdvance(ph);
  paneToResult();
  flash={type:SEA.phase==="week"||before<LEAGUE.weeks?"week":"post",step:before,cup:wasCup};
  if(!isWide()&&heroGame())view="team";              // your result first, on a phone too (round 42)
  const g=heroGame();
  const rk=SEA.poll.rankMap();
  if(g&&!prefersReduced()&&(S.watchMode||"all")==="never"){
    reveal="half";
    if(revealTimer)clearTimeout(revealTimer);
    // the reveal re-renders only the screen it was for: fired on draft night it rebuilt the page between the two taps
    // of a pick and the pick was lost (found by the browser test, round 32)
    revealTimer=setTimeout(()=>{ if(reveal!=="half")return; reveal="final"; if(S.off||live)return; render() },1500);
  }else reveal=null;
  save(); render();
}

function openOffseason(){
  if(SEA.phase!=="done")return;
  tally("season");
  carryTrades();   // round 85: the season's trades are in next season's rosters before any offseason screen reads them
  const rng=new RNG((S.seasonSeed^(U.year*7919))>>>0);
  if(S.off&&S.off.year===SEA.year)return;      // already booked this coach
  const my=S.myTeam, C=S.career;
  const exp=S.expNow||expectations();
  let A;
  if(isHotSeat()){
    // once per offseason for the whole league; each coach reads their part
    if(!S.carousel||S.carousel.year!==SEA.year){
      recordCoaches(U,SEA.rec,SEA.champion,SEA.confChampions(),SEA.year,SEA.drw);
      const users={};
      S.coaches.forEach((c,i)=>{
        const cur=i===(S.turn||0);
        const t=cur?S.myTeam:c.myTeam, H=(cur?S.history:c.history)||[];
        const e=(cur?S.expNow:c.expNow)||expectations(t);
        users[t]=missedTwiceFor(t,H,e);
      });
      S.carousel={year:SEA.year,act:offseasonCoaching(U,rng,SEA.rec,SEA.elo,users),users:users};
    }
    const X=S.carousel.act;
    A=Object.assign({},X,{userOpen:!!X.userOpenBy[my],candidates:X.candidatesBy[my]||null,
      staffOpen:X.staffOpenBy[my]||{oc:false,dc:false}});
  }else{
    recordCoaches(U,SEA.rec,SEA.champion,SEA.confChampions(),SEA.year,SEA.drw);
    const users={[my]:missedTwice(my,exp)};
    A=offseasonCoaching(U,rng,SEA.rec,SEA.elo,users); A.users=users;   // kept: a reload replays this (replayCarousel)
  }
  const titles=SEA.honours(my);
  C.rep=C.rep*0.94;                       // reputations fade, good and bad
  C.rep+=repDelta(SEA.rec[my][0],SEA.rec[my][1],exp.w,U.program[my],titles);
  // the board's objectives: each one met is worth reputation
  const om=objectivesMet(my); C.rep+=OBJ_REP*om;
  C.objLog=(C.objLog||[]).concat([{year:SEA.year,team:my,met:om,of:seasonObjectives(my).length}]);
  C.rep=Math.max(-48,Math.min(80,C.rep));
  const RR=(SEA.regRec||SEA.rec)[my];   // the regular season (careerNow)
  C.w+=RR[0]; C.l+=RR[1];
  if(LEAGUE.draws)C.d=(C.d||0)+((SEA.drw&&SEA.drw[my])||0);
  if(titles.natl)C.titles++; if(titles.conf)C.confs++;
  const st=C.stops[C.stops.length-1];
  st.w+=RR[0]; st.l+=RR[1]; if(LEAGUE.draws)st.d=(st.d||0)+((SEA.drw&&SEA.drw[my])||0);
  if(titles.natl)st.titles++;
  st.to=SEA.year;
  const staffCands={};
  if(A.staffOpen&&A.staffOpen.oc)staffCands.oc=coordFloor(coordCandidates(rng,U.program[my],"oc",mgrRep(C.rep,"staff")));
  if(A.staffOpen&&A.staffOpen.dc)staffCands.dc=coordFloor(coordCandidates(rng,U.program[my],"dc",mgrRep(C.rep,"staff")));
  // an assistant you fired during the season doesn't come back: his job is open (Muse: he returned the next season)
  // no two candidates with one name (two "Scott Blackmon"s, one unproven, one among the best: Instinct).
  // Renamed without dice, so nothing else changes.
  ["oc","dc"].forEach(side=>{ const L=staffCands[side]; if(!L)return; const seen=new Set();
    L.forEach((c,i)=>{ let k=0; while(seen.has(c.n)&&k<COACH_FIRST.length){ c.n=COACH_FIRST[(i*7+k++)%COACH_FIRST.length]+" "+c.n.split(" ").slice(1).join(" ") } seen.add(c.n) }) });
  ["oc","dc"].forEach(side=>{ if(SEA.midFired&&SEA.midFired[side]&&!staffCands[side]){
    staffCands[side]=coordFloor(coordCandidates(rng,U.program[my],side,C.rep)); A.staffOpen=Object.assign({},A.staffOpen||{},{[side]:true}) } });
  // review round (playtest: "Trent Tuiasosopo" was hired and joined the staff as "Wes Tuiasosopo"): the staff's rule
  // (distinctStaff: no two first names among the head coach and his assistants) renamed him after the hire. The
  // candidates take distinct first names now, against the head coach, an assistant staying and each other, so the man
  // you hire keeps the name you hired. By hash, as distinctStaff does: no draw moves.
  { const first=n=>n?String(n).split(" ")[0]:null, taken=new Set([first(C.name),first(U.coach[my]&&U.coach[my].n)].filter(Boolean));
    ["oc","dc"].forEach(sd=>{ if(!staffCands[sd]&&U[sd]&&U[sd][my])taken.add(first(U[sd][my].n)) });
    ["oc","dc"].forEach(sd=>(staffCands[sd]||[]).forEach(c=>{ if(!c||!c.n)return; let f=first(c.n);
      if(taken.has(f)){ const h=strHash(c.n+"|"+my+"|"+sd); for(let k=0;k<FIRST.length&&taken.has(f);k++)f=FIRST[(h+k)%FIRST.length]; c.n=f+c.n.slice(c.n.indexOf(" ")) }
      taken.add(f) })) }
  // a league can run its own market (soccer: relative to your club, not fixed bands)
  // a hot seat: another coach's program is never on your market, even when they were fired from it the same winter.
  // Round 49 (test/firing.js): both humans fired in one offseason, the first took the second's program off the market,
  // then the second's departure handed it to a computer coach, and the first was left coaching nothing.
  const humanT=isHotSeat()?new Set((S.coaches||[]).map((x,i)=>i===(S.turn||0)?null:x&&x.myTeam).filter(Boolean)):null;
  const openJ=humanT?A.openJobs.filter(t=>!humanT.has(t)):A.openJobs;
  const jobs=A.userOpen?(LEAGUE.jobMarket?LEAGUE.jobMarket(U,rng,mgrRep(C.rep),openJ,my,!!A.fired):jobMarket(U,rng,mgrRep(C.rep),openJ,my)):[];
  const poach=A.userOpen?[]:(LEAGUE.poachOffers?LEAGUE.poachOffers(U,rng,mgrRep(C.rep),openJ,my):poachOffers(U,rng,mgrRep(C.rep),openJ,my));
  const LO=LEAGUE.offseason.open(U,my,SEA.rec[my][0]);   // the league's own choices
  S.off={year:SEA.year,act:A,jobs:jobs,poach:poach,move:null,pool:LO.pool,staff:staffCands,
    picks:Object.assign({phil:(U.phil||"balanced"),oc:staffDefault(staffCands.oc),dc:staffDefault(staffCands.dc)},LO.picks),
    rngA:[rng.a,rng.sp]};
    /* round 147: the staff's plan for the market, seeded once S.off exists (pxStaffOffers needs it, since the
       ledger reads S.off.move). Before this the offers list was the only choice on the summer screen with no
       staff default, so a player who trusted the plan bid for nobody. Engine 47; he can change any of it. */
    try{ if(typeof pxSeedOffers==="function")pxSeedOffers() }catch(e){}
    /* round 151: the veteran's farewell, for a team whose last home game ended its season
       and so never met the in-season trigger. MEASURED: Arsenal's last league home game is
       its final fixture, so no further advance exists for that trigger to run in. */
    try{ if(typeof farewellAtSeasonEnd==="function")farewellAtSeasonEnd() }catch(e){}
    /* 26 December 2026: the summer opens on three short meetings (core 94_meetings), under the farewell where there is one */
    S.off.brief=1;   /* and closes on one short page (core 94_choices); a summer opened on a build before this keeps the long one */
    try{ if(typeof mtOpen==="function")mtOpen() }catch(e){}
  /* round 137: and the page you had open at the end of the season does not come with you. The offseason draws a
     player page when playerSel is set (that is how a name on an offseason screen opens his page), so a man opened
     in the last week of the season was the summer's first screen. The clear at the end of the summer, in
     commitOffseason below, was the other half of this and was already there. */
  paneToResult();
  flash=null; save(); render();
}

/* engine 26 (review round 2): the summer's dice are the career's own, by its season seed and the year. On seed 0
   every summer of every career drew the same numbers in the same order, so the same clubs and roster places got the
   same luck: Buffalo's strength rose in 18 of 18 independent 20-year careers, the first club in each league's order
   gained in every one. A summer closing a season played on an older engine keeps seed 0, as it was. */
function offseasonRng(){ return eng26()?new RNG(((S.seasonSeed^Math.imul(U.year|0,0x9E3779B1))+0x0FF5EA50)>>>0||1):new RNG(0) }
/* round 172: THE SEASON ARCHIVE. Grokbot's item 3 is "every past game page, with the rewatch scrubber, reachable
   after rollover", and he reported college football and soccer losing 2026 entirely. MEASURED before building
   (tools/measure/archive-survives.js): rolling 2026 into 2027 left 0 game-page links and 0 replay keys, down from
   832, so a past game was unreachable by any route.

   What a game page needs is one game object: gamePageGame reads SEA.weeks[w].games and postGames(), never SEA.sched.
   And the user's own games ALREADY carry their drives, which is what the scrubber replays, so this needs no universe
   snapshot (0.5 to 1.5 MB a season) and no replay set (6.6 to 33 MB). Measured per season, own games only:
     college football  157.5 KB with drives, 2.7 KB without
     baseball          792.2 KB with drives, 34.0 KB without
   So the scores are kept for EVERY season at 0.05 to 0.66 MB over twenty, and the drives, which are the whole cost,
   are capped by BYTES and not by a count of seasons, because the sports differ fivefold. Newest seasons keep their
   drives; older ones keep the game without them, so the page still opens and only the scrubber goes. */
/* How this number was chosen, including the mistake, because the mistake is instructive.

   It was first set to 600000 on the grounds that the whole save reached 4.71 MB over ten summers against a 5 MB
   localStorage limit. BOTH HALVES OF THAT WERE WRONG, and measuring the right thing dissolved it:
     - saves go to IndexedDB first (15_store.js: store.set calls idb.set, retries twice, and raises a banner carrying
       the browser's reason and navigator.storage.estimate()); localStorage is only the fallback where no database
       exists at all. IndexedDB's quota is a large share of the disk, not 5 MB.
     - the payload is COMPRESSED: save() writes lzwPack(saveText(S)). Every figure above was the uncompressed
       JSON.stringify length.
   MEASURED on soccer, the heaviest save of the seven: JSON 3346.5 / 4101.1 / 4760.9 KB over 2026 to 2028, but
   STORED 767.5 / 954.8 / 1141.0 KB. That is about 4.3x smaller and about 190 KB a season, so twenty seasons is
   roughly 4.4 MB stored. There is no save-size ceiling to defend here.

   So the budget is set for a bounded archive rather than against a limit: 4 MB of drives is about 25 football seasons
   (157.5 KB a season) or 5 baseball ones (792.2 KB), and costs about 1 MB once packed. archTrim still drops drives
   oldest-first past it, and never the games, so the oldest seasons keep their pages and lose only the scrubber. */
const ARCH_DRIVE_BUDGET=4000000;   // bytes of drives kept across all archived seasons
function archSize(o){ try{ return JSON.stringify(o).length }catch(e){ return 0 } }
function archiveSeason(){
  try{
    if(!SEA||!S.myTeam)return;
    const my=S.myTeam, yr=SEA.year, games=[];
    const take=(g,w)=>{ if(!g||g.hp===undefined)return;
      if(g.home!==my&&g.away!==my)return;
      const c=Object.assign({},g); c._w=w; const k=S.planPre&&w!=null&&S.planPre[planPreKey(w,g.cup?1:0)]; if(k&&k.c!=null)c._pre={c:k.c,v:k.v||0}; games.push(c) };
    (SEA.weeks||[]).forEach((W,wi)=>{ if(W&&W.games)W.games.forEach(g=>take(g,wi)) });
    try{ postGames().forEach(g=>take(g,(g&&g.week!==undefined)?g.week:null)) }catch(e){}
    if(!games.length)return;
    S.arch=S.arch||{};
    S.arch[yr]={y:yr,team:my,games:games};
    archTrim();
  }catch(e){}
}
/* the drives are dropped oldest-first until the kept drives fit the budget. The game itself is never dropped: a page
   that opens without its scrubber is the degradation, and a season vanishing is the fault being fixed. */
function archTrim(){
  try{
    if(!S.arch)return;
    const years=Object.keys(S.arch).map(Number).sort((a,b)=>b-a);   // newest first
    let spent=0;
    years.forEach(y=>{
      const A=S.arch[y]; if(!A||!A.games)return;
      A.games.forEach(g=>{
        if(!g.drives||!g.drives.length)return;
        const cost=archSize(g.drives);
        if(spent+cost<=ARCH_DRIVE_BUDGET){ spent+=cost; return }
        delete g.drives; g._nodrives=1;
      });
    });
  }catch(e){}
}
/* round 172: the archived season's own screen. The archive kept the games from the summer commit, but until this
   existed nothing emitted a link carrying a year, so a past game was reachable only by setting gameSel by hand.
   Grokbot's wording is "open by in-game navigation", so this is what makes his test answerable at all. */
function archSeasonView(){
  const y=archSel, A=S.arch&&S.arch[y];
  if(!A||!A.games||!A.games.length)
    return `<button class="skip small" data-archback>&larr; Back</button><p class="fnote">No games were kept for ${esc(String(y))}.</p>`;
  const my=A.team||S.myTeam;
  const rows=A.games.slice().sort((a,b)=>(a._w===null?1e9:a._w)-(b._w===null?1e9:b._w));
  const line=g=>{
    const home=g.home===my, opp=home?g.away:g.home;
    const us=home?g.hp:g.ap, them=home?g.ap:g.hp;
    const won=us>them, drew=us===them;
    const key=gpKeyFor(g,g._w,s=>{ const r=archGame(Object.assign(s,{y:y})); return r&&r.g },A.games);
    return `<div class="arow">
      <div class="fmain"><div class="fname">${home?"":"at "}${esc(opp)}
        ${g.drives&&g.drives.length?'':`<span class="etag">no rewatch</span>`}</div>
      <div class="fnote">${esc(LEAGUE.text.weekWord||"Week")} ${(g._w===null||g._w===undefined)?"\u2013":g._w+1}${g.cup?" &middot; cup":""}</div></div>
      <span class="ares ${won?'up':drew?'':'dn'}">${us}&ndash;${them}</span>
      <button class="rewatch gplink" data-gamepage="${key}" data-gpyear="${esc(String(y))}">Game page</button>
    </div>`; };
  const kept=rows.filter(g=>g.drives&&g.drives.length).length;
  return `<button class="skip small" data-archback>&larr; Back</button>
    <div class="grouphead">${esc(String(y))}, every game you played</div>
    <p class="fnote">${rows.length} games kept${kept<rows.length?`, ${kept} with the rewatch still on them`:""}.</p>
    ${rows.map(line).join("")}`;
}
/* the archive's answer to gamePageGame, for a key that names a past season */
function archGame(sel){
  try{
    if(!sel||!S.arch||sel.y===undefined||sel.y===null)return null;
    const A=S.arch[sel.y]; if(!A||!A.games)return null;
    /* round 174 (measured on the live pages: baseball's past seasons opened another game of the same two clubs in 118 of
       162): the day it was played decides, then the key's own number where even that is shared */
    const M=A.games.filter(x=>x&&gpSame(x,sel)), day=M.filter(x=>x._w===sel.w||(x._w==null&&!(sel.w>=0)));
    const g=sel.series==="~"?M[sel.no]:day[0]||M[0];
    return g?{g:g,w:(g._w===undefined?sel.w:g._w),arch:true}:null;
  }catch(e){ return null }
}
function commitOffseason(){
  const P=S.off.picks, A=S.off.act, C=S.career;
  if(A.userOpen&&S.off.move===null)return;
  if(LEAGUE.ui.offseasonBlock()!==null)return;
  // rngA was meant to carry the stream on, but the state it read was hidden (undefined), so every
  // offseason has run on seed 0 from here: kept, or every future offseason would change (Nov 2026)
  const rng=offseasonRng(); rng.sp=S.off.rngA[1];
  const oldTeam=S.myTeam;
  let dest=S.off.move;
  if(dest==="retire"){S.retired=true;save();render();return}
  /* round 149: the summer settles every promise. Before anyone moves (27 December 2026): the decisions are kept by roster slot, and read after the
     summer had sorted the club again a man you had signed was told that no new deal came, and your word counted as broken */
  if(dest&&dest!==oldTeam&&typeof prLeave==="function")prLeave(oldTeam);   /* you are off to another job: the plan you walk away from settles nothing, and your word there closes as "left" (core 93_morale) */
  try{ if(typeof prSummer==="function")prSummer(oldTeam) }catch(e){}
  if(typeof memSummer==="function")memSummer();   /* what you decided about each man, while the club is still yours (core 94_memory) */
  if(dest&&dest!==oldTeam){
    // the program you leave hires someone else; you take the new job
    U.coach[oldTeam]=newCoach(rng,U.program[oldTeam]); U.coach[oldTeam].since=SEA.year+1;
    C.fired+=(A.userOpen?1:0);
    C.stops.push({team:dest,from:SEA.year+1,w:0,l:0,titles:0});
    S.myTeam=dest; U.userTeam=dest; U.phil="balanced";
    U.coach[dest]=Object.assign({},U.coach[oldTeam]||{},
      {id:0,n:C.name,q:0,t:0,hired:true,you:true,since:SEA.year+1});
  }
  ["oc","dc"].forEach(side=>{
    const cands=S.off.staff&&S.off.staff[side];
    if(cands){
      const pick=cands[P[side]!==null&&P[side]!==undefined?P[side]:0];
      if(side==="oc")U.oc[S.myTeam]=pick; else U.dc[S.myTeam]=pick;
    }
  });
  distinctStaff(U,S.myTeam);
  S.pending=S.pending||{};
  S.pending[S.myTeam]=Object.assign(LEAGUE.offseason.choices(P),{phil:P.phil,
                       featured:(S.featured===undefined?null:S.featured), deploy:S.deploy||null});
  if(isHotSeat() && (S.turn||0) < coachCount()-1){
    writeSeasonHistory(oldTeam);                // this coach's year, in their book
    stashCoach(); loadCoach((S.turn||0)+1);
    S.off=null; handoff=true; openOffseason(); save(); render(); return;
  }
  const users=S.pending; S.pending=null;
  // featuring lasts a season: remember who it was, so the roster can say it reset
  // (from the club you coached this season: after a move, S.myTeam is the new
  // one, and its player in that slot is someone else; Muse saw the new club's
  // man named. Featuring doesn't follow you: the summer's development is for
  // the player you featured, and he isn't yours any more.)
  { const fp=(S.featured!==null&&S.featured!==undefined&&SEA.roster&&SEA.roster[oldTeam])?SEA.roster[oldTeam][S.featured]:null;
    S.featuredLast=fp?{n:fp.n,year:SEA.year,team:oldTeam}:null;
    if(oldTeam!==S.myTeam){ S.featured=null; users[S.myTeam]&&(users[S.myTeam].featured=null) } }
  /* round 151: the names the roster held BEFORE the class arrives, so signing day can
     name the newcomers. Read only; endSeason is untouched. */
  const _sgBefore=((SEA&&SEA.roster&&SEA.roster[S.myTeam])||[]).map(p=>p&&{n:p.n,p:p.p,r:p.r});
  endSeason(rng,Object.assign({userTeam:S.myTeam,users:users,coach:null},
    LEAGUE.offseason.choices(P),{phil:P.phil,
    featured:(S.featured!==undefined?S.featured:null), deploy:S.deploy||null}), A, oldTeam);
  try{ signingCapture(_sgBefore) }catch(e){}
  S.featured=null;
  /* commitOffseason's main path does not render, so signing day would depend on whatever
     happens to draw next. MEASURED by pressing the real control: after a commit the
     screen still showed the offseason. The capture is the only entry point this feature
     has, so it draws itself. */
  try{ if(typeof signingOn==="function"&&signingOn()){ save(); render() } }catch(e){}
}

/* One coach's year, written into their own book. In a hot seat every coach
   calls this for themselves before the world moves on. */
/* team: the team this coach just coached, which is not S.myTeam if they have
   already taken another job this offseason */
function writeSeasonHistory(team){
  S.history=S.history||[];
  S.history.push(seasonEntry(team||S.myTeam));
  h2hBank(team||S.myTeam);
}
/* Head to head, every opponent (Ian: the rivalry record before a game, for any team you've played): your games,
   whichever team you coached, banked when a season is written; the season under way is counted live. Starts
   from Nov 2026: earlier seasons kept no game-by-game results except the rivalries' series. */
function h2hGames(team){
  const out=[];
  (SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(g=>{ if((g.home===team||g.away===team)&&g.winner!==undefined)out.push(g) }));
  if(typeof SEA.postGamesFor==="function")SEA.postGamesFor(team).forEach(x=>{ const g=x[0]||x; if(g&&out.indexOf(g)<0)out.push(g) });
  return out;
}
function h2hAdd(H,team,g){
  const opp=g.home===team?g.away:g.home, r=H[opp]=H[opp]||{w:0,l:0,d:0};
  const ms=g.home===team?g.hp:g.ap, os=g.home===team?g.ap:g.hp;
  if(g.winner===team)r.w++; else if(g.winner&&g.winner!=="draw"&&!g.draw)r.l++; else r.d++;
  r.y=SEA.year; r.s=`${ms}-${os}`; r.won=g.winner===team?1:g.winner&&!g.draw&&g.winner!=="draw"?0:0.5;
  /* round 149: the aggregate across the meetings, so a rivalry can say HOW it has gone and not only that it has.
     Additive: a career that predates this starts accumulating from its next banked season, and nemFact words
     itself from the meetings it can actually account for rather than claiming the lot. */
  if(ms!==undefined&&os!==undefined){ r.gf=(r.gf||0)+ms; r.ga=(r.ga||0)+os; r.gn=(r.gn||0)+1;
    if(os>ms&&os-ms>(r.worst||0))r.worst=os-ms }
}
function h2hBank(team){
  if(S.h2hY===SEA.year)return; S.h2hY=SEA.year;
  const H=S.h2h=S.h2h||{}; h2hGames(team).forEach(g=>h2hAdd(H,team,g));
}
/* your record against opp, banked plus this season so far */
function h2hWith(opp){
  const B=(S.h2h||{})[opp], r=B?Object.assign({},B):{w:0,l:0,d:0};
  if(S.h2hY!==SEA.year){ const H={}; h2hGames(S.myTeam).forEach(g=>{ if(g.home===opp||g.away===opp)h2hAdd(H,S.myTeam,g) });
    const c=H[opp]; if(c){ r.w+=c.w; r.l+=c.l; r.d+=c.d; r.y=c.y; r.s=c.s; r.won=c.won } }
  return r.w+r.l+r.d?r:null;
}

/* seasonTeam: the team coached this season. If the coach has just changed
   jobs, S.myTeam is already the new one; the season belongs to the old. */
function endSeason(rng,choices,act,seasonTeam){
  if(SEA.phase!=="done"||!rng||!act)return;
  const my=seasonTeam||S.myTeam, rk=SEA.poll.rankMap();
  const result=SEA.seasonResult(my);
  const teamRows={};
  NAMES.forEach(t=>{teamRows[t]=[SEA.rec[t][0],SEA.rec[t][1],rk[t]]; if(LEAGUE.draws)teamRows[t].push((SEA.drw&&SEA.drw[t])||0);
    else if(SEA.otl)teamRows[t].push(null,SEA.otl[t]||0)});   // [w,l,rank,draws]
  const {confChamps,post,pnote,cfpOf}=SEA.postRecord();
  LEAGUE.rivals.record(U,SEA);
  if(typeof tdCarry==="function")tdCarry(U);   // round 83: the season's trades into next season's rosters, before the careers are banked
  if(typeof cuCarry==="function"){ cuCarry(U); mvCarry(U); cuHome(SEA); mvHome(SEA) }   /* the men who came up, and the ones who sat out for them (60_callups) */
  SEA.bankCareers(U); mvBank(U,SEA);
  SEA.bankPeople(U);   // round 111
  if(S.calls){ const keep={}, pre=SEA.year+":";
    Object.keys(S.calls).forEach(k=>{if(k.indexOf(pre)===0)keep[k]=S.calls[k]});
    S.calls=keep;
    if(S.callAuto){ const ka={}; Object.keys(S.callAuto).forEach(k=>{if(k.indexOf(pre)===0)ka[k]=S.callAuto[k]}); S.callAuto=ka } }
  if(U.coach[S.myTeam])U.coach[S.myTeam].q=Math.round(Math.max(-40,Math.min(60,S.career.rep*0.62)));
  // the entry is written before the offseason runs: promotion, relegation
  // and realignment move teams, and the season belongs to the group it was played in
  const entry=seasonEntry(my);
  /* round 145 (soccer): bank who finished in Europe's places while the finished season is still in SEA.
     LEAGUE.position reads SEA.table, so once the offseason has run the table is gone and the next season's
     European field would be unknowable. Gated inside on the career's own engine. */
  if(LEAGUE.euro&&LEAGUE.euro.bank)try{ LEAGUE.euro.bank(U,SEA) }catch(e){}
  if(typeof bankStory==="function")bankStory(entry);   // its comeback and collapse; the head-to-head with each coach (round 41)
  /* round 149: and the head-to-head with each CLUB, which was banked only in a shared seat. writeSeasonHistory
     calls h2hBank, and it is reached only from the hot-seat branch above, so a solo career never banked a club
     record at all: measured, a season that finished 0-4 against Toronto had S.h2h empty and S.h2hY undefined,
     and h2hWith("Toronto") returned the record live before the summer and null after it. The card's own line
     says "against them in your games" and shows the year of the last meeting, so it always meant to be the
     career's record; in a solo career it could only ever show the season in progress. This is the asymmetry
     behind Bich's Cleveland, who beat his club five times and was never remembered. Banked here, in the same
     window as the story and for the same reason: the finished season is still in SEA. */
  try{ h2hBank(my) }catch(e){}
  const known=new Set(); NAMES.forEach(t=>(U.roster[t]||[]).forEach(p=>{ if(p)known.add(p) }));   // who was on a roster before the summer
  if(typeof peopleBank==="function"&&!isHotSeat())peopleBank(entry,my);   // round 111: the room's stories (core 93_morale)
  const mgrJ=mgrPre(my);
  const hofJ=typeof hofPre==="function"?hofPre(my):[];   // the club's book: everybody who played this season (core 91_hall)
  const before=!isHotSeat()&&U.roster&&U.roster[my]?U.roster[my].filter(Boolean).map(p=>({n:p.n,r:p.r})):null;
  const B=LEAGUE.offseason.run(U,rng,SEA.healthy(),SEA.elo,SEA.rec,choices);
  if(eng26())U.rc26=recentre26(U);   // engine 26: the league held to its opening level and spread (core 20_engine)
  if(typeof cuSummer==="function")cuSummer(U,B,isHotSeat()?S.coaches.map(c=>c.myTeam):[my]);
  if(typeof peopleDepart==="function"&&before)peopleDepart(before,entry,my);   // round 111: who left, and how
  const off=Object.assign({},act,B);
  const exp=S.expNow||expectations();
  const miles=milestones(SEA.rec[my][0],SEA.rec[my][1],result,rk[my],my);
  S.history.push(Object.assign(entry,{
    miles:miles, exp:exp.t, program:Math.round(U.program[my]),
    teams:teamRows, top10:SEA.poll.order().slice(0,10),
    groupChamps:confChamps, seeds:cfpOf, post:post, pnote:pnote,
    awards:{mvp:(SEA.mvpRace(3)||[]).map(x=>({n:x.n,p:x.p,t:x.t,r:x.r,c:x.c,line:x.line})),
      team:SEA.awardTeam(my)},
    coaching:{fired:off.fired.indexOf(my)>=0, firedList:off.fired, nFired:off.fired.length,
      hires:(off.hires||[]).slice(0,60), poached:(off.poached||[]).slice(0,12),
      coordMoves:(off.coordMoves||[]).slice(0,6),
      coachNow:(U.coach&&U.coach[my])?{n:U.coach[my].n,q:U.coach[my].q,t:U.coach[my].t}:null},
    league:LEAGUE.historyExtras(SEA,off,my)}));
  // hot seat: the other coaches' entries for this season were written at the
  // hand-over, before the league had finished its year. Complete them now.
  (S.coaches||[]).forEach((c,i)=>{
    if(i===(S.turn||0)||!c.history)return;
    const e=c.history.find(x=>x.year===SEA.year&&!x.teams); if(!e)return;
    const t=e.team, before=c.history.filter(x=>x!==e);
    Object.assign(e,{program:Math.round(U.program[t]),
      exp:(c.expNow||expectations(t)).t,
      miles:milestones(SEA.rec[t][0],SEA.rec[t][1],e.result,rk[t],t,before),
      teams:teamRows, top10:SEA.poll.order().slice(0,10),
      groupChamps:confChamps, seeds:cfpOf, post:post, pnote:pnote,
      awards:{mvp:(SEA.mvpRace(3)||[]).map(x=>({n:x.n,p:x.p,t:x.t,r:x.r,c:x.c,line:x.line})),
        team:SEA.awardTeam(t)},
      coaching:{fired:off.fired.indexOf(t)>=0, firedList:off.fired, nFired:off.fired.length,
        hires:(off.hires||[]).slice(0,60), poached:(off.poached||[]).slice(0,12),
        coordMoves:(off.coordMoves||[]).slice(0,6),
        coachNow:(U.coach&&U.coach[t])?{n:U.coach[t].n,q:U.coach[t].q,t:U.coach[t].t}:null},
      league:LEAGUE.historyExtras(SEA,off,t)});
  });
  if(typeof hofPost==="function")hofPost(hofJ,off); mgrPost(mgrJ);
  distinctLeague(U,1); distinctNewcomers(U,known);   // college: the summer's unmet newcomers take names free on their roster
  U.schedV=4;                                            // (schedOrder; 3: round 71; 4: round 79)
  U.engV=ENGINE_NOW;                                     // a new season on the current engine (round 71)
  if(typeof sportAdopt==="function")sportAdopt(U);      // football's line and tight end: after the summer's choices, which are kept by the old places
  delete S.schedLock;                                    // a new season draws its own, the same way every time
  attrSync(U,trainFocus(),true);                              // round 87: the summer's change, spread across each player's attributes
  // a promotion or a firing belongs to its season: kept by step, last season's were replayed into this one on every
  // reload (a coordinator fired in week 4 last year was fired again, and a whole season went to "Interim staff": Muse)
  archiveSeason();   // round 172: keep the season's own games before the clears below take them
  S.uStart=snap(U); S.off=null; S.plans={}; S.played={}; S.carousel=null; S.promos={}; S.fires={}; S.choiceYear=U.year; delete S.talks;
  S.seasonSeed=(S.seasonSeed*1103515245+12345)>>>0;
  S.steps=0; rebuild(); S.expNow=expectations(); pcAim(); skipOffDaysNow();   // round 110: the opening day off too
  if(isHotSeat()){
    // a new season: every coach's expectations for the team they now coach,
    // no plans carried over from last year, and coach 1 goes first
    stashCoach();
    S.coaches.forEach(c=>{c.expNow=expectations(c.myTeam); c.plans={}; c.promos={}; c.fires={}});
    loadCoach(0);
  }
  /* round 137 (Grokbot: "the same stale line then sits under the Season 2 hub", in four of its seven games): render
     draws gamePageView before it looks at the view, so a game page left open was still open after the summer was
     committed, and last season's game is not in the new season's record. Whatever was being looked at belonged to
     the season that just ended. */
  /* round 137, the second pass: it cleared two of the three, and the team page is the third. */
  paneToResult();
  flash={type:"offseason"}; view="team"; save(); render(); tally("next");
}

/* ============ rendering ============ */
/* a rank beside a name: college's poll and soccer's table position mean something; the pro leagues' 1-25 ranking
   didn't (round 67, Ian: "relevant in college football, not in other sports"), so they show records instead */
function ranksMean(){ return !!LEAGUE.position||LEAGUE.id==="cfb"||LEAGUE.id==="ncaab" }
/* round 137 (Ian: "the poll should show others receiving votes"). The teams just outside the top 25, in the poll's
   own order, with their records. There are no ballots in this model: the ranking is a score, not a count of votes,
   so no vote totals are invented and none are shown. What the line tells you is what a real poll's line tells you,
   which teams are next. Only the two poll leagues call it; a pro league's tab is a ranking and has no such line. */
function orvHTML(n){ try{ if(!SEA.poll||typeof SEA.poll.order!=="function")return "";
  const o=SEA.poll.order(); if(!o||o.length<=RANK_TOP)return "";
  const next=o.slice(RANK_TOP,RANK_TOP+(n||10)).filter(Boolean); if(!next.length)return "";
  const rec=t=>{ const r=SEA.rec&&SEA.rec[t]; return r?` <span class="orvr">${r[0]}&ndash;${r[1]}</span>`:"" };
  return `<div class="grouphead">Others receiving votes</div><div class="orv">`
    +next.map(t=>`<span class="orvt${t===S.myTeam?" mine":""}" style="--tc:${teamInk(t)}">${esc(t)}${rec(t)}</span>`).join("")
    +`</div>` }catch(e){ return "" } }
function rkTag(r){return ranksMean()&&r&&r<=RANK_TOP?`<span class="rk" title="${LEAGUE.position?"Table position":"Ranked No. "+r}">${LEAGUE.position?"":"#"}${r}</span>`:""}   // "#8", so it reads as a ranking, not part of a code

function gameLine(g,mine,step){
  const hw=g.winner===g.home;
  const best=Math.min(g.hrank||999,g.arank||999);
  const ups=g.hrank&&g.arank?(hw?g.hrank>g.arank:g.arank>g.hrank):false;
  const cls="game"+(best<=RANK_TOP?" marquee":"")+(ups&&best<=RANK_TOP?" upset":"")+(mine?" mine":"");
  const side=(t,s,r,w,seed,rec)=>`<div class="side ${w?'w':''}">${
    seed?`<span class="sdchip">${seed}</span>`:rkTag(r)}
    <span class="nm">${TL(t)}</span>${rec?`<span class="grec">${rec}</span>`:""}
    <span class="sc">${s}</span></div>`;
  const chips=[];
  if(g.title)chips.push(`<span class="chip ttl">${esc(g.title)}</span>`);
  if(g.site)chips.push(`<span class="chip ttl">${esc(g.site)}</span>`);
  if(ups&&best<=RANK_TOP)chips.push(`<span class="chip up">Upset</span>`);
  if(g.neutral&&!g.site&&!g.title)chips.push(`<span class="chip">Neutral</span>`);
  if(LEAGUE.draws){ if(g.draw)chips.push(`<span class="chip">Draw</span>`); else if(g.margin<=1)chips.push(`<span class="chip">One goal</span>`) }
  else if(g.margin<=((typeof SPORT!=="undefined"&&SPORT.closeMargin)||3))chips.push(`<span class="chip">${(typeof SPORT!=="undefined"&&SPORT.closeLabel)||"One score"}</span>`);   // baseball: one run (round 56: "ONE SCORE" on 4-1 and 7-4: Instinct)
  const rv=LEAGUE.rivals.name(g.home,g.away);
  if(rv)chips.push(`<span class="chip riv">${esc(rv)}</span>`);
  if(typeof bmChip==="function"){ const c=bmChip(g); if(c)chips.push(c) }
  // round 136 (Ian): tap a played game to open its page
  const gp=step!==undefined&&step!==null&&g.hp!==undefined?` data-gamepage="${gpKey(g,step)}" role="button" tabindex="0" style="cursor:pointer"`:"";
  return `<article class="${cls}"${gp}><div class="edge" style="${mine?`background:${teamInk(g.winner)}`:""}"></div><div class="gbody">
    ${LEAGUE.homeFirst?side(g.home,g.hp,g.hrank,hw&&!g.draw,g.hseed,g.hrec)+side(g.away,g.ap,g.arank,!hw&&!g.draw,g.aseed,g.arec)
      :side(g.away,g.ap,g.arank,!hw,g.aseed,g.arec)+side(g.home,g.hp,g.hrank,hw,g.hseed,g.hrec)}
    ${chips.length?`<div class="meta">${chips.join("")}</div>`:""}${gp?"":gameSheetHTML(g,mine,step)}${watchBtnHTML(g,step)}</div></article>`;
}
/* round 110 (Ian: "Box scores are still drop down ... a page to see a box score in a more engaging form like the ones I
   check on ESPN"; "it would be cool to see one of those graphs that shows teams probability of winning over time"): a
   game's own page, opened from a score in the schedule. The score by period, the win chance over the game (the live
   chance's own model, liveChance, read after each stretch or drive), both sides' team stats and players, and Watch. A
   computer game keeps no play-by-play: it's played again from its own dice (replayGame), as Watch does; nothing kept. */
let gameSel=null;
let archY=0, archSel=null;   // round 172: which archived season's games are open
/* round 137 (Grokbot, in the top three fixes of five of its seven games): every postseason game opened "That game
   isn't in this season's record". SEA.weeks is the regular season's own record and the postseason never writes to it:
   each sport keeps its games in SEA.rounds (and college football its bowls, both colleges their conference titles),
   so looking in weeks alone could not find the Liberty Bowl, the play-in, a play-off leg or a Wild Card game. The
   game is found at read time rather than stamped with its step when it is played, so a tester's save made on the
   published build opens its games too. */
function postGames(){ const out=[]; if(!SEA)return out;
  const add=a=>{ if(Array.isArray(a))for(const g of a)if(g&&g.home&&g.hp!==undefined)out.push(g) };
  const bag=v=>{ if(!v||typeof v!=="object")return; if(Array.isArray(v))add(v); else for(const k of Object.keys(v))add(v[k]) };
  bag(SEA.rounds); bag(SEA.bowls); bag(SEA.titles); bag(SEA.ctGames); return out }
/* round 146: which competition a cup-shaped game belongs to. Soccer pushes a European tie cup-shaped, because
   it needs a cup's semantics, and the stake row then labelled it with the FA Cup's own tag and rule: the
   player's screen read "FA CUP  A European night against Real Betis ... Level after ninety: extra time, then
   penalties". A league can answer per game with LEAGUE.cup.tagFor / ruleFor; everything else is unchanged. */
/* round 146: the line under the opponent's name on a next-game card. It was recStr(opp) plus
   LEAGUE.conf.names[CONF[opp]], and a club outside this league is in neither store, so a European night read
   "Bayern Munich  0-0-0 . undefined" on the player's own screen: the tenth instance this round of a club outside
   NAMES reaching a store keyed by NAMES, and the first that printed the word undefined where anyone can see it.
   An outside club has no English league record and no division, so it shows what it does have, its country,
   through LEAGUE.conf.labelFor. */
function oppLine(t){ const C=LEAGUE&&LEAGUE.conf;
  const inLeague=typeof CONF!=="undefined"&&CONF[t]!==undefined;
  if(inLeague){ const d=C&&C.names&&C.names[CONF[t]];
    return recStr(t)+(d!==undefined&&d!==null?' &middot; '+esc(d):'') }
  const v=(C&&C.labelFor)?C.labelFor(t):null;
  return v?esc(v):'' }
/* Which screen the draw button opens, and what it is called. It was hard-wired to the FA Cup's own tab, so
   on a European night "See the draw" took the player to the FA Cup draw, a competition they were not playing
   that night. A league answers per game; every other cup keeps the cup tab and the old words. */
function cupViewTab(g){ const C=LEAGUE&&LEAGUE.cup;
  return (C&&C.viewTabFor&&C.viewTabFor(g))||"1" }
function cupViewLabel(g){ const C=LEAGUE&&LEAGUE.cup;
  return (C&&C.viewLabelFor&&C.viewLabelFor(g))||(C&&C.groups?"See the Cup":"See the draw") }
function cupTagFor(g){ const C=LEAGUE&&LEAGUE.cup;
  return (C&&C.tagFor&&C.tagFor(g))||(C&&C.tag)||"CUP" }
/* round 155 (Instinct: a Carabao tie labelled "FA CUP", and a Carabao win sending you "into the fourth
   qualifying round"). Round 146 gave a cup a per-game tag/rule/tab for Europe but left the ROUND TABLE and the
   NAME hard-wired to LEAGUE.cup, which in soccer is the FA Cup. A Carabao round index then read the FA Cup's
   table, whose first two entries are qualifying rounds, so winning the Carabao FIRST round announced the fourth
   qualifying round (measured: CUP_ROUNDS[1].name is "fourth qualifying round" where LCUP_ROUNDS[0].name is
   "first round"), and winning the thing would have said "FA Cup winners". Same shape as tagFor, same fallback. */
function cupRoundsFor(g){ const C=LEAGUE&&LEAGUE.cup;
  return (C&&C.roundsFor&&C.roundsFor(g))||(C&&C.rounds)||[] }
function cupNameFor(g){ const C=LEAGUE&&LEAGUE.cup;
  return (C&&C.nameFor&&C.nameFor(g))||(C&&C.name)||"Cup" }
function cupRuleFor(g){ const C=LEAGUE&&LEAGUE.cup;
  const r=(C&&C.ruleFor&&C.ruleFor(g)); return (r!=null?r:((C&&C.rule)||"")) }
function gamePageGame(){ if(!gameSel||!SEA)return null;
  /* round 172: a key that names a PAST season is answered by the archive first, and deliberately before the current
     season is searched: the same two teams meet again next year, so searching SEA first would open this season's
     fixture under last season's key. */
  if(gameSel.y!==undefined&&gameSel.y!==null&&+gameSel.y!==SEA.year){ const a=archGame(gameSel); if(a)return a; }
  // a series plays the same two teams in the same building up to four times, so the key carries which game it was
  const match=x=>x&&gpSame(x,gameSel);
  if(gameSel.series==="~"){ const g=postGames().filter(match)[gameSel.no]; if(g)return {g,w:gameSel.w} }
  const W=SEA.weeks&&SEA.weeks[gameSel.w];
  if(W&&W.games){ const g=W.games.find(match); if(g)return {g,w:gameSel.w} }
  for(const g of postGames())if(match(g))return {g,w:gameSel.w};
  return archGame(gameSel) }   // round 172: and a key with no year still finds an archived game if this season has none
const GP_PER={nba:[4,"Q"],ncaab:[2,"H"],nhl:[3,"P"],epl:[2,"H"],mlb:[9,""]};
/* WHERE a game's own half-way break is, and WHAT IT IS CALLED. Round 166 made the half-reveal card show a score
   the game really stood at and left its LABEL lying: it picked the recorded point nearest 0.38 of the final total
   and headed it HALFTIME, so Muse's 17 December review caught pro basketball showing 48-53 as halftime when the
   second quarter had ended 66-76. Hockey has no half at all and was getting the same word.
   Every sport's ledger already carries its periods, so nothing needs guessing: football's entries are drives with
   their own `q`, and the other five carry `seg`, which maps to a period through GP_PER and SEGS exactly as the
   line score above does. [period to break after, the label, the line under the score] */
const GP_BREAK={nba:[2,"HALFTIME","Second half under way"],ncaab:[1,"HALFTIME","Second half under way"],
  epl:[1,"HALF TIME","Second half under way"],nhl:[2,"SECOND INTERMISSION","Third period under way"],
  mlb:[5,"AFTER FIVE","The sixth is under way"],
  nfl:[2,"HALFTIME","Second half under way"],cfb:[2,"HALFTIME","Second half under way"]};
/* The break's NAME does not depend on the walk succeeding. Measured on 97 cards across the seven, 5 fall back to
   the old hashed pair because the walk finds no usable break point, and every one of those printed HALFTIME:
   wrong in hockey, which has no half, and in baseball, and the wrong spelling in soccer. The sport always knows
   what its own break is called, so the label comes from GP_BREAK whether or not a score could be read. */
function gpBreakLabel(){ const B=(typeof GP_BREAK!=="undefined"&&GP_BREAK)?GP_BREAK[LEAGUE.id]:null; return B?B[1]:"" }
function gpBreakFoot(){ const B=(typeof GP_BREAK!=="undefined"&&GP_BREAK)?GP_BREAK[LEAGUE.id]:null; return B?B[2]:"" }
function gpPeriodOf(d){ if(!d)return null;
  if(d.q!==undefined)return d.q;                                  /* football: the drive's own quarter, 1-based */
  const P=GP_PER[LEAGUE.id]; if(!P||typeof SEGS==="undefined")return null;
  const per=SEGS/P[0]; if(!per)return null;
  return Math.floor((d.seg||0)/per)+1 }
function gpLineCols(D){ let cols=[], H=[], A=[];   /* a game's score by period: the game page's table, and the cards the 3D view puts up at a break and at the end */
  if(D[0].q!==undefined){ cols=["1","2","3","4"]; H=[0,0,0,0]; A=[0,0,0,0]; let ot=0,oth=0,ota=0;
    D.forEach(d=>{ const q=d.q>=5?4:d.q-1; if(q>=4){ ot=1; if(d.home)oth+=d.pts||0; else ota+=d.pts||0; return } if(d.home)H[q]+=d.pts||0; else A[q]+=d.pts||0 });
    if(ot){ cols.push("OT"); H.push(oth); A.push(ota) } }
  else { const P=GP_PER[LEAGUE.id]; if(!P||typeof SEGS==="undefined")return null; const per=SEGS/P[0]; cols=[...Array(P[0])].map((_,i)=>P[1]+(i+1)); H=cols.map(()=>0); A=cols.map(()=>0);
    let ph=0, pa=0, ot=false, oh=0, oa=0;
    D.forEach(d=>{ const sh=d.sh, sa=d.sa; if(sh==null)return; const dh=sh-ph, da=sa-pa; ph=sh; pa=sa;
      if(d.ot||d.so||(d.seg||0)>=SEGS){ ot=true; oh+=dh; oa+=da; return } const k=Math.min(P[0]-1,Math.floor((d.seg||0)/per)); H[k]+=dh; A[k]+=da });
    if(ot){ cols.push(LEAGUE.id==="mlb"?"X":"OT"); H.push(oh); A.push(oa) } }
  return {cols,H,A} }
function gpLineScore(g){ const D=g.drives||[]; if(!D.length)return ""; const C=gpLineCols(D); if(!C)return ""; const cols=C.cols, H=C.H, A=C.A;
  const T=v=>v.reduce((a,b)=>a+b,0), row=(t,v,sc)=>`<tr><td class="gpt">${esc(tAb(t))}</td>${v.map(x=>`<td>${x}</td>`).join("")}<td class="gptot">${sc}</td></tr>`;
  return `<table class="gpline"><tr><th></th>${cols.map(c=>`<th>${c}</th>`).join("")}<th>T</th></tr>${row(g.away,A,g.ap)}${row(g.home,H,g.hp)}</table>` }
function gpWinChart(g,w){ const D=g.drives||[]; if(!D.length||typeof liveChance!=="function")return "";
  let pre; try{ pre=LEAGUE.wdl?withPlan("balanced",()=>LEAGUE.wdl(g.home,g.away,true,!!g.neutral)):[withPlan("balanced",()=>winProb(g.home,g.away,true,!!g.neutral)),0] }catch(e){ return "" }
  /* round 137: the chart used the plan's own chance as the prior behind every point, so its "start N%" contradicted
     both the card and the live bar's "before the game" figure. The bar already does this right (94_staffplan.js:425):
     the prior moves from the card's figure at kickoff to the plan's as the game is played, so the first reading gives
     nothing away and the late points, where the prior counts, are the plan's. The chart now blends the same way, so
     all four surfaces agree. A game that is not yours has one prior and is drawn exactly as before. */
  const old=g._w!==undefined, kept=old?g._pre:S.planPre&&S.planPre[planPreKey(w,g.cup?1:0)];   /* a game out of the archive has its own; one kept before 25 December 2026 has none, and says nothing */
  let pre0=pre;
  if(kept&&kept.c!=null&&(g.home===S.myTeam||g.away===S.myTeam)){ const mine=g.home===S.myTeam, c=kept.c/100, k=planCardPct(kept)/100;
    pre=[mine?c:1-c,0]; pre0=[mine?k:1-k,0] }
  const blend=t=>{ const q=Math.max(0,Math.min(1,t)); return pre0.map((x,i)=>q*x+(1-q)*(pre[i]!=null?pre[i]:x)) };
  const sig=LIVE_SIG[LEAGUE.id]||10, pts=[[0,pre0[0]+(pre0[1]||0)/2]];
  D.forEach((d,i)=>{ const sc=liveScore(d); if(sc[0]==null)return; const tau=liveTau(d), poss=d.q!==undefined?(d.home?1:-1):0;
    const c=i===D.length-1?(g.hp>g.ap?1:g.hp<g.ap?0:0.5):liveChance(sc[0]-sc[1],tau,blend(tau),sig,poss); const p=Array.isArray(c)?c[0]+(c[1]||0)/2:c;
    pts.push([Math.min(1,1-tau),p]) });
  /* your side's chance, home or away (Grokbot, 24 December 2026: "start 22% Washington" under Detroit's own game) */
  const start=Math.round((g.away===S.myTeam?1-pre0[0]-(pre0[1]||0):pre0[0])*100);   /* to win, as the card and the live bar say it: the line itself counts a draw as half (Grokbot: soccer's 13% and 26%) */
  const flip=g.away===S.myTeam, up=flip?g.away:g.home, dn=flip?g.home:g.away; if(flip)pts.forEach(q=>q[1]=1-q[1]);
  const W=600,Hh=150,x=t=>(t*W).toFixed(1),y=p=>((1-p)*Hh).toFixed(1), path=pts.map((q,i)=>(i?"L":"M")+x(q[0])+","+y(q[1])).join(" ");
  return `<div class="gpwin"><div class="gpwinlab"><span>${esc(up)}</span><span>win chance through the game</span></div>
    <svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" class="gpwinsvg" role="img" aria-label="${esc(up)}'s chance to win through the game"><line x1="0" y1="${Hh/2}" x2="${W}" y2="${Hh/2}" class="gpmid"/><path d="${path}" class="gpline1" vector-effect="non-scaling-stroke"/></svg>
    <div class="gpwinlab"><span>${esc(dn)}</span><span>${old&&!kept?"":`start ${start}% ${esc(tAb(up))}${kept?"":" (about: from the rosters now)"}`}</span></div></div>` }
/* round 121: the recap at the top of the game page: the newspaper line, your game's big moments, and each side's best
   performers from the box (statProd, the awards' own measure, on the game's line) */
/* round 174 (Grokbot's goal, 0 of 70 names opened from a game page): every man in the box, among the top performers and
   in the words above them opens his page. Only on the game page: the same box is drawn in a live match */
let GP_NM=0;
function boxNm(t,n){ const s=boxName(n); return GP_NM&&typeof plSafe==="function"?plSafe(t,n,s):esc(s) }
function gpNameIn(h,g,BL){ if(!BL||!h)return h; const by={}, cl=(g.home+" "+g.away).split(/\s+/); ["home","away"].forEach(sd=>(BL[sd]||[]).forEach(r=>{ const w=String(r.n||"").split(" "), s=w.slice(1).join(" "); if(!s||!findPl(g[sd],r.n))return; by[r.n]=by[r.n]?null:[g[sd],r.n]; if(s.length>2&&cl.indexOf(s)<0)by[s]=s in by?null:[g[sd],r.n] }));
  const K=Object.keys(by).filter(k=>by[k]).sort((a,b)=>b.length-a.length); if(!K.length)return h; const rx=new RegExp("(^|[^\\p{L}])("+K.map(k=>esc(k).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\p{L}])","gu"), un={}; K.forEach(k=>{ un[esc(k)]=by[k] });
  let inL=0; return h.split(/(<[^>]*>)/).map(x=>{ if(x[0]==="<"){ if(/^<(span|button)[^>]*(data-player|data-team)/.test(x))inL=1; else if(/^<\/(span|button)/.test(x))inL=0; return x } return inL?x:x.replace(rx,(m,a,b)=>a+plLink(un[b][0],un[b][1],b)) }).join("") }
function gpRecap(g,w){ let h=""; try{
  const hl=typeof gameHeadline==="function"?gameHeadline(g,w):""; if(hl)h+=`<div class="hhead" style="margin:8px 0 4px">${hl}</div>`;
  /* round 137 (Ian: "game summaries are too thin"): the paragraph under the line, every figure out of the box */
  const st=typeof gameStory==="function"?gameStory(g,w):""; if(st)h+=`<div class="gstory">${st}</div>`;
  const my=S.myTeam, mine=g.home===my||g.away===my;
  if(mine&&typeof momentsOf==="function"){ const M=momentsOf(g,my); if(M.length)h+=`<div class="momentcard">${M.map(x=>`<div class="mline"><b>${esc(x.h)}.</b> ${x.l}</div>`).join("")}</div>` }
  const BL=typeof boxLines==="function"?boxLines(g,w,true):null; try{ h=gpNameIn(h,g,BL) }catch(e){}
  if(BL&&typeof statProd==="function"&&typeof statLine==="function"){
    // baseball's season measure ranks a closer's one inning over a home run: its own game score (the night's line)
    const BS=typeof isPitcher==="function", ip=o=>Math.floor(o/3)+"."+(o%3);
    const gs=r=>{ const L=r.s||{}; if(!BS)return statProd(r.pos,Object.assign({g:1},L));
      return isPitcher(r.pos)?((L.ip||0)>=9?(L.ip||0)/3*1.5+(L.k||0)-(L.er||0)*2:0):(L.h||0)*2+(L.hr||0)*4+(L.rbi||0)*2+(L.bb||0)+(L.r||0) };
    const bsTxt=r=>{ const L=r.s||{}; return isPitcher(r.pos)?`${ip(L.ip||0)} IP, ${L.k||0} K, ${L.er||0} ER`:`${L.h||0} for ${L.ab||0}${L.hr?", "+(L.hr>1?L.hr+" HR":"HR"):""}${L.rbi?", "+L.rbi+" RBI":""}${L.bb?", "+L.bb+" BB":""}` };
    const top=sd=>(BL[sd]||[]).map(r=>({r,v:gs(r)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,2);
    const row=(sd,x)=>`<div class="fnote" style="display:flex;align-items:center;gap:8px;margin:3px 0">${typeof faceSVG==="function"?faceSVG(x.r.n,teamColor(g[sd]),30,((SEA.roster[g[sd]]||[]).find(p=>p&&p.n===x.r.n)||{}).age):""}<span><b>${plSafe(g[sd],x.r.n)}</b> <span class="dpos">${esc(String(x.r.pos).replace(/\d+$/,""))}</span> ${tNm(g[sd])}: ${esc(String(BS?bsTxt(x.r):statLine(x.r.pos,Object.assign({g:1},x.r.s))).replace(/ in 1 games?$/,"").replace(/,? (\d+ games?|1 game)$/,"").replace(/(\d+)(?:\.0)? (PPG|RPG|APG|BPG|SPG)/g,(m,n,k)=>n+" "+({PPG:"pts",RPG:"reb",APG:"ast",BPG:"blk",SPG:"stl"}[k])))}</span></div>`;   // one game's line, not a season's averages
    /* round 151: a sport may name its own top performers (football picks the best at each role across BOTH
       sides, after Ian saw his own weak quarterback listed for leading his club). The other six keep the
       best two of each side. */
    let P=null; try{ if(typeof sportTopPerformers==="function")P=sportTopPerformers(g,BL,gs) }catch(e){ P=null }
    const T=(P&&P.length)?P.map(x=>row(x.sd,x)).join("")
      :["away","home"].map(sd=>top(sd).map(x=>row(sd,x)).join("")).join("");
    if(T)h+=`<div class="grouphead">Top performers</div>${T}` }
  }catch(e){} return h }
function gamePageView(){ const PV=gpvFind(gameSel); if(PV)return gpvHTML(PV);   /* a fixture not played yet: its preview (95_gamepreview) */
  const G=gamePageGame(); if(!G)return `<button class="skip small" data-gameback>&larr; Back</button><p>That game isn't in this season's record.</p>`;
  const g0=G.g, g=g0.drives?g0:(replayGame(g0,G.w)||g0), when=LEAGUE.dates&&LEAGUE.dates[G.w]||"";
  const tail=g0.pens?" (pens)":g0.ot?(g0.so?" (SO)":" (OT)"):"";
  let box=""; GP_NM=1; try{ box=boxHTML(g,true,G.w).replace('<details class="boxscore" open><summary>Box score</summary>','<div class="boxscore gpbox">').replace(/<\/details>$/,"</div>") }catch(e){} GP_NM=0;
  const canWatch=!!(g0.drives||(SEA._rp&&SEA._rp.has([G.w,g0.home,g0.away,g0.cup?1:0].join("|"))));
  return `<div class="gpage"><button class="skip small" data-gameback>&larr; Back</button>
    <div class="gphead"><div class="gpteam"><span>${TL(g0.away)}</span><b>${g0.ap}</b></div><div class="gpmeta">FINAL${esc(tail)}<br><span>${esc(when)}${(()=>{ /* round 153: the conditions the match was played in. Same pure
          call as the forecast, so the game page and the card before kick-off always agree. */
          if(typeof wxFor!=="function")return "";
          const at=(g0.neutral&&g0.site)?g0.site:g0.home;
          const w=wxFor(at,g0.away,SEA.year,G.w);
          return w?" &middot; "+esc(wxWords(w)):"" })()}${g0.title?" &middot; "+esc(g0.title):""}</span></div><div class="gpteam"><b>${g0.hp}</b><span>${TL(g0.home)}</span></div></div>   <!-- round 137 (Ian: "from the Game page to the team"): both sides open their club page, in its own ink -->
    ${gpLineScore(g)}${gpRecap(g,G.w)}${gpWinChart(g,G.w)}
    ${canWatch?`<button class="rewatch" data-gpwatch="1">Watch game highlights</button>`:""}
    ${box||`<p class="fnote">No box score was kept for this game.</p>`}</div>` }
/* round 81: watch any game in the league: a computer game this season is played again from its own dice on the tap
   (replayGame) and shown as a rewatch; nothing is kept */
function watchBtnHTML(g,step){ if(step===undefined||step===null||g.hp===undefined||!SEA||!SEA.roster)return "";
  if(g.drives&&g.drives.length){ const id=++sheetN; WATCHG[id]=[g,step,1]; return `<button class="rewatch wgame" data-watchg="${id}">Watch</button>` }   // round 136 (Ian): your own game too, as it was played
  if(g.drives||!SEA._rp)return "";
  if(!SEA._rp.has([step,g.home,g.away,g.cup?1:0].join("|")))return "";
  const id=++sheetN; WATCHG[id]=[g,step]; return `<button class="rewatch wgame" data-watchg="${id}">Watch</button>` }
let WATCHG={};
/* round 79: tap a played game for its box score: yours with the full box (the play-by-play is kept), any other from
   the players' logs */
/* round 121 (Ian, three times: "these dropdown box scores are not good: you should be able to click into the game"):
   a played game opens its own page (gamePageView: the line score, the win chance through the game, the recap, the key
   moments, team stats and the box score), not a dropdown */
/* round 137: one key builder for every screen that writes one, so a card, a score button and a Game page button all
   name the same game. The series and game number go in only where the game has them, so every other key keeps its
   four fields and no regular-season screen moves. */
/* a key says the day, the two teams and, in a series, which game of it. Round 174 (Grokbot: "GAME PAGE opened Miami v
   Kansas"): the same two can meet twice after the season (a conference tournament, then March), so where that key would
   open another game, it carries this one's place among theirs instead ("~") */
function gpSame(x,s){ return x.home===s.home&&x.away===s.away&&!!x.cup===!!s.cup&&(s.series==null||s.series==="~"||(String(x.series)===s.series&&x.gameNo===s.no)) }
function gpKeyFor(g,step,open,pool){ const ser=g.series!=null&&g.gameNo!=null, s={w:+step,home:g.home,away:g.away,cup:!!g.cup,series:ser?String(g.series):null,no:ser?+g.gameNo:null};
  let tail=ser?`|${esc(String(g.series))}|${g.gameNo}`:""; try{ const o=open(s); if(o&&o!==g){ const i=pool.filter(x=>x&&gpSame(x,{home:g.home,away:g.away,cup:g.cup})).indexOf(g); if(i>=0)tail="|~|"+i } }catch(e){}
  return `${step}|${esc(g.home)}|${esc(g.away)}|${g.cup?1:0}${tail}` }
function gpKey(g,step){ return gpKeyFor(g,step,s=>{ const k=gameSel; gameSel=s; try{ const r=gamePageGame(); return r&&r.g }finally{ gameSel=k } },postGames()) }
function gpButton(g,step,lab){ if(step===undefined||step===null||g.hp===undefined)return "";
  return `<button class="rewatch gplink" data-gamepage="${gpKey(g,step)}">${esc(lab||"Game page")}</button>` }
/* a playoff series, game by game, each to its own page with the box score (Muse, 30 December 2026: "simmed series keep no box score"; the lines were kept, and nothing in the bracket opened them) */
function seriesGamesHTML(x){ const G=(x&&x.games||[]).filter(g=>g&&g.winner); if(!G.length)return "";
  return `<div class="bscores">${G.map((g,i)=>{ const t=`G${i+1} ${tAb(g.winner)} ${Math.max(g.hp,g.ap)}-${Math.min(g.hp,g.ap)}`; return g._st==null?`<span>${esc(t)}</span>`:`<button class="bsgame" data-gamepage="${gpKey(g,g._st)}" aria-label="Game ${i+1}: ${esc(g.winner)} ${Math.max(g.hp,g.ap)}-${Math.min(g.hp,g.ap)}, box score">${esc(t)}</button>` }).join("")}</div>` }
function gameSheetHTML(g,mine,step){ if(step===undefined||step===null||g.hp===undefined||typeof boxHTML!=="function")return "";
  return gpButton(g,step);
  let b=""; try{ b=g.drives&&g.drives.length?boxHTML(g,false,step):"" }catch(e){ b="" }
  if(b)return b;
  // round 79: drawn when it's opened, not with the page (a busy day's Scores came to 1.6 MB with every sheet drawn)
  let L=null; try{ L=typeof boxLines==="function"?boxLines(g,step):null }catch(e){ L=null } if(!L)return "";
  const id=++sheetN; SHEETS[id]=()=>{ try{ return gameSheet(g,step) }catch(e){ return "" } };
  return `<details class="boxscore" data-sheet="${id}"><summary>Box score</summary></details>` }
let SHEETS={}, sheetN=0;
function sheetFill(d){ if(!d||d.dataset.filled||!d.dataset.sheet)return; const f=SHEETS[d.dataset.sheet]; d.dataset.filled="1"; if(f)d.insertAdjacentHTML("beforeend",f()) }
function bindSheets(){ try{ document.querySelectorAll("details[data-sheet]").forEach(d=>{ d.addEventListener("toggle",()=>{ if(d.open)sheetFill(d) }); if(d.open)sheetFill(d) }) }catch(e){} }

/* ---- watching a game ---- */
let watch=null;   // {g, script, i, timer}

function watchSeed(g){
  return (g.hp*7919 + g.ap*104729 + (g.week||0)*131 + (g.home.length*17) + g.away.length)>>>0;
}

/* round 81: a game that isn't yours ends with who won, not WIN or LOSS (mine is the away side's score then) */
function watchRes(g,mine,theirs,pens){ const my=S.myTeam; if(g.home===my||g.away===my)return mine>theirs?"WIN":"LOSS";
  if(mine===theirs&&!pens&&!g.pens)return "DRAW"; const homeWon=theirs>mine||(mine===theirs&&(g.pens==="home"||g.pens===g.home));
  return esc(String(homeWon?g.home:g.away).toUpperCase())+" WIN" }
function speedMult(){
  const k=S.watchSpeed||"normal";
  const f=SPEEDS.find(s=>s[0]===k);
  return f?f[1]:1;
}
function watchGap(){
  const n=Math.max(1,watch.script.length);
  // round 107: Slow is slow enough to study. A whole rewatch took 7.2s of rows over the speed (21s on Slow), where the
  // live game takes minutes (Instinct: on Slow the clock went from 16:15 to 8:00 in about six seconds, some eight times
  // the live Slow pace). Now 30s at Fast, about 70s at Normal and 110s on Slow; Very fast as quick as before.
  const m=speedMult(); return Math.max(120,Math.min(4000,Math.round((m>=2?7200/m:30000/Math.pow(m,1.2))/n)));
}
/* playback speeds for watching a game (live or a replay) */
const SPEEDS=[["slow",0.34,"Slow"],["normal",0.52,"Normal"],["fast",1.0,"Fast"],["rapid",2.1,"Very fast"]];

function tickWatch(){
  if(!watch)return;
  if(watch.timer){clearTimeout(watch.timer);watch.timer=null}
  if(watch.hl===undefined)watch.hl=typeof hlWatchPlan==="function"?hlWatchPlan(watch):null;   // round 73: the clips on the pitch
  watch.hlWait=false;
  render();
  if(!watch.paused && watch.i<watch.script.length){
    watch.timer=setTimeout(()=>{ if(!watch)return;   /* put away while the row waited */
      // the next row's drive plays its clips first, and the row waits for them (round 73)
      const ms=watch.i+1<watch.script.length&&typeof hlWatchAt==="function"?hlWatchAt(watch.i+1):0;
      if(ms){ watch.hlWait=true; watch.timer=setTimeout(()=>{ if(!watch)return; watch.hlWait=false; watch.i++; tickWatch() },ms) }
      else { watch.i++; tickWatch() } },watch.i<0?650:watchGap());
  }
}
function stepWatch(){
  if(!watch)return;
  if(typeof hlSkip==="function"&&HL.cur&&(!live||live.done)){ watch.hlWait=false; hlSkip() }
  if(watch.i<watch.script.length){ if(watch.i+1<watch.script.length&&typeof hlWatchAt==="function")hlWatchAt(watch.i+1); watch.i++;}
  tickWatch();
}
/* round 164 (Ian: "a Watch Game button that I thought let you watch the whole thing as you want"). It did let you
   watch it and step forward; what it could not do was go BACK or land on a chosen moment. Both are cheap here because
   the rewatch is stateless: every sport draws `watch.script.slice(0,watch.i+1)` and each row carries its own clock and
   its own score, so any index renders on its own and seeking is a re-slice, not a replay. Seeking pauses, because a
   scrub that then ran on would take the moment away again. */
/* round 164: going BACK has to bring the clips back with it. hlWatchAt walks a one-way counter (P.next), so a drive
   whose clips have played is finished for ever, and the first measurement of the scrubber found exactly that: six clips
   going forward through a stretch and none at all the second time, the words returning without the pitch. Rewinding the
   counter to the drive the row you land on belongs to lets it play again. The staging budget is left alone on purpose:
   hlSeen holds the drive objects, so a replayed drive is already in it and counts once, however often it is watched. */
function watchRewind(n){
  const P=watch&&watch.hl; if(!P||!P.end||!P.end.length)return;
  let own=P.end.findIndex(e=>e>n); if(own<0)own=P.end.length-1;
  while(own>0&&P.end[own-1]===P.end[own])own--;   // a drive that added no row of its own belongs with the one before it
  if(P.next<=own)return;
  P.next=own;
  /* the counter alone was not enough: soccer still played its moment once and then nothing, because a sport's own
     clips() reads the staging budget, and a drive already in hlSeen had spent its share. Put the drives being
     rewound back to unseen, so watching a moment a second time is the first showing again. The count stays bounded
     by the number of drives, since a drive leaves the list before it can be added to it twice. */
  if(watch.g&&watch.g.drives&&P.seen&&P.seen.length){
    const back=watch.g.drives.slice(own);
    P.seen=P.seen.filter(d=>back.indexOf(d)<0);
    P.staged=P.seen.length;
    if(P.clipped!=null)P.clipped=Math.max(0,Math.round(P.clipped*P.staged/Math.max(1,P.staged+back.length)));
  }
}
function backWatch(){
  if(!watch)return;
  if(typeof hlSkip==="function"&&HL.cur&&(!live||live.done)){ watch.hlWait=false; hlSkip() }
  watch.paused=true; S.watchStep=true;
  watch.i=Math.max(0,(watch.i||0)-1);
  watchRewind(watch.i);
  tickWatch();
}
/* the moment under the thumb, in whatever words the sport's own row carries */
function watchAtLabel(r,n){
  if(!r)return "";
  if(r.clock!=null)return (r.q!=null?"Q"+r.q+" ":"")+r.clock;
  if(r.m!=null)return String(r.m)+(typeof LEAGUE!=="undefined"&&LEAGUE&&LEAGUE.id==="epl"?"'":"");
  if(r.half!=null)return String(r.half);
  return "#"+(n+1);
}
function seekWatch(n){
  if(!watch||!watch.script)return;
  if(typeof hlSkip==="function"&&HL.cur&&(!live||live.done)){ watch.hlWait=false; hlSkip() }
  watch.paused=true; S.watchStep=true;
  watch.i=Math.max(0,Math.min(watch.script.length-1,Math.round(+n||0)));
  watchRewind(watch.i);
  tickWatch();
}
const PRESS_AT={};
function togglePause(){
  if(!watch)return;
  watch.paused=!watch.paused;
  S.watchStep=watch.paused; save();
  tickWatch();
}
try{ if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&typeof watch!=="undefined"&&watch){ e.preventDefault(); stopWatch(false) } }) }catch(e){}
function stopWatch(finish){
  if(watch&&watch.timer)clearTimeout(watch.timer);
  if(watch&&(!live||live.done)&&typeof hlSkip==="function"&&HL.cur){ watch.hlWait=false; hlSkip() }
  if(finish&&watch){watch.i=watch.script.length;watch.timer=null;render();return}
  watch=null; render();
}

function prefersReduced(){
  try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}
}

function liveRec(team){
  const w=SEA.rec[team][0], l=SEA.rec[team][1];
  if(reveal!=="half")return [w,l];
  const g=heroGame();
  if(!g||(g.home!==team&&g.away!==team))return [w,l];
  if(g.draw)return [w,l];                                  // a draw: neither column
  return g.winner===team?[w-1,l]:[w,l-1];
}

function liveConf(team){
  const w=SEA.confrec[team][0], l=SEA.confrec[team][1], o=(SEA.confotl&&SEA.confotl[team])||0;   // [wins, losses (overtime ones included), overtime losses]
  if(reveal!=="half")return [w,l,o];
  const g=heroGame();
  if(!g||!g.conf||(g.home!==team&&g.away!==team))return [w,l,o];
  if(g.draw)return [w,l,o];
  return g.winner===team?[w-1,l,o]:[w,l-1,g.ot&&LEAGUE.tracksOT?o-1:o];
}

/* the game the result card shows: on a cup night the cup tie, otherwise
   the league game (Rewatch must replay the same one) */
function heroWeekGame(W,my){
  return (flash&&flash.cup?W.games.find(x=>x.cup&&(x.home===my||x.away===my)):null)
    ||W.games.find(x=>!x.cup&&(x.home===my||x.away===my))||W.games.find(x=>x.home===my||x.away===my)||null;
}
function heroGame(){
  const my=S.myTeam;
  if(flash&&flash.type==="week"){
    const W=SEA.weeks[flash.step];
    if(W)return heroWeekGame(W,my);
  }else if(flash&&flash.type==="post"){
    return lastPostGame(my);
  }
  return null;
}
/* your latest postseason game: pools run latest round first, and a series
   puts several of yours in one round (the first found was game 1, which made
   every result card in a series show game 1) */
function lastPostGame(my){
  for(const p of SEA.postPools()){ const m=p.filter(x=>x.home===my||x.away===my); if(m.length)return m[m.length-1] }
  return null;
}

function heroResult(){
  const my=S.myTeam;
  let g=null,label="",cupG=null;
  if(flash&&flash.type==="week"){
    const W=SEA.weeks[flash.step];
    if(W){g=heroWeekGame(W,my);label=W.label;
      cupG=W.games.find(x=>x.cup&&x!==g&&(x.home===my||x.away===my))||null;
      // leagues that number steps by calendar day name your game by your count
      if(g&&LEAGUE.myGameLabel)label=LEAGUE.myGameLabel(SEA.weeks.slice(0,flash.step+1)
        .filter(w=>w.games.some(x=>!x.cup&&(x.home===my||x.away===my))).length);
      if(g&&g.cup){label=g.title; cupG=null}}
  }else if(flash&&flash.type==="post"){
    g=lastPostGame(my);
  }
  if(!g)return "";
  const won=g.winner===my;
  const opp=g.home===my?g.away:g.home;
  /* The card draws ONLY when the ledger gave a break score. Round 166's whole point was that this card never shows
   a score the game cannot be proven to have stood at, and the fallback to the old hashed pair (g.hh/g.ah) broke
   that: measured over 97 cards in the seven, 5 fell back, and one of those five printed the FINAL score as the
   half-time score, which gives the result away and is the one thing the suspense rule forbids outright. So a game
   whose ledger yields no verified break now goes straight to its result card: 5 games in 97 lose the beat, and no
   game is shown a number the ledger cannot stand behind. */
  const hv=halfReveal58(g);
  const half=(reveal==="half"&&!!hv);
  /* Engine 58: the flashed score must be one the game REALLY stood at. Stored hh/ah come from a hash over the FINAL
     score (80_season.js:260), each side shrunk independently, so the pair need not lie on the game's own
     progression: measured over a season a club, 309 of 426 games across the seven showed a scoreline that never
     happened, every game in both footballs and both basketballs. Where the game carries its own ledger (`drives`,
     with sh/sa running totals: the user's own games, which are exactly the ones a card is drawn for) take a real
     scoreline from it instead. Older engines keep the hash, so a played season is unchanged. */
  const hh=hv?hv.h:g.hh, ah=hv?hv.a:g.ah;
  const ms=half?(g.home===my?hh:ah):(g.home===my?g.hp:g.ap);
  const os=half?(g.home===my?ah:hh):(g.home===my?g.ap:g.hp);
  const cur=SEA.poll.rankMap(), pv=SEA.prevRank;
  let move="";
  if(pv&&pv[my]){
    const d=pv[my]-cur[my];
    const T=RANK_TOP;
    if(cur[my]<=T&&pv[my]>T)move=`<div class="hmove up">${LEAGUE.text.entered}${cur[my]}</div>`;
    else if(cur[my]>T&&pv[my]<=T)move=`<div class="hmove dn">${LEAGUE.text.dropped||"Dropped out of the poll"}</div>`;
    else if(cur[my]<=T&&d>0)move=`<div class="hmove up">&#9650; Up ${d} to #${cur[my]} in ${esc(LEAGUE.text.ranking||"the rankings")}</div>`;
    else if(cur[my]<=T&&d<0)move=`<div class="hmove dn">&#9660; Down ${-d} to #${cur[my]} in ${esc(LEAGUE.text.ranking||"the rankings")}</div>`;   // what dropped (Grokbot: "Down 3 to 86")
    else if(cur[my]<=T)move=`<div class="hmove flat">Holding at #${cur[my]} in ${esc(LEAGUE.text.ranking||"the rankings")}</div>`;
  }
  if(LEAGUE.position&&LEAGUE.positionLine)move=`<div class="hmove flat">${LEAGUE.positionLine(my)}</div>`;
  // a playoff game says where the series stands, and a defeat that ends the season says so (Muse: Winnipeg's
  // Game 6 elimination looked exactly like a November game)
  if(flash&&flash.type==="post"&&!g.draw&&!half){
    const X=SEA.series&&g.series&&(SEA.series[g.series]||[]).find(x=>x.games&&x.games.indexOf(g)>=0);
    if(X){ const a=X.w[my]||0, b=X.w[opp]||0;
      move=X.winner===my?(SEA.champion===my?`<div class="hmove up">Champions: won the series ${a}&ndash;${b}</div>`:`<div class="hmove up">Series won ${a}&ndash;${b}: through to the next round</div>`)
        :X.winner?`<div class="hmove dn">Season over: ${g.series===finalRound()?(LEAGUE.text.lostFinal||"beaten in the final"):seriesRoundName(g)?`out in the ${esc(seriesRoundName(g))}`:(LEAGUE.text.outOf||"out of the playoffs")}, ${a}&ndash;${b} in the series</div>`   // a Finals defeat isn't "out of the playoffs" (Grokbot), and nor is a conference final one (Instinct)
        :`<div class="hmove flat">Series ${a}&ndash;${b}${a>b?": you lead":a<b?": they lead":": level"}</div>` }
    // a one-game knockout (football's playoffs and bowls) has no next game to look for: a defeat ends it there and then,
    // and says where (Grokbot, Instinct: the Wild Card loss read "Down 2 to #13" until the playoffs were simmed)
    // a conference tournament loss before Selection Sunday isn't the end of the season (Instinct, round 42)
    // ...nor after it, when the card is drawn again over a bracket you're in (Instinct, round 15: "Season over" above
    // "YOU'RE IN · 2 SEED"): a conference tournament game (g.ct) says what the field did
    else if(!won&&g.winner&&typeof NCAA_ROUNDS!=="undefined"&&(g.ct||!(SEA.field&&SEA.field.length))&&!(typeof SEA._nextFor==="function"&&SEA._nextFor(my)&&!g.ct)){
      const ctn=esc(String(g.title||"conference tournament").replace(/^(the )/i,"").replace(/ (First|Second|Quarter|Semi)[a-z]* ?(Round|final)s?$/i," Tournament").replace(/ Championship$/i,"").replace(/Tournament Tournament/,"Tournament"));
      const inF=SEA.field&&SEA.field.length&&SEA.seeds&&SEA.seeds[my];
      const rr=SEA.rec[my]||[0,0];   // review round: an 11-20 team was told Selection Sunday decides
      move=!(SEA.field&&SEA.field.length)?(typeof SEA.marchHope==="function"&&!SEA.marchHope(my)?`<div class="hmove dn">Out of the ${ctn}. At ${rr[0]}&ndash;${rr[1]} no at-large bid is coming: the season is over.</div>`:`<div class="hmove dn">Out of the ${ctn}. Selection Day decides the rest.</div>`)
        :inF?`<div class="hmove flat">Out of the ${ctn}, and into the NCAA Tournament: a ${SEA.seeds[my]} seed${SEA.region&&SEA.region[my]?`, ${esc(SEA.region[my])}`:""}.</div>`
        :`<div class="hmove dn">Out of the ${ctn}, and left out of the NCAA field.</div>` }
    // round 99 (Instinct: a 12-1 Miami told "Season over" after the ACC final, then seeded 2nd with a bye): a conference title
    // game is played before the playoff field is picked, so losing it isn't the end
    else if(!won&&g.winner&&g.conf&&!(SEA.field&&SEA.field.length))move=`<div class="hmove dn">Beaten in the ${esc(String(g.title||"conference championship").replace(/^(the )/i,""))}. The playoff field is picked next.</div>`;
    else if(!won&&g.winner&&(typeof SEA._nextFor==="function"?!SEA._nextFor(my):true))move=`<div class="hmove dn">Season over${g.title?`: beaten in the ${esc(String(g.title).replace(/^(the )/i,""))}`:""}</div>`;
    else if(won&&SEA.champion===my)move=`<div class="hmove up">Champions</div>` }
  const cupRes=LEAGUE.cup&&LEAGUE.cup.result?LEAGUE.cup.result(Object.assign({week:flash&&flash.step},g),my):null;   // a league's own line (the NBA Cup's group games, league games too)
  if(LEAGUE.evRes&&flash&&flash.type==="week")move=(move||"")+LEAGUE.evRes(g,my);
  if(cupRes)move=g.cup?cupRes:(move||"")+cupRes;
  else if(g.cup&&LEAGUE.cup){ const _RS=cupRoundsFor(g), _CN=cupNameFor(g), nx=_RS[g.round+1];
    // a level tie says how it was settled: a 0-0 "into the second round" read as a mystery (Ian)
    const how=g.pens?(won?"Won on penalties: ":"Lost on penalties: "):g.ot?(won?"Won in extra time: ":"Lost in extra time: "):"";
    move=`<div class="hmove ${won?'up':'dn'}">${how}${won?(nx?(how?"into the ":"Into the ")+esc(nx.name):(how?_CN+" winners":_CN.toUpperCase()+" WINNERS")):(how?"out of the "+_CN:"Out of the "+_CN)}</div><button class="rewatch seedraw" data-cupview="${cupViewTab(g)}">${esc(cupViewLabel(g))}</button>` }
  if(half)return `<div class="hero half">
    <div class="hlabel"><span class="live"></span>${esc((hv&&hv.label)||gpBreakLabel()||"HALFTIME")}${label?" &middot; "+esc(label):""}</div>
    <div class="hscore">${ms}<span>&ndash;</span>${os}</div>
    <div class="hopp">${haWord(g,my)} ${esc(opp)}</div>
    <div class="hfoot">${esc((hv&&hv.foot)||gpBreakFoot()||"Second half under way")}&hellip;</div></div>`;
  // the big nights in order (Instinct, round 15): what happened, what it means, and then, a tap away, the audit
  const banner=(won&&SEA.champion===my&&/Champions/.test(move||"")&&typeof titleNightHTML==="function"?titleNightHTML(my):"")+(won&&typeof netBtn==="function"?netBtn(my,g):"")+(typeof clinchHTML==="function"&&!(won&&SEA.champion===my)?clinchHTML(my):"")+(typeof rivBreakHTML==="function"?rivBreakHTML(g,my):"");
  const moment=!!banner||/Season over|Out of the|out of the|beaten in the|Champions|WINNERS|winners/.test(move||"");
  const audit=(()=>{ const st=flash&&flash.step; if(st===undefined||st===null)return "";
      const pl=planLineHTML(st,!!(LEAGUE.splitCup&&flash&&flash.cup)); if(!S.played)return pl;   // round 95: a simmed game has its plan line too
      return pl+impactHTML((S.played[callKey(st)]||[]).filter(p=>p.team===S.myTeam&&(!LEAGUE.splitCup||!!p.cup===!!(flash&&flash.cup)))) })()+readsHTML(flash&&flash.step);
  if(typeof M3!=="undefined")M3.endk=[g.home,g.away,won?"win":g.draw?"draw":"loss"];   // whose result card this is, for the 3D team on it (97_huddle3d); kept out of the markup, which the goldens read
  return `<div class="hero ${won?'win':g.draw?'draw':'loss'}${moment?" moment":""}" style="--tc:${teamInk(my)}">${moment?banner:""}
    <div class="hlabel">FINAL${g.pens?" (PENALTIES)":g.so?" (SHOOTOUT)":g.ot&&!LEAGUE.draws?" (OT)":g.ot?" (EXTRA TIME)":""} &middot; ${won?"WIN":g.draw?"DRAW":"LOSS"}${label?" &middot; "+esc(label):""}</div>
    <div class="hscore">${ms}<span>&ndash;</span>${os}</div>
    <div class="hopp">${haWord(g,my)} ${esc(opp)}</div>${(()=>{ const hl=typeof gameHeadline==="function"?gameHeadline(g,flash&&flash.step):"", st=typeof gameStory==="function"?gameStory(g,flash&&flash.step):"";
      return (hl?`<div class="hhead">${hl}</div>`:"")+(st?`<div class="gstory">${st}</div>`:"") })()}${typeof memPost==="function"?memPost(opp):""}${typeof rivPost==="function"?rivPost(opp):""}${typeof momentHTML==="function"?momentHTML(g,my,flash&&flash.step):""}${move}${moment?"":banner}${cupG?cupLineHTML(cupG,my):""}${moment&&audit?`<details class="audit"${!won&&/Season over|Out of the|out of the|beaten in the|eliminated/i.test(move||"")?" open":""}><summary>Your calls tonight, graded</summary>${audit}</details>`:audit}${guideNote("result",(audit?"Each call you made is graded here: a read against what they really did, a situation call against what your assistant would have done, replayed many times from that moment. Calls too close to separate aren't graded either way. ":"")+"Below: the box score, every player's line from this game, and Rewatch, the game again from the start.")}
    <div style="display:flex;gap:8px;flex-wrap:wrap">${flash&&flash.step!=null?gpButton(g,flash.step,"Game page"):""}${SEA.roster?`<button class="rewatch" data-rewatch="1">Rewatch</button>`:""}</div></div>`;
}
/* the first few reads: how to read the panel */
function firstReadTip(){
  if(S.readTally&&S.readTally.n>=3)return "";
  if(S.guide===true&&!(S.seen&&S.seen.g_call_read)&&!GUIDE_SEEN.g_call_read)return "";   // the coach's note says it, once
  return `<div class="evtip">First reads: look for the number marked &#9650; or &#9660;, well away from the league average. That's how they're playing. Pick the answer that beats it, then see if you were right after the game.</div>`;
}
/* round 110: right, fair and wrong, every read you made (a season counted before round 110 has no fair: said as it was) */
const SHORT_READS=false;   // round 136: the old rows, kept for a test that wants them
function tallyWords(Y){ if(!Y||!Y.n)return "none yet"; if(!Y.v&&Y.fair==null)return `${Y.right} of ${Y.n} right (reads graded before this version)`;
  const f=Y.fair||0, w=Math.max(0,Y.n-Y.right-f); return `${Y.right} right, ${f} fair, ${w} wrong, of ${Y.n} reads you made (your assistant's aren't counted)` }
/* the season's tally of your reads and calls, kept on the team page all year */
function tallyHTML(){
  const T=S.readTally, led=typeof ledgerLine==="function"?ledgerLine():"";
  if(!T||!T.n)return led?`<div class="grouphead">Your calls</div><div class="tallycard"><div><div class="fnote tallynote">${esc(led)}</div></div></div>`:"";
  const Y=T.yr&&T.yr[SEA.year], lab=typeof TALLY_LABEL!=="undefined"?TALLY_LABEL:"Reading the game this season";
  const pct=(a,b)=>b?Math.round(100*a/b):0;
  return `<div class="grouphead">Your calls</div><div class="tallycard">
    <div class="tallybig">${Y&&Y.n?`${Y.right}<span>/${Y.n}</span>`:"&mdash;"}</div>
    <div><div class="fname">${esc(lab)}</div>
    <div class="fnote">${Y&&Y.n?esc(tallyWords(Y))+" this season &middot; ":"None yet this season &middot; "}${T.right} of ${T.n} right in your career</div>
    ${led?`<div class="fnote tallynote"><b>${esc(led)}</b></div>`:""}${readsByMonthHTML()}
    ${typeof TALLY_NOTE!=="undefined"?`<div class="fnote tallynote">${esc(TALLY_NOTE)}</div>`:""}
    ${(()=>{ const sm=simmedThisSeason(); return sm.sim?`<div class="fnote tallynote">Only games you watch count: you watched ${sm.watched} of your ${sm.all} game${sm.all===1?"":"s"} this season, and simmed ${sm.sim}.</div>`:"" })()}</div></div>`;
}
/* your reads month by month this season (round 61, Instinct: a long season needs a way to see whether you're getting
   better). Daily leagues only, from the games you watched; shown once two months have graded reads. */
function readsByMonthHTML(){
  if(!LEAGUE.daily||!LEAGUE.dates||!S.played)return "";
  const pre=SEA.year+":", M={}, order=[];
  Object.keys(S.played).forEach(k=>{ if(k.indexOf(pre)!==0)return; const st=+k.slice(pre.length), d=LEAGUE.dates[st]; if(!d)return;
    const m=String(d).split(" ")[0];
    S.played[k].forEach(p=>{ if(p.team!==S.myTeam||!p.reads)return; p.reads.forEach(x=>{ if(!readGraded(x))return;
      if(!M[m]){ M[m]={n:0,r:0,st:st}; order.push(m) } M[m].n++; if(x.right)M[m].r++ }) }) });
  const ms=order.sort((a,b)=>M[a].st-M[b].st); if(ms.length<2)return "";
  return `<div class="fnote tallynote">By month: ${ms.map(m=>`${esc(m)} ${M[m].r}/${M[m].n}`).join(" &middot; ")}</div>
    <div style="display:flex;gap:4px;align-items:flex-end;height:28px;margin-top:4px" aria-hidden="true">${ms.map(m=>{ const f=M[m].r/M[m].n;
      return `<div title="${esc(m)}" style="flex:1;max-width:36px;height:${Math.max(3,Math.round(28*f))}px;background:var(--sodium);opacity:${M[m].n>=5?1:0.5};border-radius:2px"></div>` }).join("")}</div>`;
}
/* this season's games of yours: watched live (they can hold calls) or simmed (they can't) */
function simmedThisSeason(){
  const my=S.myTeam, pre=SEA.year+":";
  // postseason games too: a bowl was watched but not counted ("watched 5 of your 12" after 13: Grokbot)
  // each game once: college basketball's conference tournament sits in both lists ("watched 4 of your 39" after a
  // 31-5 season: Instinct, round 16)
  const G=new Set();   // the post list is [game, label] pairs, and holds games the weeks have too (a title game)
  SEA.weeks.forEach(W=>W.games.forEach(g=>{ if(g.home===my||g.away===my)G.add(g) }));
  if(typeof SEA.postGamesFor==="function")SEA.postGamesFor(my).forEach(x=>{ const g=Array.isArray(x)?x[0]:x; if(g)G.add(g) });
  const all=G.size;
  const watched=Object.keys(S.played||{}).filter(k=>k.indexOf(pre)===0).reduce((c,k)=>c+S.played[k].filter(p=>p.team===my).length,0);
  return {all:all, watched:Math.min(watched,all), sim:Math.max(0,all-watched)};
}
/* your reads in this week's live games, right or wrong, and the season's tally */
function readsHTML(step){
  if(step===undefined||step===null||typeof readText!=="function"||!S.played)return "";
  const P0=(S.played[callKey(step)]||[]).filter(p=>p.team===S.myTeam&&(!LEAGUE.splitCup||!!p.cup===!!(flash&&flash.cup)));
  const P=P0.filter(p=>p.reads||p.judged);
  // a game you watched with no call in it gets a line, not silence (Instinct: a 34-23 win moved on without a word)
  const au=((S.callAuto||{})[callKey(step)]||[]).length, asked=Math.max(0,((S.calls||{})[callKey(step)]||[]).length-au);
  // the calls your assistant took while the game wasn't in the balance: said, not graded (Grokbot: "graded separately")
  const auLine=opnGame(step)?`<div class="readnone">Your assistant called it until you took over. Only your own calls are graded.</div>`:au?`<div class="readnone">Your assistant took ${au===1?"one call":au+" calls"} that couldn't change much tonight (the game out of reach, or the options too close to matter); ${au===1?"it isn't":"they aren't"} graded.</div>`:"";
  if(P0.length&&!P.length){
    // every call shown and left to the assistant: "none of the moments came up" was false (round 39)
    if(asked&&P0.some(p=>(p.impact||[]).length))return auLine?`<div class="reads">${auLine}</div>`:"";   // yours are judged above, against the assistant
    if(asked)return `<div class="reads"><div class="readnone">You left ${asked===1?"tonight's call":"all "+asked+" of tonight's calls"} to your assistant, so there's nothing of yours to grade.</div>${auLine}</div>`;
    return `<div class="reads"><div class="readnone">No calls for you tonight: ${au?`the game was never in the balance at the moments that would have asked one, so your assistant took ${au===1?"it":"all "+au}`:"none of the moments that ask one came up"}. Nothing to grade.</div></div>` }
  const R=[].concat(...P.map(p=>p.reads||[])), CL=[].concat(...P.map(p=>p.closes||[]));
  const closeLines=CL.map(c=>`<div class="read na"><span>&ndash;</span><div><b class="readlab">Close either way:</b> ${esc(c.h)}: you chose "${esc(c.pick)}". ${c.opts.map(o=>`"${esc(o[0])}" won ${o[1]}%`).join(", ")} of replays, too close to call right or wrong.</div></div>`).join("");
  // calls made, none close enough to grade: say so, or the card looks broken
  if(!R.length){ const n=P.reduce((a,p)=>a+(p.judged||0),0);
    const c=P.map(p=>p.close).filter(Boolean)[0];
    const deb=c?`<div class="readnone"><b>${esc(c.h)}</b>: you chose "${esc(c.pick)}". ${c.opts.map(o=>`"${esc(o[0])}" won ${o[1]}%`).join(", ")} of replays: the options were that close, so the game turned on the plays, not the call.</div>`:"";
    return n?`<div class="reads"><div class="readnone">${n===1?"Your call this game":"None of your "+n+" calls this game"} ${n===1?"didn't make":"made"} a real difference to your chances, so ${n===1?"it isn't":"none is"} graded.</div>${CL.length?closeLines:deb}${auLine}</div>`:auLine?`<div class="reads">${auLine}</div>`:"" }
  const Y=S.readTally&&S.readTally.yr&&S.readTally.yr[SEA.year];
  // the same verdict twice (a read confirmed at half-time, a goalie kept twice) reads once, counted (Instinct)
  // each line says which call it was (a right game plan beside a wrong read looked like a contradiction,
  // and two identical lines couldn't be told apart: Grokbot)
  // a read goes by its own headline, the name it had on screen and in the line above ("First intermission" up top
  // and "First read" below read as two calls: round 39); the scouting report by that name
  const seen={}, label=x=>{ const k=x.k, n=seen[k]=(seen[k]||0)+1;
    if(k!=="prep"&&k!=="rest"&&k!=="call"&&x.h)return String(x.h).replace(/<[^>]+>/g,"");
    return k==="prep"?"Scouting report":k==="read"?(n===1?"First read":n===2?"Second read":"Read "+n):k==="flank"?"The flank":k==="goalie"?"Your goalie":k==="close"?"Crunch time":k==="third"?"Third-period read":k==="rest"?"Your starters":"" };
  // one line per read, starting with what you chose: merged lines ("First read and second read: ...") hid which choice
  // was graded and made the tally jump by more than the lines shown (Grokbot)
  // round 71: a report left to the assistant ("Wait and see: leave it to your assistant") is his, said as his and not
  // graded as yours (Instinct: "You chose 'Wait and see' ... it cost you" on a call left to him; Ian: never blame me for
  // an assistant's decision)
  const lines=[]; R.forEach(x=>{ const pk=typeof readPickLabel==="function"?readPickLabel(x):"", lb=label(x);
    if(x.waited){ lines.push({t:"Left to your assistant. "+String(readText(x)).replace(/^\s*You waited/,"He waited"),right:x.right,un:true,n:1,lb:lb?[lb]:[],pk:pk}); return }
    // round 71 (Muse: "No verdict blames the player for following the shown report"): set up for what the report said most,
    // it's the better bet over a season (measured: +2.6 to +4.5 points a game), right or wrong on the night. Said so, and
    // not counted either way.
    if(x.k==="prep"&&x.followed){ lines.push({t:(pk?`You chose "${pk}", as the report said. `:"")+(x.right?"Right read.":"Fair read: following the report is the better bet over a season, and tonight it was wrong.")+" "+String(readText(x)).replace(/^(Your [^:]*right|You [^:]*wrong[^:]*):\s*they/,"They"),right:x.right,fair:!x.right,un:false,n:1,lb:lb?[lb]:[],pk:pk}); return }
    // round 93: an in-game read that answered the style tonight's numbers fit best (dp.best, from the same counts the call
    // shows) is never marked wrong (testers: graded wrong for reading the evidence as it stood); said as a surprise, not counted
    if((x.k==="read"||x.k==="goalie")&&x.fe&&!x.right&&!x.unclear){ lines.push({t:(pk?`You chose "${pk}", ${ENGINE_V>=21?"an answer to what tonight's numbers showed":"the answer to what tonight's numbers fit best"}. `:"")+"Fair read: the numbers pointed there, and they surprised you. "+readText(x),right:false,fair:true,un:false,n:1,lb:lb?[lb]:[],pk:pk}); return }
    lines.push({t:(pk?`You chose "${pk}". `:"")+readText(x),right:x.right,un:!!x.unclear,n:1,lb:lb?[lb]:[],pk:pk}) });
  // round 72: every graded read wrong in a win says so plainly (Instinct: "both calls graded wrong and the team still won
  // 124-109"); what a wrong read cost isn't measured, so the line claims no more than the result
  /* the calls that neither helped nor hurt go in one line, under the ones that were graded (Instinct, 31 December 2026: seven of them buried the two that mattered) */
  { const M=lines.filter(x=>x.un&&/neither helped nor hurt/.test(x.t)); if(M.length>1){ M.forEach(x=>lines.splice(lines.indexOf(x),1)); const C=new Map(); M.forEach(x=>{ const q=(/^"([^"]+)"/.exec(x.t)||[])[1]||x.pk; if(q)C.set(q,(C.get(q)||0)+1) });
      lines.push({t:`${M.length} other calls neither helped nor hurt${C.size?": "+[...C].map(([q,n])=>`"${q}"${n>1?` (${n})`:""}`).join(", "):""}.`,right:false,un:true,n:1,lb:[],pk:""}) } }
  const gr=lines.filter(x=>!x.un&&!x.fair), last=P[P.length-1], won=last&&last.mine>last.theirs;
  const anyway=won&&gr.length&&gr.every(x=>!x.right)?`<div class="readnone">${gr.length===1?"That read was":"Those reads were"} wrong, and you won anyway.</div>`:"";
  // round 120 (Ian: "too long, people won't read it all"): one short line a read (the call, your answer, the mark); the
  // reasons behind a tap
  const mk=x=>`<span>${x.un?"&ndash;":x.right?"&#10003;":x.fair?"~":"&#10007;"}</span>`, cls=x=>x.un?'na':x.right?'ok':x.fair?'fair':'no';
  const word=x=>x.un?(x.n&&/assistant/i.test(x.t)?"left to your assistant":"not graded"):x.right?"right":x.fair?"fair read":"wrong";
  const short=lines.map(x=>`<div class="read ${cls(x)}">${mk(x)}<div>${x.lb.length?`<b class="readlab">${esc(x.lb.join(" and "))}:</b> `:""}${x.pk?`"${esc(x.pk)}", `:""}${word(x)}</div></div>`).join("");
  const full=closeLines+lines.map(x=>`<div class="read ${cls(x)}">${mk(x)}<div>${x.lb.length?`<b class="readlab">${esc(x.lb.join(" and "))}:</b> `:""}${esc(x.t)}</div></div>`).join("")+anyway+auLine;
  // round 136 (Ian): no right/wrong rows after a game, only the dropdown; the season's reading is on the Dynasty page (tallyHTML)
  return SHORT_READS?`<div class="reads">${short}${full?`<details class="readmore"><summary>Why</summary>${full}</details>`:""}${Y&&Y.n>=3?`<div class="readtally">${typeof TALLY_LABEL!=="undefined"?TALLY_LABEL:"Reading the game this season"}: ${tallyWords(Y)}</div>`:""}</div>`
    /* Round 154 (Instinct, 14 December: "put the graded calls where they are seen: soccer and basketball hide
       the verdicts behind a collapsed panel"). It is all seven, not two: SHORT_READS is false everywhere. NOTE
       FOR IAN, because this reverses his own round 136 call ("no right/wrong rows after a game, only the
       dropdown"): the dropdown is still the only surface and is still collapsible, it simply arrives open, so
       the verdicts are seen without a tap. If he wants it shut again, it is the one word "open" below. */
    :full?`<div class="reads"><details class="readmore" open><summary>Your calls this game</summary>${full}</details></div>`:"";
}
/* a cup tie in the same week as the headline game: one line under it */
function cupLineHTML(g,my){
  const won=g.winner===my, opp=g.home===my?g.away:g.home, ms=g.home===my?g.hp:g.ap, os=g.home===my?g.ap:g.hp;
  const pens=g.pens?" on penalties":"";
  if(LEAGUE.cup&&LEAGUE.cup.result&&g.round===-1)return LEAGUE.cup.result(g,my).replace(/<button[\s\S]*$/,"");
  const nextR=LEAGUE.cup&&LEAGUE.cup.rounds[g.round+1];
  return `<div class="hmove ${won?'up':'dn'}">${esc(g.title)}: ${won?"beat":"lost to"} ${esc(opp)} ${ms}-${os}${pens}${
    won?(nextR?" &middot; into the "+esc(nextR.name):" &middot; CUP WINNERS"):" &middot; out"}</div>`;
}


/* ============ what's at stake ============ */
/* the odds line: one number, or (a league with draws) win, draw and loss */
/* what the "conference" count is: in the pro games and soccer it's division titles (Grokbot: "CONF 1" with no
   conference title, after a division win) */
function confWord(){ return LEAGUE.text.champsWord||(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab"?"Conf":"Division") }
/* a win chance as shown: never 100% or 0% (Ian: "a 100% win chance vs Phoenix"; nothing in sport is certain, and
   the engine's own tails reach 99.6%) */
function pctShown(p){ return Math.max(1,Math.min(99,Math.round(p*100))) }
const PLAN_OUT=[];   // round 88: the plan you picked, under any withPlan (the chance is the balanced curve plus your plan's fit)
function withPlan(pl,fn){ const was=plan; PLAN_OUT.push(was); plan=pl; try{ return fn() }finally{ plan=was; PLAN_OUT.pop() } }
function planPicked(){ return PLAN_OUT.length?PLAN_OUT[0]:plan }
/* round 110: the chance before your plan, for the card before a game (withPlan keeps the plan you picked in the chance,
   round 88's rule: the card moved with every plan click, and a player read the best plan off it: Grokbot, Muse). Once a
   game starts the plan is in it (the live bar). */
function planFree(fn){ const was=plan; PLAN_OUT.unshift("balanced"); plan="balanced"; try{ return fn() }finally{ plan=was; PLAN_OUT.shift() } }
function oddsHTML(me,opp,atHome,neutral,wp){
  if(LEAGUE.wdl){ const [w,d,l]=planFree(()=>LEAGUE.wdl(me,opp,atHome,neutral)), P=x=>Math.max(x>0?1:0,Math.min(99,Math.round(x*100)));
    return `<div class="odds"><span class="obar wdl"><i style="width:${P(w)}%"></i><b style="width:${P(d)}%"></b></span>
      <span class="opct">W ${P(w)}% &middot; D ${P(d)}% &middot; L ${P(l)}%</span><span class="olab">before the game</span>${ownMark(me)}</div>` }
  return `<div class="odds"><span class="obar"><i style="width:${(wp*100).toFixed(0)}%"></i></span>
        <span class="opct">${pctShown(wp)}%</span>
        <span class="olab">to win, before the game</span>${ownMark(me)}</div>${me===S.myTeam?injuredLine(opp,atHome,neutral):""}`;   // which number this is: the replays after a call are another (Instinct: "label every number's method")
}
/* the odds include your own choices: say so, since a point or two can hide
   in the rounding (Muse saw soccer's odds not move) */
function ownMark(me){
  if(me!==S.myTeam||!SEA)return "";
  // round 79: the card doesn't name who you're featuring (Ian: "It shouldn't say who you are featuring in the game card")
  const dep=S.deploy&&Object.keys(S.deploy).some(k=>S.deploy[k]&&S.deploy[k]!=="bal");
  if(!dep)return "";
  return `<span class="olab omark">with your ice time</span>`;
}
/* The chance shown is the engine's own: each league's curve, measured by
   playing thousands of games at each gap, and your gameplan's (the safe plan
   steepens it, the bold one flattens it). It was the textbook /400 in every
   sport: pro football's favourites showed 70% and won 84%, hockey's showed
   70% and won 63%, and the plan buttons never moved the number (Grokbot,
   Instinct). */
function wpScale(pl){ const K=(ENGINE_V>=25&&LEAGUE.tuning.wpK25)||(ENGINE_V>=14&&LEAGUE.tuning.wpK14)||LEAGUE.tuning.wpK;   /* engine 25: a refit where the shown chance ran ahead of the games (test/realism.js) */ return K?(K[pl]||K.balanced):400 }   // round 91: football's engine 14 has its own curve
/* The chance before a game is the engine's own, from the strengths the game will be played with: your lineup
   (a backup started), injuries, featuring, ice time, staff. It was worked out from the league's running ratings, so
   starting a backup 24 points worse moved nothing on screen while the game charged it in full (pro basketball 57%
   to 35%), and those ratings were badly calibrated (pro basketball's 96% won 87%, its 5% won 24%). Measured over
   four seasons a league, the engine's number holds: 95% wins 92-96%, 5% wins 2-6%. One number, every screen, and
   the same whichever plan is picked (Ian, round 33; the hub and roster screen disagreed by plan: Muse). Round 88
   (Ian): where a roster's shape makes a plan worth something (basketball, engine 11: shooters on "let it fly"), the
   chance adds that fit for the plan you've picked (sportPlanFit, measured), and the plan rows say which suits you. */
function gameEdge(me,opp,atHome,neutral){
  const hm=atHome||neutral, g={home:hm?me:opp, away:hm?opp:me, neutral:!!neutral};
  const ku=SEA.userTeam, kf=SEA.featured, kd=SEA.deploy;
  if(S.myTeam){ SEA.userTeam=S.myTeam; SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null }
  try{ const e=SEA.matchupElo(g,"balanced"), d=e.h-e.a; let x=(hm?d:-d)+(me===S.myTeam?planEdge(me,planPicked(),hm?d:-d,opp):0);   // round 89: your plan's fit and its own worth at this gap
    // round 89: the computer's club plays the plan its roster suits, and that fit is in the game too
    if(me===S.myTeam&&typeof sportPlanFit==="function"&&!(isHotSeat()&&coachIndexOf(opp)>=0)){ const op=cpuPlanOf(opp,hm?-d:d); if(op!=="balanced")x-=(typeof sportPlanFitC==="function"?sportPlanFitC(opp,op):sportPlanFit(opp,op))+(ENGINE_V>=15&&typeof sportPlanShift==="function"?sportPlanShift(op,hm?-d:d):0) }   // round 92: and that plan's own worth at their gap, as cpuPlanOf weighs it (an outgunned club taking risks: the chance read 81% where the engine won 70%)
    if(typeof sportTonightEdge==="function")x+=sportTonightEdge(me)-sportTonightEdge(opp);   // round 94: tonight's goalie (hockey's back-to-backs)
    return x }
  finally{ SEA.userTeam=ku; SEA.featured=kf; SEA.deploy=kd }
}
/* when an injury drags the chance down, say whose and by how much (Instinct: 13% in a playoff game with the starting
   quarterback out, and nothing on screen said why). With his injury taken away, the same engine. */
function injuredLine(opp,atHome,neutral){
  const my=S.myTeam; if(!opp||!SEA||!SEA.talent||!SEA.talent.inj)return "";
  const hurt=(SEA.talent.inj[my]||[]).filter(e=>e.w>0&&e.who); if(!hurt.length)return "";
  const g=SEA.nextGame?SEA.nextGame(my):null; if(atHome===null){ atHome=g?g.home===my:true; neutral=g?!!g.neutral:false }
  // on the headline's own basis (the balanced plan): computed under the plan you'd picked, the note read 73% beside a
  // headline of 62% on all six screens of a conference final (Muse, round 21; Instinct, round 16: 24% over 34%)
  const now=planFree(()=>winProb(my,opp,atHome,neutral)), keep=SEA.talent.inj[my];
  SEA.talent.inj[my]=keep.filter(e=>!(e.w>0&&e.who)); let fit; try{ fit=planFree(()=>winProb(my,opp,atHome,neutral)) }finally{ SEA.talent.inj[my]=keep }
  if(fit-now<0.03)return "";
  const names=hurt.slice().sort((a,b)=>a.m-b.m).slice(0,2).map(e=>esc(e.who)).join(" and ");
  return `<div class="oinj">${pctShown(now)}% without ${names} (injured); about ${pctShown(fit)}% with ${hurt.length>1?"them":"him"}.</div>`;
}
/* a league whose engine softens big mismatches (pro basketball: past 200 a gap counts half) shows the same softening,
   or its top chances overstate: shown 98%+ won 94.7% (round 39) */
function wpSoft(g){ const s=LEAGUE.tuning.softWp; if(!s)return g; const a=Math.abs(g); return a<=s[0]?g:Math.sign(g)*(s[0]+(a-s[0])*s[1]) }
function winProb(me,opp,atHome,neutral){
  let g=gameEdge(me,opp,atHome,neutral); if(typeof sportWpEdge==="function")g=sportWpEdge(g,atHome,neutral);   // round 112: a game's own reading of the edge (baseball, engine 26)
  return 1/(1+Math.pow(10,-wpSoft(g)/wpScale("balanced")));
}
/* what your own choices add in your games, the same edge the games use: a
   featured starter who's healthy, and hockey's ice time (Muse: featuring
   never moved the displayed win probability) */
function ownEdge(){
  let e=0; const R=SEA.roster&&SEA.roster[S.myTeam];
  if(S.featured!==null&&S.featured!==undefined&&R&&R[S.featured]&&typeof FEATURE_EDGE!=="undefined"
     &&!SEA.talent.active(S.myTeam).some(x=>x.idx===S.featured))e+=featureEdge(SEA,S.myTeam,S.featured);
  if(typeof deployEdge==="function"&&SEA.userTeam===S.myTeam)e+=deployEdge(SEA,S.myTeam);
  return e;
}

function confPosition(t){
  const c=CONF[t];
  if(c==="IND")return null;
  const mem=NAMES.filter(x=>CONF[x]===c).sort((x,y)=>{
    const px=SEA.confrec[x][0]/Math.max(1,SEA.confrec[x][0]+SEA.confrec[x][1]);
    const py=SEA.confrec[y][0]/Math.max(1,SEA.confrec[y][0]+SEA.confrec[y][1]);
    return py-px||SEA.confrec[y][0]-SEA.confrec[x][0]||SEA.elo[y]-SEA.elo[x];
  });
  return {pos:mem.indexOf(t)+1,of:mem.length,conf:LEAGUE.conf.names[c]};
}

function streakOf(t){
  let n=0,won=null;
  for(let i=SEA.weeks.length-1;i>=0;i--){
    const g=SEA.weeks[i].games.find(x=>!x.cup&&(x.home===t||x.away===t));
    if(!g)continue;
    if(g.draw)break;                      // a draw ends a run either way (it was counted as a loss)
    const w=g.winner===t;
    if(won===null)won=w;
    if(w!==won)break;
    n++;
  }
  return {n:n,won:won};
}

/* Returns the single most interesting thing riding on this game. */
function stakesFor(ng){
  const my=S.myTeam, opp=ng.home===my?ng.away:ng.home;
  const rk=SEA.poll.rankMap();
  // games left, not steps left: in the daily leagues a step is a day ("154 to play" at game 18 of 84: Grokbot)
  const wk=SEA.step, left=LEAGUE.daily?SEA.sched.filter(g=>!g.cup&&g.week>=wk&&g.week<LEAGUE.weeks&&(g.home===my||g.away===my)).length:LEAGUE.weeks-wk;
  const rec=SEA.rec[my], w=rec[0], l=rec[1];
  const cp=confPosition(my);
  const riv=LEAGUE.rivals.name(my,opp);
  const out=[];

  if(riv){
    const ser=LEAGUE.rivals.series(U,my,opp);
    let extra="";
    if(ser&&ser.streak&&ser.streak.n>=2)
      extra=ser.streak.team===my?` You've won ${ser.streak.n} in a row.`
                             :` They've won ${ser.streak.n} in a row.`;
    out.push({p:100,tag:"RIVALRY",
      l:`${riv[0].toUpperCase()+riv.slice(1)} is on the line.${extra}`});
  }

  const dr=(SEA.drw&&SEA.drw[my])||0;
  if(l===0&&w>=4&&!dr)out.push({p:90,tag:"UNBEATEN",
    l:`${w}-0 and counting. A perfect season is still live.`});
  else if(l===0&&w+dr>=6&&dr)out.push({p:88,tag:"UNBEATEN",
    l:`Unbeaten: ${recStr(my)}. Nobody has found a way past you yet.`});

  out.push(...LEAGUE.ui.stakes({my:my,opp:opp,rk:rk,wk:wk,left:left,w:w,l:l,cp:cp}));
  if(typeof meansStakes==="function")out.push(...meansStakes(ng,my));   // round 45: what this game means (an objective, the table)
  const st=streakOf(my);
  if(!st.won&&st.n>=RUN(3))out.push({p:74,tag:"SLIDE",
    l:`${st.n} straight losses. The seat under your coach is getting warm.`});
  else if(st.won&&st.n>=RUN(5))out.push({p:58,tag:"STREAK",
    l:`${st.n} in a row. Nobody wants to be the one who ends it.`});

  // out of it: a winning season no longer possible (it was six losses, a college football season,
  // and fired at game 18 of 84 in hockey: Grokbot)
  const nAll=SEA.sched.filter(g=>!g.cup&&g.week<LEAGUE.weeks&&(g.home===my||g.away===my)).length||12;
  if(l>=Math.ceil(nAll/2))out.push({p:40,tag:"SPOILER",
    l:`Nothing left but pride and a chance to wreck somebody's season.`});

  // the quiet line: your game number where steps are days (hockey, basketball) or matchdays
  const gNo=SEA.weeks.filter(W=>W.games.some(x=>!x.cup&&(x.home===my||x.away===my))).length+1;
  if(!out.length)out.push({p:0,tag:LEAGUE.myGameLabel?LEAGUE.myGameLabel(gNo).toUpperCase():(LEAGUE.skipIdle||LEAGUE.stepLabel)?"GAME "+gNo:"WEEK "+(wk+1),
    // round 72: a neutral site says so ("AT ATLANTA · vs BAYLOR" beside "Home against Baylor"; "On the road" under
    // "NEUTRAL SITE": Instinct)
    l:(wp=>{ const at=ng.neutral?`At a neutral site${ng.site?" in "+ng.site:""}, against ${opp}.`:`${ng.home===my?"Home":"On the road"} against ${opp}.`;
      return wp>=0.65?`${at} You should win this one. Take care of business.`
        :wp>=0.45?`${at} A game you can win.`
        :wp>=0.3?`${at} An uphill one: a win here would count.`
        :`${at} A big ask. Nobody expects it, which is what would make it.` })(winProb(my,opp,ng.home===my,ng.neutral))});

  out.sort((x,y)=>y.p-x.p);
  // what this game means (round 45) always gets its line: a third, when two others outrank it
  const top=out.slice(0,2), mean=out.find(x=>x.tag==="THE BOARD"||x.tag==="THE TABLE");
  if(mean&&top.indexOf(mean)<0)top.push(mean);
  return top;
}

/* A season misses expectations when its grade says so: "Short of the mark"
   or worse. Two in a row at the same job and you're fired. */
function seasonMissed(h){return h.miss!==undefined?!!h.miss:/Short of the mark|A bad year/.test(h.gradeLine||"")}
function missedTwiceFor(team,history,exp){
  const now=seasonGrade(SEA.rec[team][0],SEA.rec[team][1],SEA.seasonResult(team),exp);
  const prev=(history||[]).find(h=>h.year===SEA.year-1&&h.team===team);
  const out=!!(now.miss&&prev&&seasonMissed(prev)); if(out&&team===S.myTeam&&mgrSpared()){ S._spare=SEA.year; return false }   /* engine 60.95: upstairs believes in you, once (core 93_press) */
  return out;
}
function missedTwice(my,exp){return missedTwiceFor(my,S.history,exp)}
/* why the seat is hot, in a sentence: last year's target and what this year means */
function seatWhy(prev){
  if(!prev||!seasonMissed(prev))return "";
  const t=prev.exp?String(prev.exp).replace(/^Target:\s*/i,"").toLowerCase():"";
  return `You missed last year's target${t?` (${t})`:""}. Miss this year's too and the job goes.`;
}
/* round 107: the board's verdict on the season as it stands, in a sentence that says what it weighs (Instinct, hockey:
   Secure straight after a second-round exit the objectives called short, and a B-minus, with nothing saying why) */
function seatVerdict(my){
  try{ my=my||S.myTeam; if(!SEA||SEA.phase==="week"||typeof SEA.seasonResult!=="function")return "";
    const r=SEA.seasonResult(my)||"", w=SEA.rec[my][0], l=SEA.rec[my][1], exp=S.expNow||expectations(); if(!exp)return "";
    /* round 137: an empty result means nothing is settled yet, either the step between the regular season and the
       field being drawn or college football before the selection show. A verdict there grades on the wins alone and
       then moves a notch once the bracket exists, which is what Muse read as the board contradicting itself about the
       same finished season. Say nothing until there is something to say, which is what it does all season. */
    if(!r)return "";
    const g=seasonGrade(w,l,r,exp); if(!g||!g.g)return "";
    const aim=exp.l?String(exp.l).replace(/\.\s*$/,"").replace(/\.\s+([A-Z](?=[a-z]))?/g,(m,c)=>"; "+(c||"").toLowerCase()):"";   /* two sentences of it, in one bracket */
    return `The board's verdict so far: ${g.g}, ${String(g.l||"").replace(/\.$/,"").toLowerCase()}. It weighs the season together: ${w} wins${exp.w?` against the ${exp.w} it hoped for`:""}${r?`, and ${r.replace(/\.$/,"").replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase())}`:""}${aim?` against its aim (${aim})`:""}. ${g.miss?"That's short, and the job is under pressure.":"Taken together, the job is safe."}` }catch(e){ return "" } }
function seatWhyNow(){ return seatWhy((S.history||[]).find(h=>h.year===SEA.year-1&&h.team===S.myTeam)) }
/* where you stand against that rule: missed last year here, you're on the
   hot seat all season; on pace to miss this year, you're under pressure */
function seatBadge(){
  const my=S.myTeam;
  if(!U||!U.coach)return "";
  const w=SEA.rec[my][0], l=SEA.rec[my][1];
  const prev=(S.history||[]).find(h=>h.year===SEA.year-1&&h.team===my);
  // after a missed year the seat is hot until this one is on course: it stayed "HOT SEAT" at 24-4 (Ian)
  const why=` title="You missed last season's target. Miss this one too and the job goes."`;   // says why (Instinct)
  // the reason is on the badge itself, not only on hover: a touch screen never showed it (Grokbot:
  // "hot seat at 0-0 with no reason")
  // and names the target missed, so a second-round exit isn't read as failure out of nowhere (Grokbot, hockey)
  // just "HOT SEAT": the reason ran the badge onto three lines and over the coach's name at 390px (Ian,
  // Instinct); it's on hover and at the top of the board's objectives (seatWhy)
  const hot=`<span class="seat hot" title="${esc(seatWhy(prev)||"You missed last season's target. Miss this one too and the job goes.")}">HOT SEAT</span>`;
  if(w+l<4)return prev&&seasonMissed(prev)?hot:`<span class="seat cool">Secure</span>`;   // one calm word, not two (Instinct: "Settled" and "Secure" read as different)
  const exp=S.expNow||expectations(), games=LEAGUE.schedule.games;
  const paceW=Math.round(w/(w+l)*games);
  // a league table grades by position, and a season without a result graded "on course" every week:
  // "Secure" all season, then fired (Grokbot, QPR). Grade where the table has you now.
  let g;
  if(LEAGUE.draws&&typeof SEA.table==="function"&&typeof CONF!=="undefined"&&typeof DIVS!=="undefined"){
    const d=CONF[my], tb=SEA.table(d), pos=tb.indexOf(my)+1, R=DIVS[d]||{};
    const res=R.down&&pos>tb.length-R.down?`Relegated (${pos}th)`:`Finished ${pos}th`;
    g=seasonGrade(w,l,res,exp) }
  else{
    // a postseason target counts too: outside the projected field you're on course to miss it (Grokbot: HOT SEAT in
    // college basketball's second year, with no warning all season that missing the tournament would cost the job)
    let res="";
    if(LEAGUE.ui.projectedField&&SEA.phase==="week"&&w+l>=6){ try{ const f=LEAGUE.ui.projectedField(); if(f&&f.length&&f.indexOf(my)<0)res="Projected outside the field" }catch(e){} }
    // in the postseason: the wins you have and the run so far, not a pace scaled to the regular season (a Final Four
    // team read "Under pressure: behind target" beside "24 wins reached ... Sweet 16: done": Instinct, round 42)
    if(SEA.phase!=="week"&&typeof SEA.seasonResult==="function"){ let r2=""; try{ r2=SEA.seasonResult(my)||"" }catch(e){}
      g=seasonGrade(w,l,r2,exp) }
    else g=seasonGrade(paceW,games-paceW,res,exp) }
  if(g.miss)return prev&&seasonMissed(prev)?hot:`<span class="seat warm" title="On this pace you'd miss the board's target.">Under pressure &middot; behind target</span>`;
  return `<span class="seat cool"${seatVerdict()?` title="${esc(seatVerdict())}"`:""}>Secure</span>`;
}

let ROLE_SEL=null;   // round 82: the first of two pitchers tapped to trade roles
let teamTab="overview", rosterSort={g:null,c:-1,dir:-1};
/* round 79: the roster's season stats, sortable by any column (Ian: "sortable roster"). One table per kind of player
   (the columns a hitter and a pitcher keep differ); tap a heading to sort by it, again to flip the order. */
function rosterStatsHTML(t){
  const R=(SEA.roster&&SEA.roster[t])||[], groups=[];
  // round 120: baseball's bullpen six as rows too (testers: a third of the innings missing from the table)
  R.concat(typeof sportExtraStatRows==="function"?sportExtraStatRows(t).map(x=>x.p):[]).forEach((p,i0)=>{ const i=i0<R.length?i0:-1; if(!p)return; const pos=p.p||POS[i%POS.length].p, cols=statCols(pos), key=cols.map(c=>c[0]).join("|")||"none";
    let G=groups.find(x=>x.key===key); if(!G){ G={key:key,cols:cols,rows:[]}; groups.push(G) }
    const st=p.st2||blankStats(pos); G.rows.push({p:p,i:i,pos:pos,st:st,v:[p.r,st.g||0].concat(cols.map(c=>{ const x=c[1](Object.assign({g:0},st)); const n=parseFloat(String(x).replace(/^\./,"0.")); return isNaN(n)?x:n })),txt:[String(p.r),String(st.g||0)].concat(cols.map(c=>String(c[1](Object.assign({g:0},st)))))}) });
  return `<div class="grouphead">Season stats &middot; tap a heading to sort</div>`+groups.map(G=>{
    const sorted=rosterSort.g===G.key&&rosterSort.c>=0, heads=["Rtg","GP"].concat(G.cols.map(c=>c[0]));   /* round 137: the roster's season stats headed games "G" beside hockey's goals column, also "G" */
    const rows=G.rows.slice(); if(sorted)rows.sort((a,b)=>{ const x=a.v[rosterSort.c], y=b.v[rosterSort.c]; return (typeof x==="number"&&typeof y==="number"?x-y:String(x).localeCompare(String(y)))*rosterSort.dir });
    const th=(h,c)=>`<th data-rsort="${esc(G.key)}" data-rcol="${c}" role="button" tabindex="0" style="text-align:right;padding:4px 6px;color:${sorted&&rosterSort.c===c?"var(--accent,#F4C95D)":"var(--muted)"};font-weight:600;white-space:nowrap;cursor:pointer">${esc(h)}${sorted&&rosterSort.c===c?(rosterSort.dir<0?" &#9660;":" &#9650;"):""}</th>`;
    return `<div style="overflow-x:auto;margin:4px 0 12px"><table style="border-collapse:collapse;font:12px/1.3 var(--mono);width:100%">
      <tr style="border-bottom:1px solid var(--line)"><th style="text-align:left;padding:4px 6px;color:var(--muted);font-weight:600">Player</th>${heads.map(th).join("")}</tr>
      ${rows.map(r=>`<tr style="border-bottom:1px solid rgba(255,255,255,.05)"><td style="text-align:left;padding:4px 6px;white-space:nowrap">${plLink(t,r.p.n)} <span style="color:var(--muted)">${esc(r.pos)}</span></td>${r.txt.map(x=>`<td style="text-align:right;padding:4px 6px;white-space:nowrap">${esc(x)}</td>`).join("")}</tr>`).join("")}</table></div>` }).join("")+(typeof sportStatsExtra==="function"?sportStatsExtra(t):"") }

function starBar(r){
  const pct=Math.max(0,Math.min(100,(r-38)/(99-38)*100));
  return `<span class="rbar"><i style="width:${pct}%"></i></span>`;
}

function rosterOf(t){
  if(!SEA.roster||!SEA.roster[t])return "";
  const hurt={}; SEA.talent.active(t).forEach(e=>hurt[e.idx]=e);
  const R=SEA.roster[t];
  // starters are the first unit; the rest is depth (it averaged and listed all of them as "Starters": Muse)
  const st=R.slice(0,POS.length).filter(Boolean), avg=Math.round(st.reduce((s,p)=>s+p.r,0)/Math.max(1,st.length));
  const row=(p,i)=>{ if(!p)return ""; const inj=hurt[i];
      return `<div class="prow2 ${inj?'out':''}">
        <span class="ppos">${esc(p.p)}</span>
        <div class="pmain"><div class="pname">${plLink(t,p.n)}${natTag(p.n)}</div>
          <div class="psub">${classTag(p.c)}${p.pot>p.r?" &middot; ceiling "+p.pot:" &middot; at ceiling"}${
            inj?` &middot; <span class="outtag">out ${((u)=>u.season?"for the season":u.n+" "+u.w)(outUnit(inj.w,t))}</span>`:""}</div></div>
        ${starBar(p.r)}<span class="prate">${p.r}</span></div>
        ${p.st2&&p.st2.g?`<div class="sline2">${esc(statLine(typeof oopStatPos==="function"?oopStatPos(p,null):p.p,p.st2))}</div>`:""}`};
  /* round 151, Ian: "In my starters I only see six players - this should be 11 players who
     are starters". The starters group was R.slice(0,POS.length), the first man of each
     position TYPE, which is six in soccer and ten in football while the engine fields
     eleven. Where a sport can say which slots actually start, use that; the rest is depth.
     Display only: no weights, no engine change, nothing gated. */
  let XI=null; try{ if(typeof sportXISlots==="function")XI=sportXISlots(t) }catch(e){}
  if(XI&&XI.men&&XI.men.length){
    const on=XI.men.map(m=>m.j).filter(j=>j!=null), onSet={}; on.forEach(j=>onSet[j]=1);
    /* round 151: a sport may put a man in its eleven who is not on the roster grid (football's tight end and
       centre, as the kicker and punter are). He carries `spec` instead of a slot, and no rating, so his row
       says what he is and nothing it cannot know. */
    /* round 156 (Muse: "an age-1 placeholder centre"). The row showed classTag(x.c), and x.c is the man's
       GENERATION index 0..3, not his age. College is right by accident, because there that index IS a class year
       (Fr/So/Jr/Sr); pro football's classTag is c=>"Age "+c, so a 29-year-old centre read "Age 2". Where a league
       keeps ages rather than class years (its `classes` list is empty), show his age. */
    const specRow=m=>{ const x=m.spec||{}; const _sv=(((LEAGUE&&LEAGUE.classes)||[]).length?x.c:x.age);
      return `<div class="prow2"><span class="ppos">${esc(m.lab||x.p||"")}</span>`
        +`<div class="pmain"><div class="pname">${esc(x.n||"")}</div>`
        +`<div class="psub">${_sv!=null&&typeof classTag==="function"?classTag(_sv):""} &middot; not rated</div></div></div>` };
    const sr=XI.men.map(m=>m.j==null?specRow(m):row(R[m.j],m.j)).join("");
    const sa=(()=>{ let v=0,c=0; on.forEach(j=>{ const p=R[j]; if(p&&p.r){ v+=p.r; c++ } }); return c?Math.round(v/c):0 })();   /* the average is of the men who carry a rating, which is what it always was */
    const rest=R.map((p,i)=>onSet[i]?"":row(p,i)).join("");
    return `<div class="grouphead">Starters &middot; ${XI.men.length} men${XI.fm?`, ${esc(XI.fm)}`:""} &middot; average rating ${sa}</div>`+sr
      +(rest?`<div class="grouphead">Depth</div>`+rest:"");
  }
  return `<div class="grouphead">Starters &middot; average rating ${avg}</div>`+R.slice(0,POS.length).map((p,i)=>row(p,i)).join("")
    +(R.length>POS.length?`<div class="grouphead">Depth</div>`+R.slice(POS.length).map((p,i)=>row(p,i+POS.length)).join(""):"");
}

function teamPanel(){
  const my=S.myTeam, rk=SEA.poll.rankMap();
  const inj=SEA.talent.active(my);
  const co=U&&U.coach?U.coach[my]:null;
  let h=heroResult();
  // round 107: a decision comes before the team card, where it's seen with the Play button: below the card, the side
  // column's pinned Play button sat over it (Instinct: "the sticky PLAY WEEK area covers part of the Needs a decision cards")
  const att=reveal==="half"?"":attentionHTML(my);   // the wide layout had no "Needs a decision" card: Make a change was unreachable on desktop (Instinct)
  h+=att;
  if(reveal==="half")return h+teamCardHTML(my,rk,co);
  // round 110: the next game and its plan card next, above the team card: under it, the pinned Play button sat over the
  // plan and its scouting (Muse: "covered by the yellow PLAY button"; Grokbot: sticky bars over the reason)
  h+=nextUpHTML(my,rk);
  h+=teamCardHTML(my,rk,co);
  h+=injuryHTML(inj,my);
  return h;
}

/* round 172 (engine 63): any man in any slot. The engine could always seat anyone anywhere (swapDepth exchanges
   any two slots), and depth has been four deep since engine 32, but only ever DOWN A COLUMN, so no man could cross
   positions. This is the screen for it: every man on the roster, what it would cost to play him here in WORDS and
   never numbers (Ian's rule), the ones who can cope first. */
function seatListHTML(my,i){
  const R=(SEA&&SEA.roster&&SEA.roster[my])||[]; if(!R.length)return "";
  const rows=[];
  for(let j=0;j<R.length;j++){
    if(j===i||!R[j])continue;
    /* ask about the man AT SLOT j moving to seat i: his own position comes from where he is, not from the seat */
    const m0=R[j], m=(typeof oopAsFrom==="function")?oopAsFrom(m0,j):m0;
    const c=(typeof oopCostAt==="function")?oopCostAt(m,i):0;
    rows.push({j:j, n:m0.n, r:m0.r, cost:c, tier:(typeof oopTier==="function")?oopTier(m,i):0,
               eff:(typeof oopR==="function")?oopR(m,i):m0.r, words:(typeof oopWords==="function")?oopWords(m,i):"",
               pos:(typeof POS!=="undefined"&&POS.length)?POS[((typeof oopNat==="function"?oopNat(m,j):null)??(j%POS.length))%POS.length].p:""});
  }
  /* by how far the seat is from his own spot, then by what he would actually be worth there. Sorting on the cost
     ranked a poor man above a better one, because the cost scales with the rating it takes off. */
  rows.sort((a,b)=>(a.tier-b.tier)||(b.eff-a.eff)||(b.r-a.r));
  const seat=(typeof POS!=="undefined"&&POS.length)?POS[i%POS.length].p:"";
  const deep=(typeof POS!=="undefined"&&POS.length)?Math.floor(i/POS.length):0;
  const starts=(typeof oopStarts==="function")?oopStarts(my,i):i<POS.length;
  const where=!deep?esc(seat):(starts?`${esc(seat)} alongside him`:`${esc(seat)} behind the starter`);
  return `<div class="seatbox"><div class="fnote">Who else can play ${where}? Tap a man to put him there; the man in the way takes his place.</div>`
    +rows.slice(0,24).map(x=>`<button class="promo seatopt" data-seatto="${i}:${x.j}" style="display:block;width:100%;text-align:left;margin:2px 0">`
      +`<span style="font-family:var(--mono);color:var(--muted)">${esc(x.pos)}</span> ${esc(x.n)} <span class="prate">${x.r}</span>`
      +`${x.words?` <span class="psub">${esc(x.words)}</span>`:` <span class="psub">His own spot.</span>`}</button>`).join("")
    +`<button class="skip small" data-seat="-1">Never mind</button></div>`; }

function rosterView(){
  const my=S.myTeam;
  if(!SEA.roster)return `<div class="note">No roster data in this save.</div>`;
  const hurt={}; SEA.talent.active(my).forEach(e=>hurt[e.idx]=e);
  const R=SEA.roster[my];
  const avg=Math.round(POS.reduce((s,P,i)=>s+R[i].r,0)/POS.length);
  const college=!!(LEAGUE.classes&&LEAGUE.classes.length), more=SPORT.featureMore||"gives a player the ball more";
  // what featuring does, in words: the sizes stay under the hood (Ian, Nov 2026)
  let h=coachMark("roster",`Each position shows your starter and the man behind him. Featuring ${more}: the team plays a little better while he's healthy (more so the better he is), and he develops faster over the offseason. You can also hand the job to a backup \u2014 costly now if he isn't ready, but he develops far faster once he's playing.`);
  /* round 151 (Ian, 0.2: "Team and tactics should be available outside of the game so you can set your default
     team and tactics going into each game"). The condition used to exclude any sport with its own tactics view,
     which meant SOCCER, the one sport that has a real tactics surface, could reach it only from inside a live
     game (#wtactics in the leave bar). Now every sport reaches it from the roster screen. */
  if(typeof sportTacticsView==="function"||typeof teamPageView==="function")h+=`<div style="margin:6px 0"><button class="skip small" data-tactics="1">${typeof sportTacticsView==="function"?"Team and tactics":"Team Page"}</button></div>`;   // round 121, widened in 151
  const F=(S.featured!==null&&S.featured!==undefined)?R[S.featured]:null;
  // college players are seniors and declare early; pros are just older or younger
  h+=`<div class="note">${F?`Featuring <b>${esc(F.n)}</b>${college&&F.c>=3
      ? " \u2014 a senior, so you get the boost but he graduates before the development lands."
      : !college&&F.age>=30 ? ` \u2014 at ${F.age} you get the boost now, but there's little development left in him.`
      : F.pot-F.r<4 ? " \u2014 he's near his ceiling, so there's little development left."
      : college ? " \u2014 room to grow, and far likelier to stay than declare early."
      : " \u2014 room to grow, and the development will show next season."}`
      :S.featuredLast&&S.featuredLast.year===SEA.year-1&&(!S.featuredLast.team||S.featuredLast.team===my)&&!S.off?`Featuring lasts a season, so it reset when this one began (last season: ${esc(S.featuredLast.n)}). Tap a starter to feature him.`
      :"Nobody featured. Tap a starter to feature him."}${F&&S.off?` <span class="planwhy">Featuring resets when the new season starts: pick again then.</span>`:""}</div>`;
  if(typeof linesHTML==="function")h+=linesHTML();   // hockey: lines and ice time
  if(typeof staffRolesHTML==="function")h+=staffRolesHTML();   // baseball: the rotation and the bullpen's roles (round 82)
  /* round 151, Ian's tier 0.1: where a sport can say who its ELEVEN are, show them first.
     This screen drew one row per POS entry, so soccer showed six and football ten, while
     the engine fields eleven. The unit rows stay below as the depth they always were. */
  let _xi=""; try{ if(typeof sportStartersHTML==="function")_xi=sportStartersHTML() }catch(e){}
  if(_xi)h+=_xi;
  h+=`<div class="grouphead">${_xi?"Who is behind them":(typeof scDeep==="function"&&scDeep(R))?"First and second in each unit (the team sheet starts the formation's numbers from each)":(typeof hkDeep==="function"&&hkDeep(R))||(typeof bbDeep==="function"&&bbDeep(R))?"First and second at each spot":(LEAGUE.text&&LEAGUE.text.depthHead)||"First team and backups"}${_xi?"":` &middot; starters average ${avg}`}</div>`;   // round 115: hockey's full squad (the rest below)
  if(typeof attrShapeHTML==="function")h+=attrShapeHTML(my);   // round 87: the team's shape
  h+=((typeof sportPosOrder==="function"&&sportPosOrder())||POS.map((_,i)=>i)).map(i=>{ const P=POS[i], st2=q=>typeof sportStarts==="function"&&sportStarts(BK(q));   /* the second man starts too */
    const s=R[i], b=R[BK(i)], inj=hurt[i];
    const feat=S.featured===i;
    const tag=p=>`${typeof attrRole==="function"&&attrRole(p)?`<span class="roletag" style="color:var(--vote)">${esc(attrRole(p))}</span> &middot; `:""}${classTag(p.c)}${p.pot>p.r?" &middot; ceiling "+p.pot:" &middot; at ceiling"}${SEA.ppl&&p.mo!=null?` &middot; <span class="motag ${moTone(p.mo)}">${moWord(p.mo)}</span>`:""}`;   // round 111: his morale
    return `<div class="depth ${inj?'out':''}">
      <div class="dpos">${esc(P.p)}</div>
      <div class="dbody">
        <div class="prow2 ${feat?'feat':''}" data-feat="${i}">
          ${typeof faceSVG==="function"?faceSVG(s.n,teamColor(my),34,s.age):""}<div class="pmain"><div class="pname"><span style="font-family:var(--mono);color:var(--muted);margin-right:5px">#${shirtNo(my,i)}</span>${plLink(my,s.n)}${natTag(s.n)}
            ${inj?`<span class="outtag">OUT ${outFor(inj.w,my)}</span>${typeof sportFillInNote==="function"?sportFillInNote(my,i,hurt):""}${typeof cuRowBtn==="function"?cuRowBtn(my,i):""}`:`<span class="startag">STARTER</span>`}${(typeof oopCostAt==="function"&&oopCostAt(s,i))?`<span class="outtag" style="background:var(--warn,#8a5a00)">OUT OF POSITION</span>`:""}
            ${feat?`<span class="feattag">FEATURED</span>`:""}</div>
            ${(typeof oopWords==="function"&&oopWords(s,i))?`<div class="fnote">${esc(oopWords(s,i))}</div>`:""}<div class="psub">${tag(s)}${college&&s.c>=3?" &middot; <span class='gradtag'>graduates</span>":
              (college&&s.c>=2&&s.r>=76?" &middot; <span class='draftag'>draft risk</span>":"")}</div></div>
          ${starBar(s.r)}<span class="prate">${s.r}</span></div>
        ${s.st2&&s.st2.g?`<div class="sline2">${esc(statLine(typeof oopStatPos==="function"?oopStatPos(s,i):P.p,s.st2))}</div>`:""}
        ${(typeof oopHas==="function"&&oopHas()&&(seatPick===i||seatPick===BK(i)))?seatListHTML(my,seatPick):""}<div class="prow2 bk">
          <div class="pmain"><div class="pname sm"><span style="font-family:var(--mono);color:var(--muted);margin-right:5px">#${shirtNo(my,BK(i))}</span>${plLink(my,b.n)}${(typeof sportDepthPos==="function"&&sportDepthPos(i,1))?`<span class="dpos2">${esc(sportDepthPos(i,1))}</span>`:""}${natTag(b.n)}${hurt[BK(i)]?` <span class="outtag">OUT ${outFor(hurt[BK(i)].w,my)}</span>${typeof cuRowBtn==="function"?cuRowBtn(my,BK(i)):""}`:st2(i)?` <span class="startag">STARTER</span>`:""}${typeof cuTag==="function"?cuTag(b):""}</div>
            <div class="psub">${tag(b)}${st2(i)?"":` &middot; ${s.r-b.r>0?(s.r-b.r)+" behind":"even"}`}${(typeof oopCostAt==="function"&&oopCostAt(b,i))?" &middot; <span style=\"color:var(--warn,#c98a00)\">not his spot</span>":""}</div></div>
          <button class="promo" data-promo="${i}">${st2(i)?"Move up":"Start him"}</button>${(typeof oopHas==="function"&&oopHas())?`<button class="promo" data-seat="${i}">Someone else</button><button class="promo" data-seat="${BK(i)}">${(typeof oopStarts==="function"&&oopStarts(my,BK(i)))?"Alongside him":"Behind him"}</button>`:""}
          <span class="prate sm">${b.r}</span></div>
        ${b.st2&&b.st2.g?`<div class="sline2 bk">${esc(statLine(typeof oopStatPos==="function"?oopStatPos(b,BK(i)):P.p,b.st2))}</div>`:""}
      </div></div>`;   // the backup's season too, where you decide whether to start him (Muse: 3 goals the roster wouldn't show)
  }).join("");
  if(LEAGUE.reservesHTML)h+=LEAGUE.reservesHTML(my,hurt);   // pro basketball's fifteen: the men behind the rotation
  if(typeof cuFarmHTML==="function")h+=cuFarmHTML(my);
  h+=rosterStatsHTML(my);
  const hz=SEA.mvpRace(30).filter(x=>x.t===my);
  if(hz.length){
    h+=`<div class="grouphead">In the ${LEAGUE.awards.mvp} conversation</div>`;
    h+=hz.map(x=>`<div class="frow"><div class="fmain"><div class="fname">${plSafe(my,x.n)}</div>
      <div class="fnote">${esc(x.p)} &middot; ${esc(x.line||"")}</div></div></div>`).join("");
  }
  return h;
}

/* before the first game: what the summer changed, so a collapse or a leap has its reasons in view
   (Grokbot: Minnesota spent more, went 10-7 to 2-15, and nothing said why). From the offseason's
   own record: who left, who arrived, the best of each by rating. Pro leagues keep these lists. */
function changedHTML(my){
  if(!SEA||SEA.step>0||!S.history.length)return "";
  const h=S.history[S.history.length-1], X=h&&h.league; if(!X||(h.team&&h.team!==my))return "";
  const top=(L,n)=>(L||[]).filter(p=>p&&p.r).sort((a,b)=>b.r-a.r).slice(0,n);
  // a player who arrived and left in one summer (drafted, then cut) is in neither list as such: Instinct read a rookie as
  // both gone and in (round 50). He's named once, among those gone, for what happened.
  const arr=[].concat(X.signed||[],(X.draft||[]).filter(d=>d.team===my)), arrN=new Set(arr.map(p=>p&&p.n));
  const gone=[].concat(X.released||[],X.retired||[]), goneN=new Set(gone.map(p=>p&&p.n));
  const drN=new Set((X.draft||[]).filter(d=>d.team===my).map(d=>d.n));
  const out=top(gone.map(p=>arrN.has(p.n)?Object.assign({},p,{brief:drN.has(p.n)?"drafted":"signed"}):p),3), inn=top(arr.filter(p=>!goneN.has(p.n)),3);
  if(!out.length&&!inn.length)return "";
  const nm=p=>`${plSafe(my,p.n)} (${esc(p.p)}, ${p.r}${p.brief?`, ${p.brief} and let go this ${OFFW()}`:""})`;
  return `<div class="note"><b>Since last season:</b> ${out.length?`gone, ${out.map(nm).join(", ")}`:"nobody important left"}${inn.length?`; in, ${inn.map(nm).join(", ")}`:""}. Players also age and develop over the ${OFFW()}: the roster tab shows where you stand now.</div>`;
}
function myTeamView(){
  const my=S.myTeam, rk=SEA.poll.rankMap();
  const inj=SEA.talent.active(my);
  let h=wide?"":heroResult();
  const co=U&&U.coach?U.coach[my]:null;
  h+=`<div class="subtabs">${[["overview","Overview"],["roster","Roster"]].concat(LEAGUE.trade&&SEA.roster?[["trades","Trades"]]:[]).map(([k,l])=>
    `<button class="subtab" data-m="${k}" aria-pressed="${teamTab===k}">${l}</button>`).join("")}</div>`;
  // round 113 (Grokbot, baseball on a phone: "there is no pre-game plan card, the screen is the roster" and the game
  // started on last game's plan): on a narrow screen the next game's card, with its plans, heads the Roster and Trades
  // tabs too (on a wide one it has its own column)
  const nextNarrow=()=>!wide&&reveal!=="half"?nextUpHTML(my,rk):"";
  if(teamTab==="roster")return h+nextNarrow()+rosterView();
  if(teamTab==="trades"&&LEAGUE.trade&&SEA.roster)return h+nextNarrow()+(mvLoans()?mvLoanHTML():"")+tradesView()+mvWireHTML();
  { const o=opnHub(my,rk,co,inj); if(o)return o[0]+h+o[1] }   /* a career from the opening: the job comes in over its first games */
  if(!wide){h+=teamCardHTML(my,rk,co)+(reveal==="half"?"":attentionHTML(my))+injuryHTML(inj,my)+
    (reveal==="half"?"":taleHTML()+changedHTML(my)+rivNews()+nextUpHTML(my,rk)+(typeof cupsAheadHTML==="function"?cupsAheadHTML():"")+objectivesHTML(my)+(typeof whatIfHTML==="function"?whatIfHTML():"")+(typeof peopleSeasonHTML==="function"?peopleSeasonHTML():"")+starsHTML(my))}
  else if(reveal!=="half")h+=taleHTML()+rivNews()+(typeof cupsAheadHTML==="function"?cupsAheadHTML():"")+objectivesHTML(my)+(typeof whatIfHTML==="function"?whatIfHTML():"")+(typeof peopleSeasonHTML==="function"?peopleSeasonHTML():"")+starsHTML(my);
  h+=(reveal==="half"?"":seasonLogHTML(my));
  return h;
}

/* round 99 (Ian: "in my card I can't click on my team name, my record, the poll, myself"): each figure on the team card and
   the top bar opens its page: the club's page (its schedule and history), the standings at its group, the ranking, the
   coach's page. Keyboard too (Enter or Space on the focused figure). */
const GO=(k,inner,title)=>`<span class="golink" role="link" tabindex="0" data-go="${k}"${title?` title="${esc(title)}"`:""}>${inner}</span>`;
function goTo(k){ const my=S.myTeam; flash=null; playerSel=null; gameSel=null; archSel=null;
  if(k==="team"||k==="record"){ openTeam(my); return }
  if(k==="group"){ view="stand"; standTab="table"; if(LEAGUE.conf.order.length>4&&!LEAGUE.groupFilter)stConf=CONF[my] }
  else if(k==="rank"){ view="poll" }
  else if(k==="coach"){ view="dyn"; dynTab="coaches"; dynCoach=my; coachFrom=null }
    /* round 147: "cup:<tab>" opens a competition from the hub's Cups panel. It PRESSES the league's own subtab
       handler rather than assigning its module state, because a view resets its tab to one of its own list and a
       direct assignment renders whatever the view prefers (CLAUDE.md records this costing a measurement). */
    else if(k&&k.indexOf("cup:")===0){ const cc=k.slice(4);
    /* round 147: Europe is NOT an `et` subtab. 99_app.js's data-cupview handler says why: it lives on the
       STANDINGS view keyed by standTab, and passing "euro" as an `et` "returned true and silently drew the
       default league table". I did exactly that, and test/golinks.js caught it by PRESSING the row: it landed
       on view poll with the heading "The table". Same convention as data-cupview now. */
    if(cc.indexOf("stand:")===0){ view="stand"; standTab=cc.slice(6); flash=null; paneToResult(); window.scrollTo({top:0}); render(); return }
    view="poll";
      try{ if(LEAGUE.ui&&LEAGUE.ui.subtab)LEAGUE.ui.subtab({dataset:{et:cc}}) }catch(e){} }
  save(); render(); window.scrollTo({top:0}) }
function teamCardHTML(my,rk,co){
  let h=(typeof asCard==="function"?asCard():"")+`<div class="idcard" style="--tc:${teamInk(my)};border-left:4px solid ${teamInk(my)}">
    <div class="iname" style="color:${teamInk(my)}">${GO("team",esc(my),"Your "+clubWord()+"'s page")}</div>
    <div class="imeta">${esc(LEAGUE.conf.names[CONF[my]])} &middot; ${SEA.year} season</div>
    <div class="stats">
      <div>${GO("record",`<b>${recFmt(my,liveRec(my))}</b><span>Record</span>`,"Your schedule and results")}</div>
      ${LEAGUE.position?`<div>${GO("group",`<b>${SEA.pts(my)}</b><span>Points</span>`,"The table")}</div>`
        :`<div>${GO("group",`<b>${(()=>{const r=liveConf(my);return LEAGUE.tracksOT&&!LEAGUE.draws?r[0]+"-"+(r[1]-r[2])+"-"+r[2]:r[0]+"-"+r[1]})()}</b><span>${LEAGUE.text.group}</span>`,"The standings")}</div>`}
      <div title="${/Power/.test(LEAGUE.text.rank)?"The power ranking: how strong each team is playing now, not only its record":""}">${GO("rank",`<b>${reveal==="half"?"&mdash;":standTag(my,rk)}</b><span>${LEAGUE.text.rank}</span>`)}</div>
    </div>${typeof roomLineHTML==="function"?roomLineHTML(my):""}${co?`<div class="coachbar">
      <div class="cleft"><div class="cname">${GO("coach",esc(co.n),"Your coaching record")}${co.you?' <span class="youtag">YOU</span>':""}</div>
        <div class="cmeta">${bossWord(1)} &middot; ${coachYear(co)<=1?"first season":"year "+coachYear(co)}
        &middot; coaching ${coachGrade(co.q)}</div></div>
      ${seatBadge()}</div>`:""}
    ${(()=>{const O=(SEA.oc&&SEA.oc[my])||(U.oc&&U.oc[my]);
      const D=(SEA.dc&&SEA.dc[my])||(U.dc&&U.dc[my]);
      if(!O||!D)return "";
      const row=(lab,c)=>`<div class="stline"><span class="stlab">${lab}</span>
        <span class="stn">${esc(c.n)}</span><span class="sts">${esc(c.s)}</span>
        <span class="stq ${c.q>=20?'up':c.q<=-20?'dn':''}" title="How good he is at the job: 0 is an average ${esc(SPORT.staff.any||"coach")}, +40 or more one of the best, -40 or less in over his head">${c.q>0?"+":""}${c.q}</span></div>`;
      return `<div class="staffbar">${row(SPORT.staff.oc.short,O)}${row(SPORT.staff.dc.short,D)}</div>`})()}
    ${(()=>{const e=S.expNow||expectations();
      const w=SEA.rec[my][0],l=SEA.rec[my][1];
      // games left: your remaining regular-season games (was 12 minus games
      // played, a college football season), plus what a postseason run can add
      const left=SEA.sched.filter(g=>g.week>=SEA.step&&(g.home===my||g.away===my)).length;
      // only where play-off games count in the record (college); the pros count the regular season, so "it will take
      // a postseason run" promised wins that never arrive (Instinct, round 16: "6 to go" after a series win)
      /* round 137: the postseason games THIS team can still play, not every phase the league has. During the step
         before the field is drawn every team counted as selectable, so a 5-7 college team with no games left was told
         its eight-win target "will take a postseason run" (Muse), and so was a 3-9 one. A league that declares
         nothing keeps the old count, so only college football changes. */
      const postMax=(()=>{ if(!LEAGUE.postRecord)return 0;
        const all=LEAGUE.post.phases.filter(p=>p!=="selection").length, P=LEAGUE.post;
        if(P.minWins!=null&&w+left<P.minWins)return 0;                                                    // cannot be selected at all
        if(P.bowlMax!=null&&SEA.field&&SEA.field.length&&SEA.field.indexOf(my)<0)return P.bowlMax;        // selected, but not into the bracket
        return all })();
      const need=Math.max(0,e.w-w);
      // after the regular season, only a team still playing can add wins (it said "it will take a
      // postseason run" to a 36-46 team that had missed the playoffs)
      const alive=SEA.phase==="week"||(SEA.phase!=="done"&&LEAGUE.postRecord&&((SEA.seeds&&SEA.seeds[my])||(SEA.field&&SEA.field.indexOf(my)>=0)
        ||(SEA.bowlPairs||[]).some(p=>p.a===my||p.b===my)
        // before Selection Sunday everyone can still be picked: "Target of 21 wins missed: 19" came during the conference
        // tournament, three wins before Butler reached 22 (Muse, round 50)
        ||(LEAGUE.post&&LEAGUE.post.phases&&LEAGUE.post.phases.indexOf("selection")>=0&&LEAGUE.post.phases.indexOf(SEA.phase)>=0&&LEAGUE.post.phases.indexOf(SEA.phase)<=LEAGUE.post.phases.indexOf("selection"))));
      // round 72: one goal all season: the board's words and its number together ("Win the division and a playoff game"
      // in week 1 became "Target: 10 wins" by week 5, and read as two goals: Instinct). Words that already give the
      // number ("Eight wins and a decent bowl") stand alone
      const says=/\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen)\b/i.test(e.l||""), lead=says?"Target: ":`${esc(e.l)} Target: `;
      return `<div class="expbar"><span class="etag">${esc(e.t)}</span>
        <span class="eline">${!(e.w>0)?esc(e.l)   /* round 79: a goal with no wins in it reads as itself ("Target: 0 wins": Ian) */
          :w+l===0?(says?esc(e.l):`${esc(e.l)} Target: ${e.w} wins.`)
          :e.pos?posGoalLine(e,my)
          // the pros after game 82: the wins are in; the play-offs are judged on their own (the board weighs both)
          :!LEAGUE.postRecord&&SEA.phase!=="week"&&need>0?(()=>{ const c=LEAGUE.goals.clauseLine?LEAGUE.goals.clauseLine(e,my):null;
              return `${w} wins of the ${e.w} asked. ${c?esc(c):SEA.phase==="done"?"":"The play-offs count for the rest."}` })()
          :need===0?(()=>{ const c=LEAGUE.goals.clauseLine?LEAGUE.goals.clauseLine(e,my):null;   // each clause as it stands (Instinct)
              return c?`${e.w} wins reached. ${esc(c)}`:SEA.phase==="done"?`${e.w} wins reached. ${esc(e.l)}`:`${e.w} wins reached. Still to do: ${esc(e.l)}` })()   // "WIN A SERIES · Target of 47 wins already met" read as done (Grokbot)
          :need>left+postMax||!alive?(SEA.phase==="week"?`${e.w} wins is out of reach now.`:`Target of ${e.w} wins missed: ${w} this season.`)   // after the season it's a result, not a forecast (Grokbot)
          // plainly: the target, then what's left of it ("46 more wins from the 47 expected" read oddly: Grokbot, Ian)
          /* round 137: and a run is a run only if there is more than one game in it. A 6-6 college team one win short
             of its target has exactly one bowl, and the line read "1 to go: it will take a postseason run", which
             promises a bracket it was never in (measured in test/bowl-gate.js on a real 6-6 bowl team, not a set
             record). Where the whole postseason is one game, the line names that game. */
          :need>left?`${lead}${e.w} wins, ${need} to go: it will take ${(need-left)===1&&postMax===1?`a ${(LEAGUE.post&&LEAGUE.post.oneGame)||"postseason"} win`:"a postseason run"}.`
          :`${lead}${e.w} wins, ${need} to go.`}</span></div>`})()}
    </div>`;
  return h;
}

const ANNOUNCE_KINDS={fouls:1,gstart:1};
function autoNoteIn(h){
  const N=live&&live.autoNote, wp=typeof liveWPHTML==="function"?liveWPHTML():"";
  const note=wp+(N&&live.drives.length-N.at<=3?`<div class="autonote"><b>${esc(N.h)}.</b> Your assistant's call: ${esc(N.l.slice(0,1).toLowerCase()+N.l.slice(1))}. Nothing much between the options tonight, so it wasn't put to you.${N.rule?" "+esc(N.rule):""}</div>`:"");
  if(!note)return h;
  const i=h.indexOf('<div class="watchwrap">'); return i<0?note+h:h.slice(0,i+23)+note+h.slice(i+23);
}
/* soccer's goal line, aware of the occasion (Instinct, round 15: "Target: finish 2nd or better. You're 5th." on the
   night MK Dons went up through the play-offs). A clinch or a settled season says what happened first. */
function posGoalLine(e,my){
  const T=SEA.table?SEA.table(CONF[my]):null, p=T?T.indexOf(my)+1:0, tgt=`finish ${ordinal(e.pos)} or better`;
  const C=S.clinch&&S.clinch.year===SEA.year&&S.clinch.team===my?S.clinch.k:{};
  let res=""; if(SEA.phase!=="week"&&typeof SEA.seasonResult==="function"){ try{ res=SEA.seasonResult(my)||"" }catch(e){} }
  if(C.title||/CHAMPIONS/.test(res))return `Champions. The target was to ${tgt}: done, and then some.`;
  if(C.up||/^Promoted \(/.test(res))return `Promoted. The target was to ${tgt}: done.`;
  if(/Promoted through/.test(res))return `Up through the play-offs. The board asked for ${ordinal(e.pos)} or better (you finished ${ordinal(p)}); going up is what it wanted.`;
  if(C.down||/^Relegated/.test(res))return `Relegated. The target was to ${tgt}.`;
  return `Target: ${tgt}. ${p?"You're "+ordinal(p)+".":""}`;
}
/* how much an absence hurts, in a word: the size stays under the hood (it was a
   raw team-strength number, and a -195 read like nonsense next to a 78 rating) */
/* judged against a typical starter's absence in the same sport (the median,
   measured Nov 2026): Big loss ~ the top fifth, Minor ~ the bottom third */
const INJ_MED={cfb:28,nfl:21,ncaab:60,nba:42,nhl:34,epl:39,mlb:60};
function injHurt(m){ const x=Math.abs(m||0)/(INJ_MED[LEAGUE.id]||30);
  return x>=1.7?{l:"Big loss",c:"big"}:x>=0.7?{l:"Real loss",c:"mid"}:{l:"Minor",c:"low"} }
/* round 137: the report used to print the raw count while every other injury line ran it through injSeason, so
   a sim summary saying "out for the season" sat beside "out 73 more game days" on the same page (Muse, round
   136). One rule, in one place. The remaining count is the right thing to hand injSeason, which measures what
   is left of the regular season; the two older call sites hand it the length at the time of the injury. */
function injuryHTML(inj,team){
  let h="";
  if(inj.length){
    /* round 137: a suspended man is fit, so he gets neither "out" nor an injury severity, and the heading says so
       when one is in the list (Grokbot, soccer: a red card read as an injury called "suspended") */
    const anySusp=inj.some(e=>e&&e.susp);
    h+=`<div class="grouphead">${anySusp?"Injuries and suspensions":"Injury report"}</div>`;
    h+=inj.map(e=>`<div class="injrow"><span class="ipos">${esc(e.k)}</span>
      <div class="iwho"><div class="pname">${plSafe(team,e.who||e.k)}</div>
      <div class="psub">${((u)=>e.susp?e.par?"can't play against "+esc(e.par)+", who own him":"suspended for "+u.n+" more "+u.w+(e.yb?", for "+e.yb+" bookings":"")
        :"out "+(injSeason(e.w)?"for the season":u.n+" more "+u.w))(outUnit(e.w,team))}${
        e.rating?" &middot; rated "+e.rating:""}${typeof cuWhy==="function"&&cuWhy(e)?"<br>"+esc(cuWhy(e))+".":""}</div></div>
      <span class="imag ${e.susp?"susp":injHurt(e.m).c}">${e.par?"On loan":e.susp?"Suspended":injHurt(e.m).l}</span></div>`).join("")
      +`<div class="stkey">How much each absence hurts depends on how good he is and how good the man replacing him is.</div>`;
  }
  if(team&&typeof sportBookHTML==="function")h+=sportBookHTML(team);
  return h;
}

function coachMark(key,text){
  S.seen=S.seen||{};
  if(S.seen[key])return "";
  return `<div class="mark" data-mark="${key}"><b>New:</b> ${text}
    <span class="markx">Got it</span></div>`;
}

/* The coach's notes: a guide through your first games, one note per kind of moment, each gone once read, all gone
   at "Skip the guide" (Ian: an optional tutorial). On for a new career (S.guide); a career from before has none.
   Help turns them back on. */
/* read once in this browser is read for good: every career, all six games (Ian, round 39: "I skip it every time").
   "Skip the guide" turns it off for new careers too; Help turns it back on. Kept beside the saves, never in them. */
const GUIDE_KEY="coach-guide-seen"; let GUIDE_SEEN={};
(async()=>{ try{ const r=await store.get(GUIDE_KEY); if(r&&r.value){ GUIDE_SEEN=JSON.parse(r.value)||{}; if(typeof render==="function"&&S&&S.myTeam)render() } }catch(e){} })();
function guideMark(k,off){ if(off)GUIDE_SEEN.__off=1; else if(k)GUIDE_SEEN[k]=1; try{ store.set(GUIDE_KEY,JSON.stringify(GUIDE_SEEN)) }catch(e){} }
function guideNote(key,text){
  if(S.guide!==true||opnLive()||opnStage()===1)return "";
  S.seen=S.seen||{}; if(S.seen["g_"+key]||GUIDE_SEEN["g_"+key])return "";
  return `<div class="mark guide" data-mark="g_${key}"><b>Coach's note:</b> ${text}
    <span class="markx">Got it</span> <span class="markx guideoff" data-guideoff="1">Skip the guide</span></div>`;
}
const GUIDE_CALL={
  prep:"Before the game: how they like to play, from their last few games, or from how they're built when nobody has played yet. Pick the answer to what they did most, or wait and see. After the game you'll see whether you were right.",
  get read(){ return "The panel is how they're playing tonight. A number marked &#9650; or &#9660; is well away from the league average: that's the tell. Your staff disagree on purpose: "+(typeof staffReal==="function"&&staffReal()?"one says what they just saw, one always wants the bold thing, one the safe one.":"Pearl says what she just saw, the Bears always want the bold thing, the capybara the safe one.")+" The numbers are your best guide." },
  turn:"They've seen what you're doing and changed how they stop it. Each line is one way to play from here: how they're set up for it, and whose men are better at it. Afterwards you'll see which had the most in it.",
  third:"Ten minutes left: some teams change their system for the third. The right-hand column counts only what's happened since the second intermission.",
  close:"Crunch time: they'll go to their closing play or stay with what's worked tonight. The report of their close finishes is beside what they've run tonight.",
  flank:"Where your attacks got through in the first half. A full-back having a hard day shows up here, but a small gap can be luck.",
  goalie:"Is your goalie having a bad night, or just unlucky? Soft goals tell you he's off; goals over the expected number can be bad luck on their own.",
  fourth:"The percentages are the play's own odds. Afterwards the call is graded on what wins the game, by replaying the rest of it many times with each option: a likely conversion can still be the wrong choice."
};
/* round 76: the rest of a first season's screens (Ian: a tutorial an experienced player can drop at once; "Skip the
   guide" on any note turns every note off, in all seven games, and Help's "Coach's notes" turns them back on) */
function guideWelcome(){ const lab=typeof advLabel==="function"?String(advLabel()).replace(/<[^>]+>/g,"").trim():"Play";
  // the note names the button that coaches a game, so it keeps a Play label and not "Pass it over" on a shared day off
  const nx=/^Play\b/.test(lab)?lab:"Play";
  return `Welcome, Coach. Each game: choose a gameplan on its card below, then <b>${esc(nx)}</b> to coach it yourself (it stops for your calls) or <b>Sim game</b> to leave the calls to your assistant, who makes them the way the computer's coaches do. <b>Sim ahead</b> runs several at once. These notes walk you through your first games, one per screen, each gone when you tap Got it. Know the game? <b>Skip the guide</b> turns them all off, here and in the other games; Help (the ? at the top) turns them back on.` }
const GUIDE_LIVE="The game plays out a piece at a time. Change your game plan from here at any moment; Highlights sets how much of it you watch play out. Pause, step on, or skip to your next call: when a decision is yours, the game stops and asks.";
const GUIDE_OFF="The summer comes down to a few choices. Your staff do the rest, and this page says what they're doing. Every detail of it is behind the last button, for when you want it.";
const GUIDE_TABS={scores:"Every result in the league so far, and what's still to play. Tap a team for its page.",
  stand:"The standings, and the league's leaders under Leaders. Tap a player for his page: his season and every game he's played.",
  dyn:"Your career. The Film Room keeps your best and costliest calls, graded against what your assistant would have done; History is the league's record book; Coaches and Teams follow everyone else."};
const GUIDE_SITUATION="A situation call: only asked while the game is still in the balance. After the game it's graded by replaying the rest of the game many times with each option, against leaving it to your assistant.";
function bindGuide(){
  document.querySelectorAll(".guide[data-mark]").forEach(b=>b.onclick=e=>{ if(e&&e.target&&e.target.dataset&&e.target.dataset.guideoff){ S.guide=false; guideMark(null,true) }
    else { S.seen=S.seen||{}; S.seen[b.dataset.mark]=1; guideMark(b.dataset.mark) } save(); render() });
}
function guideForCall(dp){ return guideNote("call_"+(GUIDE_CALL[dp.k]?dp.k:"situation"),GUIDE_CALL[dp.k]||GUIDE_SITUATION) }

function planPickerHTML(wp){
  return `
  <div class="planbox"><div class="planlab">Your gameplan</div>
    <div class="plans">${(planAutoV()?["auto"]:[]).concat(Object.keys(PLANS)).map(k=>
      `<button class="planbtn" data-plan="${k}" aria-pressed="${plan===k}">
        ${esc(k==="auto"?PLAN_AUTO_L:PLANS[k].l)}</button>`).join("")}</div>
    <div class="pland plandesc">${esc(plan==="auto"?PLAN_AUTO_D:(PLANS[plan]||PLANS.balanced).d||"")}</div>${planFitHTML(wp)}
  </div>`;
}
/* round 72: the gameplan you last chose carries over; when it doesn't suit tonight, a line says so (Instinct: a 34%
   underdog on "Play it safe", whose own words say "best when you're the better team"). From the chance shown above it. */
function planFitHTML(wp){
  if(wp==null||!PLANS.safe||!PLANS.aggressive)return "";
  const kept=S.planNow&&S.planNow===plan;
  if(planAmpV()&&typeof PLAN_LEAN!=="undefined"){ const r=planScoutHTML(); if(r!==null)return r }   // round 110: the evidence, not the answer
  const rf=typeof sportPlanFitLine==="function"?sportPlanFitLine(S.myTeam,plan):"";   // round 88: what your roster's shape suits, beside the old line
  if(rf)return `<div class="pland planfit">${rf}</div>`+planFitOld(wp,kept);
  return planFitOld(wp,kept) }
/* round 94 (engine 17; Grokbot: "next to the chance, a one-line reason such as +9 because your arm and speed fit Take
   risks"): one line, from the same chance as the number above it (each plan's chance less balanced's, so the line can't
   disagree with the number or with itself, as the fit line and the underdog line did). Whether it's the roster or the
   gap: the fit and the plan's own worth tonight are told apart. */
function planChances(){ const my=S.myTeam; let opp=null, atH=true, neu=false;
  if(SEA&&SEA.phase==="week"){ const g=cardGame(my); if(!g)return null; opp=g.home===my?g.away:g.home; atH=g.home===my; neu=!!g.neutral }
  else { const pn=SEA&&SEA.postNext?SEA.postNext(my):null; if(!pn||!pn.opp)return null; opp=pn.opp; atH=pn.home===my||pn.home===true; neu=!!pn.neutral||pn.home===undefined }   // the postseason card, as it places the game
  if(!opp)return null;
  const was=plan, o={}; try{ ["safe","balanced","aggressive"].forEach(k=>{ plan=k; o[k]=LEAGUE.wdl?LEAGUE.wdl(my,opp,atH,neu)[0]:winProb(my,opp,atH,neu) }) }finally{ plan=was }
  let gap=0; try{ plan="balanced"; gap=gameEdge(my,opp,atH,neu) }finally{ plan=was } return {p:o, gap:gap, opp:opp} }   // your edge before your plan
/* in the units shown: each chance as the screen rounds it (round 71's lesson: the card's 41 and 54 with a line saying 14) */
function planWhy(C,k){ const my=S.myTeam, f=sportPlanFit(my,k), sh=planEdge(my,k,C.gap)-f, vs=C.opp?planVs(my,C.opp,k):0;
  const pl=/\band\b|s$/.test(PLAN_LEAN[k]);
  // round 109 (engine 23): the biggest part pushing the way the number goes (fit, tonight's opponent, or the gap), so the
  // reason can't contradict the number (a plus explained by "they have the skaters too")
  if(planVsV()){ const t=f+vs+sh, sg=t>=0?1:-1, top=[["vs",vs],["f",f],["sh",sh]].reduce((a,b)=>b[1]*sg>a[1]*sg?b:a);
    // round 110: in the card's terms, a lean rank (the old words read as absolute: "Washington miss tackles in space" for a
    // side whose tackling ranks 5th, the lean being low for its level: Muse)
    if(top[0]==="vs"&&vs&&typeof scoutRanks==="function"&&typeof sportPlanEvidence!=="function"){ try{ const r=scoutRanks().vs[k][C.opp], N=NAMES.length, poss=esc(C.opp)+(/s$/i.test(C.opp)?"'":"'s"); if(ordN(r)==null)throw 0;   // no rank for this club (a European opponent): the words below are true without one
      return `${poss} answer to it (their ${esc(planVsNoun(k))}) leans ${ordN(r)} of ${N}` }catch(e){} }
    if(top[0]==="f"&&typeof scoutRanks==="function"){ try{ const r=scoutRanks().fit[k][my], N=NAMES.length; if(ordN(r)==null)throw 0; return `your ${esc(planNoun(k))} leans ${ordN(r)} of ${N}` }catch(e){} }
    if(top[0]==="vs"&&vs){ if(typeof sportPlanVsWhy==="function")return sportPlanVsWhy(C.opp,k,vs);
      if(typeof PLAN_VS_WORDS!=="undefined"&&PLAN_VS_WORDS[k])return `${esc(C.opp)} ${PLAN_VS_WORDS[k][vs<0?0:1]}`;
      return vs<0?`${esc(C.opp)} have the ${PLAN_LEAN[k]} to play that game too`:`${esc(C.opp)} don't have the ${PLAN_LEAN[k]} to play that game` }
    if(top[0]==="f")return `your ${PLAN_LEAN[k]} ${f>0?(pl?"suit":"suits"):(pl?"don't suit":"doesn't suit")} it`;
    return sh>0?(k==="aggressive"?"as the underdog tonight":"as the better "+sideWord()+" tonight"):(k==="aggressive"?"as the better "+sideWord()+" tonight":"as the underdog tonight") }
  return Math.abs(f)>=Math.abs(sh)?`your ${PLAN_LEAN[k]} ${f>0?(pl?"suit":"suits"):(pl?"don't suit":"doesn't suit")} it`:(sh>0?(k==="aggressive"?"as the underdog tonight":"as the better "+sideWord()+" tonight"):(k==="aggressive"?"as the better "+sideWord()+" tonight":"as the underdog tonight")) }
/* round 173: the gap used to be R(P[k])-R(P.balanced), a difference of two SEPARATELY ROUNDED percentages, so it
   disagreed with itself. Measured on baseball: 0.4681 against 0.4756 is a gap of 0.75 points, but rounding each
   first gives 47 and 48 and calls the gap 1; the same arithmetic turns a true 0.99 into 0 and a true 0.51 into 1.
   That is what made "stronger by a shade" over 47/47/48 read as a bug. The gap now comes from the UNROUNDED
   chances, and under 2 points it is shown to one decimal, so the figure on the card supports the words beside it.
   The 1-to-99 clamp belonged to the displayed chance, not to a difference of two of them, so it is gone from here. */
/* GATED at 62. Ungated, this changed the plan card's text on every shipped page and both gate-off goldens went
   red (nfl and cfb, every season's screens). Tonight's rule is that goldens are not regenerated, so the corrected
   gap sits behind the gate and a page at 59 renders byte for byte what it rendered before. */
function planReasonHTML(kept){ const C=planChances(); if(!C)return null; const P=C.p, my=S.myTeam;
  const V62=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=62);
  const R=x=>Math.max(1,Math.min(99,Math.round(x*100)));
  const d=V62?(k=>(((+P[k]||0)-(+P.balanced||0))*100)):(k=>R(P[k])-R(P.balanced));
  const best=["safe","aggressive"].reduce((a,b)=>d(b)>d(a)?b:a,"safe"), why=k=>planWhy(C,k);
  const pts=v=>{ const a=Math.abs(v); return (V62&&a<2)?(Math.round(a*10)/10).toFixed(1):String(Math.round(a)) };
  const sg=v=>(v>0?"+":v<0?"&minus;":"")+pts(v), keptS=kept?"Kept from your last game. ":"";
  if(plan!=="balanced"&&PLANS[plan]){ const v=d(plan); let t=`${keptS}<b>${sg(v)}</b> from <b>${esc(PLANS[plan].l)}</b>: ${why(plan)}.`;
    if(v<0&&best!==plan&&d(best)>0)t+=` <b>${esc(PLANS[best].l)}</b> would be ${sg(d(best))} (${why(best)}).`; else if(v<=0&&d(best)<=0)t+=` <b>${esc(PLANS.balanced.l)}</b> is the better plan tonight.`;
    return `<div class="pland planfit">${t}</div>` }
  if(d(best)>=2)return `<div class="pland planfit">${keptS}<b>${esc(PLANS[best].l)}</b> would add <b>${pts(d(best))}</b>: ${why(best)}.</div>`;
  return kept?`<div class="pland planfit">Kept from your last game. Neither other plan adds anything tonight.</div>`:"" }
/* round 110 (Ian: "The player shouldn't be told which of these decisions is best"; Instinct: the card made the pick "read
   the max"): before the game the card shows the evidence, not the answer. For each plan, what your roster leans to and
   what tonight's opponent has against it, as ranks in the league from the rosters as they are now, the same numbers the
   engine plays (sportPlanFit; planVsOpp); and your assistant's read (assistantPlan: as good as your staff). Ranks are
   leans: what a side does most and least for its level, not how good it is (a strong side can lean away from something
   it still does well: Muse found Oregon's 85-rated secondary "132nd in coverage"). After the game the result card says
   what each plan was worth (planPre). */
const PLAN_NOUN={skaters:"skating",passers:"passing",finishers:"finishing",shooters:"shooting"};
function planNoun(k){ const w=PLAN_LEAN[k]; return PLAN_NOUN[w]||w }
function planVsNoun(k){ return typeof PLAN_VS_NOUN!=="undefined"&&PLAN_VS_NOUN[k]?PLAN_VS_NOUN[k]:planNoun(k) }
let SCOUT_RANK={key:null};
function scoutRanks(){ const key=SEA.year+"|"+SEA.step+"|"+S.steps; if(SCOUT_RANK.key===key)return SCOUT_RANK;
  const R={key, fit:{}, vs:{}}; ["safe","aggressive"].forEach(k=>{
    const F=NAMES.map(t=>[t,sportPlanFit(t,k)]), V=NAMES.map(t=>[t,-planVsOpp(t,k)]);
    const rk=A=>{ const o={}; A.slice().sort((a,b)=>b[1]-a[1]).forEach(([t],i)=>o[t]=i+1); return o };
    R.fit[k]=rk(F); R.vs[k]=rk(V) }); SCOUT_RANK=R; return R }
/* round 147 (Instinct, 10 Dec 2026): returns null rather than "undefinedth" when there is no rank. A European
   club is not in NAMES, so scoutRanks has no entry for it, and this printed "their passing leans undefinedth of
   164 (middling)" in BOTH the pre-game scouting panel and the post-match graded verdict: the game's most
   important sentence, about an opponent it had no rank for. band() made it worse by reading undefined as
   "middling", since undefined fails both of its comparisons. Every caller now checks for null and says
   something true instead. */
function ordN(n){ if(typeof n!=="number"||!isFinite(n))return null; const s=["th","st","nd","rd"], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]) }
function planScoutHTML(){ if(!PLANS.safe||!PLANS.aggressive)return null; const C=planChances(); if(!C||!C.opp)return null;
  const my=S.myTeam, o=C.opp, N=NAMES.length, R=scoutRanks(), band=r=>r<=Math.ceil(N/3)?"strong":r>N-Math.ceil(N/3)?"weak":"middling";
  const poss=n=>esc(n)+(/s$/i.test(n)?"'":"'s"), ev=typeof sportPlanEvidence==="function"?sportPlanEvidence(o):null;
  const rows=["safe","aggressive"].map(k=>{
    const yr=R.fit[k][my], orr=R.vs[k][o];
    const them=(ev||ordN(orr)==null)?"":` &middot; ${poss(o)} answer to it (their ${esc(planVsNoun(k))}) leans ${ordN(orr)} of ${N} (${band(orr)})`;
    const mine=ordN(yr)==null?`your ${esc(planNoun(k))} is the question tonight`:`your ${esc(planNoun(k))} leans ${ordN(yr)} of ${N} (${band(yr)})`;
    return `<div class="scoutrow"><b>${esc(PLANS[k].l)}</b><span>${mine}${them}</span></div>` }).join("")+(ev?`<div class="scoutrow"><b>Their starter</b><span>${ev}</span></div>`:"");
  const g=cardGame(my), pick=ENGINE_V>=24&&typeof assistantPlan==="function"?assistantPlan(my,C.gap,o,g?g.week:SEA.step):null;
  const who=(U&&U.oc&&U.oc[my]&&U.oc[my].n)||"Your assistant";
  /* round 149 engine 49: say who he is AND that he is new, because a stranger who reads your opponents exactly
     as well as the man who spent three years at it is what both reviewers noticed and called a ghost */
  const fresh=(typeof stV49==="function"&&stV49()&&U&&U.oc&&U.oc[my]&&!(U.oc[my].t>0))?", new to your system":"";
  const asst=pick?`<div class="scoutasst"><b>${esc(who)}</b>, your assistant${fresh}: ${pick==="balanced"?"I'd keep it balanced tonight.":`I'd go with ${esc(PLANS[pick].l)}.`}</div>`:"";
  if(opnStage()===1)return "";   /* not the first thing a new coach reads (98_opening) */
  return `<div class="pland planfit scout"><div class="scouthead">Scouting tonight</div>${rows}${asst}</div>` }
/* round 95 (Grokbot's point 3: after the game, what the plan did): the plan you started on, its worth as the card
   showed it before the game, and why: kept with the game when it starts (doAdvance), so the line after the game reads the
   same number as the card did, not one worked out again from a later step's injuries and roster. One night's box score is
   mostly luck, so the line gives no verdict on whether the plan "worked" tonight; a sport's plain box fact sits beside it
   where it has one (sportPlanFact). PLANLINE_ON off: nothing is kept or shown. */
const PLANLINE_ON=!(typeof process!=="undefined"&&process.env&&process.env.PLANLINE_ON==="0");
function planPreKey(step,half,year){ return (year||SEA.year)+":"+planKey(step,half) }
function planPreNow(ug){ if(!PLANS[plan])return null; const C=planChances(); if(!C)return null;
  if(ug&&ug.home!==undefined&&C.opp!==(ug.home===S.myTeam?ug.away:ug.home))return null;   // the card's game, or no line
  const P=C.p, R=x=>Math.max(1,Math.min(99,Math.round(x*100))), d=k=>R(P[k])-R(P.balanced);
  const best=["safe","aggressive"].reduce((a,b)=>d(b)>d(a)?b:a,"safe");
  return {p:plan, c:R(P[plan]), v:d(plan), w:plan==="balanced"?"":planWhy(C,plan), b:best, vb:d(best), wb:planWhy(C,best)} }
function planPreKeep(step,half,ug){ if(!PLANLINE_ON||!planAmpV()||typeof PLAN_LEAN==="undefined"||isHotSeat()||!SEA||!SEA.roster)return;
  let q=null; try{ q=planPreNow(ug) }catch(e){ q=null } if(!q)return;
  const K=S.planPre=S.planPre||{}, y=SEA.year+":"; Object.keys(K).forEach(k=>{ if(k.indexOf(y)!==0)delete K[k] });   // this season only
  K[planPreKey(step,half)]=q }
/* 25 December 2026 (Grokbot: 43% on the hub, 67% on the game's own chart in the archive): a game simmed ahead keeps the card's figure too, and archiveSeason puts it on the game, so the chart starts where the hub did
   for as long as the game is kept */
function planPreSim(){ try{ if(!PLANLINE_ON||isHotSeat()||!SEA||!SEA.roster)return; const g=cardGame(S.myTeam); if(!g||(g.week!==undefined&&g.week!==SEA.step))return;
  const opp=g.home===S.myTeam?g.away:g.home, w=planFree(()=>LEAGUE.wdl?LEAGUE.wdl(S.myTeam,opp,g.home===S.myTeam,!!g.neutral)[0]:winProb(S.myTeam,opp,g.home===S.myTeam,!!g.neutral));
  const K=S.planPre=S.planPre||{}, y=SEA.year+":"; Object.keys(K).forEach(k=>{ if(k.indexOf(y)!==0)delete K[k] }); K[planPreKey(SEA.step,SEA.half)]={p:"balanced",c:pctShown(w),v:0,sim:1} }catch(e){} }
/* round 137 (Grokbot, every game on a non-balanced plan): this line used to quote the plan's own chance as "N% to
   win, before the game" beside a card that showed the chance before any plan, because oddsHTML takes its figure under
   planFree so the card cannot move as the player clicks plans (round 110's rule, and the flat card stays). Two
   answers to one question, both labelled "before the game", 40 of 40 games measured. The line now says what the plan
   was worth in words, which is what the design rule asks for anyway ("describe effects in words; live win
   probability is the agreed exception", and the card and the live bar are that exception). The margin is in points of
   win chance; it ran 2 to 17 over the measured games, median 8. */
function planMag(v){ const a=Math.abs(+v||0);
  return a>=12?"by a long way":a>=7?"by a lot":a>=4?"by a fair bit":a>=2?"by a little":"by a shade" }
/* the figure the card showed, out of a kept planPre: the plan's chance less what the plan was worth. Old saves carry
   no separate field for it, and c-v is exactly R(P.balanced), so it is derived rather than stored. */
function planCardPct(q){ return q&&q.c!=null?q.c-(q.v||0):null }
/* round 174 (Grokbot, in all seven games: "the postgame line names one plan as the stronger plan before the game, which
   contradicts the hub", where every plan shows the one chance): the card does not rank the plans and neither does this,
   which is Ian's rule ("the game never tells the player which plan is best"). It says what you did. */
const PLANLINE_RANKS=false;
function planLineHTML(step,half){ if(!PLANLINE_ON||step===undefined||step===null||!S.planPre)return "";
  const q=S.planPre[planPreKey(step,half)]; if(!q||q.sim||!PLANS[q.p]||planFor(step,half)!==q.p)return "";   // simmed ahead on your assistant's plan: no line
  const nm=k=>esc(livePlanLabel(k)), jw=w=>/^as /.test(w)?" "+w:": "+w;
  let t="";
  const mid=(S.planMid&&S.planMid[callKey(step)+(half?"#1":"")])||[], mine=mid.filter(x=>x&&livePlanOk(x[2]));
  if(PLANLINE_RANKS){
  if(q.p==="balanced")t=q.vb>=2?`You started on <b>${nm("balanced")}</b>. <b>${nm(q.b)}</b> would have been the stronger plan before the game, <b>${planMag(q.vb)}</b>${jw(q.wb)}.`
    :`You started on <b>${nm("balanced")}</b>, and neither other plan added anything tonight.`;
  else if(q.v===0)t=`You started on <b>${nm(q.p)}</b>: no better than <b>${nm("balanced")}</b> before the game.`+(q.b!==q.p&&q.vb>0?` <b>${nm(q.b)}</b> would have been stronger, <b>${planMag(q.vb)}</b>${jw(q.wb)}.`:"");
  else { t=`You started on <b>${nm(q.p)}</b>, the <b>${q.v>0?"stronger":"weaker"}</b> plan before the game, <b>${planMag(q.v)}</b>, ${q.w}.`;
    if(q.v<0&&q.b!==q.p&&q.vb>0)t+=` <b>${nm(q.b)}</b> would have been the stronger one, ${planMag(q.vb)}.`; else if(q.v<0)t+=` <b>${nm("balanced")}</b> was the better plan.` } }
  else t=`You started on <b>${nm(q.p)}</b>.`;
  if(mine.length)t+=` You changed to <b>${nm(mine[mine.length-1][2])}</b> during the game.`;
  return `<div class="planpost">${t}</div>` }
function planFitOld(wp,kept){
  if(plan==="safe"&&wp<0.42)return `<div class="pland planfit">${kept?"Kept from your last game. ":""}This plan suits the better team, and tonight that's them: <b>${esc(PLANS.aggressive.l)}</b> is the underdog's plan.</div>`;
  if(plan==="aggressive"&&wp>0.58)return `<div class="pland planfit">${kept?"Kept from your last game. ":""}This plan is for the side that's outgunned, and tonight that isn't you: <b>${esc(PLANS.safe.l)}</b> lets the better team win.</div>`;
  return "";
}

/* Things worth your attention right now. */
function attentionHTML(my){
  if(SEA.phase!=="week"||!SEA.roster)return "";
  const R=SEA.roster[my], out=[];
  const hurt={}; SEA.talent.active(my).forEach(e=>hurt[e.idx]=e);
  POS.forEach((P,i)=>{
    const s=R[i], b=R[BK(i)];
    if(!s||!b||hurt[i]||hurt[BK(i)]||(typeof sportStarts==="function"&&sportStarts(BK(i))))return;      // both start (football's tackles), and never "start him" for a man who's hurt (Muse: an OUT player was recommended)
    if(b.r>s.r+2)out.push({k:"depth",i:i,
      h:`${b.n} has passed ${s.n} at ${P.p}`,
      b:`${b.r} to ${s.r}. He's ready.`});
    else if(b.r>=s.r-1&&b.c<s.c&&b.pot>s.pot+6)out.push({k:"depth",i:i,
      h:`${b.n} is level with ${s.n} at ${P.p}`,
      b:`Younger, ceiling of ${b.pot}. Playing him now speeds him up.`});
  });
  const w=SEA.rec[my][0], l=SEA.rec[my][1];
  const exp=S.expNow||expectations();
  const shortfall=(w+l)>=4 && l>=3 && (w/(w+l))<0.5;
  ["oc","dc"].forEach(side=>{
    const st=side==="oc"?SEA.oc:SEA.dc;
    if(!st||!st[my]||st[my].interim||SEA.midFired[side])return;
    // a losing run puts an ordinary assistant under fire, not a good one ("SACK HIM" for a +24
    // after an 11-3 year: Grokbot); a poor one is under fire whatever the record
    if(st[my].q>-25&&!(shortfall&&st[my].q<10))return;
    if(ENGINE_V>=59.5&&w+l+(SEA.rec[my][2]||0)<Math.min(5,LEAGUE.weeks>>1))return;   /* 25 December 2026 (Instinct: "under fire" after a 3-1 win in the first game): five games before anybody is */
    if(S.keepStaff&&S.keepStaff[SEA.year+":"+side+":"+st[my].n])return;   // round 107: you said keep him
    out.push({k:"staff",side:side,
      h:`Your ${SPORT.staff[side].long} is under fire`,
      // says why he's under fire (Grokbot: "under fire" after a 1-5 run, no reason given)
      b:`${st[my].n} &mdash; ${coordGrade(st[my].q)}. ${st[my].q<=-25?"One of the weakest at the job in the league.":`You're ${recStr(my)}, and he isn't good enough to be spared it.`}
        ${rlV()?"Let him go and you can hire one of three men who are out of work now, or wait for the summer.":"An interim would be replacement level; you'd hire properly in the offseason."}`});
  });
  const cuC=(typeof cuCards==="function"?cuCards(my):[]).concat(mvCards(my),typeof evCards==="function"?evCards(my):[]), tk=cuC.join("")+(typeof talkHTML==="function"?talkHTML(my):"");   // round 111: one of your players, or the press (core 93_morale)
  if(!out.length)return tk?`<div class="grouphead">Needs a decision</div>`+tk:"";
  return `<div class="grouphead">Needs a decision</div>`+tk+
    out.slice(0,3).map((x,xi)=>`<div class="attn">
      <div class="attnmain"><div class="fname">${esc(x.h)}</div>
      <div class="cdesc">${x.b}</div></div>
      ${x.k==="depth"?`<button class="attnbtn" data-promo="${x.i}">Start him</button>`
        :`<div class="attnbtns"><button class="attnbtn flag" data-fire="${x.side}">Make a change</button><button class="attnbtn" data-keepstaff="${x.side}" title="Keep him for the rest of the season: this card won't ask again">Keep him</button></div>`}
    </div>${(()=>{const s=staffAside(x.k,(SEA.step||0)+(x.i||0)+xi);   // round 113: two cards of a kind, two voices (Ian saw the same line twice)
      return s?`<div class="say tight"><span class="facewrap ${s.who}">${staffFaceOf(s.who)}</span>
        <div class="saybody"><span class="sayname">${esc(staffNameOf(s.who))}</span>
        <span class="saytext">${esc(staffLineOf(s.who,s.line))}</span></div></div>`:""})()}`).join("");
}

/* round 99 (Muse played seasons begun before round 88: the plan moved nothing and the grids said the engine didn't read
   them): a season plays on the engine it began on, so a save replays exactly; the hub says what arrives next season. */
function oldEngineHTML(){ if(typeof ENGINE_V==="undefined"||ENGINE_V>=ENGINE_NOW||ENGINE_V>=17)return "";
  return `<div class="note" style="margin:8px 0 0">This season began on an older version of the game, and it plays on that version to the end so your save replays exactly. From next season: plans priced by your roster, attributes that play in the game${SPORT.id==="soccer"?", and the 80th-minute read on their legs":""}.</div>` }
function nextUpHTML(my,rk){
  let h="";
  if(SEA.phase!=="week"&&SEA.phase!=="done"){
    const pn=SEA.postNext(my);
    if(pn){
      // where it's played, as the game will be (round 48: the headline took every play-off game as neutral while the
      // injury note under it took it as a home game: 62% over "73% without him; about 81% with him", Muse round 21)
      const atH=pn.home===my||pn.home===true, neu=!!pn.neutral||pn.home===undefined;
      const wp=pn.opp?planFree(()=>winProb(my,pn.opp,atH,neu)):null;
      h+=`<div class="grouphead">Next up</div>
        <div class="nextcard"><div class="nlabel">${esc(pn.label.toUpperCase())}</div>
        <div class="nopp">${pn.opp?rkTag(rk[pn.opp])+TL(pn.opp):"Opponent TBD"}</div>${pn.opp&&typeof seriesBookHTML==="function"?seriesBookHTML(pn.opp):""}${pn.opp&&typeof memNext==="function"?memNext(pn.opp):""}${typeof rivNext==="function"?rivNext(pn.opp):""}${pn.opp&&typeof filmLine==="function"?filmLine(pn.opp):""}
        <div class="nrec">${pn.opp?recStr(pn.opp)
          +" &middot; "+esc(LEAGUE.conf.names[CONF[pn.opp]])
          :"Matchup set when the round is played"}</div>
        ${wp!==null?`<div class="odds"><span class="obar"><i style="width:${(wp*100).toFixed(0)}%"></i></span>
          <span class="opct">${pctShown(wp)}%</span>
          <span class="olab">to win, before the game</span></div>${injuredLine(pn.opp,atH,neu)}`:""}
        ${planPickerHTML(wp)}${oldEngineHTML()}</div>`;
    }
    return h;
  }
  // the race, late in the season (round 57, baseball: magic numbers and the scoreboard; both testers lost interest by September)
  if(LEAGUE.ui.raceCard&&SEA.phase==="week")try{ h+=LEAGUE.ui.raceCard(my)||"" }catch(e){}
  if(typeof tdOfferCard==="function"&&SEA.phase==="week")try{ h+=(typeof dlCard==="function"&&dlCard()?"":tdOfferCard())||(typeof tdReminder==="function"?tdReminder():"") }catch(e){}   // round 84: a trade offer near the deadline; round 136: else a reminder of it
  h+=mvNews(my); if(typeof evNews==="function")h+=evNews(); if(typeof bmNews==="function")h+=bmNews();   // 1 January 2027: firings, fans on the field (62_bigmoments.js)
  if(typeof cpuNewsCard==="function")try{ h+=(typeof dlAfter==="function"&&dlAfter())||cpuNewsCard() }catch(e){}   // round 85: deadline deals around the league
  let ng=SEA.nextGame(my), ngStep=SEA.step;
  // a league with a game most days (LEAGUE.skipIdle): the button plays through
  // the days you're off, so the card shows your next game, not an open date (cardGame, which the plan line reads too)
  if(!ng&&SEA.phase==="week"&&(LEAGUE.skipIdle||SEA.step===0&&!isHotSeat())){
    const nx=cardGame(my);
    if(nx){ng=nx; ngStep=nx.week} }
  if(!ng&&SEA.phase==="week"){
    h+=`<div class="grouphead">Next up &mdash; ${esc(LEAGUE.dates[SEA.step]||"")}</div>
      <div class="nextcard bye"><div class="nlabel">OPEN DATE</div>
      <div class="byeowl">${owlSVG("owlmini",false)}</div>
      <div class="nopp">${esc(LEAGUE.text.bye||"Bye week")}</div>
      <div class="nrec">No game &mdash; everyone else plays on</div></div>`;
  }
  if(ng){
    const opp=ng.home===my?ng.away:ng.home;
    // the chance before the game is the same whichever plan you pick: clicking the plans and watching it move gave the
    // answer away (Ian). The plans are judged on the result card.
    const wp=planFree(()=>winProb(my,opp,ng.home===my,ng.neutral));
    const st=stakesFor(ng);
    const riv=LEAGUE.rivals.name(my,opp);
    const ser=riv?LEAGUE.rivals.series(U,my,opp):null;
    const cupNight=ng.cup&&LEAGUE.cup;
    h+=`<div class="grouphead">Next up &mdash; ${esc(cupNight?LEAGUE.cup.date(ngStep):LEAGUE.dates[ngStep]||"")}</div>
      <div class="nextcard ${riv?'riv':''}${cupNight?' cupcard':''}">
      <div class="nlabel">${ng.evl?esc(ng.title.toUpperCase())+" &middot; "+esc(ng.site.toUpperCase())+" &middot; vs":cupNight?esc(ng.title.toUpperCase())+" &middot; "+(ng.neutral?"AT "+esc((ng.site||"").toUpperCase()):ng.home===my?"HOME vs":"AWAY at"):ng.neutral?"NEUTRAL SITE"+(ng.site?" &middot; "+esc(ng.site.toUpperCase()):"")+" &middot; vs":ng.home===my?"HOME vs":"AWAY at"}</div>
      <div class="nopp">${rkTag(rk[opp])}${TL(opp)}</div>
      <div class="nrec">${oppLine(opp)}</div>${typeof bmOpp==="function"?bmOpp(opp):""}${ng.sn>1?`<div class="nrec serline">${serLine(ng,my)}</div>`:""}
      ${ng.home!==my&&!ng.neutral?`<div class="venue">Road game at ${esc(opp)} &mdash;
        ${esc(venueLabel((SEA.hfa&&SEA.hfa[opp])||LEAGUE.tuning.hfa,SEA.hfa?NAMES.map(t=>SEA.hfa[t]):null))}.${typeof bsParkWords==="function"&&bsParkWords(opp)?` ${esc(bsParkWords(opp))}.`:""}</div>`:""}
      ${ser?`<div class="series"><b>${ser.w}-${ser.l}${ser.d?"-"+ser.d:""}</b> in the series${
        ser.streak&&ser.streak.n>1?` &middot; ${ser.streak.team===my
          ? "you've won "+ser.streak.n+" straight"
          : esc(ser.streak.team)+" has won "+ser.streak.n+" straight"}`:""}
        ${ser.games[0]?` &middot; last year ${ser.games[0].w===my?"you won":esc(ser.games[0].w)+" won"} ${ser.games[0].s}`:""}
      </div>`:(H=>H?`<div class="series"><b>${H.w}-${LEAGUE.draws?H.d+"-":""}${H.l}${!LEAGUE.draws&&H.d?"-"+H.d:""}</b> against them in your games${H.s?` &middot; last time ${H.won===1?"you won":H.won===0?"they won":"a draw"}, ${H.won===0?String(H.s).split("-").reverse().join("-"):H.s}${H.y!==SEA.year?" ("+H.y+")":""}`:""}</div>`:"")(h2hWith(opp))}${typeof nemLine==="function"?nemLine(opp):""}${typeof rivalLine==="function"?rivalLine(opp):""}${typeof filmLine==="function"?filmLine(opp):""}
      ${(()=>{ /* round 153: the forecast. wxFor is pure, so the sky shown here is the sky the match is played in.
            A neutral tie is keyed on its site where there is one, and an unlisted ground reads as mild rather
            than borrowing the home club's climate, which would be a quiet lie. */
          if(typeof wxFor!=="function")return "";
          const at=(ng.neutral&&ng.site)?ng.site:ng.home;
          const w=wxFor(at,ng.away,SEA.year,ngStep);
          return w?`<div class="wxline">${esc(wxWords(w))}</div>`:"" })()}${oddsHTML(my,opp,ng.home===my,ng.neutral,wp)}
      ${typeof peopleNextLine==="function"?peopleNextLine(opp):""}${typeof memNext==="function"?memNext(opp):""}
      ${typeof sportNextExtra==="function"?sportNextExtra(ng,my,ngStep):""}
      ${cupNight?`<div class="stake"><span class="stag">${esc(cupTagFor(ng))}</span><span class="sline">${LEAGUE.cup.stake(my,opp,ng)} ${esc(cupRuleFor(ng))}</span></div>
        <button class="rewatch seedraw" data-cupview="${cupViewTab(ng)}">${esc(cupViewLabel(ng))}</button>`
        :((LEAGUE.cup&&LEAGUE.cup.groupLine&&LEAGUE.cup.groupLine(Object.assign({week:ngStep},ng)))?`<div class="stake"><span class="stag">${esc(LEAGUE.cup.tag)}</span><span class="sline">${LEAGUE.cup.groupLine(Object.assign({week:ngStep},ng))}</span></div><button class="rewatch seedraw" data-cupview="1">See the Cup</button>`:"")+(LEAGUE.evCard?LEAGUE.evCard(Object.assign({week:ngStep},ng)):"")
        +st.map(x=>`<div class="stake"><span class="stag">${esc(x.tag)}</span>
        <span class="sline">${x.l}</span></div>`).join("")}
      ${guideNote("hub","The percentage is the game's own chance of winning, worked out from the lineup you've picked: start a backup and it moves. "+(typeof sportPlanFit==="function"&&(typeof SPORT_FIT_FROM==="undefined"||ENGINE_V>=SPORT_FIT_FROM)?"Your gameplan below is in it too: a plan that suits your roster, or a risky one when you're the underdog, moves it up, and the plan rows say which suits you. Each is judged on the result card.":"Your gameplan below trades safety for variance, and each is judged on the result card."))}
      ${planPickerHTML(wp)}</div>`;
  }
  // a cup tie this week too (soccer's FA Cup): its own card, midweek
  if(SEA.phase==="week"&&SEA.gamesFor&&LEAGUE.cup){
    SEA.sched.filter(x=>x.week===SEA.step&&x.cup&&x!==ng&&(x.home===my||x.away===my)).forEach(cg=>{
      const opp=cg.home===my?cg.away:cg.home, wp=planFree(()=>winProb(my,opp,cg.home===my,cg.neutral));
      const line=LEAGUE.cup.stake?LEAGUE.cup.stake(my,opp,cg):"";
      h+=`<div class="grouphead">Midweek &mdash; ${esc(LEAGUE.cup.date(SEA.step))}</div>
        <div class="nextcard cupcard">
        <div class="nlabel">${esc(cg.title.toUpperCase())} &middot; ${cg.neutral?"AT "+esc((cg.site||"").toUpperCase()):cg.home===my?"HOME vs":"AWAY at"}</div>
        <div class="nopp">${TL(opp)}</div>
        <div class="nrec">${oppLine(opp)}</div>
        ${oddsHTML(my,opp,cg.home===my,cg.neutral,wp)}
        <div class="stake"><span class="stag">${esc(cupTagFor(cg))}</span><span class="sline">${line} ${esc(cupRuleFor(cg))}</span></div>
        <button class="rewatch seedraw" data-cupview="${cupViewTab(cg)}">${esc(cupViewLabel(cg))}</button></div>`;
    });
  }
  return h;
}

/* Whole slate: results where played, fixtures where not. */
function scheduleHTML(team,compact){
  const rows=[];
  // a daily league's run of days this club does not play, and how many of them nobody in the league plays
  let gapFrom=null, gapDead=0, gapDeadFrom=null, gapDeadTo=null, gapSeen=false;
  const span=(a,b)=>a===b?(LEAGUE.dates[a]||""):`${LEAGUE.dates[a]||""} to ${LEAGUE.dates[b]||""}`;
  const flushGap=w=>{
    const from=gapFrom, to=w-1, n=w-from, dead=gapDead, df=gapDeadFrom, dt=gapDeadTo;
    gapFrom=null; gapDead=0; gapDeadFrom=gapDeadTo=null;
    /* a league that plays every second or third day keeps its own rhythm out of the list: only the days nobody in
       the league plays get a row, and the row names those days and not the whole gap. Hockey read "2 days off,
       Nov 25 to Nov 26" for a gap whose only league-wide date was Nov 26, three rows above a six-day gap with no row
       at all, which is the kind of thing a tester reports. */
    if(!LEAGUE.showRest){
      if(!dead)return;
      rows.push(`<div class="srow byerow"><span class="spos">&ndash;</span>
        <span class="steam">${esc(dead>=3&&LEAGUE.midBreak?LEAGUE.midBreak:"No games across the league")}</span>
        <span class="sconf byelbl">${esc(span(df,dt))}</span></div>`);
      return;
    }
    // the break is named only where the league has one to name: three idle days in a row are not one by themselves
    const lab=dead>=3&&LEAGUE.midBreak?LEAGUE.midBreak:dead>=n?"No games across the league"
      :n===1?"Off day":`${n} days off`;
    rows.push(`<div class="srow byerow"><span class="spos">&ndash;</span>
      <span class="steam">${esc(lab)}</span><span class="sconf byelbl">${esc(span(from,to))}</span></div>`);
  };
  for(let w=0;w<LEAGUE.weeks;w++){
    const W=SEA.weeks[w];
    const played=!!W;
    // every game of yours that week: the league game first, then a cup tie
    /* half way through a split cup week the league round is in the books and the tie is still to come: it is on the list too */
    const all=(played?W.games.concat(SEA.half&&w===SEA.step?SEA.sched.filter(x=>x.week===w&&x.cup&&!gpvPlayed(x,w)):[]):SEA.sched.filter(x=>x.week===w)).filter(x=>x.home===team||x.away===team)
      .sort((x,y)=>(x.cup?1:0)-(y.cup?1:0));
    const label=`Wk ${w+1}`;
    /* round 137 (Muse, baseball: "the schedule silently skips dates (Apr 11, Jul 6-11, Sep 5-6) with no off-day or
       All-Star break label"). A daily league's slate lists only the club's own games, so the dates jump and nothing
       says why. Measured: baseball's 162 fixtures are broken by 15 gaps of 24 days (10 of one day, 3 of two, 2 of
       four), one of which is the four days packSeries keeps clear across the league in the middle of the season.
       A row for every gap is right there and wrong in hockey, where 84 fixtures are broken by 63 gaps of 108 days:
       a game every second or third day is the rhythm, not a skipped date, and 63 extra rows would nearly double the
       list. So a gap gets a row when it holds days nobody in the league plays, which is what Muse asked to see
       named, and otherwise only where the league plays most days and a missing date is conspicuous
       (LEAGUE.showRest, the two that play more than six days in seven). The run is collapsed into one row, not one
       per day, and only between two games of the club's, so the empty days a season is padded out with never draw
       one.
       This is keyed on LEAGUE.daily and not LEAGUE.skipIdle, which pro basketball does not set, because that league
       was falling through to the bye row below and printing "No game today" against a week number ("Wk 44") in a
       league where a step is a date, five of those eight rows for days after its last game. */
    if(!all.length&&LEAGUE.daily){
      // a gap runs between two games of the club's: the days before its opener are not a gap, they are the wait
      if(gapSeen){ if(gapFrom==null)gapFrom=w;
        if(!(played?W.games.length:SEA.sched.some(x=>x.week===w))){ gapDead++; if(gapDeadFrom==null)gapDeadFrom=w; gapDeadTo=w } }
      continue;
    }
    gapSeen=true;
    if(gapFrom!=null)flushGap(w);
    if(!all.length&&LEAGUE.evTbd){ const q=LEAGUE.evTbd(team,w); if(q){ rows.push(q); continue } }
    if(!all.length){rows.push(`<div class="srow byerow"><span class="spos">&ndash;</span>
      <span class="steam">${esc(LEAGUE.text.bye||"Bye week")}</span><span class="sconf byelbl">${label}</span></div>`);continue}
    all.forEach(g=>{
    const opp=g.home===team?g.away:g.home;
    const rk=SEA.poll.rankMap()[opp];
    const riv=LEAGUE.rivals.name(team,opp);
    if(played&&g.hp!==undefined){
      const won=g.winner===team;
      const ms=g.home===team?g.hp:g.ap, os=g.home===team?g.ap:g.hp;
      const otl=!won&&g.ot, drew=!!g.draw;             // hockey: a point for losing in overtime; soccer: a draw
      rows.push(`<div class="srow"><span class="spos ${won?'wl-w':drew||otl?'wl-o':'wl-l'}">${won?"W":drew?"D":otl?"OTL":"L"}</span>
        <span class="steam">${haWord(g,team)} ${rkTag(g.home===team?g.arank:g.hrank)}${TL(opp)}${
          g.cup?` <em class="rivmark sod">${esc(g.title.replace(/^(FA|NBA) Cup /,"Cup "))}</em>`:g.evl?` <em class="rivmark sod">${esc(g.evl)}</em>`:riv?` <em class="rivmark">${esc(riv)}</em>`:""}</span>
        <button class="sconf gplink" data-gamepage="${gpKey(g,w)}" title="Box score">${ms}-${os}${g.pens?" p":g.ot?(g.so?" SO":" OT"):""}</button></div>`);
    }else{
      rows.push(`<div class="srow up"><span class="spos">${LEAGUE.skipIdle?"":label.replace("Wk ","")}</span>
        <span class="steam">${haWord(g,team)} ${rkTag(rk)}${TL(opp)}${ranksMean()||!SEA.rec[opp]?"":` <span class="srec" style="font-family:var(--mono);font-size:10px;color:var(--muted);margin-left:4px">${recStr(opp)}</span>`}${
          g.cup?` <em class="rivmark sod">${esc(g.title.replace(/^(FA|NBA) Cup /,"Cup "))}</em>`:g.evl?` <em class="rivmark sod">${esc(g.evl)}</em>`:riv?` <em class="rivmark">${esc(riv)}</em>`:""}</span>
        ${gpvDate(g,w,g.cup&&LEAGUE.cup?LEAGUE.cup.date(w):LEAGUE.dates[w]||"")}</div>`);
    }
    });
  }
  // postseason
  const post=SEA.postGamesFor(team);
  post.forEach(([g,n])=>{
    const won=g.winner===team, opp=g.home===team?g.away:g.home;
    const ms=g.home===team?g.hp:g.ap, os=g.home===team?g.ap:g.hp;
    rows.push(`<div class="srow post"><span class="spos ${won?'wl-w':'wl-l'}">${won?"W":"L"}</span>
      <span class="steam">${haWord(g,team)} ${esc(opp)} <em class="rivmark sod">${esc(n)}</em></span>
      <span class="sconf">${ms}-${os}</span></div>`);
  });
  rows.push(gpvPostRow(team));
  return rows.join("");
}

function seasonLogHTML(my){
  return `<div class="grouphead">${SEA.year} schedule</div>`+scheduleHTML(my);
}

/* The board's target (review round, engine 25): what a club of this strength should win, read off the season it is
   about to play: the sum of the chances the game shows for each of its regular-season games, at the start. It was the
   program's standing alone (U.program), which drifts far from the roster in the pros: over 40 assistant-simmed NBA
   seasons the target missed the wins by sd 12.1 (a 7-75 Orlando was told to win a series, a 54-28 New Orleans to
   rebuild); against this number the wins miss by sd ~7, which is the season's own luck and injuries (test/realism.js). */
function expectedWins(t){
  if(typeof SEA==="undefined"||!SEA||!SEA.sched)return null; const W=LEAGUE.weeks; let x=0, n=0;
  SEA.sched.forEach(g=>{ if(g.week>=W||g.cup||(g.home!==t&&g.away!==t))return; const opp=g.home===t?g.away:g.home;
    // the chance before any plan (the card's): a roster's own strength. Measured over 30 assistant-simmed NBA seasons the
    // assistant's plans add about 1.8 wins to it (se 1.3); counted with the assistant's plan in, the shown edge came out
    // 2.3 wins over what the games gave, so the target is set before the plan, and a good plan beats it
    let q; try{ q=planFree(()=>winProb(t,opp,g.home===t,!!g.neutral)) }catch(e){ return }
    if(isFinite(q)){ x+=q; n++ } });
  return n?x:null;
}
function expectations(t){
  const my=t||S.myTeam, p=U?U.program[my]:1500;
  const xw=ENGINE_V>=25&&LEAGUE.goals.byWins?expectedWins(my):null;
  return xw!=null?LEAGUE.goals.expectations(p,xw):LEAGUE.goals.expectations(p);
}

function seasonGrade(wins,losses,result,exp){ return LEAGUE.goals.grade(wins,losses,result,exp) }

function milestones(wins,losses,result,rank,team,history){
  const my=team||S.myTeam, out=[], H=history||S.history;
  // your seasons at this club only: the history holds every club's rows, so
  // after a move "your tenure" counted years before you arrived (Muse: a
  // milestone whose arithmetic didn't add up)
  const mine=H.filter(h=>(h.team||my)===my).map(h=>h.teams&&h.teams[my]?h.teams[my]:null).filter(Boolean);
  if(!mine.length){
    if(wins+losses>0&&wins>=Math.max(10,Math.ceil(0.7*(wins+losses))))out.push(`${wins} wins in your first season in charge.`);   // was 11 wins in any game: a 15-67 first NBA season was a "milestone"
    return out;
  }
  const bestW=Math.max(...mine.map(r=>r[0]));
  const bestR=Math.min(...mine.map(r=>r[2]));
  // from your third season: in year two it only ever beats year one, an odd thing to celebrate (Grokbot)
  if(wins>bestW&&mine.length>=2)out.push(`Best season of your tenure &mdash; ${wins} wins, past the old high of ${bestW}.`);
  if(rank<bestR&&rank<=RANK_TOP)out.push(`Highest finish yet at No. ${rank}.`);
  if(LEAGUE.goals.isTitle(result)&&!H.some(h=>h.champion===my&&(h.team||my)===my))
    out.push(LEAGUE.goals.firstTitle);
  let streak=0;
  for(let i=mine.length-1;i>=0;i--){if(mine[i][0]>mine[i][1])streak++;else break}
  if(wins>losses&&streak+1>=5)out.push(`${streak+1} straight winning seasons.`);
  if((wins+losses>=20?wins<=0.35*(wins+losses):losses>=9&&wins<=3)&&wins<Math.min(...mine.map(r=>r[0])))   /* round 55: 3 wins or fewer was football's; 82- and 162-game seasons never qualified */
  out.push(`Worst season of your ${mine.length+1} in charge. That will be remembered.`);
  return out;
}

/* ============ weekly news desk ============ */
function loserRank(g){return g.winner===g.home?g.arank:g.hrank}
function winnerRank(g){return g.winner===g.home?g.hrank:g.arank}
function scoreOf(g,t){return g.home===t?g.hp:g.ap}
function oppOf(g,t){return g.home===t?g.away:g.home}

/* One of several ways to say a thing, chosen by season, week and a key, so
   the same moment always reads the same (a reloaded save shows the same
   words) but the season doesn't repeat itself. */
function vary(list,key){
  let h=(2166136261^((SEA?SEA.year:0)*131+(SEA?SEA.step:0)))>>>0;   // FNV-1a, then mixed
  for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619)>>>0;
  h=(h^(h>>>13))>>>0; h=Math.imul(h,2246822507)>>>0; h=(h^(h>>>16))>>>0;   // keep it unsigned
  return list[h%list.length];
}
function weekNews(W){
  const my=S.myTeam, items=[];
  const gs=W.games;
  const rankTxt=r=>LEAGUE.position?"":r&&r<=RANK_TOP?"No. "+r+" ":"";   // a league with a table quotes no rankings

  // headline: the best ranked team to go down
  const ups=gs.filter(g=>g.winner&&loserRank(g)<=25&&winnerRank(g)>loserRank(g))   // a draw is no upset (it read "null edged null")
              .sort((a,b)=>loserRank(a)-loserRank(b));
  if(ups.length){
    const g=ups[0], L=g.loser, Wn=g.winner;
    const lr=loserRank(g), wr=winnerRank(g);
    const verb=g.margin>=MG("rout")?vary(["routed","ran over","blew out"],"uv"+Wn)
              :g.margin<=MG("close")?vary(["edged","held off","slipped past"],"uv"+Wn):vary(["beat","knocked off","took down"],"uv"+Wn);
    items.push({p:90,k:"upset",tone:"flag",
      h:g.pens?`${rankTxt(wr)}${Wn} beat ${rankTxt(lr)}${L} on penalties after a ${g.hp}-${g.ap} draw`   // a shoot-out isn't "edged, 3-3"
        :`${rankTxt(wr)}${Wn} ${verb} ${rankTxt(lr)}${L}, ${Math.max(g.hp,g.ap)}-${Math.min(g.hp,g.ap)}`,
      b: lr<=5 ? vary([`A top-five team is down. ${L} won't drop out, but the margin for error is gone.`,
                       `${L} was supposed to be one of the best. ${LEAGUE.text.week?"Not tonight.":"Not this week."}`,
                       `The top five just lost a member for a ${WK()}. ${L} has work to do.`],"ub"+L)
        : wr>25 ? vary([`${Wn} came in unranked. ${L} will pay for this one in ${LEAGUE.text.ranking}.`,
                        `Nobody had ${Wn} on this one. ${L} will feel it in ${LEAGUE.text.ranking}.`],"ub"+L)
        : vary([`${Wn} moves up; ${L} slides.`,`${Wn} climbs. ${L} has some explaining to do.`,
                `A swap in ${LEAGUE.text.ranking} coming: ${Wn} up, ${L} down.`],"ub"+L)});
  }
  // other ranked casualties
  const more=ups.slice(1,3);
  if(more.length)items.push({p:40,k:"also",tone:"muted",
    h:vary([`Also down: `,`Also losing: `,`More losses near the top: `],"ah")+more.map(g=>rankTxt(loserRank(g))+g.loser).join(", "),
    b:vary([`${more.length===1?"That's":"Those are"} more cracks in ${LEAGUE.text.top}.`,
            `It was that kind of ${WK()}.`,`Nobody is safe this year.`,`Expect some reshuffling.`],"ab")});

  // your team, framed
  const mg=gs.find(g=>g.home===my||g.away===my);
  if(mg){
    const won=mg.winner===my, opp=oppOf(mg,my);
    const ms=scoreOf(mg,my), os=scoreOf(mg,opp);
    const oppR=mg.home===my?mg.arank:mg.hrank;
    const v=(list)=>vary(list,"you"+opp);
    let b;
    if(mg.draw)b=v([`A point. Take it and move on.`,`Shared spoils.`,`Honours even.`,`A point gained, or two dropped: depends who you ask.`]);
    else if(won&&oppR<=25)b=v(LEAGUE.text.rankedWin);
    else if(won&&mg.margin>=MG("crush"))b=v([`Never in doubt.`,`Decided early.`,`A statement, if anyone was listening.`]);
    else if(won&&mg.margin<=MG("close"))b=v([`Survived. They won't all look like that.`,`Ugly, but it counts.`,`Closer than anyone wanted.`]);
    else if(won)b=v([`Business handled.`,`A solid day's work.`,`No drama. Next.`]);
    else if(oppR<=10)b=v([`No shame in it, but the résumé takes a hit.`,`Beaten by one of the best. It still counts as one.`]);
    else if(oppR>25){ const T=LEAGUE.text, played=(SEA.rec[my]||[0,0]).slice(0,2).reduce((x,y)=>x+y,0)+((SEA.drw&&SEA.drw[my])||0);
      const grp=NAMES.filter(t=>CONF[t]===CONF[my]).length, pos=LEAGUE.position?LEAGUE.position(my):0;
      b=v(T.badLossEarly&&played<=Math.ceil(LEAGUE.weeks/6)?T.badLossEarly:T.badLossLow&&pos&&pos>grp-6?T.badLossLow:T.badLoss) }
    else b=v([`A setback.`,`Not good enough, and they know it.`,`One to learn from, and quickly.`]);
    const verb=mg.pens?(won?"won on penalties against":"lost on penalties to"):mg.draw?v(["drew with","shared the points with","were held by"]):won?(mg.margin>=MG("crush")?v(["routed","ran away from","buried"]):mg.margin<=MG("close")?v(["edged","held off","survived"]):v(["beat","handled","got past"]))
                  :(mg.margin>=MG("crush")?v(["was run over by","was blown out by"]):mg.margin<=MG("close")?v(["fell just short against","lost a heartbreaker to","came up short against"]):v(["lost to","fell to","was beaten by"]));
    items.push({p:100,k:"you",tone:"gold",
      h:`${my} ${verb} ${rankTxt(oppR)}${opp}, ${ms}-${os}`,b:b});
  }else{
    items.push({p:100,k:"you",tone:"muted",h:`${my} was idle`,
      b:`An open date. Everyone else kept playing.`});
  }

  if(typeof bmHeads==="function")bmHeads(items);
  // who's left unbeaten
  const unb=NAMES.filter(t=>SEA.rec[t][1]===0&&SEA.rec[t][0]>0);
  if(unb.length&&SEA.step>=4){
    unb.sort((x,y)=>SEA.poll.rankMap()[x]-SEA.poll.rankMap()[y]);
    items.push({p:50,k:"unbeaten",tone:"muted",
      h:unb.length===1?`${unb[0]} stands alone at ${SEA.rec[unb[0]][0]}-0`
        :vary([`${unb.length} teams still unbeaten`,`${unb.length} without a loss`,`Still perfect: ${unb.length} teams`],"un"),
      b:unb.slice(0,6).join(", ")+(unb.length>6?" and others":"")+"."});
  }

  // rivalry, with the series behind it
  const rivG=gs.filter(g=>LEAGUE.rivals.name(g.home,g.away))
    .sort((x,y)=>Math.min(x.hrank||999,x.arank||999)-Math.min(y.hrank||999,y.arank||999))[0];
  if(rivG){
    const nm=LEAGUE.rivals.name(rivG.home,rivG.away);
    // a draw has no winner (round 55: soccer's first named derbies read "null takes The Merseyside derby, 1-1")
    if(!rivG.winner){ const ser=LEAGUE.rivals.series(U,rivG.home,rivG.away);
      items.push({p:85,k:"riv",tone:"flag",h:`${rivG.home} and ${rivG.away} draw ${nm}, ${rivG.hp}-${rivG.ap}`,
        b:ser?`${ser.w}-${ser.l}${ser.d?"-"+ser.d:""} in the series for ${rivG.home} (won, lost, drawn).`:"Honours even."}) }
    else{
    const ser=LEAGUE.rivals.series(U,rivG.winner,rivG.loser);
    let b=`${rivG.winner} keeps ${nm}.`;
    if(ser&&ser.streak&&ser.streak.n>=2)
      b=`${ser.streak.team} has now won ${ser.streak.n} straight in ${nm}.`;
    else if(ser)b=`${ser.w}-${ser.l}${ser.d?"-"+ser.d:""} in the series${ser.d?" (won, lost, drawn)":""}.`;
    items.push({p:85,k:"riv",tone:"flag",
      h:`${rivG.winner} takes ${nm}, ${Math.max(rivG.hp,rivG.ap)}-${Math.min(rivG.hp,rivG.ap)}`,b:b}); }
  }

  // performance of the week
  if(SEA.roster){
    let best=null;
    NAMES.forEach(t=>{
      SEA.roster[t].forEach((pl,i)=>{
        if(!pl||!pl.last||pl.last.week!==SEA.step-1)return;
        const P=pl.last.pos, st=SPORT.starLine(P,pl.last.line);   // the sport says what stands out
        if(st&&(!best||st.v>best.v))best={v:st.v,n:pl.n,t:pl.last.team,p:P,txt:st.txt};
      });
    });
    if(best)items.push({p:best.t===my?88:62,k:"star",tone:best.t===my?"gold":"muted",
      h:`${best.n} goes for ${best.txt}`,
      b:best.t===my?vary([`The ${best.p} carried ${best.t} \u2014 your guy.`,`Your ${best.p}, and the day belonged to him.`,
                          `Put that one on the tape. Your ${best.p}.`],"st"+best.n)
                   :vary([`The ${best.p} carried ${best.t}.`,`${best.t}'s ${best.p} was the story.`,`A day to remember for ${best.t}'s ${best.p}.`],"st"+best.n)});
  }

  // a team on a run
  const st=streakOf(my);
  if(st.n>=RUN(4))items.push({p:80,k:"run",tone:st.won?"gold":"flag",
    h:st.won?`${my} has won ${st.n} in a row`:`${my} has lost ${st.n} straight`,
    b:st.won?`Nobody wants to see you right now.`:`Something has to change.`});

  // biggest beating
  const blow=gs.slice().sort((a,b)=>b.margin-a.margin)[0];
  if(blow&&blow.margin>=MG("blow"))items.push({p:30,k:"blowout",tone:"muted",
    h:`${blow.winner} ${Math.max(blow.hp,blow.ap)}, ${blow.loser} ${Math.min(blow.hp,blow.ap)}`,
    b:`The ${WK()}'s worst mismatch.`});

  // injury desk
  if(SEA.roster){
    const hurt=[];
    NAMES.forEach(t=>{
      const rk=SEA.poll.rankMap()[t];
      if(rk>30&&!(t===S.myTeam&&typeof cuV==="function"&&cuV()))return;
      SEA.talent.log[t].forEach(x=>{
        if(x.kind==="injury"&&x.wk===SEA.step&&x.who)
          hurt.push({t:t,rk:rk,who:x.who,p:x.what,w:x.weeks,x:x});
      });
    });
    hurt.sort((a,b)=>a.rk-b.rk); const cuOn=typeof cuV==="function"&&cuV(); if(cuOn)hurt.sort((a,b)=>(b.t===S.myTeam)-(a.t===S.myTeam)||cuTop(b.x.idx)-cuTop(a.x.idx)||b.w-a.w);   /* 60.9997: there are enough of them now that the one worth a headline is the one that costs most, and your own first */
    if(hurt.length){const x=hurt[0];
      items.push({p:70,k:"inj",tone:"flag",
        h:`${rankTxt(x.rk)}${x.t} loses ${x.who} (${x.p})`,
        b:`Out ${injSeason(x.w)?"for the season":((u)=>"about "+u.n+" "+u.w)(outUnit(x.w,x.t))}.${cuOn&&cuWhy(x.x)?" "+cuWhy(x.x)+".":""}`+
          (hurt.length>1?` ${hurt.length-1} other ranked team${hurt.length>2?"s":""} took a hit too.`:"")});
    }
  }

  // heisman watch
  if(SEA.step>=6&&SEA.roster){
    const hz=SEA.mvpRace(2);
    if(hz.length)items.push({p:55,k:"heis",tone:"muted",
      h:`${LEAGUE.awards.mvp} watch: ${hz[0].n}, ${classTag(hz[0].c)} ${hz[0].p}, ${hz[0].t}`,
      b:`${hz[0].line||""}${hz[1]?" \u00b7 "+hz[1].n+" ("+hz[1].t+") is closest.":""}`});
  }
  if(typeof milestoneNews==="function")milestoneNews(my).forEach(x=>items.push(x));
  if(typeof peopleNews==="function")peopleNews(my).forEach(x=>items.push(x));   // round 111: your dressing room
  items.sort((x,y)=>(y.p||0)-(x.p||0));
  return items;
}

/* round 137 (Ian: "hockey shows games of the night on some days and not others"). The block read the last day in the
   file while Scores steps over a day nobody plays and shows the one before it, so on a league-wide off day the games
   and the digest both vanished and the screen above them was the previous night's. Measured on the published build:
   hockey drew it on 58 of 60 steps, and the two it missed are the two days the league had no games at all. It takes
   the day being shown now. */
function newsBlock(wi){
  const i=wi==null?SEA.weeks.length-1:wi, W=SEA.weeks[i];
  if(!W||!W.games.length)return "";
  const items=weekNews(W).slice(0,6);
  if(!items.length)return "";
  // round 121 (Ian: "click the highlight to see the game, box score and highlights"; "plays of the week at the top"):
  // a story about a game opens its game page and can be watched; the week's best games first, each one tap from playing
  /* 24 December 2026 (Grokbot: Loyola Chicago v Southern Utah opened Utah v Toledo): the longest names are taken out of the line first, and a game with both its clubs in it comes before one with one */
  const T0=[...new Set(W.games.flatMap(g=>[g.home,g.away]))].sort((a,b)=>b.length-a.length);
  const gOf=x=>{ let h=String(x.h||""); const on=new Set(); T0.forEach(t=>{ if(h.indexOf(t)>=0){ on.add(t); h=h.split(t).join("|") } }); const P=W.games.filter(g=>g.hp!==undefined); return P.find(g=>on.has(g.home)&&on.has(g.away))||P.find(g=>on.has(g.home)||on.has(g.away))||null };
  const close=g=>Math.abs(g.hp-g.ap), best=W.games.filter(g=>g.hp!==undefined).map(g=>({g,v:(g.ot?3:0)+(close(g)<=(LEAGUE.draws?1:typeof SPORT!=="undefined"&&SPORT.id==="basketball"?5:typeof SPORT!=="undefined"&&SPORT.id==="football"?7:1)?4:0)+(g.home===S.myTeam||g.away===S.myTeam?2:0)+(g.hp+g.ap)/((typeof SPORT!=="undefined"&&SPORT.id==="basketball")?60:(typeof SPORT!=="undefined"&&SPORT.id==="football")?20:3)})).sort((a,b)=>b.v-a.v).slice(0,3);
  const games=best.length?`<div class="grouphead">Games of the ${LEAGUE.text.week||"week"}</div><div style="display:flex;flex-direction:column;gap:6px">${best.map(({g})=>`<div class="news" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div class="nh">${esc(g.away)} ${g.ap}&ndash;${g.hp} ${esc(g.home)}${g.ot?(LEAGUE.draws?" (ET)":" (OT)"):""}</div><div style="display:flex;gap:6px;flex:0 0 auto">${watchBtnHTML(g,wi)}${gpButton(g,wi,"Game page")}</div></div>`).join("")}</div>`:"";
  return games+`<div class="grouphead">${LEAGUE.text.week?"The "+LEAGUE.text.week+" that was":"The week that was"}</div>`+
    items.map(x=>{ const g=gOf(x); return `<div class="news ${x.tone}">
      <div class="nh">${plText(x.h,x.b)}</div>${x.b?`<div class="nb">${plText(x.b,x.h)}</div>`:""}${g?`<div style="display:flex;gap:6px;margin-top:6px">${watchBtnHTML(g,wi)}${gpButton(g,wi,"Game page")}</div>`:""}
    </div>` }).join("");
}

/* ============ playoff picture ============ */
let stConf=null;                // Standings in the college games: one conference, or null for all
let grpTab=null;                 // Scores and Standings: which division (LEAGUE.groupFilter), or All
function grpNow(){ return grpTab||CONF[S.myTeam] }
function grpTabsHTML(cupToo){
  const g=grpNow(), nm=c=>LEAGUE.groupShort?LEAGUE.groupShort(c):LEAGUE.conf.names[c];
  return `<div class="subtabs">${LEAGUE.conf.order.map(c=>`<button class="subtab" data-grp="${c}" aria-pressed="${g===c}">${esc(nm(c))}</button>`).join("")}${
    cupToo?`<button class="subtab" data-grp="CUP" aria-pressed="${g==="CUP"}">${esc(LEAGUE.cup?LEAGUE.cup.name:"Cup")}</button>`:""}<button class="subtab" data-grp="ALL" aria-pressed="${g==="ALL"}">All</button></div>`;
}
/* Scores can step back through the weeks played and on to the fixtures to
   come (scoreWk: which week; null follows the latest) */
let scoreWk=null;
function wkLabel(w){ return SEA.weeks[w]?SEA.weeks[w].label:(LEAGUE.stepLabel?LEAGUE.stepLabel(w):`Week ${w+1}`) }
/* a day with nobody playing is stepped over (Ian, round 39: basketball's Scores showed "No games" on an empty day) */
function wkHasGames(w){ return !!((SEA.weeks[w]&&SEA.weeks[w].games.length)||SEA.sched.some(x=>x.week===w)) }
function wkStep(w,d,maxW){ let v=w+d; while(v>=0&&v<=maxW&&!wkHasGames(v))v+=d; return v<0||v>maxW?null:v }
function wkNav(w,last,maxW){
  const pw=wkStep(w,-1,maxW), nw=wkStep(w,1,maxW);
  return `<div class="wknav"><button class="wkbtn" data-wk="${pw===null?w-1:pw}" ${pw===null?"disabled":""} aria-label="Earlier">&larr;</button>
    <div class="wkmid"><h2>${esc(LEAGUE.daily?(LEAGUE.dates[w]||wkLabel(w)):wkLabel(w))}</h2><span>${LEAGUE.daily?"":esc(LEAGUE.dates[w]||"")}${w>last?(LEAGUE.daily?"to come":" &middot; to come"):w<last?(LEAGUE.daily?"played":" &middot; played"):""}</span></div>
    <button class="wkbtn" data-wk="${nw===null?w+1:nw}" ${nw===null?"disabled":""} aria-label="Later">&rarr;</button></div>`;
}
/* home, away or neither: a neutral site (a bowl, a Super Bowl, a tournament) is "vs" for both
   sides, never "at" (Grokbot: "AT CHARLOTTE" for a conference tournament game; no marker on the
   Super Bowl); soccer's cup ties keep their "v" */
function haWord(g,team){ return g.neutral?(g.cup?"v":"vs"):g.home===team?"vs":"at" }
function fixtureLine(g,mine){
  // each side with its ranking (or seed) and record, as the results show them (Ian: "can't see the seeds or records")
  const rk=SEA.poll.rankMap(), sd=x=>(SEA.seeds&&SEA.seeds[x])||(g.hseed&&x===g.home?g.hseed:g.aseed&&x===g.away?g.aseed:null);
  const t=(x)=>`<div class="side"><span class="nm">${sd(x)?`<span class="rk">${sd(x)}</span>`:rkTag(rk[x])}${TL(x)} <span class="frec">${esc(recStr(x))}</span></span><span class="sc"></span></div>`;
  const chips=[]; if(g.title)chips.push(`<span class="chip ttl">${esc(g.title)}</span>`); if(g.site)chips.push(`<span class="chip ttl">${esc(g.site)}</span>`);
  const rv=LEAGUE.rivals.name(g.home,g.away); if(rv)chips.push(`<span class="chip riv">${esc(rv)}</span>`);
  return `<article class="game fixture${mine?" mine":""}"${gpvPlayed(g,g.week)?"":` data-preview="${gpvKey(g,g.week)}" role="button" tabindex="0" title="Game preview" style="cursor:pointer"`}><div class="edge"></div><div class="gbody">
    ${LEAGUE.homeFirst?t(g.home)+t(g.away):t(g.away)+t(g.home)}${chips.length?`<div class="meta">${chips.join("")}</div>`:""}</div></article>`;
}
function fixturesView(w,last,maxW){
  const gs=SEA.sched.filter(x=>x.week===w), my=S.myTeam, mine=g=>g.home===my||g.away===my;
  let h=wkNav(w,last,maxW);
  if(!gs.length)return h+`<div class="note">No games ${LEAGUE.text.week?"this "+LEAGUE.text.week:"this week"}.</div>`;
  const line=g=>fixtureLine(g,mine(g));
  if(LEAGUE.groupFilter)h+=grpTabsHTML(false);
  const yours=gs.filter(mine); if(yours.length)h+=`<div class="grouphead">Yours</div>`+yours.map(line).join("");
  if(LEAGUE.groupFilter){ const g0=grpNow(), sel=g0==="CUP"?CONF[my]:g0, groups=sel==="ALL"?LEAGUE.conf.order:[sel];
    groups.forEach(c=>{ const L=gs.filter(g=>!g.cup&&CONF[g.home]===c); if(L.length)h+=`<div class="grouphead">${esc(LEAGUE.conf.names[c])} &mdash; ${L.length} games</div><div class="${wide?'gamegrid':''}">`+L.map(line).join("")+`</div>` });
    const cupG=gs.filter(g=>g.cup); if(cupG.length)h+=`<div class="grouphead">${esc(cupG[0].title)} &mdash; ${nOf(cupG.length,"tie")}</div>`+cupG.map(line).join("");
    return h }
  return h+`<div class="grouphead">Everyone &mdash; ${nOf(gs.length,"game")}</div><div class="${wide?'gamegrid':''}">`+gs.map(line).join("")+`</div>`;
}
/* round 174 (Grokbot: "the archive opens from a tiny unlabeled icon", and nobody found it in seven games): your past
   seasons' games, by year, from Scores as well as from the Dynasty rows */
function archBar(){ const Y=Object.keys(S.arch||{}).map(Number).filter(y=>S.arch[y]&&S.arch[y].games&&S.arch[y].games.length&&!(SEA&&y===SEA.year)).sort((a,b)=>b-a).slice(0,4);
  return Y.length?`<div class="fnote" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 4px">Past seasons ${Y.map(y=>`<button class="skip small" data-archyear="${y}">${y} games</button>`).join("")}</div>`:"" }
function scoresView(){ return scoresView0()+archBar() }
function scoresView0(){
  // before the season: the first week's fixtures, not a button to them (Ian, round 39)
  if(!SEA.weeks.length&&scoreWk===null){
    const n0=`<div class="note">The season hasn't started. Hit the button below to play ${LEAGUE.stepLabel?LEAGUE.stepLabel(0):"Week 1"}.</div>`;
    if(!(SEA.sched&&SEA.sched.length))return n0;
    const mx=Math.max(...SEA.sched.map(x=>x.week)); let w0=0; while(w0<mx&&!wkHasGames(w0))w0++;
    return n0+fixturesView(w0,-1,mx) }
  const pv=LEAGUE.ui.postseasonView(); if(pv)return pv;
  const last=SEA.weeks.length-1, maxW=Math.max(last,...SEA.sched.map(x=>x.week));
  let w=scoreWk===null?last:Math.max(0,Math.min(scoreWk,maxW));
  /* round 137 (Ian: "hockey shows games of the night on some days and not others"): backwards first. On a day
     nobody in the league plays, Scores used to jump forward to the next day's fixtures, and a fixtures screen
     carries no results and no digest, so the night's games and "The night that was" both vanished. It shows the
     last night that was played instead. Only the day the calendar lands on can be empty: the nav buttons step over
     empty days already (wkStep). */
  if(!wkHasGames(w)){ const b=wkStep(w,-1,maxW), f=wkStep(w,1,maxW); w=b!==null?b:f!==null?f:w }
  if(w>last)return fixturesView(w,last,maxW);
  const W=SEA.weeks[w];
  if(!W)return `<div class="note">No games yet.</div>`;
  /* the latest day that was played AND had games: `last` can be a day nobody played, and then the screen is showing
     an earlier one (round 137) */
  let lastP=last; while(lastP>=0&&!(SEA.weeks[lastP]&&SEA.weeks[lastP].games.length))lastP--;
  if(LEAGUE.groupFilter){
    const cupG=W.games.filter(g=>g.cup), g0=grpNow(), sel=g0==="CUP"&&!cupG.length?CONF[S.myTeam]:g0;
    let h=wkNav(w,last,maxW)+grpTabsHTML(cupG.length>0)+(sel===CONF[S.myTeam]&&w===lastP?newsBlock(w):"");
    const line=g=>gameLine(g,g.home===S.myTeam||g.away===S.myTeam,w);
    if(sel==="CUP")return h+`<div class="grouphead">${esc(cupG[0].title)} &mdash; ${nOf(cupG.length,"tie")}</div>`+cupG.map(line).join("")+
      `<button class="rewatch seedraw" data-cupview="1">See the whole draw</button>`;
    const groups=sel==="ALL"?LEAGUE.conf.order:[sel];
    groups.forEach(c=>{ const gs=W.games.filter(g=>!g.cup&&CONF[g.home]===c); if(!gs.length)return;
      h+=`<div class="grouphead">${esc(LEAGUE.conf.names[c])} &mdash; ${nOf(gs.length,"game")}</div><div class="${wide?'gamegrid':''}">`+gs.map(line).join("")+`</div>` });
    if(sel==="ALL"&&cupG.length)h+=`<div class="grouphead">${esc(cupG[0].title)} &mdash; ${nOf(cupG.length,"tie")}</div>`+cupG.map(line).join("");
    return h;
  }
  const marq=W.games.filter(g=>Math.min(g.hrank||999,g.arank||999)<=25);
  const rest=W.games.filter(g=>Math.min(g.hrank||999,g.arank||999)>25);
  let h=wkNav(w,last,maxW);
  if(w===lastP)h+=newsBlock(w);
  if(marq.length)h+=`<div class="grouphead">Ranked teams</div>`+
    marq.map(g=>gameLine(g,g.home===S.myTeam||g.away===S.myTeam,w)).join("");
  if(rest.length)h+=`<div class="grouphead">Around the country &mdash; ${nOf(rest.length,"game")}</div>`+
    `<div class="${wide?'gamegrid':''}">`+
    rest.map(g=>gameLine(g,g.home===S.myTeam||g.away===S.myTeam,w)).join("")+`</div>`;
  return h;
}

function standingsView(){
  const st=SEA.weeks.length?SEA.weeks[SEA.weeks.length-1].standings:SEA.standings(null);
  // the rank beside a team is today's poll, as on the poll tab (the week's snapshot kept the poll from
  // before its games: Vanderbilt #12 in the poll, #14 here, Grokbot)
  const nowRk=reveal==="half"?null:SEA.poll.rankMap();
  let h=`<div class="dateline"><h2>Standings</h2><span>${SEA.year}</span></div>`;
  // round 69: the league's leaders sit beside the table
  // round 137 (Ian: "Table should be soccer's word only"): core said Table for every sport. The screen's own heading
  // has always said Standings; the sub-tab says it too now, and soccer sets tableTab:"Table" for itself.
  h+=`<div class="subtabs">${[["table",(LEAGUE.ui&&LEAGUE.ui.tableTab)||"Standings"],["leaders","Leaders"]].concat((LEAGUE.ui&&LEAGUE.ui.extraTab&&(!LEAGUE.ui.extraTab.on||LEAGUE.ui.extraTab.on()))?[[LEAGUE.ui.extraTab.key,LEAGUE.ui.extraTab.label]]:[]).map(([k,l])=>`<button class="subtab" data-sttab="${k}" aria-pressed="${standTab===k}">${esc(l)}</button>`).join("")}</div>`;
  if(standTab==="leaders")return h+leadersView();
  /* a league's own extra tab (soccer's Europe): its html, not core's business. Falls back to the table if the
     tab is no longer on offer, so a save left on it does not show a blank screen. */
  if(LEAGUE.ui&&LEAGUE.ui.extraTab&&standTab===LEAGUE.ui.extraTab.key){
    if(!LEAGUE.ui.extraTab.on||LEAGUE.ui.extraTab.on())return h+LEAGUE.ui.extraTab.html();
    standTab="table";
  }
  const mine=CONF[S.myTeam];
  let order=LEAGUE.conf.order.filter(c=>c===mine).concat(LEAGUE.conf.order.filter(c=>c!==mine));
  if(LEAGUE.groupFilter){ const g0=grpNow()==="CUP"?mine:grpNow(); h+=grpTabsHTML(false); if(g0!=="ALL")order=[g0] }
  // the college games' 30-odd conferences: pick one (Muse: "no conference filter")
  else if(LEAGUE.conf.order.length>4){
    if(stConf&&order.indexOf(stConf)<0)stConf=null;
    // what the groups are called (round 59: "Conference" over MLB's divisions: Instinct)
    const GW=((LEAGUE.text&&LEAGUE.text.groupWord)||"CONFERENCE").toLowerCase(), GW1=GW[0].toUpperCase()+GW.slice(1);
    h+=`<div class="confpick"><label for="stconf">${GW1}</label> <select id="stconf">
      <option value="">All ${GW==="league"?"leagues":GW.replace(/y$/,"ie")+"s"}</option>${order.map(c=>`<option value="${esc(c)}"${stConf===c?" selected":""}>${esc(LEAGUE.conf.names[c])}${c===mine?" (yours)":""}</option>`).join("")}</select></div>`;
    if(stConf)order=[stConf] }
  if(wide)h+=`<div class="standgrid">`;
  const XC=LEAGUE.ui.standingsCols||[];
  order.forEach(c=>{
    // round 120 (Ian: "sort standings by divisional record, points per game, win streak"): tap a heading to sort by it
    // (again to reverse); the table's own order and its marks come back on "#"
    const sh=(k,lab,cls)=>`<span class="${cls}" data-ssort="${k}" role="button" tabindex="0" style="cursor:pointer${standSort&&standSort.k===k?";color:var(--accent,#F4C95D)":""}">${lab}${standSort&&standSort.k===k?(standSort.dir>0?" &#9650;":" &#9660;"):""}</span>`;
    const head=`<div class="srow shead">${sh("pos","#","spos")}
      <span class="dot" style="opacity:0"></span>
      <span class="steam">Team</span>${sh("cr",LEAGUE.standingsCol?LEAGUE.standingsCol.label:(LEAGUE.text.groupShort||"Conf"),"sconf")}
      ${sh("rec","Overall","sall")}${XC.map((x,j)=>sh("x"+j,x.label,"sx"+(x.opt?" sxo":""))).join("")}</div>`;
    const sv=(r,k)=>{ const raw=k==="cr"?r.cr:k==="rec"?r.rec:XC[+k.slice(1)]?String(XC[+k.slice(1)].val(r.team)):"", t=String(raw).replace(/<[^>]*>/g,"").replace(/&minus;/g,"-").trim();
      let m=t.match(/^([WLD])(\d+)/); if(m)return (m[1]==="W"?1:-1)*+m[2];
      m=t.match(/^(\d+)-(\d+)(?:-(\d+))?/); if(m){ const w=+m[1], l=LEAGUE.draws&&m[3]!=null?+m[3]:+m[2], d=LEAGUE.draws&&m[3]!=null?+m[2]:+(m[3]||0), n=w+l+d; return n?(LEAGUE.draws?(3*w+d)/(3*n):(w+d*0.5)/n)+n*1e-6:0 }   // soccer's W-D-L: by points a game
      const v=parseFloat(t); return isNaN(v)?-1e9:v };
    const sorted=L=>!standSort||standSort.k==="pos"?L:L.slice().sort((a,b)=>(sv(b,standSort.k)-sv(a,standSort.k))*standSort.dir);
    // a league's own columns (soccer's goal difference; basketball's streak and last ten) and zones (soccer)
    const zone=i=>!standSort&&LEAGUE.ui.standingsZone?LEAGUE.ui.standingsZone(c,i+1):"";
    const row=(r,i,mark)=>`<div class="srow ${r.team===S.myTeam?'mine':''}${zone(i)?" zone-"+zone(i):""}">
      <span class="spos ${mark?'qual':''}">${i+1}</span>
      <span class="dot" style="background:${teamColor(r.team)}"></span>
      <span class="steam">${LEAGUE.ui.clinchTag?LEAGUE.ui.clinchTag(r.team):""}${rkTag(nowRk?nowRk[r.team]:r.rank)}${TL(r.team)}</span>
      <span class="sconf">${r.cr}</span><span class="sall">${r.rec}</span>${XC.map(x=>`<span class="sx${x.opt?" sxo":""}">${x.val(r.team)}</span>`).join("")}</div>`;
    h+=`<div class="cbox"><div class="chead">${esc(LEAGUE.conf.names[c])}</div>`;
    if(hasDivisions(c)){
      const div={};
      st[c].forEach(r=>{const d=divisionOf(U,r.team)||"East";(div[d]=div[d]||[]).push(r)});
      Object.keys(div).sort().forEach(dn=>{
        h+=`<div class="divhead">${esc(dn)} Division</div>`+head;
        h+=sorted(div[dn]).map((r,i)=>row(r,i,!standSort&&i===0)).join("");
      });
    }else{
      const q=LEAGUE.ui.standingsQualify!==undefined?LEAGUE.ui.standingsQualify:2;
      // the line falls where a season ends: after the top two in college football; after twelve in college
      // basketball, where twelve play the conference tournament (a line after two made no sense there: Ian)
      const cut=LEAGUE.ui.standingsCut!==undefined?LEAGUE.ui.standingsCut:q;
      h+=head+sorted(st[c]).map((r,i)=>row(r,i,!standSort&&i<q)+(!standSort&&cut&&i===cut-1&&i<st[c].length-1?`<div class="divider"></div>`:"")).join("");
    }
    h+=`</div>`;
  });
  if(wide)h+=`</div>`;
  h+=typeof LEAGUE.text.standingsNote==="function"?LEAGUE.text.standingsNote(order):LEAGUE.text.standingsNote!==undefined?LEAGUE.text.standingsNote:`<div class="note">Conference record, then overall. Amber marks who would play for the
    title &mdash; the top two, or each division winner in the Sun Belt, the one conference
    still split into divisions.</div>`;
  return h;
}

let standSort=null;   // round 120: {k, dir}
let dynTab="program", dynTeam=null, dynQ="", league=null, leagueMsg="";
let lgConfirm=false, lgNameDraft=null;   /* round 137: the public-post panel, and the name being typed on it */
let dynCoach=null, coachQ="", coachFrom=null;

function coachRows(){
  if(!U||!U.coach)return [];
  // a person's row is their whole career, every stop (it counted only the
  // current job, and disagreed with the You page: Muse)
  const careerOf=t=>{ if(t===S.myTeam)return S.career;
    const c=(S.coaches||[]).find((x,i)=>i!==(S.turn||0)&&x&&x.myTeam===t); return c&&c.career };
  return coachTable(U).map(r=>{ const C=r.you&&careerOf(r.team); if(!C)return r;
    // banked seasons, like every other coach's row (the season in progress isn't in theirs)
    return Object.assign({},r,{w:C.w,l:C.l,d:C.d||0,titles:C.titles,confs:C.confs,stops:C.stops.slice()}) });
}

/* "year N" at his club. Every coach's count goes up once an offseason, a new hire's too, so a coach
   hired this summer read "year 2" in his first season (Muse: the YEAR label lagged after a move). The
   count drives the computer's patience, so it stays; hires since Nov 2026 say when they started. */
function coachYear(c){ const y=c&&c.since!==undefined&&SEA?SEA.year-c.since+1:(c?c.t+1:1); return Math.max(1,y) }
/* hockey, your banked seasons: W-L-OTL from the seasons' own records (the coach page read W-L with the overtime
   losses inside the losses, a third version of one record: Muse, round 39) */
function bankedRec(w,l,team,from,to){
  if(!LEAGUE.tracksOT||LEAGUE.draws||!LEAGUE.recText)return null; let o=0;
  (S.history||[]).forEach(h=>{ if(!h||(team&&h.team!==team)||(from!==undefined&&h.year<from)||(to!==undefined&&h.year>to))return;
    const m=/^\d+-\d+-(\d+)$/.exec(h.rec||""); if(m)o+=+m[1] });
  return `${w}-${l-o}-${o}`;
}
function coachCard(c){
  const grade=coachGrade(c.q);
  // soccer: draws count as games (it showed 22-16-8 as "22-8, .733")
  const dd=LEAGUE.draws?(c.d||0):0, pct=(c.w+c.l+dd)?(c.w/(c.w+c.l+dd)).toFixed(3).replace(/^0/,""):"\u2013";
  let h=`<div class="idcard" data-cphbig="${esc(c.team)}" style="border-left:4px solid ${c.you?"var(--vote)":teamInk(c.team)}">
    <div class="iname" style="color:${c.you?"var(--vote)":teamInk(c.team)}">${esc(c.n)}</div>
    <div class="imeta">${c.you?"You &middot; ":""}${c.interim?"Interim ":""}${c.interim?bossWord().toLowerCase():bossWord()}, ${esc(c.team)} &middot; year ${coachYear(c)}
      &middot; ${esc(grade)}</div>
    <div class="stats">
      <div><b>${LEAGUE.draws?`${c.w}-${dd}-${c.l}`:(c.you&&bankedRec(c.w,c.l))||`${c.w}-${c.l}`}</b><span>Career</span></div>
      <div><b>${pct}</b><span>Win %</span></div>
      <div><b>${c.titles}</b><span>Titles</span></div>
      <div><b>${c.confs}</b><span>${confWord()}</span></div>
    </div></div>`;
  if(c.stops&&c.stops.length){
    h+=`<div class="grouphead">Coaching stops</div>`;
    h+=c.stops.slice().reverse().map(s=>`<div class="stop" style="padding:9px 16px">
      <span class="dot" style="background:${teamColor(s.team)}"></span>
      <span class="stopteam">${TL(s.team)}</span>
      <span class="stopyr">${s.from}${s.to>s.from?"\u2013"+s.to:""}</span>
      <span class="stoprec">${(c.you&&bankedRec(s.w,s.l,s.team,s.from,s.to))||wdl(s.w,s.l,s.d)}${s.titles?" \u00b7 "+s.titles+"\u00d7":""}</span></div>`).join("");
  }else{
    h+=`<div class="note">No completed seasons at this job yet.</div>`;
  }
  return h;
}

function coachesView(){
  const my=S.myTeam;
  if(dynCoach){
    const c=coachRows().find(x=>x.team===dynCoach);
    if(c)return `<button class="backbtn" id="cback">&larr; ${coachFrom?esc(coachFrom):"All coaches"}</button>`+coachCard(c)+rivCard(c.team);
    dynCoach=null;
  }
  const ql=coachQ.trim().toLowerCase();
  let rows=coachRows().filter(c=>!ql||c.n.toLowerCase().includes(ql)||c.team.toLowerCase().includes(ql));
  rows.sort((a,b)=>b.titles-a.titles||b.confs-a.confs||(b.w-b.l)-(a.w-a.l));
  let h=`<div class="seedrow"><input id="cfind" class="seedbox findbox"
    placeholder="Search coaches or ${LEAGUE.text.orgs}..." value="${esc(coachQ)}"></div>`;
  if(!ql)h+=rivTable()+(typeof bmGone==="function"?bmGone():"");
  h+=`<div class="grouphead">${rows.length} ${bossWord()}${bossWord()==="manager"?"s":"es"} &middot; ranked by what they've won</div>`;
  h+=rows.slice(0,60).map(c=>`<div class="frow cpick ${c.you?'mine':''}" data-coach="${esc(c.team)}">
    <span class="dot" style="background:${teamColor(c.team)}"></span>
    <div class="fmain"><div class="fname">${esc(c.n)}${c.you?' <span class="youtag">YOU</span>':''}${bmInt(c)}</div>
    <div class="fnote">${esc(c.team)} &middot; year ${coachYear(c)}${
      c.stops&&c.stops.length>1?" &middot; "+c.stops.length+" jobs":""}</div></div>
    <div class="tstat"><span class="trec">${wdl(c.w,c.l,c.d)}</span>
    <span class="trk">${c.titles?c.titles+"\u00d7 natl":(c.confs?c.confs+"\u00d7 conf":"")}</span></div></div>`).join("");
  if(rows.length>60)h+=`<div class="note">Showing 60. Search to narrow.</div>`;
  return h;
}

function openTeam(t){
  if(!t||!CONF[t])return;
  /* round 137: and the page you were on gives way, or the click does nothing. A game page carries both clubs'
     names (they became links in this round's clickable-names work), and a club name clicked there set the Dynasty
     view behind a game page that kept the screen: measured in pro basketball, view="dyn" with the game page still
     drawn. That is the clicked half of Grokbot's "first clicks are sometimes ignored". */
  paneToResult();
  view="dyn"; dynTab="teams"; dynTeam=t; flash=null; save(); render();
  window.scrollTo({top:0});
}
/* round 137 (Ian, three times over: "team names in their colour everywhere: scores, polls, top performers"). Every
   team name the app writes through TL carries its club's ink, which is teamInk's: the brand colour lightened until
   it is legible on the dark page. tNm is the same thing for a name that is not a link (an abbreviation in a leader
   board, the club on a top-performer line). In a score row the loser's name was muted and the winner's bone, which
   is a real cue, so there the ink is dimmed instead of dropped: .side .tnm is at .62 and the winner's at 1. */
const TL=t=>`<span class="tlink tnm" data-team="${esc(t)}" style="--tc:${teamInk(t)}">${esc(t)}</span>`;
const tNm=(t,s)=>`<span class="tnm" style="--tc:${teamInk(t)}">${esc(s==null?t:s)}</span>`;

function sanitizeKey(s){return String(s).replace(/[^A-Za-z0-9_-]/g,"").slice(0,24)||"coach"}

/* round 137 (Tier 1, safety): the table is public and a coach's name is free text, so people use their real one.
   Until now one tap published it, with the only warning a line of body text above the button, and nothing could be
   taken back down. A post is now two steps: a panel showing the exact row that will be published, a board name that
   can be changed without touching the career's, a word when that name reads like a real person's, and a way to
   remove the row afterwards. The board name and the key it was posted under are kept on the career, so a later post
   replaces your own row instead of leaving two. */
function looksLikeRealName(s){ return /^[A-Z][a-z'\u2019-]+(?: [A-Z][a-z'\u2019-]+)+$/.test(String(s||"").trim()) }
function boardName(){ const C=S.career||{}; return C.lgname||C.name||"coach" }

async function postSeason(go){
  const C=S.career, last=S.history[S.history.length-1];
  if(!last){leagueMsg="Finish a season first.";render();return}
  if(store.kind()!=="claude"){leagueMsg="The shared table only works when the game runs inside Claude.";render();return}
  if(!go){ lgConfirm=true; lgNameDraft=boardName(); leagueMsg=""; render(); return }
  const nm=String(lgNameDraft==null?boardName():lgNameDraft).trim().slice(0,24)||"coach";
  const key="lg-"+S.seed+"-"+sanitizeKey(nm);
  const row={coach:nm,team:S.myTeam,seed:S.seed,year:last.year,rec:last.rec,
    rank:last.rank,result:last.result,grade:last.grade,
    titles:C.titles,cw:C.w,cl:C.l,rep:Math.round(C.rep),at:Date.now()};
  lgConfirm=false;
  try{
    if(!(await store.set(key,JSON.stringify(row),true)))throw new Error("not stored");
    /* the old row goes when the name changed, so one career is never two rows. A row from before round 137 sits
       under the career's own name, so that one goes too. */
    for(const old of myBoardKeys()) if(old!==key){ try{ await store.delete(old,true) }catch(e){} }
    C.lgname=nm; C.lgkey=key;
    leagueMsg="Posted "+last.year+" as "+nm+".";
    try{ save() }catch(e){}
    await loadLeague();
  }catch(e){leagueMsg="Couldn't post right now.";render()}
}

/* round 137: the keys a row of this career could be under. lgkey is the one this build posted; the second is what a
   build before round 137 used, the career's own name, so a row put up then can still be taken down. */
/* round 137: is a row of this career on the table as loaded? A career that posted on a build before round 137 has
   no lgkey, so the button could not be offered from that alone and its row, under the career's real name, would
   have stayed up for good. */
function boardRowMine(){
  const C=S.career||{};
  return (league||[]).some(r=>r&&r.seed===S.seed&&(r.coach===C.lgname||r.coach===C.name));
}
function myBoardKeys(){
  const C=S.career||{}, ks=[];
  if(C.lgkey)ks.push(C.lgkey);
  const legacy="lg-"+S.seed+"-"+sanitizeKey(C.name||"");
  if(ks.indexOf(legacy)<0)ks.push(legacy);
  return ks;
}
/* round 137: taking your row back down. store.delete answers null rather than throwing when it fails, so the catch
   here never fired: a failed removal still said "Your row is down" and forgot the key, leaving a public row with
   nothing pointing at it. The answer is checked now. */
async function withdrawSeason(){
  if(store.kind()!=="claude"){leagueMsg="The shared table only works when the game runs inside Claude.";render();return}
  const C=S.career||{};
  let gone=0;
  for(const k of myBoardKeys()){
    let r=null; try{ r=await store.delete(k,true) }catch(e){ r=null }
    if(r)gone++;
  }
  if(!gone){ leagueMsg="Couldn't remove it right now."; render(); return }
  C.lgkey=null; leagueMsg="Your row is down.";
  try{ save() }catch(e){}
  await loadLeague();
}

async function loadLeague(){
  if(store.kind()!=="claude"){league=[];leagueMsg="The shared table only works when the game runs inside Claude.";render();return}
  try{
    const r=await store.list("lg-",true);
    const keys=(r&&r.keys)?r.keys:[];
    const rows=[];
    for(const k of keys.slice(0,80)){
      try{const v=await store.get(k,true); if(v&&v.value)rows.push(JSON.parse(v.value))}
      catch(e){}
    }
    league=rows;
  }catch(e){league=[]; leagueMsg="Shared table unavailable here."}
  render();
}

function leagueView(){
  const my=S.myTeam;
  let h=`<div class="note">Post your season to a table everyone using this game can see.
    Friends on the <b>same world seed</b> are playing the identical universe, so those rows
    are directly comparable. <b>Anything you post is public.</b></div>`;
  if(lgConfirm){
    const nm=lgNameDraft==null?boardName():lgNameDraft, last=S.history[S.history.length-1];
    h+=`<div class="note"><b>This goes on a table anyone playing this game can read.</b> It stays there until you
      take it down.</div>
      <div class="note">What goes up: the name below, ${esc(S.myTeam)}${last?", "+last.year:""}${
        last&&last.rec?", "+esc(String(last.rec)):""}${last&&last.result?", "+esc(last.result):""}${
        last&&last.grade?", graded "+esc(last.grade):""}, your titles, your career record, your reputation and the world
      seed, with the time you posted. Nothing about you.</div>
      <div class="note"><label for="lgnm">The name on the table</label><br>
      <input id="lgnm" class="seedbox namebox" maxlength="24" autocomplete="off" spellcheck="false"
        value="${esc(nm)}"></div>`;
    if(looksLikeRealName(nm))h+=`<div class="note"><b>That reads like a real name.</b> Put anything you like here
      instead: the table never needs yours.</div>`;
    h+=`<div class="lgbtns"><button class="advance" id="lgdo">Post it</button>
      <button class="introskip wide" id="lgcancel">Cancel</button></div>`;
    if(leagueMsg)h+=`<div class="lgmsg">${esc(leagueMsg)}</div>`;
    return h;
  }
  h+=`<div class="lgbtns"><button class="advance" id="lgpost">Post ${
    S.history.length?S.history[S.history.length-1].year:"season"}</button>
    <button class="introskip wide" id="lgload">Refresh table</button>${
    (S.career&&S.career.lgkey)||boardRowMine()?`<button class="introskip wide" id="lgwd">Remove my row</button>`:""}</div>`;
  if(leagueMsg)h+=`<div class="lgmsg">${esc(leagueMsg)}</div>`;
  if(league===null)return h+`<div class="note">Tap refresh to load.</div>`;
  if(!league.length)return h+`<div class="note">Nothing posted yet.</div>`;
  const mine=league.filter(r=>r.seed===S.seed);
  const other=league.filter(r=>r.seed!==S.seed);
  const row=r=>`<div class="frow ${r.coach===S.career.name&&r.team===my?'mine':''}">
    <span class="dot" style="background:${teamColor(r.team)}"></span>
    <div class="fmain"><div class="fname">${esc(r.coach)}</div>
    <div class="fnote">${esc(r.team)} &middot; ${r.year} &middot; ${esc(r.result||"")}</div></div>
    <div class="tstat"><span class="trec">${esc(r.rec)}</span>
    <span class="trk">${r.grade||""}${r.titles?" \u00b7 "+r.titles+"\u00d7":""}</span></div></div>`;
  const sortf=(a,b)=>(b.titles-a.titles)||(parseInt(b.rec)-parseInt(a.rec));
  if(mine.length){h+=`<div class="grouphead">Your world &mdash; seed ${S.seed}</div>`;
    h+=mine.sort(sortf).map(row).join("")}
  if(other.length){h+=`<div class="grouphead">Other worlds</div>`;
    h+=other.sort(sortf).slice(0,25).map(row).join("")}
  return h;
}

function allTime(t){
  let w=0,l=0,d=0,o=0,oAll=true,best=999,titles=0,confs=0,cfp=0,pw=0,pl=0,coach=0;
  S.history.forEach(h=>{
    const r=h.teams&&h.teams[t]; if(!r)return;
    w+=r[0]; l+=r[1]; d+=r[3]||0; if(r[4]!==undefined&&r[4]!==null)o+=r[4]; else oAll=false; if(r[2]<best)best=r[2];
    if(h.champion===t)titles++;
    if(h.groupChamps&&Object.values(h.groupChamps).indexOf(t)>=0)confs++;
    if(h.seeds&&h.seeds[t])cfp++;
    if(h.post&&h.post[t]){pw+=h.post[t][0]; pl+=h.post[t][1]}
    if(h.coaching&&h.coaching.firedList.indexOf(t)>=0)coach++;
  });
  // the season under way counts too, until it's archived (Grokbot: all-time 0-0 forty games into a first season)
  let cur=false;
  if(SEA&&SEA.rec&&SEA.rec[t]&&!S.history.some(h=>h.year===SEA.year)){ const r=(SEA.regRec||SEA.rec)[t]; cur=r[0]+r[1]>0;
    // and its finish, once it's done: "BEST FINISH #9" after a #5 season not yet archived (Grokbot)
    if(cur&&SEA.phase==="done"){ const k=SEA.poll.rankMap()[t]; if(k&&k<best)best=k }
    w+=r[0]; l+=r[1]; d+=(SEA.drw&&SEA.drw[t])||0; o+=(SEA.otl&&SEA.otl[t])||0 }
  const rk=SEA?SEA.poll.rankMap()[t]:999;
  return {w:w,l:l,best:best===999?null:best,titles:titles,confs:confs,cfp:cfp,
          post:pw+"-"+pl,postGames:pw+pl,coach:coach,now:rk,
          d:d, pct:(w+l+d)?(w/(w+l+d)):null,seasons:S.history.length,
          // hockey: overtime losses, where every season kept them (from Nov 2026)
          rec:(LEAGUE.tracksOT&&!LEAGUE.draws&&oAll&&(S.history.length||cur))?`${w}-${l-o}-${o}`:LEAGUE.draws?`${w}-${d}-${l}`:`${w}-${l}`};
}

function seasonRowsFor(t){
  return S.history.map((h,hi)=>{
    const r=(h.teams&&h.teams[t])||[0,0,999];
    const seed=h.seeds?h.seeds[t]:null;
    const res=LEAGUE.seasonLine(h,t,r,seed);
    const cc=h.groupChamps?Object.keys(h.groupChamps).find(c=>h.groupChamps[c]===t):null;
    // yours only where you coached this club that year (after a move it showed your other job's grades)
    const mine=(h.team||S.myTeam)===t;
    return {year:h.year,hi:mine?hi:-1,rec:histRec((h.teams&&h.teams[t])?r:null,h,t)||wdl(r[0],r[1],r[3]),rank:r[2],res:res,grade:(mine?h.grade:null),
            night:(mine&&(S.nights||{})[h.year])||null,
            champ:h.champion===t,conf:cc?(LEAGUE.conf.names[cc]||cc.replace(/ champions$/,"")):null,
            coach:!!(h.coaching&&h.coaching.firedList.indexOf(t)>=0)};
  }).reverse();
}

/* the pro games: what a team pays, against its cap (or, in soccer, its wage
   budget), on every team's card and all season (Muse: payroll was
   offseason-only, and never shown for other teams) */
/* a franchise's long-run strength since the dynasty began, in words: the
   rating points were engine-speak on a coach's card (Instinct) */
function strengthWords(d){
  const a=Math.abs(d), up=d>0;
  return a<25?"about where it was":a<75?(up?"a little stronger":"a little weaker"):a<150?(up?"stronger":"weaker"):(up?"much stronger":"much weaker");
}
function payrollLine(t){
  if(LEAGUE.payrollLine)return LEAGUE.payrollLine(t);   // pro basketball's cap sheet: cap, tax and aprons (leagues/nba)
  if(typeof payroll!=="function"||!LEAGUE.cap)return "";
  const R=(SEA&&SEA.roster&&SEA.roster[t])||(U&&U.roster&&U.roster[t]); if(!R||!R.some(p=>p&&p.k))return "";
  const pay=payroll(R), lim=LEAGUE.budgetOf?LEAGUE.budgetOf(U,t):LEAGUE.cap, room=lim-pay;
  return `<div class="progline">Payroll <b>${money2(pay)}</b> of ${money2(lim)} ${LEAGUE.budgetOf?"wage budget":"cap"} &middot; ${
    room>=0?`${money2(room)} of room`:`<span class="dn">${money2(-room)} over</span>`}</div>`;
}
function teamCard(t){
  const rows=seasonRowsFor(t);
  const A=allTime(t);
  const orig=S.origProgram?Math.round(S.origProgram[t]):null;
  const now=U?Math.round(U.program[t]):null;
  const d=(orig!==null&&now!==null)?now-orig:0;
  const base=S.history.length?S.history[0].year:SEA.year;
  let h=`<div class="idcard" style="border-left:4px solid ${teamInk(t)}">
    <div class="iname" style="color:${teamInk(t)}">${esc(t)}</div>
    <div class="imeta">${esc(LEAGUE.conf.names[CONF[t]])} &middot; currently
      ${LEAGUE.position?(LEAGUE.position(t)?ordinal(LEAGUE.position(t))+" in ":"no games yet in ")+esc(LEAGUE.conf.names[CONF[t]])
        :A.now<=RANK_TOP?"ranked #"+A.now:"unranked ("+ordinal(A.now)+")"}</div>
    <div class="stats">
      <div><b>${A.rec}</b><span>All-time</span></div>
      <div><b>${A.pct!==null?A.pct.toFixed(3).replace(/^0/,""):"\u2013"}</b><span>Win %</span></div>
      <div><b>${A.best?"#"+A.best:"\u2013"}</b><span>Best finish</span></div>
    </div>
    <div class="stats">
      <div><b>${A.titles}</b><span>Titles</span></div>
      <div><b>${A.confs}</b><span>${confWord()}</span></div>
      <div><b>${A.cfp}</b><span>Playoffs</span></div>
      <div><b>${A.post}</b><span>Postseason</span></div>
    </div>
    ${U&&U.coach&&U.coach[t]?`<div class="coachbar plain cpick" data-coach="${esc(t)}">
      <div class="cleft"><div class="cname">${esc(U.coach[t].n)}</div>
      <div class="cmeta">${U.coach[t].interim?"Interim "+bossWord():bossWord(1)} &middot; ${coachYear(U.coach[t])<=1?"first season":"year "+coachYear(U.coach[t])}
      &middot; ${coachGrade(U.coach[t].q)}</div></div></div>
      ${U.oc&&U.oc[t]?`<div class="staffbar plain">
        <div class="stline"><span class="stlab">${SPORT.staff.oc.short}</span><span class="stn">${esc(U.oc[t].n)}</span>
          <span class="sts">${esc(U.oc[t].s)}</span></div>
        <div class="stline"><span class="stlab">${SPORT.staff.dc.short}</span><span class="stn">${esc(U.dc[t].n)}</span>
          <span class="sts">${esc(U.dc[t].s)}</span></div></div>`:""}`:""}
    <div class="progline" title="How the ${esc(LEAGUE.text.org)}'s long-run strength has moved since ${base}: with results, ${LEAGUE.classes&&LEAGUE.classes.length?"recruiting":SPORT.id==="soccer"?"transfers":"the draft and signings"}, and the staff">${LEAGUE.text.org} since ${base}:
      <b class="${d>=25?'up':d<=-25?'dn':''}">${strengthWords(d)}</b>
      ${A.coach?` &middot; ${A.coach} coaching change${A.coach>1?"s":""}`:""}</div>${payrollLine(t)}</div>`;
  // round 79: the season's games first, a tap from the standings (Ian: "team click should show schedule"; it sat under the roster)
  h+=`<div class="grouphead">${SEA.year} schedule</div>`+scheduleHTML(t);
  if(U&&U.series&&LEAGUE.rivals.of[t]){
    const rows=LEAGUE.rivals.of[t].map(x=>LEAGUE.rivals.series(U,t,x.o)?{o:x.o,s:LEAGUE.rivals.series(U,t,x.o)}:null)
                          .filter(Boolean);
    if(rows.length){
      h+=`<div class="grouphead">Rivalries</div>`;
      h+=rows.map(r=>`<div class="frow">
        <span class="dot" style="background:${teamColor(r.o)}"></span>
        <div class="fmain"><div class="fname">vs ${TL(r.o)}</div>
        <div class="fnote">${esc(r.s.name)}${r.s.streak&&r.s.streak.n>1
          ?" &middot; "+esc(r.s.streak.team)+" has won "+r.s.streak.n+" straight":""}</div></div>
        <span class="fcfp ${r.s.w>r.s.l?'up':r.s.w<r.s.l?'dn':''}">${r.s.w}-${r.s.l}${r.s.d?"-"+r.s.d:""}</span></div>`).join("");
    }
  }
  h+=rosterOf(t);
  if(!rows.length)return h+`<div class="note">No completed seasons yet.</div>`;
  const book=(LEAGUE.records&&U)?LEAGUE.records.book(U,t):[];
  // the franchise's leaders, the players still here included: from the departed alone, a backup who left with 108 passing
  // yards led pro football's list (Muse, round 50)
  const curL=((SEA&&SEA.roster&&SEA.roster[t])||[]).filter(p=>p&&p.car).map(p=>({n:p.n,p:p.p,to:SEA.year,now:true,car:p.car,
    line:LEAGUE.records.alumniLine?LEAGUE.records.alumniLine({p:p.p,car:p.car,yrs:p.yrsHere||1}):""}));
  const leaders=(LEAGUE.records&&U)?LEAGUE.records.leaders(Object.assign({},U,{alumni:Object.assign({},U.alumni||{},{[t]:((U.alumni&&U.alumni[t])||[]).concat(curL)})}),t):[];
  if(leaders.length){
    h+=`<div class="grouphead">Career leaders</div>`;
    h+=`<div class="ldwrap">`+leaders.map(L=>`<div class="ldcat">
      <div class="ldlabel">${esc(L.label)}</div>
      ${L.top.map((x,i)=>`<div class="ldrow ${i===0?'first':''}">
        <span class="ldn">${i+1}</span>
        <span class="ldname">${esc(x.a.n)}</span>
        <span class="ldyr">${x.a.now?"now":x.a.to}</span>
        <span class="ldv">${x.v.toLocaleString()}</span></div>`).join("")}
    </div>`).join("")+`</div>`;
  }
  if(book.length){
    h+=`<div class="grouphead">Record book &mdash; ${book.length} played and left</div>`;
    h+=book.slice(0,12).map(x=>`<div class="arow">
      <div class="fmain"><div class="fname">${esc(x.n)}
        <span class="dpos">${esc(x.p)}</span>
        ${x.early?`<span class="etag">${esc(LEAGUE.text.earlyTag||"left early")}</span>`:""}</div>
      <div class="fnote">${Math.min(x.from,x.to)}&ndash;${x.to} &middot; ${esc(LEAGUE.records.alumniLine(Object.assign({},x,{from:Math.min(x.from,x.to)})))}</div></div>
      <span class="ares ${x.draft?(x.draft.round<=1?'gold':'up'):''}">${
        x.draft?(x.draft.round+"."+String(x.draft.pick).padStart(2,"0")):"\u2013"}</span>
      </div>`).join("");
    if(book.length>12)h+=`<div class="note">Showing the top 12 by draft position.</div>`;
  }
  h+=`<div class="grouphead">${esc(t)}, season by season</div>`;
  h+=rows.map((r,i)=>{
    const idx=r.hi===undefined?-1:r.hi;
    const has=idx>=0&&S.history[idx]&&S.history[idx].coach;
    return `<div class="yrow ${r.champ?'gold':''}">
    <span class="yr">${r.year}</span>
    ${r.grade?`<span class="ygrade">${esc(r.grade)}</span>`:""}
    <div class="ymain"><div class="yrec">${r.rec}
      <span class="yrank">${r.rank<=RANK_TOP?"final #"+r.rank:"unranked"}</span></div>
    <div class="yres">${esc(r.res)}${r.conf?" &middot; "+esc(r.conf)+" champion":""}${
      r.coach?' &middot; <span class="coachtag">new coach hired</span>':""}</div>${
      r.night&&r.night.lab?`<div class="ynight">On the brink, you told them: &ldquo;${esc(r.night.lab)}&rdquo;</div>`:""}</div>
    ${(t===(S.myTeam)&&S.arch&&S.arch[r.year]&&S.arch[r.year].games&&S.arch[r.year].games.length)
        ? `<button class="ycard" data-archyear="${r.year}" title="Every game you played in ${r.year}" style="width:auto;padding:0 10px;font:600 12px/1 var(--cond)">Games</button>` : ""}
    ${has?`<button class="ycard" data-card="${idx}" title="Season card">&#8599;</button>`:""}
    </div>`}).join("");
  return h;
}

/* your own seasons, whichever club: after a move, the club card below is the
   new club's history, not yours (Muse) */
/* a group title in the history: a conference, or hockey's "East champions" (a key that is no
   conference: it read "undefined champion", Muse) */
function groupChampName(k){ return LEAGUE.conf.names[k]?LEAGUE.conf.names[k]+" champion":String(k).replace(/s$/,"") }
function yourSeasonsHTML(noCards){
  // every finished season, one row each, from the first (it showed only after a move, and "TCU 2026-2027 13-12" as
  // one stop read as seasons merged: Grokbot, college football and basketball)
  // the season just finished shows the moment it's over, not once the offseason is done (Grokbot: "2027 under
  // way" and only 2026 listed, after the 2027 final)
  const H=historyNow(); if(!H.length)return "";
  return `<div class="grouphead">Your seasons</div>`+H.map((h,i)=>({h,i})).reverse().map(({h,i})=>`<div class="yrow ${h.honours&&h.honours.title?'gold':''}">
    <span class="yr">${h.year}</span>${h.grade?`<span class="ygrade">${esc(h.grade)}</span>`:""}
    <div class="ymain"><div class="yrec">${esc(h.team||"")} &middot; ${esc(h.rec||"")}</div>
    <div class="yres">${esc(h.result||"")}</div>${typeof storyRowLine==="function"?storyRowLine(h.story):""}${typeof peopleRowLine==="function"?peopleRowLine(h.people):""}${taleRow(h)}</div>
    ${S.arch&&S.arch[h.year]&&S.arch[h.year].games&&S.arch[h.year].games.length?`<button class="ycard" data-archyear="${h.year}" title="Every game you played in ${h.year}" style="width:auto;padding:0 10px;font:600 12px/1 var(--cond)">Games</button>`:""}${typeof reelBtn==="function"&&!noCards?reelBtn(h.year):""}${h.coach&&!h.now&&!noCards?`<button class="ycard" data-card="${i}" title="Season card">&#8599;</button>`:""}</div>`).join("");
}
function firedHistoryHTML(){
  const h=yourSeasonsHTML(true); if(!h)return "";
  return `<details class="firedhist"><summary>Your seasons so far</summary>${h}</details>`;
}
function historyNow(){
  const H=(S.history||[]).slice();
  if(SEA&&SEA.phase==="done"&&S.myTeam&&SEA.rec&&SEA.rec[S.myTeam]&&!H.some(h=>h.year===SEA.year)){
    try{ H.push(Object.assign(seasonEntry(S.myTeam),{now:true})) }catch(e){} }
  return H;
}
function dynastyView(){
  const my=S.myTeam;
  let h=`<div class="dateline"><h2>Dynasty</h2>
    <span>${(()=>{ const n=historyNow().length; return n+" season"+(n===1?"":"s")+" done" })()}${SEA&&SEA.phase!=="done"&&!S.history.some(h=>h.year===SEA.year)&&(SEA.rec[S.myTeam][0]+SEA.rec[S.myTeam][1])>0?" &middot; "+SEA.year+" under way":""}</span></div>`;
  h+=`<div class="subtabs">${[["program","You"],["hall","Legacy"],["coaches","Coaches"],["teams","Teams"],
    ["league","History"],["shared","Online"]].map(([k,l])=>
    `<button class="subtab" data-d="${k}" aria-pressed="${dynTab===k}">${l}</button>`).join("")}</div>`;

  if(dynTab==="program"){
    const C=S.career;
    h+=`<div class="idcard careercard">
      <div class="iname">${esc(C.name)}</div>
      <div class="imeta">You &middot; ${bossWord()} &middot; ${esc(repGrade(C.rep))}</div>
      <div class="stats">
        <div><b>${careerRec(careerNow(C))}</b><span>Career</span></div>
        <div><b>${C.titles}</b><span>Titles</span></div>
        <div><b>${C.confs}</b><span>${confWord()}</span></div>
        <div><b>${C.fired}</b><span>Fired</span></div>
      </div>
      <div class="grouphead" style="padding:14px 0 6px;border:none">Coaching stops</div>
      ${C.stops.map((s,si)=>{ /* the job you're in counts this season too (it read 0-0-0 mid-season: Muse) */
        const cur=si===C.stops.length-1&&s.team===S.myTeam&&SEA&&SEA.rec[s.team]&&!(S.off&&S.off.year===SEA.year);
        // ...and its years run to this one ("Georgia 2026 56-16" over two seasons: Grokbot, three games)
        if(cur)s=Object.assign({},s,{w:s.w+SEA.rec[s.team][0],l:s.l+SEA.rec[s.team][1],d:(s.d||0)+((SEA.drw&&SEA.drw[s.team])||0),to:(SEA.rec[s.team][0]+SEA.rec[s.team][1]+((SEA.drw&&SEA.drw[s.team])||0))>0?SEA.year:s.to});   // only once this season has a game (it read 2026-2027 at 0-0: migrate test)
        return `<div class="stop">
        <span class="dot" style="background:${teamColor(s.team)}"></span>
        <span class="stopteam">${esc(s.team)}</span>
        <span class="stopyr">${s.from}${s.to&&s.to>s.from?"\u2013"+s.to:s.to?"":"\u2013"}</span>
        <span class="stoprec">${careerRec(s,s.team,s.from,s.to)}${s.titles?" \u00b7 "+s.titles+"\u00d7":""}</span>
      </div>`}).join("")}</div>`;
    h+=mgrHTML();
    if(SEA)h+=tallyHTML();   // round 136 (Ian): the season's reading of the game, here, not on the team page
    h+=yourSeasonsHTML();
    h+=filmRoomHTML();
    h+=cabinetHTML();
    h+=teamCard(my);
    h+=`<div class="seedrow"><div class="seedbox seedshow">SEED ${S.seed}</div>
      <span class="seedhint">Anyone starting with this seed gets the identical universe.
      Pick a different team and you live the same seasons from another sideline.</span></div>`;
    return h;
  }

  if(dynTab==="teams"){
    if(dynTeam)return h+`<button class="backbtn" id="dback">&larr; All teams</button>`+teamCard(dynTeam);
    h+=`<div class="seedrow"><input id="dfind" class="seedbox findbox"
      placeholder="Search any of ${NAMES.length} ${LEAGUE.text.orgs}..." value="${esc(dynQ)}"></div>`;
    const ql=dynQ.trim().toLowerCase();
    const list=NAMES.filter(t=>!ql||t.toLowerCase().includes(ql));
    const cur=SEA?SEA.poll.rankMap():{};
    list.sort((x,y)=>(cur[x]||999)-(cur[y]||999));
    if(!list.length)return h+`<div class="note">No team matches that.</div>`;
    h+=`<div class="note">Tap any ${LEAGUE.text.orgs.replace(/s$/,"")} for its roster, schedule and history. You can also
      tap a team name anywhere in the game &mdash; scores, standings, ${LEAGUE.text.ranking}.</div>`;
    h+=`<div class="grouphead">${list.length} ${LEAGUE.text.orgs} &middot; ordered by current ranking</div>`;
    h+=list.map(t=>{
      const A=allTime(t);
      const bits=[esc(LEAGUE.conf.names[CONF[t]])];
      if(A.titles)bits.push(A.titles+" title"+(A.titles>1?"s":""));
      if(A.best)bits.push("best #"+A.best);
      return `<div class="frow tpick" data-t="${esc(t)}">
        <span class="dot" style="background:${teamColor(t)}"></span>
        <div class="fmain"><div class="fname">${esc(t)}${t===my?' <span class="youtag">YOU</span>':''}</div>
        <div class="fnote">${bits.join(" &middot; ")}</div></div>
        <div class="tstat"><span class="trec">${A.rec}</span>
        <span class="trk">${standTag(t,{[t]:A.now})}</span></div></div>`;
    }).join("");
    return h;
  }

  if(dynTab==="hall")return h+hofView();
  if(dynTab==="coaches")return h+coachesView();
  if(dynTab==="shared")return h+leagueView();

  // league history
  if(!S.history.length)return h+`<div class="note">Finish a season and league history builds here.</div>`;
  // live race, once enough of the current season has been played
  if(SEA&&SEA.step>=6&&SEA.roster){
    const hz=SEA.mvpRace(5);
    if(hz.length){
      h+=`<div class="grouphead">${LEAGUE.awards.mvp} race &mdash; ${SEA.year}, ${LEAGUE.daily?(SEA.step>=LEAGUE.weeks?"the regular season's end":esc(LEAGUE.dates[Math.max(0,SEA.step-1)]||"")):"week "+Math.min(SEA.step,LEAGUE.weeks)}</div>`;   // a game day isn't a week: "WEEK 194" (Grokbot)
      h+=hz.map((x,i)=>`<div class="frow ${x.t===my?'mine':''}">
        <span class="sd">${i+1}</span>
        <span class="dot" style="background:${teamColor(x.t)}"></span>
        <div class="fmain"><div class="fname">${plSafe(x.t,x.n)}</div>
        <div class="fnote">${classTag(x.c)} ${esc(x.p)} &middot; ${esc(x.t)} ${x.rec}</div>
        ${x.line?`<div class="sline2 inrow">${esc(x.line)}</div>`:""}</div>
        <span class="fcfp">${x.r}</span></div>`).join("");
    }
  }
  const hw=S.history.filter(x=>x.awards&&x.awards.mvp.length);
  if(hw.length){
    h+=`<div class="grouphead">${LEAGUE.awards.mvp} winners</div>`;
    h+=hw.slice().reverse().map(x=>{const w=x.awards.mvp[0];
      return `<div class="frow ${w.t===my?'mine':''}">
        <span class="sd">${x.year}</span>
        <span class="dot" style="background:${teamColor(w.t)}"></span>
        <div class="fmain"><div class="fname">${plSafe(w.t,w.n)}</div>
        <div class="fnote">${classTag(w.c)} ${esc(w.p)} &middot; ${esc(w.t)}</div>
        ${w.line?`<div class="sline2 inrow">${esc(w.line)}</div>`:""}</div>
        <span class="fcfp">${w.r}</span></div>`}).join("");
  }
  const lh=S.history.length?S.history[S.history.length-1]:null;
  const ac=lh&&lh.awards?lh.awards.team:null;
  if(ac&&ac.list&&ac.list.length){
    h+=`<div class="grouphead">${esc(LEAGUE.awards.teamLabel(ac.group))} &mdash;
      ${S.history[S.history.length-1].year}</div>`;
    h+=ac.list.map(x=>`<div class="frow ${x.team===my?'mine':''}">
      <span class="sd">${esc(x.pos)}</span>
      <span class="dot" style="background:${teamColor(x.team)}"></span>
      <div class="fmain"><div class="fname">${plSafe(x.team,x.n)}</div>
      <div class="fnote">${classTag(x.c)} &middot; ${esc(x.team)}</div></div>
      <span class="fcfp">${x.r}</span></div>`).join("");
  }
  h+=`<div class="grouphead">${LEAGUE.text.champions}</div>`;
  h+=S.history.slice().reverse().map(x=>{
    const r=x.teams&&x.teams[x.champion];
    return `<div class="yrow ${x.champion===my?'gold':''}"
      style="border-left:3px solid ${teamInk(x.champion)}">
      <span class="yr">${x.year}</span>
      <div class="ymain"><div class="yrec">${esc(x.champion)}</div>
      <div class="yres">${r?histRec(r,x,x.champion):""}${x.groupChamps?" &middot; "+
        (Object.keys(x.groupChamps).find(c=>x.groupChamps[c]===x.champion)
          ?groupChampName(Object.keys(x.groupChamps).find(c=>x.groupChamps[c]===x.champion))
          :"at-large"):""}</div></div></div>`;
  }).join("");
  if(LEAGUE.ui.historyHTML)h+=LEAGUE.ui.historyHTML();   // college basketball: past brackets
  // the latest season with league tables (an old hot-seat entry may lack them)
  const last=S.history.slice().reverse().find(x=>x.top10)||{year:S.history[S.history.length-1].year,top10:[],teams:{}};
  h+=`<div class="grouphead">Final top 10 &mdash; ${last.year}</div>`;
  h+=last.top10.map((t,i)=>{const r=last.teams[t];
    return `<div class="srow ${t===my?'mine':''}"><span class="spos">${i+1}</span>
      <span class="dot" style="background:${teamColor(t)}"></span>
      <span class="steam">${esc(t)}</span>
      <span class="sall">${histRec(r,last,t)}</span></div>`}).join("");
  if(S.origProgram&&U){
    const base=S.history[0].year;
    const d=NAMES.map(t=>[t,Math.round(U.program[t]-S.origProgram[t])])
                 .sort((x,y)=>y[1]-x[1]);
    h+=`<div class="grouphead">Risen most since ${base}</div>`;
    h+=d.slice(0,8).map(([t,v])=>`<div class="srow"><span class="spos"></span>
      <span class="dot" style="background:${teamColor(t)}"></span>
      <span class="steam">${esc(t)}</span><span class="sconf up">+${v}</span></div>`).join("");
    h+=`<div class="grouphead">Fallen most since ${base}</div>`;
    h+=d.slice(-8).reverse().map(([t,v])=>`<div class="srow"><span class="spos"></span>
      <span class="dot" style="background:${teamColor(t)}"></span>
      <span class="steam">${esc(t)}</span><span class="sconf dn">${v}</span></div>`).join("");
    h+=`<div class="note">${LEAGUE.text.orgNote(base)}</div>`;
  }
  return h;
}

/* ============ week compression ============ */
/* Weeks where nothing is on the line shouldn't cost a tap each. */
function weekWeight(w){
  const my=S.myTeam;
  const g=SEA.sched.find(x=>x.week===w&&(x.home===my||x.away===my));
  if(!g)return 0;
  const opp=g.home===my?g.away:g.home;
  if(LEAGUE.rivals.name(my,opp))return 3;
  if(DIGEST_INC&&(rivRead()?rivOf(opp):typeof rivalName==="function"&&U.coach&&U.coach[opp]&&rivalName()&&U.coach[opp].n===rivalName()))return 3;   // your rival coach (round 45)
  const rk=SEA.poll.rankMap()[opp];
  if(rk<=(LEAGUE.bigTop||RANK_TOP))return 3;   // a top side: the top 25 in college, the top ten (five over 82 games) in the pros
  if(w>=LEAGUE.weeks-3)return 2;
  const wp=winProb(my,opp,g.home===my,g.neutral);
  if(wp>0.30&&wp<0.70)return 2;
  return 1;
}

function nextBigWeek(){
  for(let w=SEA.step+1;w<LEAGUE.weeks;w++)if(weekWeight(w)>=2)return w;
  return LEAGUE.weeks;
}

function canSkip(){
  if(SEA.phase!=="week")return null;
  const target=nextBigWeek();
  if(target-SEA.step<2)return null;
  if(weekWeight(SEA.step)>=2)return null;
  const g=SEA.sched.find(x=>x.week===target&&(x.home===S.myTeam||x.away===S.myTeam));
  const opp=g?(g.home===S.myTeam?g.away:g.home):null;
  return {to:target,n:target-SEA.step,opp:opp};
}

function simAhead(){
  if(liveAway&&live&&!live.done){ backToLive(); return }
  const sk=canSkip(); if(!sk)return;
  const from=SEA.step, snap=digestSnap();
  S.plans=S.plans||{};
  while(SEA.step<sk.to&&SEA.phase==="week"){
    { const ap=planDef()||(ENGINE_V>=12?"auto":"balanced"); S.plans[planKey(SEA.step,SEA.half)]=ap; SEA.plan=ap } planPreSim();   /* round 151: your standing order, if you set one */   // round 89: simming ahead leaves the plan to your assistant (the one your roster suits)
    SEA.advance(); clinchAfter(); S.steps++;
  }
  paneToResult(); flash={type:"digest",from:from,to:SEA.step,snap:snap};
  reveal=null; save(); render();
}

/* ---- sim ahead: as far as you like, stopping when something needs you ---- */
let simSheet=false;
/* what you take charge of: a program (college), a team, a club */
const ORG_WORD=(typeof LEAGUE!=="undefined"&&LEAGUE.text&&LEAGUE.text.unit)||"program";
/* review round (playtest: pro basketball's said "a top side, a cup tie"): soccer's words in soccer only; the NBA Cup by name */
const SIM_BIG=typeof LEAGUE==="undefined"?"A big game is next":sideWord()==="side"?"A big game is next (a rival, a top side"+(LEAGUE.cup?", a cup tie)":")")
  :"A big game is next (a rival, a top team"+(LEAGUE.cup&&LEAGUE.cup.name?", an "+LEAGUE.cup.name+" knockout game)":")");
const SIM_STOPS=[["big",SIM_BIG],["slide","We lose three in a row"],
  ["hurt","One of our players gets hurt"],["decide","Something needs a decision"]]
  /* both colleges have no trade of any kind, so they draw four rows and the pros five */
  .concat((typeof LEAGUE!=="undefined"&&LEAGUE.trade)?[["deadline",LEAGUE.trade.window?"The transfer window is about to shut":"The trade deadline arrives"]]:[]);
/* off until you tick them (Ian: sim ahead should just sim). Saves that never touched them had them
   all on by default; they start off too. */
/* round 144: `deadline` is the fifth switch, and the only one that starts ON. The other four stay off because
   Ian's rule is that sim ahead should just sim; the deadline is different in kind, since it is one afternoon a
   season that cannot be had back, and a switch that starts off is a feature no tester would ever meet. A player
   who disagrees unticks it and is obeyed, which is what `sim-ahead.js` checks.
   A v2 save keeps the four it already set. A save with NO version does not: those had all four on by default and
   the v2 bump turned them off on purpose, so carrying them across would quietly undo that (caught in review; the
   first version of this line copied them for both cases). */
function simStops(){ if(!S.simStops||!S.simStopsV||S.simStopsV<3){ const o=(S.simStopsV===2&&S.simStops)||{};
    S.simStops={big:!!o.big,slide:!!o.slide,hurt:!!o.hurt,decide:!!o.decide,deadline:o.deadline!==false}; S.simStopsV=3 }
  return S.simStops }
/* round 100: the plan the Play button will start on, under its label (Grokbot: the plan screens "silently carry the last
   plan", and Play week on a result card started the next game on it without a word) */
/* Engine 58: a real scoreline from the game's own ledger, at about the same point through the game the hash aimed
   at, so the suspense is unchanged and the number is true. Returns null when there is no ledger to read, when the
   career is on an older engine, or when the game's own path never left 0-0. */
function halfReveal58(g){
  /* The score at THIS game's own half-way break, and what that break is called, read off the ledger.
     Round 166 replaced an invented scoreline here with a real one and left the label wrong: it took the recorded
     point nearest 0.38 of the final total and called it HALFTIME in every sport, including hockey, which has no
     half. Now the break comes from the ledger's own periods (GP_BREAK / gpPeriodOf), so the card shows the score
     at the end of that period and names it.
     The guarantee from round 166 is kept and is the whole safety of this: build the running score the way the
     sport records it, and REFUSE the lot unless the walk arrives at the real final. That check is what caught
     football carrying a running total in h/a where the other five carry per-period increments, which had a
     21-37 game producing a path that ended 196-409. */
  if(typeof ENGINE_V==="undefined"||ENGINE_V<58)return null;
  const D=g&&g.drives; if(!D||!D.length||g.hp==null||g.ap==null)return null;
  const B=(typeof GP_BREAK!=="undefined"&&GP_BREAK)?GP_BREAK[LEAGUE.id]:null; if(!B)return null;
  let h=0,a=0,seen=0,best=null;
  for(const d of D){ if(!d)continue;
    if(d.sh!=null&&d.sa!=null){ h=d.sh; a=d.sa }                 /* the five that carry a running score */
    else if(d.h!=null&&d.a!=null){ h=d.h; a=d.a }                /* football: h/a ARE the running score */
    else continue;
    if(h>g.hp||a>g.ap)return null;                               /* past the final: this reading is the wrong one */
    seen++;
    const per=gpPeriodOf(d);
    if(per!=null&&per<=B[0])best=[h,a];                          /* the last point still inside the break */
  }
  if(!seen||h!==g.hp||a!==g.ap)return null;                      /* the walk did not end at the final: refuse */
  if(!best)return null;
  if(best[0]===g.hp&&best[1]===g.ap)return null;                 /* the break score IS the final: it gives the game away */
  return {h:best[0],a:best[1],label:B[1],foot:B[2]} }
function advPlanTag(){ try{ if(typeof PLANS==="undefined"||(!PLANS[plan]&&plan!=="auto")||S.off||(live&&!live.done)||!SEA||SEA.phase==="done")return "";
  const has=SEA.phase==="week"?myGamesIn(SEA.step).length>0:!!(SEA.postNext&&SEA.postNext(S.myTeam));
  /* engine 63: the default is your assistant, and the guard above used to empty this tag for it, so the Play button
     named Balanced at 59 and named nothing at 63. Name the assistant instead, which says who is choosing and not
     which plan. Measured 20 Dec: "Play Mar 26on Balanced" at 59, "Play Mar 26" at 63 before this. */
  /* gated: simAhead has written "auto" since ENGINE 12, so naming it at 59 too would change an engine-59 career's
     screen, which the old-careers rule forbids. Below 63 the tag stays empty for auto, exactly as it was. */
  if(!PLANS[plan]&&!planAutoV())return "";
  const lab=plan==="auto"?PLAN_AUTO_L:PLANS[plan].l;
  if(liveKept()||(liveAway&&live&&!live.done))return "";   /* round 174: a match already begun has its own plan, which may have been changed in it */
  return has?`<small class="advplan">on ${esc(lab)}</small>`:"" }catch(e){ return "" } }
function myGamesIn(w){ const my=S.myTeam; return SEA.gamesFor?SEA.gamesFor(my,w):SEA.sched.filter(g=>g.week===w&&(g.home===my||g.away===my)) }
/* the step after your nth game from here */
function afterGames(n){ let c=0; for(let w=SEA.step;w<LEAGUE.weeks;w++){ c+=myGamesIn(w).length; if(c>=n)return w+1 } return LEAGUE.weeks }
function simTargets(){
  if(SEA.phase!=="week"||isHotSeat()||(live&&!live.done))return [];
  const out=[{k:"g1",l:"Your next game",to:afterGames(1)}];
  [5,10,20].forEach(n=>{ const t=afterGames(n); if(t<LEAGUE.weeks&&t>out[out.length-1].to)out.push({k:"g"+n,l:`${n} games`,to:t}) });
  const big=nextBigWeek();
  if(big>SEA.step+1&&big<LEAGUE.weeks){ const g=myGamesIn(big)[0]; const opp=g?(g.home===S.myTeam?g.away:g.home):null;
    out.push({k:"big",l:`To the next big game${opp?": "+opp:""}`,to:big}) }
  out.push({k:"end",l:"To the end of the regular season",to:LEAGUE.weeks});
  return out;
}
const SIM_WHY={big:"A big game is next.",slide:"Three defeats in a row: worth a look.",hurt:"One of your players is hurt.",decide:"Something needs a decision.",star:"One of your two best players is out for the season.",deadline:"The trade deadline is today: the market shuts after this."};
/* round 94 (Grokbot: the sim lost an 80-rated star for the season without stopping): whatever the stop settings, a sim
   ahead stops when one of your two best players is hurt for the rest of the regular season */
function starsOutForSeason(t){ const R=SEA.roster&&SEA.roster[t]; if(!R)return []; const left=LEAGUE.weeks-SEA.step;
  const top=R.map((p,i)=>[p&&p.r||0,i]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]);
  return SEA.talent.active(t).filter(e=>top.indexOf(e.idx)>=0&&e.w>=left).map(e=>e.idx) }
function hurtCount(t){ const L=SEA.talent.active(t); return (typeof cuV==="function"&&cuV()?L.filter(e=>cuBig(e,t)):L).length }   /* 60.9997: the ones that matter; a bench man out for two games does not stop the sim */
function attnCount(t){ return (attentionHTML(t).match(/class="attn"/g)||[]).length }
/* the decisions on screen, by name (data-fire="oc", data-promo="3") */
function attnKeys(t){ return (attentionHTML(t).match(/data-(fire|promo|cu)="[^"]*"/g)||[]) }
/* a decision sim-ahead hasn't already stopped for this season: one under fire
   comes and goes as the record crosses .500, and stopped every time it came back */
function newDecision(t){
  S.simSeen=S.simSeen||{}; const k=String(SEA.year), seen=S.simSeen[k]=S.simSeen[k]||[];
  Object.keys(S.simSeen).forEach(y=>{ if(y!==k)delete S.simSeen[y] });
  const fresh=attnKeys(t).filter(x=>seen.indexOf(x)<0); fresh.forEach(x=>seen.push(x)); return fresh.length>0;
}
function simRun(to){
  const my=S.myTeam, from=SEA.step, stops=simStops(), snap=digestSnap();
  let why=null;
  S.plans=S.plans||{};
  while(SEA.phase==="week"&&SEA.step<to){
    // before your game: is it one you'd want to play yourself?
    if(SEA.step>from&&stops.big&&(weekWeight(SEA.step)>=3||myGamesIn(SEA.step).some(g=>g.cup||g.title&&(g.ev===undefined||g.evBig)))){why="big";break}
    /* round 144: the trade deadline is a day, not a line of text. Every sim in every sport ran straight past
       it (Grokbot, Instinct), so the one afternoon a season when the market is open and shutting went by
       unseen. It was unconditional in the first cut of this, and `sim-ahead.js` was right to fail it: with every
       stop off, simming has to reach the end. So it is the fifth switch, on by default and obeyed when unticked.
       The day itself was already furnished: tdReminder() writes the "last week to make a deal" card and
       tdIncoming()/tdOfferCard() put an offer in front of you through the closing window. Only the stop was
       missing. tdLastOpen() already knew which step that is; guard on LEAGUE.trade, which both colleges lack. */
    if(SEA.step>from&&LEAGUE.trade&&simStops().deadline!==false&&typeof tdLastOpen==="function"&&SEA.step===tdLastOpen()){why="deadline";break}
    const h0=hurtCount(my), st0=streakOf(my), so0=starsOutForSeason(my); if(SEA.step===from)newDecision(my);   // what's on screen now isn't news
    { const ap=planDef()||(ENGINE_V>=12?"auto":"balanced"); S.plans[planKey(SEA.step,SEA.half)]=ap; SEA.plan=ap } planPreSim();   /* round 151: your standing order, if you set one */   // round 89: simming ahead leaves the plan to your assistant (the one your roster suits)
    SEA.userTeam=my; SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null;
    SEA.advance(); clinchAfter(); S.steps++;
    if(SEA.phase!=="week")break;
    // after it: did something happen you'd want to know about now?
    const st=streakOf(my);
    // once per losing run: when it reaches three, not again at four, five... (it stopped after every defeat: Grokbot)
    if(stops.slide&&st.won===false&&st.n>=3&&!(st0.won===false&&st0.n>=3)){why="slide";break}
    if(starsOutForSeason(my).some(i=>so0.indexOf(i)<0)){why="star";break}
    if(stops.hurt&&hurtCount(my)>h0){why="hurt";break}
    if(stops.decide&&newDecision(my)){why="decide";break}
  }
  simSheet=false;
  paneToResult(); flash={type:"digest",from:from,to:SEA.step,why:why,snap:snap};
  reveal=null; save(); render();
}
function simSheetHTML(){
  const T=simTargets(), st=simStops();
  return `<div class="simsheet" role="dialog" aria-label="Sim ahead"><div class="simbox">
    <div class="simhead">Sim ahead<button class="closebtn" id="simclose">Close</button></div>
    <div class="simnote">Your games are played by your assistant, as the computer would. You can take over at any point.</div>
    <div class="simgo">${T.map(t=>`<button class="advance simto" data-simto="${t.to}">${esc(t.l)}</button>`).join("")}</div>
    <div class="grouphead" style="border:none;padding-left:0">Stop early if</div>
    ${SIM_STOPS.map(([k,l])=>`<label class="simstop"><input type="checkbox" data-simstop="${k}" ${st[k]?"checked":""}> ${esc(l)}</label>`).join("")}
  </div></div>`;
}

/* the sim digest's incidents (round 45: a run of results said nothing about what happened in them) */
const DIGEST_INC=true;
function digestSnap(){
  const my=S.myTeam; let obj={};
  try{ if(typeof objectivesAll==="function")objectivesAll(my).forEach((o,i)=>{ obj[o.l]=objStatus(o,my).s }) }catch(e){}
  return {pos:(()=>{ try{ return LEAGUE.position?LEAGUE.position(my):standRank(my) }catch(e){ return null } })(), obj:obj, half:SEA.half?1:0 /* a cup week already past its league match: that one is not part of what was simmed */};
}
function digestIncidents(){
  const my=S.myTeam, F=flash, out=[];
  // your injuries
  const IJL=(SEA.talent.log[my]||[]).filter(x=>x.kind==="injury"&&x.who&&x.wk>F.from&&x.wk<=F.to), IJS=typeof cuV==="function"&&cuV()&&F.to-F.from>1?IJL.filter(x=>x.idx!=null&&(!cuTop(x.idx)||(x.g||0)<cuR().out)):[];   /* a run of results names the ones that mattered and counts the rest */
  if(IJS.length>1)out.push(`${IJS.length} ${IJS.length===IJL.length?"":"other "}players missed a little time with knocks and strains.`);
  (IJS.length>1?IJL.filter(x=>IJS.indexOf(x)<0):IJL).forEach(x=>
    out.push(`<b>${esc(x.who)}</b> (${esc(x.what)}) got hurt: out ${injSeason(x.weeks)?"for the season":((u)=>"about "+u.n+" "+u.w)(outUnit(x.weeks,my,x.wk))}.`));
  // the games that stood out: the biggest win, the worst defeat, a rival met
  const G=[]; for(let i=F.from;i<Math.min(SEA.weeks.length,F.to+1);i++)(SEA.weeks[i]&&SEA.weeks[i].games||[]).forEach(g=>{ if((g.home===my||g.away===my)&&(g.cup||i>F.from||!(F.snap&&F.snap.half)))G.push(g) });
  const mg=g=>(g.home===my?g.hp-g.ap:g.ap-g.hp), opp=g=>g.home===my?g.away:g.home, sc=g=>g.home===my?`${g.hp}-${g.ap}`:`${g.ap}-${g.hp}`;
  if(G.length>=3){
    const bw=G.filter(g=>g.winner===my).sort((a,b)=>mg(b)-mg(a))[0], bl=G.filter(g=>g.winner&&g.winner!==my).sort((a,b)=>mg(a)-mg(b))[0];
    if(bw)out.push(`Best night: ${sc(bw)} ${haWord(bw,my)} ${esc(opp(bw))}.`);
    if(bl)out.push(`Worst: ${sc(bl)} ${haWord(bl,my)} ${esc(opp(bl))}.`);
  }
  /* a rival met three times or more is a series, in one line (Instinct, 29 December: a season's losses to St. Louis one at a time) */
  { const by={}; G.filter(g=>LEAGUE.rivals.name(my,opp(g))).forEach(g=>(by[opp(g)]=by[opp(g)]||[]).push(g)); Object.keys(by).forEach(o=>{ const L=by[o], w=L.filter(g=>g.winner===my).length, d=L.filter(g=>!g.winner).length, l=L.length-w-d, nm=esc(LEAGUE.rivals.name(my,o));
    if(L.length>2)out.push(`${w>l?"Had the better of":l>w?"Second best to":"Honors even with"} ${esc(o)}, ${w}-${l}${d?"-"+d:""}: ${nm}.`); else L.forEach(g=>out.push(`${g.winner===my?"Beat":g.winner?"Lost to":"Drew with"} ${esc(o)}, ${sc(g)}: ${nm}.`)) }) }
  // the board's objectives settled along the way
  const was=(F.snap&&F.snap.obj)||{};
  try{ objectivesAll(my).forEach(o=>{ const st=objStatus(o,my).s; if(was[o.l]==="on"&&st!=="on")out.push(st==="met"?`Objective met: ${esc(o.l)}.`:`Objective missed: ${esc(o.l)}.`);
    else if(was[o.l]===undefined&&o.re0!==undefined)out.push(`The board re-aimed: ${esc(o.l)}.`) }) }catch(e){}
  if(typeof clinchDigest==="function")out.unshift(...clinchDigest(my,F.from,F.to));   // soccer: a title, promotion or relegation settled
  // the run you're on, and the table
  const st=streakOf(my); if(st.n>=3)out.push(st.won?`On ${aN(st.n)} ${st.n}-game winning run.`:`${st.n} defeats in a row.`);
  const p0=F.snap&&F.snap.pos, p1=(()=>{ try{ return LEAGUE.position?LEAGUE.position(my):standRank(my) }catch(e){ return null } })();
  if(p0&&p1&&p0!==p1)out.push(`${p1<p0?"Up":"Down"} from ${ordinal(p0)} to ${ordinal(p1)} in ${esc(typeof divThe==="function"?divThe(CONF[my]):LEAGUE.conf.names[CONF[my]]||"the group")}.`);
  return out.length?`<div class="dinc"><div class="dinch">What happened</div>${out.slice(0,8).map(x=>`<div class="dincl">${x}</div>`).join("")}</div>`:"";
}
function digestBlock(){
  const my=S.myTeam;
  const rows=[]; let n=0;
  // through the last week with games played: a cup week stopped between its two halves has its league
  // game played already (the digest left it out: Grokbot, soccer)
  const last=Math.min(SEA.weeks.length,flash.to+1)-1;
  for(let i=flash.from;i<=last;i++){
    const W=SEA.weeks[i]; if(!W)continue;
    const gs=W.games.filter(x=>(x.home===my||x.away===my)&&(x.cup||i>flash.from||!(flash.snap&&flash.snap.half))).sort((x,y)=>(x.cup?1:0)-(y.cup?1:0));
    /* round 137 (Muse: "Matchday 7 Bye listed before Matchday 6, Matchday 13 Bye before 11"): a played row is
       numbered by the club's OWN league games (myGameLabel) and this row used to borrow the league's week label, so
       the two numbers counted different things and the list read as though it stepped back. Measured in soccer, the
       only league with both: 5 of 40 rows went backwards, cfb and nfl 0 of 33. Where the rows beside it count the
       club's games, the bye carries no number; it still sits in its place in the list. */
    if(!gs.length){ if(!LEAGUE.skipIdle&&!LEAGUE.daily)rows.push(`<div class="drow"><span class="dwk">${LEAGUE.myGameLabel?"":W.label}</span>
      <span class="dres bye">Bye</span></div>`);continue}
    gs.forEach(g=>{ n++;
    const won=g.winner===my, opp=g.home===my?g.away:g.home;
    const ms=g.home===my?g.hp:g.ap, os=g.home===my?g.ap:g.hp;
    const gl=LEAGUE.myGameLabel?LEAGUE.myGameLabel(SEA.weeks.slice(0,i+1).reduce((c,w2)=>c+w2.games.filter(x=>!x.cup&&(x.home===my||x.away===my)).length,0)):W.label;
    rows.push(`<div class="drow"><span class="dwk">${g.cup?esc(cupNameFor(g)):gl}</span>
      <span class="dres ${won?'w':g.draw||g.ot?'o':'l'}">${won?"W":g.draw?"D":g.ot?"OTL":"L"} ${ms}-${os}${g.pens?" p":g.ot?(g.so?" SO":" OT"):""}</span>
      <span class="dopp">${haWord(g,my)} ${esc(opp)}</span></div>`) });
  }
  let h=`<div class="banner"><div class="bkick">${LEAGUE.skipIdle||LEAGUE.daily?n+" game"+(n===1?"":"s"):last<=flash.from?"Week "+(flash.from+1):"Weeks "+(flash.from+1)+"&ndash;"+(last+1)} simulated</div>`;
  if(flash.why)h+=`<div class="simwhy">Stopped: ${esc(SIM_WHY[flash.why]||"")}</div>`;
  if(flash.snap&&DIGEST_INC)h+=digestIncidents();   // first: after a long sim it sat under thirty rows of results
  h+=`<div class="digest">${rows.join("")}</div>`;
  const rk=SEA.poll.rankMap();
  h+=`<div class="bsub">Now ${recStr(my)}${
    LEAGUE.position?(LEAGUE.position(my)?", "+ordinal(LEAGUE.position(my))+" in "+esc(LEAGUE.conf.names[CONF[my]]):"")
      :(LEAGUE.rankAll||rk[my]<=RANK_TOP)?", ranked No. "+rk[my]:", unranked"}.</div></div>`;   // as the header says it (it read "unranked" beside #11: Grokbot)
  return h;
}


/* ============ shell ============ */
const TABS=[["team","Team"],["scores","Scores"],["poll",LEAGUE.ui.rankingTab],
            ["stand","Standings"],["dyn","Dynasty"]];

function answerCall(v){
  const before=SEA.step;
  S.calls=S.calls||{};
  S.calls[callKey(before)]=(S.calls[callKey(before)]||[]).concat([v]);
  pendingCall=null;
  save();
  doAdvance();
}

let cardFor=null, cardMsg="";

function cardView(){
  const h=cardFor;
  return `<div class="cardwrap">
    <div class="cardframe">${seasonCardSVG(h,S.myTeam)}</div>
    <div class="cardacts">
      <button class="advance" id="cshare">Share this season</button>
      <button class="wbtn" id="ccopy">Copy as text</button>
      <button class="wbtn" id="cback">Back</button>
    </div>
    ${cardMsg?`<div class="note center">${esc(cardMsg)}</div>`:""}
  </div>`;
}

function handoffView(){
  const c=activeCoach()||{};
  const n=coachCount(), i=(S.turn||0)+1;
  return `<div class="handwrap">
    <div class="handlabel">Pass it over &middot; coach ${i} of ${n}</div>
    <div class="handname">${esc(c.career?c.career.name:"")}</div>
    <div class="handteam" style="color:${teamInk(S.myTeam)}">${esc(S.myTeam)}</div>
    <div class="handrec">${recStr(S.myTeam)}${
      SEA.poll.rankMap()[S.myTeam]?" &middot; No. "+SEA.poll.rankMap()[S.myTeam]:""}</div>
    <div class="handnote">${handoffNotes[S.myTeam]
      ?`You play ${esc(handoffNotes[S.myTeam].vs)} ${LEAGUE.text.week?"tonight":"this week"}. ${esc(handoffNotes[S.myTeam].coach)} has set their plan; the game is played now, and each of you makes your own calls.`
      :"The others have played their week. Your turn."}</div>
    <div class="actionbar"><button class="advance" id="hgo">I'm ready</button></div>
  </div>`;
}

/* ---- leaving for the title screen ---- */
/* The square saves first, then asks. The prompt says plainly whether the
   save landed, so nobody walks away from a career they can't get back. */
let quitAsk=false, dropAsk=false;
/* 25 December 2026 (Grokbot: a career lost from the header). "Start over" asked by turning its own small button into a wide "Tap again to abandon this career", which lay over every other icon in the header:
   the next tap on any of them abandoned the career, in all seven games. It is a question of its own now, and the career goes to the kept copy first, so the title screen offers it back */
function dropPrompt(){ return `<div class="banner quitask" role="alertdialog" aria-labelledby="dtitle"><div class="btitle" id="dtitle">Abandon this career?</div>
    <div class="bsub">${esc(S.myTeam)} leaves slot ${slot}. The title screen will offer it back until you open another career.</div>
    <div class="lgbtns"><button class="advance gold" id="dropno">Keep playing</button><button class="skip" id="dropgo">Abandon it</button></div></div>` }
function quitPrompt(){
  const safe=saveOK===true;
  return `<div class="banner quitask" role="alertdialog" aria-labelledby="qtitle">
    <div class="btitle" id="qtitle">${safe?"Leave for the title screen?":"Your progress isn't saved"}</div>
    <div class="bsub">${safe
      ?`Everything is saved in slot ${slot}. Pick it on the title screen to carry on where you left off.`
      :`This browser isn't letting the game save${store.kind()==="none"?" (storage is blocked, often by private browsing)":""}. If you leave now, this career is lost.`}</div>
    <div class="lgbtns"><button class="advance gold" id="quitgo">${safe?"Go to the title screen":"Leave anyway"}</button>
      <button class="skip" id="quitno">Keep playing</button></div></div>`;
}

/* round 72: the page leaves room for the fixed bar at the bottom by the bar's own height, measured after each draw: a
   fixed 96px left the highlights row under a 128px bar on a laptop, in every sport (Instinct, 1265x720), and the last
   offseason card under "Begin the season" */
function fitBar(){ try{ if(typeof document==="undefined"||!document.querySelectorAll||!document.documentElement||!document.documentElement.style)return;
  let h=0; document.querySelectorAll(".actionbar").forEach(b=>{ const r=b.getBoundingClientRect&&b.getBoundingClientRect(); if(r&&r.height&&getComputedStyle(b).position==="fixed")h=Math.max(h,r.height) });
  document.documentElement.style.setProperty("--barh",Math.round(h)+"px") }catch(e){} }
if(typeof window!=="undefined"&&window.addEventListener)window.addEventListener("resize",()=>fitBar());
/* round 72: the score stays in sight (Instinct: "keep the score visible"; a call's options sat below the fold, so reading
   them put the score off the top, and after answering the game went on with no score in view, on a phone and a laptop).
   A thin strip copies the scoreboard (held score and clip clock included) and shows once the scoreboard has scrolled
   away. A game just finished brings its score into view once (it landed with the score card cut off). */
function miniBar(){ try{ if(typeof document==="undefined"||!document.getElementById||!document.body)return;
  let m=document.getElementById("minibar"); const top=document.querySelector(".wtop"), on=typeof live!=="undefined"&&live&&!live.done&&S.myTeam&&top;
  if(!on){ if(m)m.classList.remove("on"); return }
  if(!m){ m=document.createElement("div"); m.id="minibar"; m.className="minibar"; m.setAttribute("aria-hidden","true"); document.body.appendChild(m); window.addEventListener("scroll",miniBarShow,{passive:true}) }
  const lab=String((top.querySelector(".wlabel")||{}).innerText||"").split(/\s+\u00b7\s+/)[0].trim();
  const sd=[...top.querySelectorAll(".wside")].map(s=>[String((s.querySelector(".wt")||{}).innerText||"").trim(),String((s.querySelector(".wn")||{}).innerText||"").trim(),s.classList.contains("lead")]);
  m.innerHTML=sd.length===2?`<span class="mt ${sd[0][2]?"lead":""}">${esc(sd[0][0])}</span><span class="mn">${esc(sd[0][1])}&ndash;${esc(sd[1][1])}</span><span class="mt ${sd[1][2]?"lead":""}">${esc(sd[1][0])}</span>${lab?`<span class="mc">${esc(lab)}</span>`:""}`:"";
  miniBarShow() }catch(e){} }
function miniBarShow(){ try{ const m=document.getElementById("minibar"), top=document.querySelector(".wtop"); if(!m)return;
  if(!top||typeof live==="undefined"||!live||live.done){ m.classList.remove("on"); return }
  const st=document.querySelector(".stick"), sb=st?Math.max(0,st.getBoundingClientRect().bottom):0; m.style.top=sb+"px";
  const sc=top.querySelector(".wscore")||top;   // the numbers, not the box: its momentum bar can still show below them
  /* 31 December 2026 (a first match on a phone): the page scrolls to the picture and stops there, and in both footballs
     that left the bottom 25px of the score showing with no strip, for the whole match. What is left of a cut score is
     covered whole by the strip or not at all, so round 140's sliced scoreboard cannot come back. */
  const R=sc.getBoundingClientRect(), bh=m.offsetHeight||33; let on=R.bottom<sb+4||(R.top<sb&&R.bottom<=sb+bh);
  /* round 141: and never over the live field. The bar is fixed and opaque, and under Full match the field is
     tall enough to rest under it: measured at 390px, it covered the rink by up to 18px and pro football's by
     21px, which is where hockey and baseball draw their own scoreboard chip. The bar exists to replace a score
     that has scrolled away, so in exactly the states where the field it would cover is on screen it is not
     replacing anything. Only those states change: a field clear of the strip keeps its bar. */
  if(on){ const H=bh;   /* the strip's own height. It was 40, and hlFit stops the page with the picture at 36 to leave the strip its room, so the strip never came on there and no score was on screen */
    let F=null; document.querySelectorAll("#app canvas").forEach(c=>{ const q=c.getBoundingClientRect();
      if(q.height>80&&q.bottom>0&&q.top<window.innerHeight&&(!F||q.height*q.width>F.height*F.width))F=q });
    if(F&&F.top<sb+H&&F.bottom>sb)on=false }
  m.classList.toggle("on",on) }catch(e){} }   /* round 140: once the score it copies is actually gone, not when 60% of it is. The old threshold (sb+60% of the row) left up to 40% of the real scoreboard showing UNDER an opaque fixed bar, which sliced the team names and clock through the middle: that is the "mini scoreboard cut by the panel's top edge" of round 138's phone read, measured at 390px with the bar 128px over a 151px scoreboard. With no sticky header above it (sb=0, which is the live screen) the strip now simply scrolls away as any row does. */
function finalIntoView(){ try{ if(typeof live==="undefined"||!live||!live.done||live._seen)return; live._seen=true;
  const t=document.querySelector(".wtop"); if(t&&t.getBoundingClientRect().top<0)t.scrollIntoView({block:"start",behavior:"auto"}) }catch(e){} }
function render(){ SHEETS={}; WATCHG={}; if(typeof M3!=="undefined")M3.endk=null; try{ return render0() }finally{ bindSheets(); bindWatchG(); fitBar(); miniBar(); try{ lgMount() }catch(e){} try{ hofBind() }catch(e){} try{ if(typeof marchMount==="function")marchMount() }catch(e){} try{ wchMount(); wchBar() }catch(e){} try{ pvMount() }catch(e){ PVW.err=String(e&&e.stack||e) } try{ if(typeof bsDugMount==="function")bsDugMount() }catch(e){} try{ if(typeof iceMount==="function")iceMount() }catch(e){ hkIceTally.err=String(e&&e.stack||e) } try{ bkMount() }catch(e){ if(typeof BKP!=="undefined")BKP.err=String(e&&e.stack||e) } try{ stfMount(); rivMount(); cphMount() }catch(e){ if(typeof YOU_P!=="undefined")YOU_P.err=String(e&&e.stack||e) } try{ youMount() }catch(e){ if(typeof YOU_P!=="undefined")YOU_P.err=String(e&&e.stack||e) } finalIntoView(); if(typeof facePhotos==="function")facePhotos(); if(typeof m3EndMount==="function")try{ m3EndMount(); m3OneMount(); m3TitleMount() }catch(e){} try{ prMount() }catch(e){ PRM.err=String(e&&e.stack||e) } } }
function bindWatchG(){ try{ document.querySelectorAll("[data-watchg]").forEach(b=>b.onclick=(ev)=>{ if(ev&&ev.stopPropagation)ev.stopPropagation(); const x=WATCHG[b.dataset.watchg]; if(!x)return;
  const g=x[2]?x[0]:replayGame(x[0],x[1]); if(!g){ b.textContent="Can't replay this one"; b.disabled=true; return } startWatch(g); if(watch){ watch.step=x[1];
    /* round 137 (Ian: "a replay of another game should open on the key moments by default"). The game page's own
       Watch button has done this since round 136; the button on Scores and in the digest did not, so another
       club's game opened on whatever level you last watched your own on, Full match included. Your own setting is
       kept where it is already a shorter one. Your own game is untouched: you chose its level. */
    if(!x[2]){ watch.other=true; watch.hlm=["goals","key","all"].indexOf(S.highlights)>=0?S.highlights:"key" }
    try{ window.scrollTo(0,0) }catch(e){} } }) }catch(e){} }   // (the game opens at its top, not where Scores was scrolled)
/* round 137 (Muse: "Offseason is one very long scroll with no jump links"). Rather than seven league screens each
   growing its own nav, the screen is read after it is built and its own headings become a jump bar: every
   `grouphead` gets an id and a button that scrolls to it. One place, all seven, and a league that adds a section
   gets its link for nothing. Under three headings there is no bar: a short screen does not need one. */
function offLabel(txt){
  let t=String(txt).replace(/<[^>]*>/g," ");
  t=t.replace(/&mdash;|&ndash;/g,"-").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&#39;|&rsquo;/g,"'").replace(/&quot;/g,'"').replace(/&[a-z]+;|&#\d+;/g," ");
  t=t.replace(/\s+/g," ").trim();
  const full=t;
  t=t.replace(/^\d+\.\s*/,"");                       /* the leagues number their sections; the bar does not need to */
  t=t.split(/\s[-\u2013\u2014:]\s/)[0].trim();        /* "Roster budget - $37.6M" is "Roster budget" on a pill */
  return t||full }
function offNav(html){
  try{
    const H=[]; let i=0;
    const out=String(html).replace(/<div class="grouphead([^"]*)"([^>]*)>([\s\S]*?)<\/div>/g,(m,cls,at,txt)=>{
      if(/id=/.test(at))return m; const t=offLabel(txt);
      if(!t)return m; const id="offsec"+(i++); H.push([id,t]);
      return `<div class="grouphead${cls}" id="${id}"${at}>${txt}</div>` });
    if(H.length<3)return html;
    return `<div class="offnav">${H.map(([id,t])=>`<button class="offjump" data-offjump="${id}">${esc(t)}</button>`).join("")}</div>`+out;
  }catch(e){ return html }
}
function render0(){
  if(MOM&&momView())return;
  if(!MOM&&(opnCard()||opnResume()))return;   /* the opening (98_opening) */
  if(handoff&&S.myTeam){
    el("app").innerHTML=handoffView();
    const b=el("hgo"); if(b)b.onclick=()=>{handoff=false;delete handoffNotes[S.myTeam];render()};
    return;
  }
  if(cardFor){
    el("app").innerHTML=cardView();
    const sh=el("cshare"); if(sh)sh.onclick=async()=>{
      cardMsg="Preparing image\u2026"; render();
      const r=await shareCard(cardFor,S.myTeam);
      cardMsg = r==="shared"?"Shared." : r==="saved"?"Image saved to your downloads."
              : r==="copied"?"Image not supported here \u2014 copied the text instead."
              : "Couldn't share on this device.";
      render();
    };
    const cp=el("ccopy"); if(cp)cp.onclick=async()=>{
      try{await navigator.clipboard.writeText(seasonCardText(cardFor,S.myTeam));cardMsg="Copied."}
      catch(e){cardMsg="Clipboard blocked here."}
      render();
    };
    const bk=el("cback"); if(bk)bk.onclick=()=>{cardFor=null;cardMsg="";render()};
    return;
  }
  /* the season's reel lies over the page while it plays (core 94_reel), and is left alone by a redraw under it */
  if(typeof reelOn==="function"&&reelOn()){ if(!document.getElementById("reelstage")){ el("app").innerHTML=reelHTML(); reelBind() } return }
  /* round 151: signing day. An early return like handoff and the season card, so the
     class gets the screen to itself. It never blocks play: doAdvance closes it. */
  if(typeof signingOn==="function"&&signingOn()&&S.myTeam&&!playerSel){   /* a name on it opens his page (24 December 2026), and Back returns to it */
    el("app").innerHTML=signingHTML(); bindSigning(); return;
  }
  /* college basketball's selection show (87_march.js): the field, a region at a time */
  if(typeof selOn==="function"&&selOn()){
    let h=null; try{ h=selHTML() }catch(e){ S.selErr=String(e&&e.message||e); selClose() }
    if(h){ el("app").innerHTML=h; selBind(); return }
  }
  /* the summer's meetings, one man to a screen. They never block anything: a summer committed over them is a summer they were skipped in. A name opens his page, and Back returns here */
  if(typeof mtOn==="function"&&mtOn()&&!playerSel&&!simSheet){
    let h=null; try{ h=mtHTML() }catch(e){ S.off.meet.done=1; S.off.meet.err=String(e&&e.message||e) }
    if(h){ el("app").innerHTML=h; mtBind(); return }
  }
  /* portal night in the college games (core 92_portalnight): the window, a man at a time. Nothing in a summer that is committed over it is lost: his offers stand */
  if(typeof pntOn==="function"&&S.off&&S.off.pnt&&pntOn()&&!mtOn()&&!playerSel&&!simSheet){
    let h=null; try{ h=pntHTML() }catch(e){ S.off.pntErr=String(e&&e.message||e); delete S.off.pnt; S.pntOff=1 }
    if(h){ el("app").innerHTML=h; pntBind(); return }
  }
  /* deadline day, once you pick up the phone (core 94_deadline): it lies over the page the same way, and a day played over it is a day of calls let go */
  if(typeof dlOn==="function"&&dlOn()&&!playerSel&&!simSheet){
    let h=""; try{ h=dlHTML() }catch(e){ DL_UP=""; DL_MEMO.err=String(e&&e.message||e) }
    if(h){ el("app").innerHTML=h; dlBind(); return }
  }
  /* the All-Star Game's page (98_allstar) */
  if(typeof asOn==="function"&&asOn()){ let h=""; try{ h=asHTML() }catch(e){ AS_PG=0; S.asErr=String(e&&e.message||e) } if(h){ el("app").innerHTML=h; asBind(); return } }
  { const old=document.getElementById("tocall"); if(old&&old.remove)old.remove() }
  if(live&&S.myTeam&&!live.done&&!liveAway){
    // a highlight still playing: the page as it stood before its stretch (round 66)
    const AQ=live.ask&&live.askScore&&live.askScore.n===live.drives.length&&live.askScore.h>=live.eng.h&&live.askScore.a>=live.eng.a?live.askScore:null, Hd=live.hold&&!live.ask?live.hold:AQ /* a call inside a stretch: the score it is asked at */, sv=Hd?[live.drives,live.eng.h,live.eng.a]:null;
    if(Hd){ live.cutD=sv[0][Hd.n]||null; live.drives=sv[0].slice(0,Hd.n); live.eng.h=Hd.h; live.eng.a=Hd.a }
    try{
    el("app").innerHTML=live.ask?liveCallView().replace('<div class="callbox">',(typeof liveWPHTML==="function"?liveWPHTML(true):"")+(opnLive()?opnNote():guideForCall(live.ask.dp))+(typeof filmMemoryHTML==="function"?filmMemoryHTML(live.ask.dp):"")+'<div class="callbox">'):autoNoteIn(liveView()).replace('<div class="actionbar">',(typeof asWatch==="function"&&asWatch()?"":livePlanBarHTML())+'<div class="actionbar">'); if(MOM&&MOM.as)el("app").innerHTML=asTidy(el("app").innerHTML);
      el("app").innerHTML+=liveStatsHTML();
        /* round 153: the conditions, put in just above the score. One site in core covers football, baseball and
           soccer; the indoor games get nothing because wxFor returns null for them. The bindings below run after
           this, so rewriting innerHTML here is safe, which is also why round 152's append above is safe. */
        if(typeof wxLiveHTML==="function"){ const wb=wxLiveHTML();
          if(wb)el("app").innerHTML=el("app").innerHTML.replace('<div class="wscore">',wb+'<div class="wscore">') }
      /* round 152 (Ian, Tier 1 item 3): "These are also natural points to change team and tactics so it should be
         easy to access that page or leave the game and come back." Two things were wrong, both measured. The
         Team and tactics button asked for `sportTacticsView` AND `live.eng.XI`, which is SOCCER and nothing else,
         though every sport has had a tactics page since round 151 and the roster screen's own button allows
         `sportTacticsView || teamPageView`: the live bar kept soccer's old condition. And the whole bar was hidden
         while `live.ask` was set, which is exactly what a break is, so at a break there was no way to the tactics
         page and no way to leave either. Measured on the published build: 9 of 10 cases missing a control, the
         break missing both in all five games. CALL_HOT_SEL has listed #wleave and #wtactics since they were
         written, so a press on them at a call was always meant to count. */
      if(!live.h2h){   /* round 152: at a break too (see below) */ const A=el("app"), bar=`<div class="leavebar" style="display:flex;justify-content:flex-end;margin:4px 0">${!MOM&&(typeof sportTacticsView==="function"||typeof teamPageView==="function")?`<button class="spbtn" id="wtactics" style="margin-right:6px">Team and tactics</button>`:""}<button class="spbtn" id="wleave"${MOM?">"+(MOM.as?"Leave the All-Star Game":"Leave this moment"):` title="The game waits, paused, until you come back">Leave the game for now`}</button></div>`; if(A.insertAdjacentHTML)A.insertAdjacentHTML("afterbegin",bar); else A.innerHTML=bar+A.innerHTML }
      /* round 152: bind them HERE, not only in the no-call branch below. The onPress pass at the foot of this
         function sits inside `else` (line 4636's `}else{`), so once the bar was allowed at a break its buttons
         were drawn and never wired: measured, 10 of 10 presses at a break moved nothing. Same press-then-click
         shape as onPress, so a redraw between a tap's press and its release cannot swallow it. */
      if(!live.h2h){ const PA={};
        [["wleave",()=>leaveLive()],["wtactics",()=>{ leaveLive(); tacticsOpen=true; render() }]].forEach(([id,fn])=>{
          const b=el(id); if(!b)return;
          const go=()=>{ PLAN_ARM=null; fn() };
          b.onpointerdown=e=>{ if(e.button>0)return; PA[id]=Date.now(); go() };
          b.onclick=()=>{ if(Date.now()-(PA[id]||0)>600)go() } }) }
    }finally{ if(sv){ live.drives=sv[0]; live.cutD=null; live.eng.h=sv[1]; live.eng.a=sv[2] } }
    { const d=document.querySelector("details.livestats"); if(d)d.ontoggle=()=>{ liveStatsOpen=d.open } }
    bindGuide();
    if(typeof hlMount==="function")hlMount();
    if(live.ask){ try{ cpLay() }catch(e){ live.cpErr=String(e&&e.stack||e) }   /* a phone: the answers on the first screen (core 97_callphone) */
      // a call ignores taps for 0.7 s after it appears: at Very fast the 25' call came up under a tap meant for the
      // game, took it as an answer, and graded a call the player never made (Grokbot, soccer: five matches)
      /* and the 0.7 s runs from when it was on the screen, not from when it was worked out: a slow machine can take two seconds to draw it, and a tap made in them was meant for what was there before
         (Muse, 27 December 2026: a call recorded that was not the one made) */
      const Q=live.ask; if(!Q.seen&&weighCan()&&!document.hidden){ Q.seen=1; Q.wait=1; const on=()=>{ if(Q.wait){ Q.wait=0; Q.at=Date.now() } }; requestAnimationFrame(()=>setTimeout(on,0)); setTimeout(on,4000) }
      document.querySelectorAll("[data-call]").forEach(b=>b.onclick=ev=>{ if(live&&live.ask&&(live.ask.wait||tapAt(ev)-(live.ask.at||0)<700))return;
        if(callNeedsSecond(b,ev))return;   // it landed where a control was: a second tap, not a graded call
        answerLive(b.dataset.call) });
      // on a phone the answers can sit below the evidence: a pinned button says how many and jumps to them,
      // and goes once they're on screen (Grokbot: decision buttons below the fold at 390px)
      const co=document.querySelector(".callopts");
      if(co&&typeof IntersectionObserver!=="undefined"&&!(document.querySelector(".callph")&&co.getBoundingClientRect().bottom+window.scrollY<=window.innerHeight)){ const n=+(co.dataset&&co.dataset.n)||co.querySelectorAll("[data-call]").length;
        const j=document.createElement("button"); j.id="tocall"; j.className="tocall"; j.textContent=`Your ${n} options \u2193`;
        j.onclick=()=>co.scrollIntoView({behavior:"smooth",block:"center"}); document.body.appendChild(j);
        const io=new IntersectionObserver(es=>{ es.forEach(e=>{ j.style.display=e.isIntersecting?"none":"" }) },{threshold:0.2}); io.observe(co); }
    }else{
      // the game redraws several times a second at Very fast, so a tap's press and release can land on two
      // different buttons and the click never fires: these act on the press (Grokbot: Normal didn't switch it off)
      // the press redraws the screen, so the click that follows lands on a new button: the time of the press is kept
      // by the button's name, not on the button, or a tap pauses and the click unpauses (round 61: pause did nothing on a phone)
      const onPress=(b,fn)=>{ if(!b)return; const k=b.id||("sp"+(b.dataset.speed||""));
        const go=()=>{ if(!b.dataset.midplan&&!b.dataset.midsub&&!b.dataset.midact)PLAN_ARM=null; fn() };
        b.onpointerdown=e=>{ if(e.button>0)return; PRESS_AT[k]=Date.now(); go() }; b.onclick=()=>{ if(Date.now()-(PRESS_AT[k]||0)>600)go() } };
      if(el("wleave"))onPress(el("wleave"),()=>leaveLive());

      if(el("wtactics"))onPress(el("wtactics"),()=>{ leaveLive(); tacticsOpen=true; render() });
      onPress(el("wpause"),()=>{live.paused=!live.paused;S.watchStep=live.paused;save();
        if(live.paused){ if(live.timer){clearTimeout(live.timer);live.timer=null} if(live.pb&&live.pb.frozen==null)live.pb.frozen=mNow()-live.pb.at; live.hlStop=true; render() }else liveTick()});   // pausing stops on the play shown; it used to play one more first
      onPress(el("wstep"),()=>{live.paused=true;S.watchStep=true;liveTick()});
      onPress(el("wskip"),()=>typeof asWatch==="function"&&asWatch()?asSkip():skipLive()); { const k=el("wskip"); if(k&&typeof HTMLElement!=="undefined"&&k instanceof HTMLElement)k.title="Plays on at once and stops at your next call" }   /* its key is gone (24 December 2026) */
      document.querySelectorAll("[data-midplan]").forEach(x=>onPress(x,()=>pressPlanMidGame(x.dataset.midplan)));
      document.querySelectorAll("[data-midsub]").forEach(x=>onPress(x,()=>pressSubMidGame(x.dataset.midsub)));
      document.querySelectorAll("[data-midact]").forEach(x=>onPress(x,()=>pressActMidGame(x.dataset.midact)));
      document.querySelectorAll("[data-pbp]").forEach(x=>onPress(x,()=>{ S.pbpOpen=!S.pbpOpen; save(); render() }));
      document.querySelectorAll("[data-lsall]").forEach(x=>onPress(x,()=>{ S.lsAll=!S.lsAll; save(); render() }));
      document.querySelectorAll("[data-hlm]").forEach(x=>onPress(x,()=>{ PLAN_ARM=null; S.highlights=x.dataset.hlm; save(); render(); if(typeof hlMount==="function")hlMount() }));
      document.querySelectorAll("[data-shw]").forEach(x=>onPress(x,()=>{ shwSet(x.dataset.shw); if(x.dataset.shw==="off")m3ShAll(); render() }));
      document.querySelectorAll("[data-speed]").forEach(x=>onPress(x,()=>{
        S.watchSpeed=x.dataset.speed;pbRescale();save();render()}));
    }
    return;
  }
  if(watch&&S.myTeam){
    // round 78: the box score under a rewatch too (Ian: "When I click rewatch I cannot see the box score"); it opens
    // by itself once the rewatch reaches the end
    const wbox=typeof boxHTML==="function"?boxHTML(watch.g,watch.i>=watch.script.length,watch.step):"";
    // round 81: how much of it to watch, as on the live screen (Highlights, Every chance: every moment the game had)
    const depth=typeof hlCan==="function"&&hlCan()&&watch.i<watch.script.length?`<div class="liveplan" style="max-width:760px;margin:8px auto 0;padding:0 16px"><div class="fnote" style="margin:6px 0 4px">Watch</div>
      <div class="wspeed">${[["goals",hlGoalsLabel()],["key","Key moments"],["all",hlAllLabel()],["off","Text only"]].map(([v,l])=>`<button class="spbtn" data-whl="${v}" aria-pressed="${hlMode()===v}">${l}</button>`).join("")}</div></div>`:"";
    // round 110 (Ian: "Once watching a replay of another game it is not easy to just exit out"): Exit, always there (and Esc)
    const wexit=`<button class="wexit" id="wexit" aria-label="Exit the replay">&times; Exit replay</button>`;
    el("app").innerHTML=wexit+watchView()+depth+(wbox?`<div class="wbox" style="max-width:760px;margin:10px auto 120px;padding:0 16px">${wbox}</div>`:"");
    if(typeof hlMount==="function")hlMount();
    document.querySelectorAll("[data-whl]").forEach(x=>x.onclick=()=>{ S.highlights=x.dataset.whl; if(watch)watch.hlm=null; save(); if(typeof hlSkip==="function"&&HL.cur)hlSkip(); watch.hl=undefined; watch.hlWait=false; tickWatch() });
    const b=el("wdone"); if(b)b.onclick=()=>stopWatch(false);
    const wx=el("wexit"); if(wx)wx.onclick=()=>stopWatch(false);
    const pz=el("wpause"); if(pz)pz.onclick=()=>togglePause();
    const st=el("wstep"); if(st)st.onclick=()=>{watch.paused=true;S.watchStep=true;stepWatch()};
    const bk=el("wrew"); if(bk)bk.onclick=()=>backWatch();
    /* round 164: `input` must NOT seek. seekWatch renders, render replaces app.innerHTML, and that destroys the very
       slider the finger is holding: measured with a real ten-step drag, which ended on index 1 of 20 instead of 14.
       So dragging only writes the readout, which is a textContent change and leaves the DOM alone, and the seek
       happens on `change`, when the finger comes off. */
    const sb=el("wscrub");
    if(sb){ sb.oninput=e=>{ const n=Math.round(+e.target.value||0), r=watch&&watch.script?watch.script[n]:null, lab=el("wat");
              if(lab)lab.textContent=watchAtLabel(r,n) };
            sb.onchange=e=>seekWatch(e.target.value) }
    const sk=el("wskip"); if(sk)sk.onclick=()=>stopWatch(true);
    document.querySelectorAll("[data-speed]").forEach(x=>x.onclick=()=>{
      S.watchSpeed=x.dataset.speed; save(); tickWatch();});
    return;
  }
  if(S.title){
    if(!S._slots){allSlots().then(v=>{S._slots=v;render()});
      el("app").innerHTML=`<div class="titlewrap">${LOGO}
        <div class="kicker wm-league">Crunch Time Coach</div><h1 class="wordmark${SPORT.word.length>8?" wm-long":""}"><span class="wm-b">${esc(LEAGUE.text.eyebrow||"")}</span><br><span class="wm-a">${esc(SPORT.word)}</span></h1></div>`;return}
    renderTitle();return}
  if(!S.myTeam&&S.setup&&!S.setup.ready){renderSetup();return}
  if(!S.myTeam){renderStart();return}
  if(S.help){
    el("app").innerHTML=`<div class="stick"><div class="topbar">
      <div class="tb-left"><span class="tb-yr">${SEA.year}</span>
      <span class="tb-team${S.myTeam.length>13?" tb-long tb-xl":S.myTeam.length>9?" tb-long":""}" style="color:${teamInk(S.myTeam)}">${esc(S.myTeam)}</span></div>
      </div></div>${helpPanel()}`;
    const c=el("hclose"); if(c)c.onclick=()=>{S.help=false;render()};
    document.querySelectorAll("[data-watch]").forEach(b=>b.onclick=()=>{
      S.watchMode=b.dataset.watch; save(); render();});
    document.querySelectorAll("[data-advice]").forEach(b=>b.onclick=()=>{ S.advice=b.dataset.advice; save(); render() });
    document.querySelectorAll("[data-staffreal]").forEach(b=>b.onclick=()=>{ S.staffReal=b.dataset.staffreal==="real"; save(); render() });
    const bk=el("backupbtn"); if(bk)bk.onclick=()=>{ save(); downloadBackup() };
    const rf2=el("restorefile2"); if(rf2)rf2.onchange=async()=>{ const f=rf2.files&&rf2.files[0]; if(!f)return;
      if(!confirm("Replace the career you're playing with this backup?"))return;
      await restoreBackup(f,slot) };
    document.querySelectorAll("[data-speed]").forEach(b=>b.onclick=()=>{
      S.watchSpeed=b.dataset.speed; save(); render();});
    document.querySelectorAll("[data-guide]").forEach(b=>b.onclick=()=>{ S.guide=b.dataset.guide==="true"; if(S.guide){ Object.keys(S.seen||{}).forEach(k=>{ if(k.indexOf("g_")===0)delete S.seen[k] }); GUIDE_SEEN={}; guideMark(null,false) } save(); render() });
    document.querySelectorAll("[data-hl]").forEach(b=>b.onclick=()=>{ if(!S)return; S.highlights=b.dataset.hl; save(); render() });
    document.querySelectorAll("[data-m3pref]").forEach(b=>b.onclick=()=>{ hlViewKeep(()=>m3SetPref(b.dataset.m3pref)); render() });
    document.querySelectorAll("[data-livewp]").forEach(b=>b.onclick=()=>{ if(!S)return; S.liveWP=b.dataset.livewp==="true"; save(); render() });
    document.querySelectorAll("[data-voice]").forEach(b=>b.onclick=()=>{ S.caller=b.dataset.voice==="true"; if(S.caller&&!soundOn())S.sound=true; if(!S.caller&&typeof voxHush==="function")voxHush(); save(); render() });
    document.querySelectorAll("[data-music]").forEach(b=>b.onclick=()=>{ S.music=b.dataset.music==="true"; if(S.music&&!soundOn())S.sound=true; save(); if(musicOn())musicStart(); else musicStop(); render() });
    document.querySelectorAll("[data-sound]").forEach(b=>b.onclick=()=>{
      S.sound=b.dataset.sound==="true"; save(); if(soundOn())sfx("tap"); render();});
    return;
  }
  if(S.retired){
    const C=S.career;
    el("app").innerHTML=`<header class="mast">
      <div class="kicker">Career complete</div>
      <h1>${esc(C.name)}</h1>
      <p>${careerRec(C)} across ${C.stops.length} ${ORG_WORD}${C.stops.length===1?"":"s"},
      ${C.titles} national title${C.titles===1?"":"s"}, ${C.confs} conference title${C.confs===1?"":"s"}.
      ${C.fired?`Fired ${C.fired} time${C.fired===1?"":"s"} along the way.`:"Never fired."}</p></header>
      <div class="grouphead">Coaching stops</div>
      ${C.stops.map(s=>`<div class="stop" style="padding:10px 16px">
        <span class="dot" style="background:${teamColor(s.team)}"></span>
        <span class="stopteam">${esc(s.team)}</span>
        <span class="stopyr">${s.from}\u2013${s.to||s.from}</span>
        <span class="stoprec">${careerRec(s,s.team,s.from,s.to||s.from)}</span></div>`).join("")}
      ${hofYou(1)}${hofShelf()}${hofTree()}
      <div class="actionbar"><button class="advance gold" id="reset2">New career</button></div>`;
    const r=el("reset2"); if(r)r.onclick=async()=>{
      try{await store.delete(KEYFOR(slot))}catch(e){} await bumpRev(slot); saveRev=null;
      S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0};
      U=null;SEA=null;renderStart();};
    return;
  }
  const rk=SEA.poll.rankMap(), my=S.myTeam;
  const done=SEA.phase==="done";
  const inOff=!!S.off;
  wide=isWide();
  try{document.body.classList.toggle("offseason",!!S.off)}catch(e){}
  el("app").innerHTML=`
    <div class="stick">
      <div class="topbar">
        <div class="tb-left"><span class="tb-yr">${SEA.year}</span>
          <span class="tb-team${my.length>13?" tb-long tb-xl":my.length>9?" tb-long":""}" style="color:${teamInk(my)}">${GO("team",esc(my))}</span></div>
        <div class="tb-right">${GO("record",recFmt(my,liveRec(my)))}
          ${reveal==="half"?"":(LEAGUE.position||LEAGUE.rankAll||rk[my]<=RANK_TOP?`<span class="tb-rk">${GO("rank",standTag(my,rk))}</span>`:"")}
          <button class="reset ${soundOn()?'':'off'}" id="snd" title="Sound ${soundOn()?'on':'off'}">&#9834;</button><button class="reset ${musicOn()?'':'off'}" id="mus" title="Music ${musicOn()?'on':'off'}">&#9835;</button>
          <button class="reset" id="ttl" title="Title screen">&#9632;</button>
          <button class="reset" id="hlp" title="How it works">?</button>
          <button class="reset" id="rst" title="Start over">&#8635;</button></div>
      </div>${quitAsk?quitPrompt():dropAsk?dropPrompt():""}
      ${inOff?"":`<div class="tabs">${TABS.map(([k,l])=>
        `<button class="tab" data-v="${k}" aria-selected="${view===k}">${l}</button>`).join("")}</div>`}
    </div>
    <div class="cols">
    ${wide&&!inOff?`<aside id="side">${teamPanel()}
      <div class="sidebtn"><button class="advance ${done?'gold':''}" id="adv2">${
        advLabel()}${advPlanTag()}</button>${simGameButton("simone2")}${simTargets().length>1?`<button class="skip" id="skip2">Sim ahead&hellip;</button>`:""}
      </div></aside>`:""}
    <main id="view">${liveAwayBar()}${staleTabHTML()}${!inOff&&typeof dlCard==="function"?dlCard():""}${typeof hofCard==="function"?hofCard():""}${typeof reelCard==="function"&&!playerSel?reelCard():""}${(checkAchievements(),achToastHTML())}${inOff?(playerSel?playerView():backupNagHTML()+guideNote("offseason",GUIDE_OFF)+(hcBrief()?hcBriefHTML():hcBackHTML()+mtRecapHTML()+offNav((typeof attrTrainHTML==="function"?attrTrainHTML():"")+LEAGUE.ui.offseasonScreen()))):
      (flash&&flash.type==="offseason"?LEAGUE.ui.offseasonBanner():
       flash&&flash.type==="digest"?digestBlock():"")+
      /* round 137: a name is a link on the offseason screens too, so the player's page has to win there as well.
         Back (data-plback) clears playerSel and the offseason screen comes straight back. */
      (tacticsOpen?(typeof sportTacticsView==="function"?sportTacticsView():teamPageView()):gameSel?gamePageView():archSel?archSeasonView():playerSel?playerView():view==="team"?(teamTab==="overview"&&SEA.phase==="week"&&!(S.history&&S.history.length)&&!(SEA.rec[S.myTeam]||[]).some(x=>x>0)?guideNote("welcome",guideWelcome()):"")+myTeamView():view==="scores"?guideNote("scores",GUIDE_TABS.scores)+scoresView():
       view==="poll"?LEAGUE.ui.rankingView():view==="stand"?guideNote("stand",GUIDE_TABS.stand)+standingsView():guideNote("dyn",GUIDE_TABS.dyn)+dynastyView())}</main>
    </div>
    <div class="actionbar${wide&&!inOff?" hideWide":""}">
      ${simTargets().length>1&&!(live&&!live.done)?`<button class="skip" id="skip">Sim ahead&hellip;</button>`:""}
      ${(()=>{ if(inOff||done||(S.watchMode||"all")==="never"||prefersReduced()||(live&&!live.done))return "";
        const ug=SEA.phase==="week"?SEA.nextGame(S.myTeam):SEA.postMatchup(S.myTeam);
        return ug?`<button class="skip" id="simone">Sim game</button>`:""})()}
      <button class="advance ${done||inOff?'gold':''}" id="adv" ${
        inOff&&!(S.off.dn&&dnOn())&&!mtOn()&&((S.off.act.userOpen&&S.off.move===null)||LEAGUE.ui.offseasonBlock()!==null)?'disabled':''}>${
        inOff&&S.off.dn&&dnOn()?"Back to the offseason":inOff&&mtOn()?"Back to your choice":inOff&&pntOn()?"Back to portal night":inOff&&pntWanted()?"Open the transfer window":inOff?(S.off.act.userOpen&&S.off.move===null?"Pick your next job above"
              :LEAGUE.ui.offseasonBlock()!==null?LEAGUE.ui.offseasonBlock():
              S.off.move==="retire"?"Retire"
              :S.off.move&&S.off.move!==S.myTeam?"Take the "+S.off.move+" job"
              :"Begin "+(SEA.year+1)+" season"):advLabel()+advPlanTag()}</button>
    </div>`;
  document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{view=t.dataset.v;flash=null;playerSel=null;gameSel=null;archSel=null;tacticsOpen=false;render()});
  // round 69: players' pages, the leaders
  document.querySelectorAll("[data-player]").forEach(x=>x.onclick=e=>{ e.stopPropagation(); const k=x.dataset.player.split("|"); openPlayer(k[0],k.slice(1).join("|")) });
  document.querySelectorAll("[data-offjump]").forEach(x=>x.onclick=()=>{ const t=document.getElementById(x.dataset.offjump);
    if(t&&t.scrollIntoView)t.scrollIntoView({block:"start",behavior:"auto"}) });   /* round 137: the offseason's jump bar */
  document.querySelectorAll("[data-plback]").forEach(x=>x.onclick=()=>{ const F=playerSel&&playerSel.from||{}; playerSel=null; if(F.g)gameSel=F.g; if(F.a!=null)archSel=F.a; if(F.tac)tacticsOpen=true; render(); backTo(F.y) });
  document.querySelectorAll("[data-gamepage]").forEach(x=>x.onclick=(ev)=>{ ev.stopPropagation(); const [w,h,a,c,ser,no]=x.dataset.gamepage.split("|"); gameSel={from:gameSel&&gameSel.pre?gameSel:null,y0:pageY(),w:+w,home:h,away:a,cup:c==="1",series:ser==null?null:ser,no:no==null?null:+no,
          /* round 172: an archived game carries its season in its own attribute, not in the key, because the key is
             parsed by position and its series and gameNo fields are optional. A link without it means this season. */
          y:(x.dataset.gpyear!==undefined&&x.dataset.gpyear!=="")?+x.dataset.gpyear:null}; window.scrollTo({top:0}); render() });
  document.querySelectorAll("article[data-gamepage]").forEach(x=>x.onkeydown=(ev)=>{ if(ev.target===x&&(ev.key==="Enter"||ev.key===" ")){ ev.preventDefault(); x.onclick(ev) } });   // round 136: the card is the button
  document.querySelectorAll("[data-gameback]").forEach(x=>x.onclick=gpvBack);
  document.querySelectorAll("[data-preview]").forEach(x=>{ x.onclick=ev=>{ if(ev&&ev.stopPropagation)ev.stopPropagation(); gpvOpen(x.dataset.preview) };
    if(x.tagName==="ARTICLE")x.onkeydown=ev=>{ if(ev.target===x&&(ev.key==="Enter"||ev.key===" ")){ ev.preventDefault(); gpvOpen(x.dataset.preview) } } });
  /* round 172: a past season's games, and back out of them. Leaving a game page while archSel is still set returns
     to the archived season rather than nowhere, which is what stops the dead BACK Grokbot tests for. */
  document.querySelectorAll("[data-archyear]").forEach(x=>x.onclick=(ev)=>{ ev.stopPropagation();
    archY=pageY(); archSel=+x.dataset.archyear; gameSel=null; playerSel=null; try{ window.scrollTo({top:0}) }catch(e){} render() });
  document.querySelectorAll("[data-archback]").forEach(x=>x.onclick=()=>{ archSel=null; render(); backTo(archY) });
  document.querySelectorAll("[data-gpwatch]").forEach(x=>x.onclick=()=>{ const G=gamePageGame(); if(!G)return; const g=G.g.drives?G.g:replayGame(G.g,G.w); if(!g)return; gameSel=null; startWatch(g); if(watch){ watch.step=G.w; if(!G.g.drives){ watch.other=true; watch.hlm=["goals","key","all"].indexOf(S.highlights)>=0?S.highlights:"key" } } });   /* round 136: another club's game opens on the big moments unless you watch highlights another way. Round 139: the clamp now sits inside the another-club test, as it already did on Scores and in the digest (the handler above), because its allow-list omits "full" and "off" and so a player set to Full who pressed Watch on HIS OWN game got the key moments: S.highlights stayed "full" and hlMode() returned "key", which is why a headless state probe called it unchanged. Round 137's own rule: your own game is untouched, you chose its level (test/hl-setting.js) */
  document.querySelectorAll("[data-sttab]").forEach(x=>x.onclick=()=>{ standTab=x.dataset.sttab; render() });
  document.querySelectorAll("[data-ssort]").forEach(x=>x.onclick=()=>{ const k=x.dataset.ssort; standSort=k==="pos"?null:standSort&&standSort.k===k?{k:k,dir:-standSort.dir}:{k:k,dir:1}; render() });
  document.querySelectorAll("[data-lead]").forEach(x=>x.onclick=()=>{ leadCat=+x.dataset.lead; render() });
  document.querySelectorAll(".subtab").forEach(b=>b.onclick=()=>{
    if(b.dataset.d){dynTab=b.dataset.d; dynTeam=null; dynCoach=null; coachFrom=null; HOFV={m:null,vote:0,fresh:0}}
    else if(b.dataset.grp){grpTab=b.dataset.grp}
    else if(b.dataset.m){teamTab=b.dataset.m}
    else if(b.dataset.sttab){standTab=b.dataset.sttab}   // round 69
    else if(b.dataset.lead!=null){leadCat=+b.dataset.lead}
    else LEAGUE.ui.subtab(b);
    render()});
  document.querySelectorAll(".tpick").forEach(b=>b.onclick=()=>{dynTeam=b.dataset.t;render()});
  document.querySelectorAll("[data-rsort]").forEach(b=>{ const go=()=>{ const g=b.dataset.rsort, c=+b.dataset.rcol;
      rosterSort=rosterSort.g===g&&rosterSort.c===c?{g:g,c:c,dir:-rosterSort.dir}:{g:g,c:c,dir:-1}; render() };
    b.onclick=go; b.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); e.stopPropagation(); go() } } });
  // "See the draw": the cup page (soccer), from wherever it's offered
  document.querySelectorAll("[data-cupview]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation();
    /* round 146: a competition can send this button somewhere other than the scores view's cup group. Europe's
       own screen is round 145's extraTab, which lives on the STANDINGS view keyed by standTab, NOT the `et`
       group tab: passing "euro" as `et` returned true and silently drew the default league table, which is
       exactly what reading the markup instead of pressing the button failed to notice. */
    const cv=b.dataset.cupview;
    if(cv&&cv.indexOf("stand:")===0){ view="stand"; standTab=cv.slice(6) }
    else { view="poll"; LEAGUE.ui.subtab({dataset:{et:"CUP"}}) }
    flash=null; paneToResult(); window.scrollTo({top:0}); render() });
  const db=el("dback"); if(db)db.onclick=()=>{dynTeam=null;render()};
  document.querySelectorAll("[data-go]").forEach(b=>{ b.onclick=e=>{ e.stopPropagation(); goTo(b.dataset.go) }; b.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); e.stopPropagation(); goTo(b.dataset.go) } } });
  document.querySelectorAll("[data-coach]").forEach(b=>b.onclick=()=>{
    /* from a club's page this set the coach behind a page that kept the screen, so the tap did nothing (31 December 2026) */ coachFrom=dynTab==="teams"&&dynTeam?dynTeam:null; view="dyn"; dynTab="coaches"; dynCoach=b.dataset.coach; save(); render(); window.scrollTo({top:0});});
  const cb=el("cback"); if(cb)cb.onclick=()=>{ dynCoach=null; if(coachFrom){ const t=coachFrom; coachFrom=null; openTeam(t); return } render() };
  const scf=el("stconf"); if(scf)scf.onchange=()=>{stConf=scf.value||null; render()};
  const sg=el("stalego"); if(sg)sg.onclick=()=>{ try{location.reload()}catch(e){} };
  const sfb=el("savefailbk"); if(sfb)sfb.onclick=()=>downloadBackup();
  const obk=el("offbk"); if(obk)obk.onclick=()=>{ save(); downloadBackup(); S.backedUp=SEA.year; save(); render() };
  const obn=el("offbkno"); if(obn)obn.onclick=()=>{ S.backedUp=SEA.year; save(); render() };
  const cf=el("cfind"); if(cf)cf.oninput=()=>{coachQ=cf.value;
    const p=cf.selectionStart; render();
    const n=el("cfind"); if(n){n.focus();n.setSelectionRange(p,p)}};
  const lp=el("lgpost"); if(lp)lp.onclick=()=>{postSeason()};
  const ll=el("lgload"); if(ll)ll.onclick=()=>{leagueMsg="";loadLeague()};
  /* round 137: the public-post panel. The field keeps what is typed without a redraw, so the caret stays put and,
     more to the point, the Post button is not rebuilt underneath a click: leaving the field to press it would fire
     onchange first, and a render() there can replace the button mid-click. The real-name word is drawn from the
     name the panel opened with, which is the career's own and the one worth warning about. */
  const lnm=el("lgnm"); if(lnm)lnm.oninput=()=>{ lgNameDraft=lnm.value };
  const ldo=el("lgdo"); if(ldo)ldo.onclick=()=>{ const i=el("lgnm"); if(i)lgNameDraft=i.value; postSeason(true) };
  const lcx=el("lgcancel"); if(lcx)lcx.onclick=()=>{ lgConfirm=false; lgNameDraft=null; leagueMsg=""; render() };
  const lwd=el("lgwd"); if(lwd)lwd.onclick=()=>{ withdrawSeason() };
  const df=el("dfind"); if(df)df.oninput=()=>{dynQ=df.value;
    const p=df.selectionStart; render();
    const n=el("dfind"); if(n){n.focus();n.setSelectionRange(p,p)}};
  document.querySelectorAll(".planbtn").forEach(b=>b.onclick=()=>{plan=b.dataset.plan; if(!isHotSeat()){S.planNow=plan; S.planStep=SEA?SEA.step:null; save()} const y=typeof window!=="undefined"&&window.scrollY||0, sd=el("side"), sy=sd?sd.scrollTop:0, t0=b.getBoundingClientRect().top; render(); if(y&&typeof window.scrollTo==="function")window.scrollTo(0,y); const sd2=el("side"); if(sd2&&sy)sd2.scrollTop=sy;
    // and the button you pressed stays under your finger, whatever changed above it (the plan's note is a line longer or shorter)
    const nb=document.querySelector(`.planbtn[data-plan="${plan}"]`); if(nb){ const dy=nb.getBoundingClientRect().top-t0; if(Math.abs(dy)>1){ if(sd2&&sd2.contains(nb)&&sd2.scrollHeight>sd2.clientHeight)sd2.scrollTop+=dy; else if(typeof window.scrollBy==="function")window.scrollBy(0,dy) } } });   // round 94: stay where you were (Grokbot: the page went back to the top after every plan click); round 100: the desktop's side column scrolls on its own, and it went back to the top too
  // (the bottom bar's Sim ahead button is bound with skip2, above)
  // it asks, and says where the career is saved, or that it isn't (storage blocked: leaving loses it)
  const tb2=el("ttl"); if(tb2)tb2.onclick=async()=>{await save();dropAsk=false;quitAsk=true;render()};
  const sn=el("snd"); if(sn)sn.onclick=()=>{S.sound=!soundOn(); save(); if(soundOn()){sfx("tap"); if(musicOn())musicStart()} else musicStop(); render()};
  const mu=el("mus"); if(mu)mu.onclick=()=>{S.music=!musicOn(); if(S.music&&!soundOn())S.sound=true; save(); if(musicOn())musicStart(); else musicStop(); render()};
  celebrateIfDue();
  const qg=el("quitgo"); if(qg)qg.onclick=async()=>{quitAsk=false;S.title=true;S._slots=await allSlots();render()};
  const qn=el("quitno"); if(qn)qn.onclick=()=>{quitAsk=false;render()};
  const hb=el("hlp"); if(hb)hb.onclick=()=>{S.help=true;render();try{window.scrollTo(0,0)}catch(e){}};   // the glossary opened at the old scroll position (Grokbot)
  const rb=el("rst"); if(rb)rb.onclick=()=>{ quitAsk=false; dropAsk=true; render(); const k=el("dropno"); if(k&&k.focus)k.focus() };
  const dn=el("dropno"); if(dn)dn.onclick=()=>{ dropAsk=false; render() };
  const dg=el("dropgo"); if(dg)dg.onclick=async()=>{ if(!dropAsk)return; dropAsk=false;
    { await save(); await keepCopy(slot);
      try{await store.delete(KEYFOR(slot))}catch(e){} await bumpRev(slot); saveRev=null;
      // back to the title screen, where the empty slot starts a career properly
      // (it went straight to the team picker with no setup, and picking a team
      // threw: every game needed a reload; Muse saw it in hockey)
      S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,title:true};
      U=null;SEA=null;flash=null;live=null;S._slots=await allSlots();render();}};
  const advance=()=>{
    if(S.off&&S.off.dn&&dnOn()){S.off.dn=false;save();render();window.scrollTo({top:0});return}
    if(S.off&&typeof mtOn==="function"&&mtOn()){playerSel=null;render();window.scrollTo({top:0});return}
    if(S.off&&typeof pntOn==="function"&&pntOn()){playerSel=null;render();window.scrollTo({top:0});return}
    if(S.off&&typeof pntWanted==="function"&&pntWanted()){pntOpen();save();render();window.scrollTo({top:0});return}
    if(S.off){commitOffseason();window.scrollTo({top:0});return}
    if(SEA.phase!=="week"&&view==="team"&&!wide)view="scores";
    doAdvance();
    if(!wide)window.scrollTo({top:0,behavior:"auto"});
  };
  const a2=el("adv2"); if(a2)a2.onclick=e=>{ if(Date.now()-(liveEndedAt||0)<1200||strayTap(e))return; planConfirm((e&&e.currentTarget)||el("adv2"),advance) };   // round 100: the side column's Play waits too
  ["skip","skip2"].forEach(id=>{ const b=el(id); if(b)b.onclick=e=>{ if(strayTap(e))return; if(liveAway&&live&&!live.done){ backToLive(); return } simSheet=true;render()} });
  if(simSheet){
    el("app").insertAdjacentHTML&&el("app").insertAdjacentHTML("beforeend",simSheetHTML());
    const c=el("simclose"); if(c)c.onclick=()=>{simSheet=false;render()};
    document.querySelectorAll("[data-simto]").forEach(b=>b.onclick=()=>{simRun(+b.dataset.simto); window.scrollTo({top:0,behavior:"auto"})});
    document.querySelectorAll("[data-simstop]").forEach(b=>b.onchange=()=>{simStops()[b.dataset.simstop]=b.checked; save()});
  }
  // a tap that was meant for the game screen's controls lands here when the game ends under the finger:
  // the bar's buttons wait a moment after a game (Grokbot: one tap simmed a week on a phone)
  const settling=()=>Date.now()-(liveEndedAt||0)<1200;   // round 100: 1.2s (Grokbot, baseball: one Skip after a ninth-inning call ended the game and simmed the next; its result card never showed)
  ["simone","simone2"].forEach(id=>{ if(el(id))el(id).onclick=e=>{ if(settling()||strayTap(e))return; if(liveAway&&live&&!live.done){ backToLive(); return }
    planConfirm((e&&e.currentTarget)||el(id),()=>{ if(SEA.phase!=="week"&&view==="team")view="scores";
    simAdvance(); window.scrollTo({top:0,behavior:"auto"}) });
  }});
  if(false)el("simone").onclick=()=>{
    if(SEA.phase!=="week"&&view==="team")view="scores";
    simAdvance(); window.scrollTo({top:0,behavior:"auto"});
  };
  el("adv").onclick=e=>{ if(settling()||strayTap(e)||S.off&&mtStray(e))return;
    if(liveAway&&live&&!live.done){ backToLive(); return }
    if(S.off&&S.off.dn&&dnOn()){S.off.dn=false;save();render();window.scrollTo({top:0});return}
    if(S.off&&typeof mtOn==="function"&&mtOn()){playerSel=null;render();window.scrollTo({top:0});return}
    if(S.off&&typeof pntOn==="function"&&pntOn()){playerSel=null;render();window.scrollTo({top:0});return}
    if(S.off&&typeof pntWanted==="function"&&pntWanted()){pntOpen();save();render();window.scrollTo({top:0});return}
    if(S.off){commitOffseason();window.scrollTo({top:0});return}
    planConfirm((e&&e.currentTarget)||el("adv"),()=>{ if(SEA.phase!=="week"&&view==="team")view="scores";
    doAdvance();
    window.scrollTo({top:0,behavior:"auto"}) });
  };
  document.querySelectorAll("[data-team]").forEach(b=>b.onclick=(ev)=>{
    ev.stopPropagation(); openTeam(b.dataset.team);});
  if(typeof bindLines==="function")bindLines();
  if(typeof sportBind==="function")sportBind();   // soccer: the team sheet
  document.querySelectorAll("[data-mark]").forEach(b=>b.onclick=()=>{
    S.seen=S.seen||{}; S.seen[b.dataset.mark]=1; save(); render();});
  bindGuide();
  document.querySelectorAll("[data-fire]").forEach(b=>b.onclick=()=>
    tapTwice(b,"Tap again to confirm",()=>fireCoord(b.dataset.fire)));
  // round 107: keeping a coach is a choice too (Instinct: no explicit keep action, so not replacing him read as skipping it)
  document.querySelectorAll("[data-keepstaff]").forEach(b=>b.onclick=()=>{ const sd=b.dataset.keepstaff, st=sd==="oc"?SEA.oc:SEA.dc, c=st&&st[S.myTeam]; if(!c)return;
    S.keepStaff=S.keepStaff||{}; S.keepStaff[SEA.year+":"+sd+":"+c.n]=true; save(); render() });
  document.querySelectorAll("[data-card]").forEach(b=>b.onclick=()=>{
    const h=S.history[+b.dataset.card]; if(h){cardFor=h;cardMsg="";render()}});
  document.querySelectorAll("[data-coord]").forEach(b=>b.onclick=()=>{
    S.off.picks[b.dataset.coord]=+b.dataset.ci; save(); render();});
  LEAGUE.ui.bindOffseason(); if(S.off)hcBind();
  document.querySelectorAll("[data-staffplan]").forEach(b=>b.onclick=()=>{ if(S.off&&typeof staffPlanReset==="function"){staffPlanReset(); save(); render()} });
  document.querySelectorAll("[data-wk]").forEach(b=>b.onclick=()=>{ const v=+b.dataset.wk;
    scoreWk=(v===SEA.weeks.length-1)?null:v; if(view!=="scores")view="scores"; render() });
  const rw=document.querySelector("[data-rewatch]");
  if(rw)rw.onclick=()=>{const g=heroGame(), st=flash&&flash.step; if(g){ startWatch(g); if(watch)watch.step=st }};
  if(typeof bindTrades==="function")bindTrades();
  if(typeof dlBind==="function")dlBind();
  if(typeof reelButtons==="function")reelButtons();
  document.querySelectorAll("[data-role]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation(); const i=+b.dataset.role;
    if(ROLE_SEL===null){ ROLE_SEL=i; render() } else if(ROLE_SEL===i){ ROLE_SEL=null; render() } else { const a=ROLE_SEL; ROLE_SEL=null; swapRoles(a,i) } });
  document.querySelectorAll("[data-pc]").forEach(b=>b.onclick=()=>pcSay(b.dataset.pc)); document.querySelectorAll("[data-press]").forEach(b=>b.onclick=prTap);
  document.querySelectorAll("[data-talk]").forEach(b=>b.onclick=()=>{ if(typeof answerTalk==="function")answerTalk(b.dataset.talk) });   // round 111
  if(el("wback"))el("wback").onclick=()=>backToLive();
  document.querySelectorAll("[data-tactics]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation(); tacticsOpen=true; gameSel=null; playerSel=null; render(); try{ window.scrollTo(0,0) }catch(e){} });
  if(tacticsOpen&&typeof sportTacticsBind==="function")sportTacticsBind(); else if(tacticsOpen&&typeof teamPageBind==="function")teamPageBind();
  document.querySelectorAll("[data-newsx]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation(); S.newsHide=S.newsHide||{}; S.newsHide[b.dataset.newsx]=b.dataset.newssig; save(); render() });   // round 120: squad news dismissed
  /* round 172: open or close a slot's list, and seat a man in it */
  if(typeof cuBind==="function")cuBind(); mvBind(); if(typeof evBind==="function")evBind();
  document.querySelectorAll("[data-seat]").forEach(b=>b.onclick=()=>{ const v=+b.dataset.seat;
    seatPick=(v<0||seatPick===v)?null:v; render() });
  document.querySelectorAll("[data-seatto]").forEach(b=>b.onclick=()=>{ const parts=String(b.dataset.seatto).split(":");
    const i=+parts[0], j=+parts[1]; if(!(i>=0)||!(j>=0)||i===j)return;
    seatPick=null; if(typeof swapRoles==="function")swapRoles(i,j); });
  document.querySelectorAll("[data-promo]").forEach(b=>b.onclick=(ev)=>{
    ev.stopPropagation(); promote(+b.dataset.promo);});
  document.querySelectorAll("[data-train]").forEach(b=>b.onclick=()=>{ const [g,k]=b.dataset.train.split("|"); attrTrainSet(g,k); save(); render() });   // round 87: training focus
  document.querySelectorAll("[data-facheap]").forEach(b=>b.onclick=()=>{ S.faCheap=!S.faCheap; save(); render() });   // hockey's market, cheapest first (round 48)
  document.querySelectorAll("[data-feat]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.feat;
    const was=S.featured; S.featured=(S.featured===i?null:i);
    noteChoice("f",was,S.featured);
    if(SEA)SEA.featured=S.featured;
    save(); render();});
  document.querySelectorAll("[data-job]").forEach(b=>b.onclick=()=>{
    const was=S.off.move; S.off.move=(b.dataset.job===S.myTeam?null:b.dataset.job); if(S.off.move!==was&&typeof dnReset==="function")dnReset(); save();render()});
  document.querySelectorAll("[data-phil]").forEach(b=>b.onclick=()=>{
    S.off.picks.phil=b.dataset.phil;save();render()});
}

const TIERS=LEAGUE.text.tiers;
function classTag(c){return LEAGUE.classTag?LEAGUE.classTag(c):LEAGUE.classes[c]}
function tierOf(rank){return TIERS.find(t=>rank<=t.max)}

/* The owl, drawn from the real one: cream face, rust feathering round the eyes,
   yellow rings, yellow beak and feet. */
function owlSVG(cls,withPost){
  return `<svg class="${cls||'owl'}" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true">
    ${withPost?SPORT.perch:""}
    <g>
      <!-- ear tufts -->
      <path d="M24 14 C22.6 7.6 24 4.8 26.4 4.2 C28.5 6.9 30 10 30.8 12.9 Z" fill="#C98A63"/>
      <path d="M48 14 C49.4 7.6 48 4.8 45.6 4.2 C43.5 6.9 42 10 41.2 12.9 Z" fill="#C98A63"/>
      <!-- jersey body -->
      <path d="M24 34 C24 32 28.5 30.5 36 30.5 C43.5 30.5 48 32 48 34
               L48.6 45 C48.6 48.6 43.4 50.4 36 50.4 C28.6 50.4 23.4 48.6 23.4 45 Z"
            fill="#2C3C6E"/>
      <!-- wings over the jersey -->
      <path d="M23.8 35.5 C20.6 37.4 19.2 41.6 20.4 46.2 C22.9 45.4 24.6 42.6 25 38.6 Z"
            fill="#C98A63"/>
      <path d="M48.2 35.5 C51.4 37.4 52.8 41.6 51.6 46.2 C49.1 45.4 47.4 42.6 47 38.6 Z"
            fill="#C98A63"/>
      <!-- rolled collar -->
      <ellipse cx="36" cy="32.6" rx="13.2" ry="4.4" fill="#3A4C89"/>
      <!-- head, sitting into the collar -->
      <path d="M36 5.8 C46.8 5.8 52.6 12.8 52.6 21.6 L52.6 26.4
               C52.6 32.6 45.8 36.4 36 36.4 C26.2 36.4 19.4 32.6 19.4 26.4
               L19.4 21.6 C19.4 12.8 25.2 5.8 36 5.8 Z" fill="#EDE7D8"/>
      <path d="M36 5.8 C43.9 5.8 49.2 9.7 51.5 15.5 C46.8 12.4 41.8 10.9 36 10.9
               C30.2 10.9 25.2 12.4 20.5 15.5 C22.8 9.7 28.1 5.8 36 5.8 Z"
            fill="#C98A63" opacity=".6"/>
      <circle cx="28" cy="20.6" r="7.7" fill="#B5744E"/>
      <circle cx="44" cy="20.6" r="7.7" fill="#B5744E"/>
      <circle cx="28" cy="20.6" r="4.9" fill="#F2C14E"/>
      <circle cx="44" cy="20.6" r="4.9" fill="#F2C14E"/>
      <circle cx="28" cy="20.6" r="3.45" fill="#14171F"/>
      <circle cx="44" cy="20.6" r="3.45" fill="#14171F"/>
      <circle cx="29.15" cy="19.35" r="1.12" fill="#FFFFFF"/>
      <circle cx="45.15" cy="19.35" r="1.12" fill="#FFFFFF"/>
      <path d="M36 22.6 L32.9 27.8 Q36 30.1 39.1 27.8 Z" fill="#F2C14E"/>
      ${(LEAGUE.art&&LEAGUE.art.owlExtra)||""}
      <!-- feet gripping the bar -->
      <path d="M30.5 50.2 v3 M41.5 50.2 v3" stroke="#F2C14E" stroke-width="2.8"
        stroke-linecap="round" fill="none"/>
      <path d="M28.2 53.2 h4.6 M39.2 53.2 h4.6" stroke="#F2C14E" stroke-width="2.4"
        stroke-linecap="round" fill="none"/>
    </g>
  </svg>`;
}
const LOGO=owlSVG("logo",true);

const INTRO=LEAGUE.text.intro, GLOSSARY=LEAGUE.text.glossary;

const PRE_RANK=(()=>{const o=LEAGUE.teams.slice().sort((a,b)=>b[1]-a[1]);
  const m={};o.forEach((t,i)=>m[t[0]]=i+1);return m})();

function pickList(q){
  const byConf={};NAMES.forEach(t=>{(byConf[CONF[t]]=byConf[CONF[t]]||[]).push(t)});
  const ql=q.trim().toLowerCase();
  return LEAGUE.conf.display
    .filter(c=>byConf[c]).map(c=>{
      const list=byConf[c].filter(t=>!ql||t.toLowerCase().includes(ql)).sort();
      if(!list.length)return "";
      return `<div class="cbox"><div class="chead">${LEAGUE.conf.names[c]}</div>
      <div class="pickgrid">${list.map(t=>{
        const ti=LEAGUE.tierFor?LEAGUE.tierFor(t,PRE_RANK):tierOf(PRE_RANK[t]);   // soccer: by division, not by rating
        const gone=(S.picking||[]).some(x=>x.team===t);
        return `<button class="pick ${gone?"taken":""}" data-t="${esc(t)}"
          ${gone?"disabled":""} title="${esc(ti.l)}">
          <span class="dot" style="background:${teamColor(t)}"></span>
          <span class="pn">${esc(t)}<em class="ptier ${ti.c}">${esc(ti.l)}</em></span>
          <span class="pr">${PRE_RANK[t]}</span></button>`}).join("")}</div></div>`;
    }).join("")||`<div class="note">No team matches that.</div>`;
}

function bindPicks(){
  // tap a team to choose it, then the bar's one button starts (or tap it again): "Tap again to start" wrapped a word to
  // a line on a phone card, and a single tap seemed to do nothing (Grokbot)
  const start=b=>{
    const want=(S.setup&&S.setup.coaches)||1;
    if(want>1){
      S.picking=S.picking||[];
      const nm=((S.setup.names&&S.setup.names[S.picking.length])||"").trim()
             ||("Coach "+(S.picking.length+1));
      S.picking.push({team:b.dataset.t,name:nm});
      if(S.picking.length<want){ save(); render(); return; }
      const roster=S.picking.slice(); S.picking=null;
      const look=S.setup.look; newDynasty(roster[0].team,(S.setup.seed)>>>0,roster[0].name,roster); if(look){ S.career.look=look; save() }
    }else{
      const look=S.setup.look; newDynasty(b.dataset.t,(S.setup.seed)>>>0,S.setup.name); if(look){ S.career.look=look; save() }
    }
  };
  document.querySelectorAll(".pick").forEach(b=>b.onclick=()=>{
    if(b.classList.contains("sel")){ start(b); return }
    document.querySelectorAll(".pick.sel").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
    const app=el("app")||document.body; let bar=document.getElementById("pickbar");
    if(!bar){ bar=document.createElement("div"); bar.id="pickbar"; app.appendChild(bar) }
    const want=(S.setup&&S.setup.coaches)||1, who=want>1?`Coach ${((S.picking||[]).length+1)}: `:"";
    bar.innerHTML=`<button class="advance gold" id="pickgo">${who}Start with ${esc(b.dataset.t)}</button>`;
    el("pickgo").onclick=()=>start(b);
  });
}
/* the last result card, when a career is opened: it lived only in memory, so a reload lost it
   (Grokbot: the FINAL card disappears after any reload) */
function resumeFlash(){
  if(!SEA||S.off||!S.myTeam||SEA.phase==="done")return null;
  const st=SEA.step-1; if(st<0)return null;
  const W=SEA.weeks[st], my=S.myTeam;
  if(st<LEAGUE.weeks)return W&&W.games.some(g=>g.home===my||g.away===my)?{type:"week",step:st}:null;
  return SEA.postGamesFor(my).length?{type:"post"}:null;
}
/* back to the title screen with nothing open */
function toTitle(){ S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,title:true}; saveRev=null; render() }

function owlMark(size){
  return `<span class="owlmark" style="width:${size}px;height:${size}px">${owlSVG("owlmini",false)}</span>`;
}

const OWL_LINE="Baby Owl genius "+SPORT.word.toLowerCase()+" coach!";

/* a first job, three ways: a favourite, a contender, a rebuild. The
   contender is the quick start: good enough to win, not so good that
   anything less is failure. */
function firstJobs(){
  const order=NAMES.slice().sort((a,b)=>PRE_RANK[a]-PRE_RANK[b]), N=order.length;
  const at=f=>order[Math.min(N-1,Math.floor(N*f))];
  const r=Math.random();
  return [
    {k:"fav",  t:at(0.02+0.04*r), l:"The favourite", d:"Expected to win. The pressure starts on day one."},
    {k:"cont", t:at(0.18+0.12*r), l:"The contender", d:"A good "+sideWord()+" with a real chance. The best first job."},
    {k:"build",t:at(0.55+0.15*r), l:"The rebuild",   d:"Patience, and a hero if you pull it off."}
  ];
}
let firstJobPicks=null;
function quickStart(slotN){
  slot=slotN; saveRev=null; staleTab=false;                // a new career here: its first save sets the revision
  const J=(firstJobPicks||firstJobs())[1];
  S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,title:false,introDone:true,
     setup:{name:"",seed:Math.floor(Math.random()*899999+100000),ready:true}};
  newDynasty(J.t,S.setup.seed>>>0,"");
}

/* on an empty or unreadable slot: the copy taken when that career was last opened */
function copyHTML(s){
  if(!s.copy)return "";
  const d=new Date(s.copy.at), when=isNaN(d)?"":` (opened ${d.toLocaleDateString(undefined,{month:"short",day:"numeric"})})`;
  return `<button class="introskip wide copyback" data-copyback="${s.n}">Bring back ${esc(s.copy.team)}, ${esc(s.copy.coach)}'s career${when}</button>`;
}
function renderTitle(){
  const slots=S._slots||[];
  el("app").innerHTML=`${newerHTML()}<div class="titlewrap">
    <a class="family" href="index.html">&larr; All seven games</a>
    <div class="owlstage">
      <div class="logowrap" id="owltap">${LOGO}</div>
      ${owlTaps>=5?`<div class="bubble"><span>${esc(OWL_LINE)}</span></div>`:""}
    </div>
    <div class="kicker wm-league">Crunch Time Coach</div><h1 class="wordmark${SPORT.word.length>8?" wm-long":""}"><span class="wm-b">${esc(LEAGUE.text.eyebrow||"")}</span><br><span class="wm-a">${esc(SPORT.word)}</span></h1>
    <div class="tagline">${esc(LEAGUE.text.tagline||"Build a program. Win it all.")}</div>
    ${(()=>{ const free=slots.find(x=>x.empty); if(!free||slots.some(x=>!x.empty))return "";
      firstJobPicks=firstJobPicks||firstJobs(); const J=firstJobPicks[1];
      const N=opnTitleHTML(free.n); return N?`${N}<button class="introskip wide" id="qstart" data-qs="${free.n}">Or start a season at ${esc(J.t)}</button>`:`<button class="advance quickstart" id="qstart" data-qs="${free.n}">Quick start<small>${esc(J.t)} &middot; ${esc(J.d)}</small></button>` })()}
    ${momTitleHTML()}
    <div class="slots">${slots.map(s=>s.broken
      ? `<div class="slotwrap"><div class="slot broken"><span class="slotn">Slot ${s.n}</span>
           <span class="slotmain">This save won't open</span>
           <span class="slotsub">${s.broken==="damaged"?"The saved data is damaged.":"It holds "+esc(s.broken)+"."} It's kept as it is: nothing will write over it unless you erase it.</span></div>
           <button class="slotdel" data-del="${s.n}" aria-label="Erase the save in slot ${s.n}">Erase</button></div>${copyHTML(s)}`
      : s.empty
      ? `<button class="slot empty" data-slot="${s.n}">
           <span class="slotn">Slot ${s.n}</span>
           <span class="slotmain">Empty &mdash; start a career</span></button>${copyHTML(s)}`
      : `<div class="slotwrap"><button class="slot" data-slot="${s.n}">
           <span class="slotn">Slot ${s.n}</span>
           <span class="slotmain" style="color:${teamInk(s.team)}">${esc(s.team)}</span>
           <span class="slotsub">${esc(s.coach)} &middot; ${s.now?`${s.now.year} ${s.now.done?"finished":"so far"}: ${esc(s.now.rec)}`:""}${s.now&&!s.seasons?"":`${s.now?" &middot; ":""}${s.seasons}
             ${s.now?"earlier ":""}season${s.seasons===1?"":"s"}${s.now?"":" done"}${s.seasons?` (${s.rec})`:""}`}${s.titles?" &middot; "+s.titles+"\u00d7 champion":""}</span>
           </button>${replaceAsk
             ?`<button class="slotdel repl" data-repl="${s.n}" aria-label="Replace the career in slot ${s.n} with a new one">Replace</button>`
             :`<button class="slotdel" data-del="${s.n}" aria-label="Erase the career in slot ${s.n}">Erase</button>`}<button class="slotdel slotbk" data-bk="${s.n}" aria-label="Download a backup of the career in slot ${s.n}">Back up</button></div>`).join("")}</div>
    ${(()=>{ if(!slots.length||slots.some(x=>x.empty||x.broken))return "";
      // every slot full: a way into a new career (Muse: no entry point at all, short of erasing first)
      return replaceAsk
        ? `<div class="note">Pick the career to replace. Replacing erases it: to keep it, open it and save a backup file first.</div>
           <button class="introskip wide" id="tnewx">Cancel</button>`
        : `<button class="introskip wide" id="tnew">Start a new career</button>` })()}
    <label class="introskip wide restorelbl">Restore a career from a backup file<input type="file" id="restorefile" accept=".coach,.txt,text/plain" hidden></label>
    <a class="tellme" href="mailto:ianlawrencebott@gmail.com?subject=Coach">Played a season? Tell me what you think.</a>${onHomeScreen()?`<a class="tellme" href="./">All the games</a>`:""}
    <div class="buildid">Build ${typeof BUILD_ID!=="undefined"?BUILD_ID:"dev"}<details class="cred"><summary>Credits</summary>${typeof M3_CREDIT!=="undefined"?M3_CREDIT:""}<div>Recorded moves: mocap.cs.cmu.edu, created with funding from NSF EIA-0196217.</div></details></div>
  </div>`;
  // Erase is its own button beside the slot (it was text inside the slot's button: anything that
  // pressed "Erase" as a control, a keyboard, a screen reader, a test agent, pressed the slot and loaded the career)
  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation();
    tapTwice(b,"Tap again to erase",async()=>{
      const c9=await loadSlot(+b.dataset.del); if(c9&&!c9.broken)await keepCopy(+b.dataset.del); try{await store.delete(KEYFOR(+b.dataset.del))}catch(e){} await bumpRev(+b.dataset.del);
      S._slots=await allSlots(); render() }) });
  document.querySelectorAll("[data-bk]").forEach(b=>b.onclick=async(ev)=>{ ev.stopPropagation();
    const ok=await downloadSlot(+b.dataset.bk); b.textContent=ok?"Saved":"Couldn't"; setTimeout(()=>{ b.textContent="Back up" },2000) });
  const tn=el("tnew"); if(tn)tn.onclick=()=>{ replaceAsk=true; render() };
  const tx=el("tnewx"); if(tx)tx.onclick=()=>{ replaceAsk=false; render() };
  document.querySelectorAll("[data-repl]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation(); const n=+b.dataset.repl;
    tapTwice(b,"Tap again to replace",async()=>{
      try{await store.delete(KEYFOR(n))}catch(e){} await bumpRev(n); replaceAsk=false;
      S._slots=await allSlots(); render(); const e=document.querySelector(`[data-slot="${n}"]`); if(e)e.click() }) });
  document.querySelectorAll("[data-copyback]").forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation();
    tapTwice(b,"Tap again to bring it back",async()=>{ const c=await readCopy(), n=+b.dataset.copyback; if(!c||c.n!==n)return;
      try{ await store.set(KEYFOR(n),c.v) }catch(e){} await bumpRev(n); S._slots=await allSlots(); render() }) });
  document.querySelectorAll("[data-slot]").forEach(b=>b.onclick=async(ev)=>{
    const n=+b.dataset.slot;
    slot=n; await claimSlot(n);
    const d=await loadSlot(n); if(!(d&&d.myTeam))saveRev=null;
    if(d&&d.broken)return;                         // never start a career over a save that's there
    if(d&&d.myTeam){S=d;S.title=false;rebuild();S.expNow=S.expNow||expectations();keepCopy(n);flash=resumeFlash();if(lockNew){lockNew=false;save()}render()}
    else {S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,
             setup:{name:"",seed:Math.floor(Math.random()*899999+100000)}};
          S.title=false;render();tally("setup")}
  });
  // the page of "How to play" lives outside the career: it read S.introStep, and only with no
  // career loaded, so after leaving a career for the title screen the button resumed it (Muse)
  const rf=el("restorefile"); if(rf)rf.onchange=async()=>{ const f=rf.files&&rf.files[0]; if(!f)return;
    const free=slots.find(x=>x.empty); let into=free?free.n:1;
    if(!free&&!confirm("Every slot is full. Replace the career in slot 1 with this backup?"))return;
    await restoreBackup(f,into) };
  const mo=el("momopen"); if(mo)mo.onclick=()=>momOpen();
  opnTitleBind(); const qs=el("qstart"); if(qs)qs.onclick=()=>quickStart(+qs.dataset.qs);
  const ot=el("owltap");
  if(ot)ot.onclick=()=>{owlTaps++;
    ot.classList.remove("hoot"); void ot.offsetWidth; ot.classList.add("hoot");
    if(owlTaps>=5)render();};
}

function renderSetup(){
  const rng=new RNG(Date.now()&0xffff);
  // round 100: whatever redraws this screen, what's typed so far stays, with the caret where it was (Grokbot typed
  // "Ian Bott" and three games kept "Ian Bot", "Ian" and "n")
  const was=document.activeElement, wasId=was&&was.id, wasCo=was&&was.dataset&&was.dataset.coname, caret=was&&was.selectionStart;
  const old=el("cname"); if(old)S.setup.name=old.value;
  document.querySelectorAll("[data-coname]").forEach(x=>{ S.setup.names=S.setup.names||[]; S.setup.names[+x.dataset.coname]=x.value });
  el("app").innerHTML=`<div class="setupwrap">
    ${LOGO}
    <div class="kicker">New career</div>
    <h2 class="introh">Who are you?</h2>
    <div class="grouphead" style="border:none;padding-left:0">Your name</div>
    <input id="cname" class="seedbox namebox" maxlength="26"
      placeholder="Coach name" value="${esc(S.setup.name)}">
    <button class="introskip" id="crand">Suggest one</button>
    <div class="grouphead" style="border:none;padding-left:0">World seed</div>
    <input id="cseed" class="seedbox" value="${S.setup.seed}">
    <span class="seedhint">Share this number and a friend gets the identical universe &mdash;
      same schedules, same injuries, same upsets.</span>
    <div class="grouphead" style="border:none;padding-left:0">Playing together</div>
    <div class="setrow" style="padding:0 0 8px">${[1,2,3,4].map(n=>`
      <button class="setbtn" data-nco="${n}" aria-pressed="${(S.setup.coaches||1)===n}"
        >${n===1?"Just me":n}</button>`).join("")}</div>
    <span class="seedhint">More than one and you take turns on this device &mdash;
      same world, same season, different ${LEAGUE.text.orgs}.</span>
    ${(S.setup.coaches||1)>1?`<div class="conames">${
      Array.from({length:(S.setup.coaches||1)-1}).map((_,i)=>`
      <input class="seedbox" data-coname="${i+1}" maxlength="26"
        placeholder="Coach ${i+2} name"
        value="${esc((S.setup.names&&S.setup.names[i+1])||"")}">`).join("")}</div>`:""}
    <div class="titlebtns"><button class="advance" id="cgo">Choose your ${ORG_WORD}</button>
      <button class="introskip" id="cback">Back</button></div>
  </div>`;
  el("cname").oninput=e=>{ S.setup.name=e.target.value };
  document.querySelectorAll("[data-coname]").forEach(x=>x.oninput=()=>{ S.setup.names=S.setup.names||[]; S.setup.names[+x.dataset.coname]=x.value });
  { const back=wasId==="cname"?el("cname"):wasCo?document.querySelector(`[data-coname="${wasCo}"]`):null;
    if(back){ back.focus(); try{ const c=caret==null?back.value.length:Math.min(caret,back.value.length); back.setSelectionRange(c,c) }catch(e){} } }
  el("cback").onclick=()=>toTitle();
  el("crand").onclick=()=>{S.setup.name=el("cname").value=rng.pick(COACH_FIRST)+" "+rng.pick(LAST);render()};
  const grab=()=>{
    S.setup.name=(el("cname").value||"").trim()||rng.pick(COACH_FIRST)+" "+rng.pick(LAST);
    S.setup.seed=parseInt(el("cseed").value,10)||123456;
    S.setup.names=S.setup.names||[];
    document.querySelectorAll("[data-coname]").forEach(x=>{
      S.setup.names[+x.dataset.coname]=(x.value||"").trim();});
  };
  document.querySelectorAll("[data-nco]").forEach(b=>b.onclick=()=>{
    grab(); S.setup.coaches=+b.dataset.nco; render();});
  el("cgo").onclick=()=>{
    grab();
    S.setup.names=S.setup.names||[];
    S.setup.names[0]=S.setup.name;
    S.setup.ready=true; render(); tally("pick");
  };
}

function helpPanel(){
  return `<div class="helpwrap"><div class="helpowl">${owlSVG("owlmini",false)}</div>
    <div class="dateline"><h2>How it works</h2>
    <button class="closebtn" id="hclose">Close</button></div>
    ${INTRO.map(c=>`<div class="helpcard"><div class="fname">${c.h}</div>
      <div class="cdesc">${c.b}</div></div>`).join("")}
    <div class="grouphead">Glossary</div>
    ${GLOSSARY.map(([t,d])=>`<div class="helpcard"><div class="fname">${esc(t)}</div>
      <div class="cdesc">${esc(d)}</div></div>`).join("")}
    <div class="grouphead">Watching your games</div>
    <div class="setrow">${[["all","Every game"],["big","Only the big ones"],["never","Never \u2014 just the result"]]
      .map(([k,l])=>`<button class="setbtn" data-watch="${k}"
        aria-pressed="${(S.watchMode||"all")===k}">${l}</button>`).join("")}</div>
    <div class="helpcard"><div class="cdesc">Your games play out score by score without
      revealing the final. You can skip to the result at any point, or rewatch afterwards
      from the result card.</div></div>
    ${typeof staffReal==="function"?`<div class="grouphead">Pearl, the Bears and the Capybara</div>
    <div class="setrow">${[["cast","Keep them"],["real","Take them out"]].map(([k,l])=>`<button class="setbtn" data-staffreal="${k}"
      aria-pressed="${(staffReal()?"real":"cast")===k}">${l}</button>`).join("")}</div>
    <div class="helpcard"><div class="cdesc">Take them out and they leave the ${{soccer:"touchline",baseball:"dugout",hockey:"bench"}[SPORT.id]||"sideline"} and the staff room, in this game: a working staff with names and
      jobs gives you the same advice, said straight.</div></div>`:""}
    <div class="grouphead">Coach's notes</div>
    <div class="setrow">${[[true,"On"],[false,"Off"]].map(([v,l])=>`<button class="setbtn" data-guide="${v}" aria-pressed="${(S.guide===true)===v}">${l}</button>`).join("")}</div>
    <div class="fnote" style="padding:0 16px 8px">A short note the first time you meet each kind of call and screen.</div>
    <div class="grouphead">Sound</div>
    <div class="setrow">${[[true,"On"],[false,"Off"]].map(([v,l])=>`<button class="setbtn" data-sound="${v}"
      aria-pressed="${soundOn()===v}">${l}</button>`).join("")}</div>
    <div class="helpcard"><div class="cdesc">The crowd when you score, the whistle, a fanfare when you win.
      Phones also buzz when you score. The &#9834; button in the top bar switches it too.</div></div>
    <div class="grouphead">Commentary</div>
    <div class="setrow">${[[true,"On"],[false,"Off"]].map(([v,l])=>`<button class="setbtn" data-voice="${v}" aria-pressed="${callerOn()===v}">${l}</button>`).join("")}</div>
    <div class="helpcard"><div class="cdesc">A commentator calls the match by name while you watch at Normal or slower. He knows only what the picture has shown.</div></div>
    ${typeof HL_SPORT!=="undefined"?`<div class="grouphead">Highlights</div>
    <div class="setrow">${[["goals",hlGoalsLabel()],["key","Key moments"],["all",hlAllLabel()]].concat(typeof HL_SPORT!=="undefined"&&HL_SPORT.ambient?[["full",hlFullLabel()]]:[]).concat([["off","Off"]]).map(([v,l])=>`<button class="setbtn" data-hl="${v}"
      aria-pressed="${((S&&S.highlights)||"key")===v}">${l}</button>`).join("")}</div>
    <div class="note">In a game you watch, the moments play out on a ${{soccer:"pitch",hockey:"rink",basketball:"court"}[SPORT.id]||"field"} above the run of play. Tap the ${{soccer:"pitch",hockey:"rink",basketball:"court"}[SPORT.id]||"field"} to skip one.</div>${typeof m3Pref==="function"&&m3Kind()?`
    <div class="grouphead">Match picture</div>
    <div class="setrow">${[["flat","2D"],["3d","3D"],["soft","3D without a graphics chip"]].map(([v,l])=>`<button class="setbtn" data-m3pref="${v}"
      aria-pressed="${m3Pref()===v}">${l}</button>`).join("")}</div>
    <div class="note">3D has four cameras to choose from under the picture, and a Replay button. The last choice draws it on the processor: slow, but it runs anywhere.</div>`:""}`:""}
    <div class="grouphead">Live win chance</div>
    <div class="setrow">${[[true,"On"],[false,"Off"]].map(([v,l])=>`<button class="setbtn" data-livewp="${v}"
      aria-pressed="${(!S||S.liveWP!==false)===v}">${l}</button>`).join("")}</div>
    <div class="note">The bar above the score in a game you watch. It reads this game's odds, from replays of games like it: in these leagues the better ${sideWord()} wins more often than in real life, so early leads can read high.</div>
    <div class="grouphead">Music</div>
    <div class="setrow">${[[true,"On"],[false,"Off"]].map(([v,l])=>`<button class="setbtn" data-music="${v}"
      aria-pressed="${musicOn()===v}">${l}</button>`).join("")}</div>
    ${S.myTeam?`<div class="grouphead">Your save</div>
    <div class="setrow"><button class="setbtn" id="backupbtn">Download a backup</button>
      <label class="setbtn restorelbl">Restore a backup<input type="file" id="restorefile2" accept=".coach,.txt,text/plain" hidden></label></div>
    <div class="helpcard"><div class="cdesc">Your career is saved in this browser as you play. Clearing the browser's data
      erases it, so keep a backup file now and then: it opens again from here, or from the title screen on any device.</div></div>`:""}
    <div class="buildid">Build ${typeof BUILD_ID!=="undefined"?BUILD_ID:"dev"}</div>
    <div class="grouphead">Staff advice on reads</div>
    <div class="setrow">${[["hints","Hints only"],["full","Full"]].map(([k,l])=>`<button class="setbtn" data-advice="${k}"
      aria-pressed="${(S.advice==="full"?"full":"hints")===k}">${l}</button>`).join("")}</div>
    <div class="helpcard"><div class="cdesc">Hints only (the default): ${typeof staffNameOf==="function"?esc(staffNameOf("pearl"))+(staffReal()?",":""):"Pearl"} points at the number to watch and leaves the answer to you.
      Full: you hear what they see and what to do about it.</div></div>
    
    <div class="grouphead">Playback speed</div>
    <div class="setrow">${SPEEDS.map(s=>`<button class="setbtn" data-speed="${s[0]}"
      aria-pressed="${(S.watchSpeed||"normal")===s[0]}">${s[2]}</button>`).join("")}</div>
    <div class="grouphead">Controls</div>
    <div class="helpcard"><div class="cdesc">Space or Enter advances. Keys 1&ndash;5 switch views. In a game: Space pauses, the arrows step, keys 1&ndash;4 set the speed, Enter skips to the end.
      The circular button in the header abandons the current career, after asking.</div></div>
    <div style="height:30px"></div></div>`;
}

function renderStart(){
  const byConf={};NAMES.forEach(t=>{(byConf[CONF[t]]=byConf[CONF[t]]||[]).push(t)});
  el("app").innerHTML=`
    <header class="mast">
      <div class="kicker">${(function(){
        const n=(S.setup&&S.setup.coaches)||1;
        if(n<2)return esc(S.setup&&S.setup.name?S.setup.name:"New career");
        const taken=(S.picking||[]).length;
        return esc(((S.setup.names&&S.setup.names[taken])||"").trim()||("Coach "+(taken+1)));
      })()}</div>
      <h1>Where do you<br>want to coach?</h1>
      <p>${LEAGUE.text.pickIntro?esc(LEAGUE.text.pickIntro):`Every program is a different job with different expectations. Win at a blue blood and
        it's what they pay you for; win at a rebuild and you'll have your pick of the country.`}</p>
    </header>
    ${(function(){
      const n=(S.setup&&S.setup.coaches)||1;
      if(n<2)return "";                         // the first jobs below carry the heading
      const taken=(S.picking||[]).map(x=>x.team);
      const who=((S.setup.names&&S.setup.names[taken.length])||"").trim()
              ||("Coach "+(taken.length+1));
      return `<div class="grouphead">${esc(who)} &mdash; pick a ${ORG_WORD}
        (${taken.length+1} of ${n})</div>`+
        (taken.length?`<div class="note">Already taken: ${taken.map(esc).join(", ")}</div>`:"");
    })()}
    <button class="backbtn" id="pback2">&larr; Back</button>
    ${(S.picking&&S.picking.length)?"":(()=>{ firstJobPicks=firstJobPicks||firstJobs();
      return `<div class="grouphead">Good first jobs</div><div class="firstjobs">${firstJobPicks.map(J=>`<button class="pick firstjob" data-t="${esc(J.t)}">
        <span class="dot" style="background:${teamColor(J.t)}"></span><span class="fjl">${esc(J.l)}</span>
        <span class="fjt">${esc(J.t)}</span><span class="fjd">${esc(J.d)}</span></button>`).join("")}</div>
        <div class="grouphead">Or any of them</div>` })()}
    <div class="seedrow"><input id="find" class="seedbox findbox" placeholder="Search ${NAMES.length} ${esc(LEAGUE.text.orgs||"teams")}...">
      <span class="seedhint">The number is the preseason rating rank. Lower means a stronger
      ${ORG_WORD} &mdash; and higher expectations to go with it.</span></div>
    <div class="tierkey">${TIERS.map(t=>`<span class="${t.c}">${esc(t.l)}</span>`).join("")}</div>
    <div id="picks">${pickList("")}</div>
    <div class="titlebtns"><button class="introskip" id="pback">Back</button></div>
    <div style="height:40px"></div>`;
  bindPicks();
  // back a step: to the setup, nothing started (testers: no way out of a new career once begun)
  el("pback").onclick=()=>{ if(S.setup){S.setup.ready=false} S.picking=null; render() };
  { const b2=el("pback2"); if(b2)b2.onclick=el("pback").onclick }   // at the top too: the bottom one sat under 132 teams (Grokbot)
  const f=el("find");
  if(f)f.oninput=()=>{el("picks").innerHTML=pickList(f.value);bindPicks()};
}

window.addEventListener("resize",()=>{
  const w=isWide();
  // narrowing with a result showing: the card goes where a phone shows it, not away with the side column
  if(w!==wide&&!w&&S.myTeam&&flash&&(flash.type==="week"||flash.type==="post"))view="team";
  if(w!==wide&&S.myTeam)render();
});
window.addEventListener("keydown",e=>{
  if(!S.myTeam)return;
  if(typeof reelOn==="function"&&reelOn())return;   /* the season's reel is up and has its own keys: none of these reach the page under it */
  if(quitAsk||dropAsk){                              // nothing advances under an open prompt
    if(e.key==="Escape"){e.preventDefault();quitAsk=dropAsk=false;render()}
    else if(dropAsk&&/^(dropno|dropgo)$/.test((e.target||{}).id||""))return;   // the button he has reached with the keyboard
    else if(e.key===" "||e.key==="Enter")e.preventDefault();
    return;
  }
  if(document.querySelector("[data-press]"))return;   /* you are in the press room: no key plays a game behind it */
  const tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA")return;
  // round 78: Space and Enter on a focused button, link or toggle press that control, not "advance" (Enter on the
  // result card's Box score started the next game: testers pressed it five times and landed back on the hub)
  if((e.key===" "||e.key==="Enter")&&(tag==="SUMMARY"||tag==="BUTTON"||tag==="A"||tag==="SELECT"||(e.target&&e.target.getAttribute&&e.target.getAttribute("role")==="button")))return;
  if(live&&!live.done){
    if(live.ask)return;
    if(e.key===" "){e.preventDefault();live.paused=!live.paused;S.watchStep=live.paused; if(live.paused)live.hlStop=true;
      if(live.paused){ if(live.timer){clearTimeout(live.timer);live.timer=null} if(live.pb&&live.pb.frozen==null)live.pb.frozen=mNow()-live.pb.at; render(); return }   // round 101: a full match pauses where it is; round 174: so does everything else, as the button does
      liveTick();return}
    if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();live.paused=true;S.watchStep=true;liveTick();return}   /* round 137 (Muse: "no keyboard shortcut for Next Drive"): the key and the button do the same thing now. The button set S.watchStep and the key did not, so stepping by key left the game running on at the next moment. The keys are on the buttons' tooltips, which is what was really missing: both shortcuts existed and nothing said so. */
    /* Enter no longer skips (24 December 2026, Muse: "Enter confirmations skipped periods"): answer a call with Enter and the button is gone, so a second press landed here and threw the rest of the period away. Skipping is its button's alone. */
    if(e.key==="Enter"){e.preventDefault();return}
    if(["1","2","3","4"].indexOf(e.key)>=0){e.preventDefault();
      S.watchSpeed=SPEEDS[+e.key-1][0];pbRescale();save();render();return}
    return;
  }
  if(watch){
    if(e.key===" "){e.preventDefault();
      if(watch.i>=watch.script.length)stopWatch(false); else togglePause(); return}
    if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();
      watch.paused=true;S.watchStep=true;stepWatch();return}
    if(e.key==="ArrowLeft"||e.key==="ArrowUp"){e.preventDefault(); backWatch(); return}   /* round 164: and back the other way */
    if(["1","2","3","4"].indexOf(e.key)>=0){e.preventDefault();
      S.watchSpeed=SPEEDS[+e.key-1][0]; save(); tickWatch(); return}
    if(e.key==="Enter"){e.preventDefault();
      if(watch.i>=watch.script.length)stopWatch(false); return}
    return;
  }
  if(e.key===" "||e.key==="Enter"){e.preventDefault(); if(e.repeat)return;   /* a key held down is one press, not a season */
    const b=el("adv2")||el("adv"); if(b&&!b.disabled&&Date.now()-(liveEndedAt||0)>=1200)b.click();}   // round 100: a second press as a game ends doesn't start the next
  const keys={"1":"team","2":"scores","3":"poll","4":"stand","5":"dyn"};
  if(keys[e.key]&&!S.off){view=keys[e.key];flash=null;paneToResult();render()}   /* round 137: with a game page up these did nothing: the pane outranks `view` */
});

/* the staff room never says the same line twice in one game (Instinct: the
   Bears' "SEND EVERYONE" at 45' and again at 75'). Each prompt keeps the
   line it got, so drawing the screen again doesn't change it. */
if(typeof bearYell==="function"){ const pickBear=bearYell;
  bearYell=function(kind,seed){
    if(!live)return pickBear(kind,seed);
    const said=live._said=live._said||{}, key=kind+"|"+seed+"|"+(live.ask?(live.ask.dp&&live.ask.dp.h)+"|"+live.ask.q:"");
    if(said[key])return said[key];
    const used=new Set(Object.values(said)); let line=pickBear(kind,seed);
    for(let k=1;k<12&&used.has(line);k++)line=pickBear(kind,seed+k*5);
    return said[key]=line;
  } }
/* another tab saved or erased: the title screen re-reads the slots, and a
   career open on an older revision stops saving (see save); a page brought
   back from the browser's back-forward cache re-reads too */
function watchOtherTabs(){
  try{
    window.addEventListener("hashchange",()=>{ if(S&&(S.title||MOM)&&!(live&&!live.done))momHash() });
    window.addEventListener("storage",async e=>{
      if(!e.key||e.key.indexOf(KEYBASE)!==0)return;
      if(S&&S.title){ S._slots=await allSlots(); render(); return }
      if(S&&S.myTeam&&saveRev!==null&&e.key===REVKEY(slot)&&(+e.newValue||0)!==saveRev&&!staleTab){ staleTab=true; render() } });
    // a page brought back from the browser's cache shows its old title screen until the saves are read again:
    // blank the list first (Muse: "Winnipeg, 3 seasons" painted, then corrected to Edmonton, 5)
    // round 71: a page brought back in a career is as it was when it was left, and the career may have moved on since
    // (another tab, another visit): load it afresh
    window.addEventListener("pageshow",async e=>{ if(!e.persisted||MOM)return; if(S&&S.myTeam&&!S.title){ try{ location.reload() }catch(x){} return }
      if(S&&S.title){ S._slots=[]; S._slotsWait=true; render(); S._slots=await allSlots(); S._slotsWait=false; render() } });
    document.addEventListener("visibilitychange",async()=>{ if(document.visibilityState!=="visible"||!S)return;
      if(S.title&&S._slots&&!S._slotsWait){ S._slots=await allSlots(); render(); return }
      // back to a career tab: if it was saved somewhere else meanwhile, this tab stops saving and says so
      if(S.myTeam&&saveRev!==null&&!staleTab){ const cur=await readRev(slot); if(cur!==null&&cur!==saveRev){ staleTab=true; render() } } });
  }catch(e){}
}
(async function(){
  watchOtherTabs();
  S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,title:true};
  S._slots=await allSlots();
  if(!momHash())render();
  versionCheck(); tally("open"); tallyHand();
})();

