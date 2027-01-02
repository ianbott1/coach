/* ============ RNG ============ */
/* a string to a 32-bit number (FNV-1a): names to stable seeds */
/* Round 154 (Instinct, 14 December: "label scouting priors until real history exists: hockey, baseball and college
   basketball all show a specific last 6 games split for opponents who are 0-0"). He is right and the report itself
   is sound: scoutReport builds its six observations from the club's ROSTER, so it is a real read of how a lineup is
   built. What was false was calling it their last six games when they had played none.

   The count has to be the OPPONENT'S GAMES, not the season's step. Measured: hockey reaches step 25 after 11 games
   and soccer step 9 after 10, so a day count says "their last six" while a club has played three. And it cannot be
   the record either: soccer's rec holds league games only, so at 10 played it sums to 4. The club's own games in
   SEA.weeks agree with the truth in all five leagues measured, so that is what gameCtx hands the call. */
function gamesPlayedBy(sea,t){
  const W=(sea&&sea.weeks)||[]; let n=0;
  for(let i=0;i<W.length;i++){ const gs=(W[i]&&W[i].games)||[];
    for(let j=0;j<gs.length;j++){ const g=gs[j]; if(g&&(g.home===t||g.away===t))n++ } }
  return n }

function scoutPrior(n){
  if(n==null)n=6;              /* no count supplied: say nothing new, which is the old wording */
  if(n<=0)return {none:true, lead:"No games on them yet, so this is your scouts' read of how the side is built"};
  if(n<6)return {few:n, lead:`Only ${n} game${n>1?"s":""} on them so far, so this leans on how the side is built`};
  return {full:true, lead:null} }
/* a row of that report: "3 of 6" once they have played six, and words before then ("only 1 game on them" stood above rows that said "of 6": Instinct, 31 December 2026) */
function scoutRow(v,n,gp){ return scoutPrior(gp).full?`${v} of ${n}`:v>=n*0.5?"most of the time":v>=n*0.3?"often":v>0?"now and then":"hardly ever" }

function strHash(x){ let h=2166136261; x=String(x); for(let i=0;i<x.length;i++)h=Math.imul(h^x.charCodeAt(i),16777619)>>>0; return h }
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* The order games are tried on a schedule day: those whose teams have most left first, jittered.
   It drew the jitter inside Array.sort's comparator, so the draws, and every one after, hung on
   how many comparisons the sort made, which isn't fixed for a comparator that changes its mind:
   on the same save one build in about four came out different (measured in pro basketball: a
   reload replayed the season on another schedule, 36-46 became 49-33; Grokbot's 54-28 to 53-29).
   Seasons begun from Nov 2026 (schedV 2) draw each game's jitter once and sort on that; a season
   already under way keeps the old draw, which is what it has been getting nearly every time. */
/* "1 goal", "2 goals": a count and its word ("1 GOALS, 1 ASSISTS": Grokbot) */
/* "an 8-0 run", "an 82-70 win" (Instinct: "a 82-70 win") */
function aN(n,up){ const e=/^(8|11|18)$|^8\d$/.test(String(Math.round(+n))); return up?(e?"An":"A"):(e?"an":"a") }
function nOf(n,w,ws){ return n+" "+(+String(n).replace(/,/g,"")===1?w:(ws||w+"s")) }
let SCHED_V=1;
/* round 71: the engine's version for a season, kept in the universe (u.engV) so a season begun on an older engine replays
   on it (a mid-season save would otherwise re-simulate its played weeks differently). 2: football's kicks (KICK2). */
let ENGINE_V=1; const ENGINE_NOW=+((typeof process!=="undefined"&&process.env&&process.env.ENGINE_NOW)||60.99998);   // 60.99998 (2 January 2027): truer numbers: football runs and passes as often and as far as real teams, veterans stay, basketball's stars play star minutes. 60.99997 (2 January 2027): college basketball's early-season tournaments (leagues/ncaab/88_events.js). 60.99996 (2 January 2027): the minors, waivers and loans (core 63_moves.js). 60.99995 (1 January 2027): head coaches fired during the season (core 62_bigmoments.js). 60.9999 (1 January 2027): ejections, challenges, penalty takers and bans, pinch runners (core 61_rules.js). 60.9998 (1 January 2027): basketball's pass in from out of bounds is guarded late on (ibV below). 60.9997: injuries and call-ups (60_callups.js). 60.9995: see rlV below. 60.999 (31 December 2026): every career has its own injuries, college classes go up once a summer, baseball's hurt starters rest (97_hurt.js, the colleges' 26_offseason.js, baseball/50_game.js); 60.998 (the same day): football's front and safeties; 60.997: college basketball's at-large teams need more wins than losses; 60.996: soccer's attributes held division by division. 60.995 (31 December 2026, waits for Ian): football opponents change how they attack, and 60.994: baseball parks count. 60.993 (31 December 2026, waits for Ian): play him hurt (59_playhurt.js). 60.99 (31 December 2026, waits for Ian): football's secondary rotates and corners tackle the men they cover (football 11_deep.js, FB99).   // 60.98 (31 December 2026, waits for Ian): opponents change plan because of what you did, and say so (core 58_turn.js).   // 60.97 (31 December 2026, waits for Ian): football's last minutes are played from the playbook, with the ball and without it (football/58_snaps.js).   // 60.96 (31 December 2026, waits for Ian): soccer and pro football retirements follow the division and the position, and soccer's two league cups go straight to penalties after ninety. 60.95 (30 December 2026, Ian: "Yes"): everything that was waiting: the football linemen and penalties, challenges, press conferences and manager ratings, the late-game calls, basketball's whistles, hockey's majors, soccer's cards and penalties, baseball's errors, returns for touchdowns, free agents who age. 60.5 (round 183): the last two minutes are managed: football and basketball stop the clock, foul, kneel, spike and hold for one as the real games do. 54 (round 154): the match record carries WHO PLAYED by stable id, so a transfer cannot rewrite a past box. 53 (round 153): weather in the four outdoor games, generated purely so a replay and a reload get the same sky (core 16_weather.js). // 48 (round 148): the moment budget: three staged moments a game, lifting a stretch the player's own mode left empty, the one that changed the lead first. 47 (round 147): cup prize money into the transfer kitty, both domestic cups, every club. 45 (round 138): college football's transfer portal, a paid star's pull to a bigger program counts half instead of a third (core 92_market pxUpPaid, the league knob upPaid45; Group of Six all-conference movement 47.2% to 59.7% against the real 70.5% and a 50-85% band). cfb only: every other league leaves upPaid45 null and plays as on 44;   // 44 (round 136): one ledger (live panel, box score and season table from one source; each club plays its own roster), about 20 attributes for every position group (football, baseball, hockey and soccer keepers);   // 43 (round 130): soccer's chains carry the man sent off, the fouls, corners and offsides, and name each booking (50_game SC43);   // 42 (round 129): soccer's stretches played as possessions by named men (50_game sc42Stretch);   // 41 (round 128): soccer's Football League (Championship, League One, League Two) real too, from EA SPORTS FC 27; one scale across divisions; the other six as on 40   // 40 (round 127): baseball is the real league under invented names (leagues/mlb 15_real; the six relievers beside the roster generated); the other six as on 39   // 39 (round 126): soccer's Premier League is the real one under invented names (leagues/epl 15_real; the pyramid below generated); the other six as on 38   // 38 (round 125): college basketball and college football are the real game under invented names (leagues/{ncaab,cfb} 15_real; a class, not an age; ratings by depth); the other five as on 37   // 37 (round 124): pro hockey's league is the real one under invented names (leagues/nhl 15_real); the other six as on 36   // 36 (round 123): pro football's league is the real one under invented names (core 21_real, leagues/nfl 15_real); the other six as on 35   // 35 (round 122): soccer, who makes your changes (SC_CM: your assistant and you on top by default); the other six as on 34   // 34 (round 120): college retention: a player paid his ask mostly stays (core 92_market pxEnterP); the others as on 33   // 33 (round 119): college football four deep (forty, classes sized to fill it: football 11_deep, leagues/cfb)   // 32 (round 119): pro football four deep (forty men, the backups get hurt and the next fit man plays: football 11_deep); the other six as on 31   // 31 (round 118): baseball's bullpen made real (the six relievers are the club's own men: baseball 11_deep) and names by origin; the other six as on 30   // 30 (round 117): soccer's full squads (four deep, the formation's eleven by name: soccer 11_deep); the other six as on 29   // 29 (round 116): basketball's full squads (both games: the third man plays) and names by origin; the other five as on 28   // 28 (round 115): hockey's full squad (four lines, three pairs and spares, four goalies: hockey 11_deep) and names by origin (core 21_nat); the other games play as on 27   // 27 (round 113): a minor ends on the first power-play goal; baseball's starters go five or more and the closer closes; soccer's red card sits the next match; basketball's in-season strength pulled to the roster   // 26: hockey game day (the goalie pull as real benches pull, lines and legs, the timeout: HK_GD_V); soccer's matchday (the team sheet and formation, five changes in three windows, condition and rotation); the college roster economy (revenue sharing, NIL, the transfer portal: core 92_market); box scores, leaders and awards a stats fan believes (stats lines in all seven, MVP and Heisman by slot, baseball's walks); long-career integrity (ratings held to the opening league, ceilings, aging by position, the summer's own dice); baseball's dugout (handedness and platoons, a named bullpen with roles and rest, pitch counts and times through the order, the lineup card, holds, the call is who: BS_V26); 25: the review round: game day as coaching (basketball timeouts and runs: BB_GD_V), results like the real leagues (board targets from expected wins, in-season drift and injuries by league, shown chances refit), the people; 24: round 110, the opponent counts double against your fit (planVsK) and your assistant reads the plan as well as your staff (assistantPlan); 23: round 109, a person's plan is worth what his roster suits it over the opponent's (planVs); 3: round 72, football's defenses keep to their usual scheme more (FB_FAVW3)

/* 60.9995 (1 January 2027, from Ian's list of New Year's Eve): things real matches do that ours did not. A missed free throw is sometimes his own side's rebound, and it is the poor free throw shooters who are fouled on purpose (basketball/50_game.js, 10_players.js) */
function rlV(){ return ENGINE_V>=60.9995 }
/* engine 60.9998 (1 January 2027, Ian: a side that is behind should guard the pass in tighter and go for the steal; five seconds to throw it in): basketball/53_finish.js */
function ibV(){ return ENGINE_V>=60.9998 }
/* engine 60.9999 (1 January 2027): the rules real coaches use, core/61_rules.js */
function ruV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.9999 }
/* ===== engine 60: the acting man decides the event =====================================================
   Measured first (docs/DRAW-CENSUS.md): the five game engines hold 189 draws, 132 of which decide what happens,
   and 131 of those do not mention a player on their own line at all. Every sport resolves from two team numbers
   (`playGame(rng, eloH, eloA, planH, planA, opts)`), so a man's rating decides whether he is NAMED and never
   whether he SUCCEEDS. Ian: "Every pixel of player movement and action should ultimately be determined by their
   rating. That's how the real world works."

   These take the DIFFERENCE between the two men, never a rating against a fixed reference, and that is a measured
   decision rather than a convenience. Mean rating by sport (tools/measure/rating-shape.js): football 54.57 sd 9.59,
   baseball 53.85 sd 7.81, hockey 50.79 sd 7.75, basketball 50.60 sd 8.35, and soccer 41.27 sd 14.15, which is six
   tiers deep. A reference of 50 would be wrong in all five and badly wrong in soccer. A difference is 0 on average
   wherever both men come from the same pool, so a league's rates are preserved BY CONSTRUCTION, not by tuning.

   `w` is logit points per rating point, so each sport sets how hard the rating presses. Soccer's spread is nearly
   twice hockey's, so the same `w` does not mean the same thing in both, and each wiring is calibrated on its own. */
function actorNum(x){ if(x==null)return null; if(typeof x==="number")return x;
  return (typeof x.r==="number")?x.r:null }
/* yes or no, with the same mean as `base` when the two men are equal */
function actorRoll(rng, actor, opp, base, w){
  const b=Math.max(1e-6,Math.min(1-1e-6,base));
  if(typeof ENGINE_V==="undefined"||ENGINE_V<60)return rng.r()<base;
  const a=actorNum(actor), o=actorNum(opp);
  if(a===null||o===null)return rng.r()<base;      // no man to hand it: the old behaviour, so a wiring may be partial
  const z=Math.log(b/(1-b))+(a-o)*(w||0);
  return rng.r()<1/(1+Math.exp(-z)) }
/* how far / how long / how many: a multiplier that is exactly 1 when the two men are equal */
function actorScale(actor, opp, w){
  if(typeof ENGINE_V==="undefined"||ENGINE_V<60)return 1;
  const a=actorNum(actor), o=actorNum(opp);
  if(a===null||o===null)return 1;
  return Math.exp((a-o)*(w||0)) }
/* ====================================================================================================== */
                                      // 4: round 74, players' lines from the game's own record (Season._creditV4)
                                      // 5: round 75, baseball's hitters and pitchers by their own ratings (BS5)
                                      // 6: round 77, baseball's running game, named relievers, the scorer's decisions (BS6)
                                      // 7: round 79, baseball: a pinch hitter can't pinch-hit twice
                                      // 8: round 80, football: a drive after a strategy call starts where it stood
                                      // 9: round 85, the computer's clubs trade with each other on deadline day (core 98_trades_cpu)
                                      // 10-12: rounds 87-89, the attributes play (baseball, basketball, hockey and soccer)
                                      // 13: round 90, hockey's goals and assists credited with less lean and more rating (HK13)
                                      // 19: round 101, football: a touchdown's yards never longer than the field the drive had
                                      // 20: round 106, football: a stalled drive's fourth and N follows how far it got (10 - gain from a fresh first down at least; the goal line when goal to go)
                                      // 21: round 107, the box score's lines agree with its own scoring (football: a man's touchdown yards inside his yards)
function schedOrder(pool,left,rng){
  if(SCHED_V<2){ pool.sort((x,y)=>(left[y.home]+left[y.away])-(left[x.home]+left[x.away])+rng.gauss(0,0.8)); return pool }
  const key=pool.map((g,i)=>({g:g,i:i,k:left[g.home]+left[g.away]+rng.gauss(0,0.8)}));
  key.sort((a,b)=>(b.k-a.k)||(a.i-b.i));
  key.forEach((x,i)=>pool[i]=x.g); return pool;
}
class RNG{
  // mulberry32 with its state on the object (this.a), so a save can keep it: the same numbers as the
  // closure, which hid it (a schedule lock needs it: rebuild)
  constructor(seed){ this.a=seed|0; this.sp=null;
    this.f=()=>{ let a=this.a|0; a=a+0x6D2B79F5|0; this.a=a; let t=Math.imul(a^a>>>15,1|a);
      t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296 } }
  r(){return this.f()}
  int(n){return Math.floor(this.f()*n)}
  range(a,b){return a+this.f()*(b-a)}
  pick(a){return a[this.int(a.length)]}
  gauss(m,s){
    if(this.sp!==null){const v=this.sp;this.sp=null;return m+s*v}
    let u=0,v=0;while(u===0)u=this.f();while(v===0)v=this.f();
    const R=Math.sqrt(-2*Math.log(u));this.sp=R*Math.sin(2*Math.PI*v);
    return m+s*R*Math.cos(2*Math.PI*v)}
  shuffle(a){for(let i=a.length-1;i>0;i--){const j=this.int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
}

/* ============ home fields ============ */
/* Not every stadium is the same place. A handful are genuinely miserable to
   visit; most are ordinary; some are half empty in November. */

function homeField(u,t){
  if(LEAGUE.homeField)return LEAGUE.homeField(u,t);
  const prog=(u&&u.program&&u.program[t])!==undefined?u.program[t]:1500;
  const base=39+Math.max(0,Math.min(1,(prog-1150)/900))*30;
  return Math.round(base+(LEAGUE.venues[t]||8));
}

/* a venue against the rest of its league: the pros' home edges differ by a
   few Elo, college's by tens, so where it ranks is what reads true */
function venueLabel(v,all){
  if(all&&all.length>4){ const lo=Math.min(...all), hi=Math.max(...all);
    if(hi-lo<1)return "a normal road game";
    const above=all.filter(x=>x>v).length/all.length;
    if(above<0.1)return "one of the toughest places to play in the "+(LEAGUE.classes&&LEAGUE.classes.length?"country":"league");
    if(above<0.3)return "a tough place to play";
    if(above<0.8)return "a normal road game";
    return "an easier trip than most" }
  if(v>=88)return "one of the hardest places to play in the country";
  if(v>=76)return "a genuinely hostile road trip";
  if(v>=64)return "a real home-field edge";
  if(v>=52)return "a normal road game";
  return "not a difficult place to visit";
}

/* ============ team identity ============ */
function _hx(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function _lum(c){const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});
  return .2126*r+.7152*g+.0722*b}
function _mix(c,t,p){return c.map((v,i)=>Math.round(v+(t[i]-v)*p))}
const _READ={};
function teamColor(t){                    // raw brand color
  return LEAGUE.colors[t]||"#F4A63A";
}
function teamInk(t){                      // brand color, lightened until legible on dark
  if(_READ[t])return _READ[t];
  let c=_hx(LEAGUE.colors[t]||"#F4A63A"), p=0;
  while(_lum(c)<0.30&&p<0.85){p+=0.08;c=_mix(_hx(LEAGUE.colors[t]||"#F4A63A"),[255,255,255],p)}
  const out="#"+c.map(v=>v.toString(16).padStart(2,"0")).join("");
  _READ[t]=out; return out;
}

/* ============ constants ============ */
const K=32;                  // Elo update factor

function divisionOf(u,t){
  const c=(u&&u.conf&&u.conf[t])||CONF[t];
  const D=LEAGUE.conf.divisions[c]; if(!D)return null;
  for(const k in D)if(D[k].indexOf(t)>=0)return k;
  // a newcomer joins whichever side is thinner
  const sizes=Object.keys(D).map(k=>[k,D[k].length]).sort((a,b)=>a[1]-b[1]);
  D[sizes[0][0]].push(t);
  return sizes[0][0];
}
function hasDivisions(c){return !!LEAGUE.conf.divisions[c]}
function divisionNames(c){return LEAGUE.conf.divisions[c]?Object.keys(LEAGUE.conf.divisions[c]).sort():[]}
const NAMES=LEAGUE.teams.map(t=>t[0]);
let CONF=Object.fromEntries(LEAGUE.teams.map(t=>[t[0],t[2]]));
function syncConf(u){
  if(u&&u.conf)NAMES.forEach(t=>{if(u.conf[t])CONF[t]=u.conf[t]});
  else if(u){u.conf={};NAMES.forEach(t=>u.conf[t]=CONF[t])}
}

/* ============ Elo ============ */
/* Games are played by the sport layer's drive engine (playGame). */
function eloUpdate(eW,eL,mAbs,winHome,neutral){
  const hfa=neutral?0:LEAGUE.tuning.hfa;
  const diff=winHome?(eW+hfa-eL):(eW-eL-hfa);
  const exp=1/(1+Math.pow(10,-diff/400));
  const mov=Math.log(mAbs+1)*(2.2/(0.001*diff+2.2));
  return K*mov*(1-exp);
}

/* ============ talent ============ */
const REST_HZ=0.5, INJ_HAZARD=0.085,QB_SHARE=0.18,DEV_SD=4.2,AR_SD=5,AR_DECAY=0.8,
      COLLAPSE_P=0.018,BREAKOUT_P=0.018;
const BODY=["OL","WR1","RB1","EDGE","CB1","LB","TE","S"];
function iscale(r){return 0.70+0.45*Math.max(0,Math.min(1,(r-1150)/900))}
/* The per-step rates below (drift, injuries, sudden swings) were set for a
   season of a dozen or so steps. A league with many more (the NBA plays 90
   game dates) sets tuning.talentSteps: rates are scaled so a whole season
   varies as much as one of that many steps, and injuries last as many games.
   Unset, nothing changes. */
/* engine 25 (review round): a league's injuries (tuning.inj25 {hz, mul, cap}): how often a starter goes down (a share of
   the old rate), what it costs (his drop to the backup, times a draw from mul; it was 1.05-2.1 everywhere) and the most
   one injury can cost in rating points. College basketball's thin benches let one injury cost up to ~460 points (a
   starter in the 80s over a backup in the 30s): a tester saw one injury move a game's chance from 49% to 82%. Unset,
   the old rates. Same draws either way. */
function injTune25(){ const T=typeof ENGINE_V!=="undefined"&&ENGINE_V>=25&&LEAGUE.tuning&&LEAGUE.tuning.inj25;
  return {hz:T&&T.hz||1, mul:T&&T.mul||[1.05,2.1], cap:T&&T.cap||1e9} }
/* how likely a club is to lose a man this week. own: without the part that only the finished match settles (soccer: the legs it took), which can only raise it */
function injHaz(T,t,w,rest,own){ return INJ_HAZARD*talentScale()*rest*injTune25().hz*(typeof deployHazard==="function"?deployHazard(t):1)*(!own&&typeof sportInjMul==="function"&&typeof SEA!=="undefined"&&SEA&&SEA.talent===T?sportInjMul(t,w):1) }
function talentScale(){const T=LEAGUE.tuning&&LEAGUE.tuning.talentSteps; return T?T/LEAGUE.weeks:1}
/* engine 25: how much a rating gap counts in a league's games (tuning.gap25; unset, 1): the spread of a league's results
   without re-rating every club (and with the same ratings, the shown chances' curve: wpK25) */
function gapScale25(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=25&&LEAGUE.tuning&&LEAGUE.tuning.gap25?LEAGUE.tuning.gap25:1 }

/* ============ engine 26: long careers (review round 2, test/longrun.js) ============ */
/* A league in its twentieth season should look like the real league, as it does in its first. Measured on engine 25:
   ratings passed the 0-99 scale (104 in hockey, 100 in baseball), the NBA's best player rose 75 to 89, hockey's goals a
   game 6.2 to 8.4, baseball hit .400 in a third of late seasons. Causes: a breakout raised a man's potential with no
   ceiling, so leaps compounded; development spread gains by age so the league's shape leaned (hockey: toward Skating);
   every offseason ran on one random tape (core 99_app commitOffseason). Players peaked at 25. The fix, for summers
   that close a season played on engine 26 (a season begun on 25 keeps its own summer):
   - a ceiling for each man, drawn once from his name (no dice): his scouted potential plus what it hides; a
     breakout reveals it and can't pass it, and nothing passes 99 (ceil26, develop26)
   - an aging curve that rises to 25, holds 26-28, eases at 29 and falls faster from 31, by position in each league
     (quarterbacks, goalies, keepers and pitchers later: each league's AGE26) (ageBase26)
   - each summer the league's ratings are re-centred on its own opening mean and spread (REF26: the starters of ten
     fresh universes), with each man rounded by his own hash so a small shift moves the league, not nobody
     (recentre26); the attributes' average lean likewise (attrRecentre26, core 93_attrs)
   - the summer's dice are the career's own (core 99_app offseasonRng). */
function eng26(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=26 }
function eng44(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=44 }   // round 136: one ledger, about 20 attributes for every position group
/* the mean summer change before the cap at potential, by effective age (age less the position's shift) */
/* engine 60.99998 (2 January 2027), hockey, baseball and pro basketball: the good ones play on. A career opened with about 74 hockey regulars, 73 in baseball and 17 in pro basketball of 34 or older, as the real leagues have (64, 55 and 14), and three summers
   later there were 9, 11 and 1: four in ten retired at 34 and nine in ten at 36 however good they still were, every man lost three to five points a summer from 33, no club kept or signed one past 33 unless he stood well above a starter, and three in ten of everybody
   under 55, which is half of hockey, retired each summer from 29. Now how good he still is decides it: who retires (retireOdds, 94_staffplan), who is kept (vetKeep) and who is signed (vetMax) */
/* ---- engine 60.99998, season realism (Ian, 2 January 2027: "if it is like close to real life i am fine, it is only when it is far off"): what was far off in the realism check of 31 December. tr: trades on deadline day, at most; mk: in a hundred
   men of 28 or more (and younger; of 32 and over one in ten, because a club that lets such a man go may be the last that wants him) whose deal is up, how many test the market though their club would have kept them; the best of the rest are signed late, for less, before anybody leaves the league */
const TRU={tr:{nhl:20,mlb:22,nfl:10},mk:{nhl:[45,20],mlb:[45,20],nba:[30,12],nfl:[45,25]},min:{nhl:50,mlb:50,nba:46,nfl:54}};
function truV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.99998 }
/* the men a computer club keeps (its plan, less those who would rather see what they are worth) */
function truPlan(plan,R,t,y){ const M=truV()&&TRU.mk[LEAGUE.id]; if(!M)return plan; const o=Object.assign({},plan);
  R.forEach((p,i)=>{ if(p&&o[i]&&p.k&&p.k.yrs<=1&&(strHash("mk|"+p.n+"|"+t+"|"+y)>>>0)%100<(p.age>=32?10:p.age>=28?M[0]:M[1]))o[i]=false }); return o }
/* late in the summer: a good man nobody has signed takes less. X: {pay,res,cap(t),end(R,i),gain,put(t,p,cost)}; human: the coaches' own clubs, left alone */
function truLate(pool,human,X){ if(!truV())return; const lo=TRU.min[LEAGUE.id]; if(!lo)return;
  for(let q=0;q<2;q++)pool.filter(p=>!p.signed&&p.r>=lo-(p.age>=32?4:0)&&p.age<41).sort((a,b)=>b.r-a.r||(a.n<b.n?-1:1)).forEach(p=>{ if(p.signed)return; let b=null, bv=0.02;
    NAMES.forEach(t=>{ if(human[t])return; const R=X.R(t), e=X.end(R,p.i); if(e&&e.keep)return; const c=Math.round(Math.max(0.9,p.ask*(q?0.45:0.7))*10)/10; if(X.pay(R)+c+X.res(R)>X.cap(t))return;
      const v=X.gain(R,p)*(t===p.from?0.6:1); if(v>bv){ bv=v; b=[t,c] } }); if(b)X.put(b[0],p,b[1]) }) }
const VET_V=60.99998, VETQ={d:{31:-0.5,32:-0.8,33:-1.1,34:-1.4,35:-1.8},d9:-2.3,ez:3,pool:50,ret:{32:0.03,33:0.05,34:0.08,35:0.12,36:0.17,37:0.23,38:0.31,39:0.41,40:0.52},r9:0.66,low:{29:0.03,30:0.05,31:0.08,32:0.12,33:0.16},l9:0.2};
function vetV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=VET_V&&(LEAGUE.id==="nhl"||LEAGUE.id==="mlb"||LEAGUE.id==="nba") }
/* a: his age as his position counts it; bar: what the league asks of a starter */
const vetKeep=(p,a,bar)=>a<=34||a<=42&&p.r>=bar-(a<=36?6:3);
/* ez: a man of 31 or more is kept or signed a little below the usual bar, because the man who would have his place is a teenager or a filler; pool: and goes on the market instead of out of the league */
const vetEz=p=>vetV()&&p.age>=31?VETQ.ez:0, vetPool=(p,x)=>vetV()&&p.age>=30?Math.min(x,VETQ.pool):x;
const vetMax=m=>vetV()?{contend:41,balanced:37,young:30}:m;
function vetRet(p,a,bar){ const d=p.r-bar, Q=VETQ, o=a<32?0:a>40?Q.r9:Q.ret[a]; return o*(d>=6?0.5:d>=0?0.8:d>=-6?1.2:1.6)+(d<-7&&a>=29?a>33?Q.l9:Q.low[a]:0) }
function ageBase26(a){ if(a>=31&&vetV())return a>35?VETQ.d9:VETQ.d[a]; return a<=21?2.8:a<=22?2.4:a<=23?1.9:a<=24?1.5:a<=25?1.2:a<=26?1.0:a<=27?0.9:a<=28?0.8:a<=29?0.5
  :a<=30?-0.2:a<=31?-1.0:a<=32?-2.0:a<=33?-3.0:a<=34?-4.0:-5.4 }
const CEIL26_SD=4;   // how much a scouted potential hides: |N(0,4)|, mean +3.2, one man in fourteen 7 or more
function ceil26(u,p){
  if(p.cl==null){ const R=new RNG((strHash("ceil|"+((u&&u.seed)||0)+"|"+p.n+"|"+String(p.p).replace(/\d+$/,""))>>>0)||1);
    const b=p.pot||p.r;   // less hidden near the top: a scouted 90 hides little (the top 1% held its level)
    p.cl=Math.min(99,Math.max(b,Math.round(b+Math.abs(R.gauss(0,CEIL26_SD*Math.max(0.2,Math.min(1,(99-b)/25))))))) }
  return Math.min(99,p.cl) }
/* one man's summer (the pro leagues): mu his mean change, a his effective age. o.leap the breakout odds (young men),
   o.floor the lowest rating, o.step the most one summer can add (soccer) */
function develop26(u,p,a,mu,rng,o){
  let g=rng.gauss(mu,2.0);
  if(o.leap&&a<=25&&rng.r()<o.leap){
    const L=rng.range(4,9), cl=ceil26(u,p), room=cl-Math.round(p.r+g);
    if(room>=2){ const leap=Math.min(L,room); p.pot=Math.max(p.pot,Math.min(cl,Math.round(p.r+g+leap+2))); g+=leap; p.leap=u.year } }
  // where a gain stops: a young man (to 25) at his ceiling, not at the scouts' potential; a man in his prime at the
  // potential or a point past his best so far, so a bad summer can be won back (capped at the potential alone, a
  // 28-year-old at it could only lose, and the league peaked at 25; capped at the ceiling, prime men drifted upward
  // and the best player climbed 82 to 89 in twenty NFL seasons)
  const top=a<=25?Math.max(p.pot,ceil26(u,p)):Math.max(p.pot,Math.min(ceil26(u,p),(p.peak||p.r)+1));
  const step=o.step?Math.min(g,o.step):g;
  p.r=Math.round(Math.max(o.floor||35,Math.min(g>0?top:99,p.r+step)));
  if(a>=29)p.pot=Math.max(p.r,Math.min(p.pot,p.r+1));
  p.pot=Math.min(99,Math.max(p.pot,p.r)) }
/* engine 60.95: a man who changed clubs as a free agent has his birthday and his year like everyone else. He was in the
   pool while the clubs aged their own men, so until now he skipped both. It comes once he has signed: a club bids on
   the man it saw last season, as it does when it keeps its own. His own dice, so nobody else's summer moves */
function moversYear(u,pool,rep,o){ if(!pool.some(p=>p._mv))return; const rng=new RNG(((u.seed||0)^(u.year*7349)^0x5a17)>>>0);
  pool.forEach(p=>{ if(!p._mv)return; delete p._mv; let t=null,i=-1; for(const n of NAMES){ i=u.roster[n].indexOf(p); if(i>=0){ t=n; break } } if(!t)return;
    const was=p.r, c=u.coach[t], q=(m,s)=>m&&m[t]?stfQ(m[t],s,"teach"):0; p.age++; p.c=p.age; const a=p.age-age26(p);
    develop26(u,p,a,ageBase26(a)+c.q*0.02+(q(u.oc,"oc")+q(u.dc,"dc"))*0.01+(a<=29?orgEdge(u,t)*0.75:0)+(o.age?o.age(a):0),rng,o);
    p.peak=Math.max(p.peak||0,p.r); if(p.r-was>=5&&rep.grew&&rep.grew[t])rep.grew[t].push({n:p.n,p:p.p,age:p.age,from:was,to:p.r,leap:p.leap===u.year}) }) }
/* the starters' mean and spread as a career opens (ten fresh universes each, Nov 2026). Soccer by division (the
   pyramid's levels are its own: held as one, the Premier League's spread was squeezed to 4 in twenty summers) */
const REF26={nfl:{m:66.7,s:5.85,t:81.6}, nba:{m:59.6,s:6.16,t:74.2}, nhl:{m:59.6,s:5.97,t:73.8}, mlb:{m:59.2,s:5.57,t:73.8},
  cfb:{m:61.1,s:10.86}, ncaab:{m:61.9,s:10.96},
  epl:{PL:{m:70.8,s:10.15,t:93.8},CH:{m:58.3,s:7.04,t:75.7},L1:{m:52.8,s:7.63,t:71.0},L2:{m:47.9,s:6.71,t:62.9},NL:{m:41.8,s:6.48,t:57.3},
    NN:{m:37.6,s:6.72,t:53.0},NS:{m:38.8,s:6.70,t:54.1}}};   // t: the top 1% of starters (at least three men), its mean (college: no ceilings, and its tails held without it: test/longrun.js)
/* each position's starters against the league's (soccer: against their division's), as a career opens (same universes) */
const REFPOS26={nfl:{QB:-1.7,RB:0.9,WR:0.3,S:0.3}, cfb:{QB:0.4,RB:0.4,DT:-0.3,CB:-0.4,S:-0.3}, nba:{SF:0.3}, ncaab:{SG:0.3,C:-0.3},
  nhl:{D:-0.3}, epl:{}, mlb:{SS:-0.4,LF:-0.4,DH:-0.3,SP:0.3,CL:0.6}};
function hash01(x){ return (strHash(x)%100003)/100003 }
/* round 112: the clubs people coach (you, and each seat of a shared career) */
function humanTeams26(){ const H=new Set(); if(typeof S!=="undefined"&&S){ if(S.myTeam)H.add(S.myTeam); (S.coaches||[]).forEach(c=>{ if(c&&c.myTeam)H.add(c.myTeam) }) } return H }
function recentre26(u){
  const R=REF26[LEAGUE.id]; if(!R||!u||!u.roster)return null;
  const byDiv=R.m==null, groups={};
  NAMES.forEach(t=>{ const g=byDiv?(u.conf&&u.conf[t]):"all"; if(g&&(!byDiv||R[g]))(groups[g]=groups[g]||[]).push(t) });
  const lo=LEAGUE.id==="epl"?20:(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab")?30:35, out={};
  Object.keys(groups).forEach(g=>{
    const ref=byDiv?R[g]:R, T=groups[g];
    // round 112: the level read from the other clubs only, so your own summer (a recruiting board, a signing) moves no
    // other club's ratings (test/recruiting.js); your club is still mapped with the rest
    const own=t=>humanTeams26().has(t);
    // round 115 (hockey's full squad): nor a man who left your club this summer (released for the cap and signed elsewhere
    // with the summer he had with you: test/lines.js); the other games keep their old reading until their squads come
    const H26=humanTeams26(), left=p=>LEAGUE.id==="nhl"&&ENGINE_NOW>=28&&p.from&&H26.has(p.from)&&p.joined===u.year;
    const st=[]; T.forEach(t=>{ if(own(t))return; (u.roster[t]||[]).forEach((p,i)=>{ if(p&&p.r!=null&&i<POS.length&&!left(p))st.push(p.r) }) });
    if(st.length<10)return;
    const m=st.reduce((s,x)=>s+x,0)/st.length, s=Math.sqrt(st.reduce((q,x)=>q+(x-m)*(x-m),0)/st.length); if(!(s>0))return;
    // the level is held both ways; the spread only from above: never wider than it opened (a narrower league is the
    // market's doing: weak clubs fill their gaps in free agency, and stretching it back would move every man each summer)
    /* engine 60.95, soccer: and from below. Its market levels the divisions faster than any other game's: in ten seasons the Premier League's spread went from 10.6 to 8, its best man from 95 to 88, its top scorer from 35 to 27 and
       its goals from 3.0 a match to 2.6 (30 December 2026, four careers, the live build the same). A summer wins back at most an eighth of the spread, so nobody jumps */
    const k=Math.min(typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95&&byDiv?1.125:1,ref.s/s), map0=(v,h,q)=>Math.floor(ref.m+(v-m)*(q&&v<m?1:k)+h);   /* widened, the men behind the starters are not pushed down with the weak ones */
    T.forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ const map=(v,h)=>map0(v,h,k>1&&i>=POS.length); if(!p||p.r==null)return;
      const h=hash01("rc|"+p.n+"|"+u.year);
      p.r=Math.max(lo,Math.min(99,map(p.r,h)));
      if(p.pot!=null)p.pot=Math.min(99,Math.max(p.r,map(p.pot,h)));
      if(p.cl!=null)p.cl=Math.min(99,Math.max(p.pot!=null?p.pot:p.r,map(p.cl,h))) }));
    // the top 1% held too, from above (each man's hidden ceiling made a few more stars than the opening league had: the
    // NBA's top three 74 to 78 in ten summers): what lies past the top tenth is drawn in toward it
    if(ref.t){ const v=[]; T.forEach(t=>{ if(own(t))return; (u.roster[t]||[]).forEach((p,i)=>{ if(p&&p.r!=null&&i<POS.length&&!left(p))v.push(p.r) }) }); v.sort((a,b)=>b-a);
      const n=Math.max(3,Math.round(v.length*0.01)), top=v.slice(0,n).reduce((a,b)=>a+b,0)/n, q=v[Math.floor(v.length*0.10)];
      if(top>ref.t&&top>q+1){ const k2=Math.max(0,(ref.t-q)/(top-q)), tm=(x,h)=>x>q?Math.floor(q+(x-q)*k2+h):x;
        T.forEach(t=>(u.roster[t]||[]).forEach(p=>{ if(!p||p.r==null)return; const h=hash01("rt|"+p.n+"|"+u.year);
          p.r=tm(p.r,h); if(p.pot!=null)p.pot=Math.min(99,Math.max(p.r,tm(p.pot,h))); if(p.cl!=null)p.cl=Math.min(99,Math.max(p.pot!=null?p.pot:p.r,tm(p.cl,h))) })) } }
    out[g]={m:Math.round(m*100)/100,s:Math.round(s*100)/100} });
  // each position held at its opening place in the league (a later peak would otherwise lift a whole position: soccer's
  // keepers +2.3 against the field in six summers, its scoring 1.49 to 1.2 a side; pro football's quarterbacks likewise)
  const RP=REFPOS26[LEAGUE.id]||{}, res={}, gm={};
  const own=t=>humanTeams26().has(t);   // round 112: read from the other clubs (above)
  const H2=humanTeams26(), left2=p=>LEAGUE.id==="nhl"&&ENGINE_NOW>=28&&p.from&&H2.has(p.from)&&p.joined===u.year;   // round 115 (above)
  Object.keys(groups).forEach(g=>{ const st=[]; groups[g].forEach(t=>{ if(own(t))return; (u.roster[t]||[]).forEach((p,i)=>{ if(p&&p.r!=null&&i<POS.length&&!left2(p))st.push(p) }) });
    if(!st.length)return; const m=st.reduce((a,p)=>a+p.r,0)/st.length;
    st.forEach(p=>{ const P=String(p.p).replace(/\d+$/,""), x=res[P]=res[P]||[0,0]; x[0]+=p.r-m; x[1]++ }) });
  const sh={}; Object.keys(res).forEach(P=>{ if(res[P][1]>=8)sh[P]=(RP[P]||0)-res[P][0]/res[P][1] }); out.pos=sh;
  NAMES.forEach(t=>(u.roster[t]||[]).forEach(p=>{ if(!p||p.r==null)return; const d=sh[String(p.p).replace(/\d+$/,"")]; if(!d)return;
    const h=hash01("rp|"+p.n+"|"+u.year), mv=v=>Math.floor(v+d+h);
    p.r=Math.max(lo,Math.min(99,mv(p.r)));
    if(p.pot!=null)p.pot=Math.min(99,Math.max(p.r,mv(p.pot)));
    if(p.cl!=null)p.cl=Math.min(99,Math.max(p.pot!=null?p.pot:p.r,mv(p.cl))) }));
  const first=byDiv?out[LEAGUE.conf.order[0]]:out.all; if(!first)return null;
  return Object.assign({m:first.m,s:first.s,pos:out.pos},byDiv?{div:out}:{}) }
/* college: the programs' spread held to the opening one (with no anchor, football's programs drifted apart every
   year: sd 204 to 283 Elo in twenty seasons, its weakest rosters with them); the level both ways, the spread from above */
function programRecentre26(u){
  if(!u||!u.program||!LEAGUE.teams)return;
  if(!programRecentre26.ref){ const E=LEAGUE.teams.map(t=>t[1]), m=E.reduce((s,x)=>s+x,0)/E.length;
    programRecentre26.ref={m:m,s:Math.sqrt(E.reduce((q,x)=>q+(x-m)*(x-m),0)/E.length)} }
  const ref=programRecentre26.ref, P=NAMES.map(t=>u.program[t]).filter(v=>v!=null); if(P.length<10)return;
  const m=P.reduce((s,x)=>s+x,0)/P.length, s=Math.sqrt(P.reduce((q,x)=>q+(x-m)*(x-m),0)/P.length); if(!(s>0))return;
  const k=Math.min(1,ref.s/s);
  NAMES.forEach(t=>{ if(u.program[t]!=null)u.program[t]=ref.m+(u.program[t]-m)*k }) }

class Talent{
  constructor(rng,base,roster){
    this.rng=rng;this.base=Object.assign({},base);
    this.roster=roster||null;
    this.slope={};this.ar={};this.inj={};this.log={};
    const K=talentScale();
    NAMES.forEach(t=>{this.slope[t]=rng.gauss(0,DEV_SD)*K;this.ar[t]=0;
      this.inj[t]=[];this.log[t]=[]});
  }
  eff(t,w){
    let s=0; this.inj[t].forEach(e=>{if(e.w>0)s+=e.m});
    return this.base[t]+this.slope[t]*w+this.ar[t]+s;
  }
  /* round 145: a club the talent system does not model has no injured men, so answer [] instead of throwing.
     Talent's constructor fills this.inj for NAMES only, so soccer's 31 continental clubs (88_euro), which live in
     the roster map and not in NAMES, made this throw. It is reached on a European tie through
     scPlayer -> scScorer -> scEventTextIn, whose caller in soccer/72_highlights.js is `try{...}catch(er){}`, so
     the crash was swallowed and the booking rendered as "". That is the 5 of 103461 sc-pb failures: measured
     to Bayern Munich by name, in the roster, not in NAMES, continental.
     Inert for every club in NAMES, where this.inj[t] always exists, so no engine gate: an engine-45 career has
     no continental clubs and never reaches the guard. */
  active(t){ const L=this.inj[t], A=L?L.filter(e=>e.w>0):[], z=typeof phGone==="function"?phGone(this,t):null; if(z&&!A.some(e=>e.idx===z.idx))A.push(z); return A }   /* 60.993: and a man who has gone off hurt in the match on screen (59_playhurt) */
  /* round 146: enrol a club this system does not model, WITHOUT touching this.rng. The constructor draws a
     development slope per club (NAMES.forEach with rng.gauss), so enrolling there would move every league
     result in every career. An enrolled club gets slope 0 and ar 0, and advance() iterates NAMES, so it never
     develops, is never injured, and consumes no randomness: adding one cannot change a league season.
     Soccer's 31 continental clubs (88_euro) need this because a watchable European tie reaches the live engine
     through matchupElo, which calls talent.eff for BOTH clubs, and eff indexes base, slope, ar and inj by club.
     Returns false if the club is already known, so calling it twice is safe on a reload. */
  enrol(t,base){ if(this.inj[t])return false;
    this.base[t]=base; this.slope[t]=0; this.ar[t]=0; this.inj[t]=[]; this.log[t]=[]; return true }
  advance(w){
    const r=this.rng, K=talentScale();
    NAMES.forEach(t=>{
      const q=typeof injOwn==="function"&&injOwn()&&this.roster?injRng(this,t,w):r;   /* 60.5: a club's injuries on dice of their own (97_hurt): a watched match can show the man the week rules out */
      this.inj[t].forEach(e=>e.w--);
      this.inj[t].filter(e=>e.w<=0).forEach(e=>
        this.log[t].push({wk:w,kind:"back",what:e.k,mag:0}));
      this.inj[t]=this.inj[t].filter(e=>e.w>0);
      const sc=iscale(this.base[t]);
      // starters rested in a decided game: the minutes they sat can't hurt them (REST_HZ; the same dice, so a rest
      // only ever removes an injury, never adds one elsewhere)
      const rest=(typeof SEA!=="undefined"&&SEA&&SEA.talent===this&&SEA.restAt&&SEA.restAt[t]===w-1)?REST_HZ:1;
      const IJ=injTune25();
      if(typeof cuV==="function"&&cuV()&&this.roster)cuAdvance(this,t,w,rest);   /* 60.9997 (60_callups.js) */
      else if(q.r()<injHaz(this,t,w,rest)){   // soccer (engine 26): a club whose starters were short of condition   // hockey: riding your top players gets more of them hurt
        if(this.roster){
          // pick a starter, weighted toward the positions that take hits
          let idx=pickInjuredPos(q); if(typeof sportInjSlot==="function")idx=sportInjSlot(this.roster[t],t,idx,w);   // round 117 (soccer, engine 30): which of the unit's starters, by hash (no die)
          const pl=this.roster[t][idx];
          if(!this.inj[t].some(e=>e.idx===idx)){
            const sev=q.r();
            const wk=Math.max(1,Math.round((sev<0.12?14:q.pick([1,2,2,3,4,5,6]))/K));
            const m=Math.max(-IJ.cap,injuryCost(this.roster[t],idx,this.inj[t])*q.range(IJ.mul[0],IJ.mul[1]));   // round 119: who's hurt already (pro football four deep reads it; the others ignore it)
            this.inj[t].push({m:m,w:wk,k:pl.p,idx:idx,who:pl.n,rating:pl.r});
            this.log[t].push({wk:w,kind:"injury",what:pl.p,who:pl.n,
                              mag:Math.round(m),weeks:wk});
          }
        }else{
          let m,wk,k;
          if(r.r()<QB_SHARE){m=-r.range(85,190)*sc;wk=r.pick([2,3,4,5,6,14]);k="QB1"}
          else{m=-r.range(20,75)*sc;wk=r.pick([1,2,2,3,4,6]);k=r.pick(BODY)}
          this.inj[t].push({m:m,w:wk,k:k});
          this.log[t].push({wk:w,kind:"injury",what:k,mag:Math.round(m),weeks:wk});
        }
      }
      if(typeof sportInjExtra==="function"&&this.roster&&!(typeof cuV==="function"&&cuV()))sportInjExtra(this,t,w,INJ_HAZARD*K*rest*IJ.hz);   // round 119 (pro football, engine 32): the backups' knocks, on their own dice (football 11_deep)
      if(r.r()<COLLAPSE_P*K){const d=-r.range(40,110)*sc;this.base[t]+=d;
        this.log[t].push({wk:w,kind:"collapse",what:"locker room",mag:Math.round(d)})}
      else if(r.r()<BREAKOUT_P*K){const d=r.range(35,95)*sc;this.base[t]+=d;
        this.log[t].push({wk:w,kind:"breakout",what:"scheme unlock",mag:Math.round(d)})}
      this.ar[t]=this.ar[t]*AR_DECAY+r.gauss(0,AR_SD);
    });
  }
}


/* ============ coaches ============ */
const FIRST=["Mike","Dave","Chris","Brian","Kevin","Jim","Tom","Matt","Scott","Ryan",
"Marcus","Jalen","Andre","Terrance","Luis","Miguel","Sean","Pat","Dan","Greg","Curt",
"Lance","Wes","Hakeem","Devon","Rashad","Trent","Cole","Brady","Nate","Emmanuel","Kirk",
"Josh","Barry","Hugh","Lincoln","Deion","Willie","Herman","Vance","Bronco","Kalani"];
const LAST=["Whitaker","Bowers","Delgado","Okafor","Hargrove","Castellano","Boone","Mueller",
"Sandoval","Petrakis","Kirwan","Vasquez","Ferrell","Njoku","Sutherland","Barclay","Rossi",
"Hollins","Amaya","Kowalski","Reeves","Chatman","Okoye","Vandiver","Prescott","Blackmon",
"Mahoney","Salazar","Tuiasosopo","Ferrante","Lindgren","Abara","Doucet","Yarborough",
"Ellsworth","Cormier","Nkemdiche","Stanfill","Renfro","Pellerin","Corrales","Satterlee"];

let COACH_ID=1;
function newCoach(rng,prestige){
  // better programs attract better coaches
  const tier=Math.max(0,Math.min(1,(prestige-1150)/900));
  const q=rng.gauss(-24+tier*52, 26);
  return {id:COACH_ID++, n:rng.pick(FIRST)+" "+rng.pick(LAST),
          q:Math.round(Math.max(-58,Math.min(68,q))), t:0, hired:true,
          w:0,l:0,titles:0,confs:0,fired:0,stops:[]};
}

/* Roll a season's results into every coach's career. */
function recordCoaches(u,rec,champion,confChamps,year,drw){
  u.coachLog=u.coachLog||{};
  NAMES.forEach(t=>{
    const c=u.coach[t]; if(!c)return;
    if(c.w===undefined){c.w=0;c.l=0;c.titles=0;c.confs=0;c.fired=0;c.stops=[]}
    if(!c.stops.length||c.stops[c.stops.length-1].team!==t)
      c.stops.push({team:t,from:year,to:year,w:0,l:0,titles:0});
    const st=c.stops[c.stops.length-1];
    const r0=c.r0||[0,0,0];   // he took over during the season: the games before that were the last man's (62_bigmoments.js)
    c.w+=rec[t][0]-r0[0]; c.l+=rec[t][1]-r0[1];
    st.w+=rec[t][0]-r0[0]; st.l+=rec[t][1]-r0[1]; st.to=year;
    if(drw){ const d=(drw[t]||0)-(r0[2]||0); c.d=(c.d||0)+d; st.d=(st.d||0)+d }   // soccer's draws
    if(champion===t){c.titles++; st.titles++}
    if(confChamps&&Object.values(confChamps).indexOf(t)>=0)c.confs++;
  });
}

/* Snapshot of everyone currently employed, for browsing. */
function coachTable(u){
  const out=[];
  NAMES.forEach(t=>{
    const c=u.coach[t]; if(!c)return;
    out.push({team:t,n:c.n,q:c.q,t:c.t,you:!!c.you,interim:c.interim||undefined,since:c.sk?c.since:undefined,
      w:c.w||0,l:c.l||0,d:c.d||0,titles:c.titles||0,confs:c.confs||0,   // soccer: draws too (the table read 54-0-48, Muse)
      stops:(c.stops||[]).slice()});
  });
  return out;
}

function coachGrade(q){
  if(q>=38)return "elite";
  if(q>=18)return "strong";
  if(q>=-5)return "solid";
  if(q>=-25)return "shaky";
  return "overmatched";
}

/* ============ decisions ============ */
const ARCHETYPES=[
 {k:"proven", l:"Proven winner",  bump:16, sd:16,
  d:"Has won at this level before. Expensive, and the expectations arrive with him."},
 {k:"riser",  l:SPORT.riser.l, bump:2, sd:36, d:SPORT.riser.d},
 {k:"builder",l:"Program builder", bump:-4, sd:19, rec:9,
  d:"Wins on the recruiting trail before he wins on Saturdays. Slow burn, high floor."},
 {k:"retread",l:"Veteran retread", bump:-7, sd:11,
  d:"Been fired twice. Knows exactly what he is, and so does everyone else."}
];

function coachCandidates(rng,prestige){
  const tier=Math.max(0,Math.min(1,(prestige-1150)/900));
  const pool=rng.shuffle(ARCHETYPES.slice()).slice(0,3);
  return pool.map(A=>{
    const q=Math.round(Math.max(-58,Math.min(68,
      rng.gauss(-24+tier*52+A.bump, A.sd))));
    // scouting is imperfect: you see a noisy read, not the number
    const seen=q+rng.gauss(0,13);
    return {n:rng.pick(FIRST)+" "+rng.pick(LAST), q:q, arch:A.k, al:A.l, d:A.d,
            rec:A.rec||0, grade:coachGrade(seen)};
  });
}

const PHILOSOPHY={
  win_now: {l:"Win now",  d:"Veterans get every rep. Better this year, thinner next.",
            elo:44, dev:-3.0},
  balanced:{l:"Balanced", d:"Play the best guy at every spot.", elo:0, dev:0},
  build:   {l:"Build",    d:"Young players play through mistakes. Costs you this year.",
            elo:-38, dev:3.2}
};

/* ============ your coaching career ============ */
/* You are the head coach, not the athletic director. You get hired, you get
   fired, and your record follows you to the next job. */
function repGrade(r){
  if(r>=46)return "a national name";
  if(r>=26)return "a hot commodity";
  if(r>=8)return "well regarded";
  if(r>=-10)return "unproven";
  if(r>=-28)return "a hard sell";
  return "radioactive";
}

/* Which jobs would take you, given what you've done. */
function jobMarket(u,rng,rep,openings,current){
  const ceiling=1300+Math.max(0,rep+40)*10;      // reputation opens bigger doors
  const floor=Math.max(1120,ceiling-620);
  const opts=openings.filter(t=>t!==current)
    .filter(t=>u.program[t]<=ceiling&&u.program[t]>=floor)
    .sort((a,b)=>u.program[b]-u.program[a]);
  const picked=[];
  if(opts.length)picked.push(opts[0]);
  if(opts.length>2)picked.push(opts[Math.floor(opts.length/2)]);
  if(opts.length>1)picked.push(opts[opts.length-1]);
  // nobody in range: the weakest opening will still talk to you (a firing is never a forced retirement)
  if(!picked.length){ const last=openings.filter(t=>t!==current).sort((a,b)=>u.program[a]-u.program[b])[0]; if(last)picked.push(last) }
  return [...new Set(picked)].slice(0,3);
}

/* Bigger programs come calling when you overperform at a small one. */
function poachOffers(u,rng,rep,openings,current){
  if(rep<18)return [];
  const mine=u.program[current];
  return openings.filter(t=>t!==current&&u.program[t]>mine+150
    &&u.program[t]<=1240+Math.max(0,rep+30)*12)
    .sort((a,b)=>u.program[b]-u.program[a]).slice(0,2);
}

function repDelta(wins,losses,expWins,program,titles){
  const wp=wins/Math.max(1,wins+losses);
  let d=(wins-expWins)*1.7;
  if(titles.natl)d+=22;
  else if(titles.playoff)d+=8;
  else if(titles.conf)d+=6;
  if(wp<0.34&&wins<expWins)d-=6;   // only if you also missed the mark
  // winning at a small program counts for more
  d*= program<1500?1.25 : program>1850?0.82 : 1.0;
  return d;
}

/* ============ program continuity ============ */
const COACH_ONFIELD=0.55,  // how much coach quality shows up on the field
      COACH_BUILD=0.34,    // how much it compounds into the program each year
      ROOKIE_DIP=-22;
const ROSTER_NOISE=48;
const CARRY=0.45,CHURN_SD=95,RECRUIT=0.16,PROG_NOISE=22,
      // program strength's range: a league may set its own (basketball's is wider)
      P_FLOOR=(LEAGUE.tuning&&LEAGUE.tuning.pFloor)||1120,P_CEIL=(LEAGUE.tuning&&LEAGUE.tuning.pCeil)||2010,HOT_SEAT=0.42,COACH_SD=62,COACH_DIP=-18,PERCEPT_N=34;

/* round 109: a team's strength is made before its season's engine is set (a new career; the offseason, still on the
   finished season's), so a weight gated on the engine (soccer's keeper, posW) is read on the engine the season will play */
function atEngine(v,fn){ const e=ENGINE_V; ENGINE_V=v||e; try{ return fn() }finally{ ENGINE_V=e } }
/* The Moment's games and the opening's were found on one engine and are played on it, whatever the build's is: a career begun from an opening takes the new one at its first summer, like any other (1 January 2027) */
let NEW_ENG=null;
function newUniverse(seed){
  if(typeof sportPosSet==="function")sportPosSet(null);   /* made ten wide; taken up after (sportAdopt) */
  const rng=new RNG(seed);
  const Y0=(NEW_ENG||ENGINE_NOW)>=60.9995&&LEAGUE.y0||2026;   /* the first season: baseball's 2026 is over (Ian, 31 December 2026) */
  const u={seed:seed,year:Y0,program:{},perceived:{},trueBase:{},
           tenure:{},bad:{},history:[],rng:seed,engV:NEW_ENG||ENGINE_NOW};   // round 71: on the current engine
  // round 136 (engine 44): nothing banked yet, so nothing for round 93's repair (core 99_app carFix) to give back; it ran on every new
  // career's first load and took a game a season off every real man's career (Hockey: 403 games against seasons of 408)
  if(u.engV>=44)u.carFix=1;
  u.coach={}; u.roster={}; u.oc={}; u.dc={}; u.conf={};
  u.nextRealign=Y0+4+rng.int(4);
  LEAGUE.teams.forEach(t=>u.conf[t[0]]=t[2]);
  const TB_NOISE={};
  /* round 145: soccer's continental field, built from its own rng stream so no draw here moves (see 88_euro) */
  /* build() decides from u.engV, the career's own engine. It must NOT be guarded by LEAGUE.euro.on() here:
     that reads the global ENGINE_V, which is still 1 while a universe is being made, so the guard built nothing. */
  const euroAfter=()=>{ if(LEAGUE.euro&&LEAGUE.euro.build)LEAGUE.euro.build(u,seed) };
  NAT_ENG=u.engV;   // round 115: names by origin on the engine this career plays (core 21_nat); no draw moves
  LEAGUE.teams.forEach(([n,e])=>{
    u.program[n]=e; u.perceived[n]=e;
    u.roster[n]=LEAGUE.offseason.newRoster(rng,e);
    u.oc[n]=newCoordinator(rng,e,"oc"); u.dc[n]=newCoordinator(rng,e,"dc");
    u.trueBase[n]=atEngine(u.engV,()=>rosterElo(u.roster[n]))+(TB_NOISE[n]=rng.gauss(0,26));   // round 109: on the engine its first season plays (soccer's keeper weight)
    u.tenure[n]=1+rng.int(6); u.bad[n]=0;
    const c=newCoach(rng,e); c.t=u.tenure[n]; c.hired=false;
    u.coach[n]=c;
  });
  // round 123 (engine 36): the real league under invented names (core 21_real), where the league carries it; a club's
  // strength then comes from its real men (the same noise, no draw moved)
  // real talent is spread more evenly than the generated clubs' (each generated man is drawn about his club's level), so
  // the clubs' strengths keep their real order and take the generated league's spread (measured: favourites won 0.596
  // against 0.620 in pro football, 0.628 against 0.659 in pro basketball, without it)
  if(typeof realRosters==="function"){ const was=LEAGUE.teams.map(([n])=>u.trueBase[n]);
    if(realRosters(u)){ const now=LEAGUE.teams.map(([n])=>atEngine(u.engV,()=>rosterElo(u.roster[n]))+TB_NOISE[n]);
      // by rank: the strongest real club takes the generated league's strongest figure, and so on, so the top of the
      // league is as top-heavy as calibrated (a mean and spread alone left college basketball's 1 seeds 45% of titles)
      // among the clubs the data covers (soccer: the Premier League's twenty; the pyramid below as generated)
      const has=i=>!!REAL_DATA.clubs[LEAGUE.teams[i][0]], idx=LEAGUE.teams.map((_,i)=>i).filter(has);
      // REAL_DATA.div (soccer, round 128): within each division (core 21_real realRosters)
      const grp=i=>REAL_DATA.div?LEAGUE.teams[i][2]||"":"", G={}; idx.forEach(i=>{ (G[grp(i)]=G[grp(i)]||[]).push(i) });
      Object.values(G).forEach(ix=>{ const gen=ix.map(i=>was[i]).sort((a,b)=>b-a), ord=ix.map(i=>[now[i],i]).sort((a,b)=>b[0]-a[0]);
        ord.forEach(([v,i],k)=>{ u.trueBase[LEAGUE.teams[i][0]]=gen[k] }) }) } }
  NAT_ENG=0;
  euroAfter();   // round 145: after the real clubs' trueBase is settled, and on its own rng
  u._rngState=seed*7919+13;
  if(LEAGUE.onNewUniverse)LEAGUE.onNewUniverse(u);   // a league's own setup of a new career, no dice (pro football's front office)
  NAMES.forEach(t=>distinctStaff(u,t));
  if(LEAGUE.offseason&&LEAGUE.offseason.init)LEAGUE.offseason.init(u);   // a league's own new-universe settings (pro basketball's front office); none elsewhere
  return u;
}

function seatHeat(u,rec,elo,t){
  // expectation is the program's own baseline; heat is falling short of it repeatedly
  const w=rec[t][0], l=rec[t][1], wp=w/Math.max(1,w+l);
  const shortfall=(u.program[t]-elo[t])/((typeof LEAGUE!=="undefined"&&LEAGUE.seatSpread)||45);   // hockey's strengths sit closer together: the same shortfall is a bigger miss
  let heat=u.bad[t]*1.4 + Math.max(0,shortfall) + (wp<HOT_SEAT?1.2:0);
  if(u.coach[t]&&u.coach[t].t<=1)heat-=1.6;         // rookies get a grace year
  if(u.coach[t]&&u.coach[t].q>=30)heat-=0.6;
  return heat;
}

/* Offseason runs in two acts so the player can decide in between.
   Act 1: the coaching carousel. Act 2: rosters, recruiting, development. */
/* The coaching carousel, once per offseason for the whole league.
   users: {team: fired} for every team a person coaches, fired meaning they
   have missed expectations two years running (decided from their grades,
   see openOffseason). A person's job is theirs to lose that way, never the
   carousel's. Each person's part comes back in the ...By maps; the plain
   userOpen/staffOpen/candidates are the first user's, for one-coach games. */
/* no two people on one staff share a first name (a head coach Curt with an
   assistant Curt reads like a bug): a repeat is swapped for another name,
   picked by hash so the game's random draws don't move */
function distinctStaff(u,t){
  const c=u.coach&&u.coach[t], first=x=>x&&x.n?x.n.split(" ")[0]:null;
  const taken=new Set(); if(c&&first(c))taken.add(first(c));
  ["oc","dc"].forEach(sd=>{ const x=u[sd]&&u[sd][t]; if(!x||!x.n)return;
    let f=first(x);
    if(taken.has(f)){ let h=strHash(x.n+"|"+t+"|"+sd);
      for(let k=0;k<FIRST.length&&taken.has(f);k++)f=FIRST[(h+k)%FIRST.length];
      x.n=f+x.n.slice(x.n.indexOf(" ")) }
    taken.add(f) });
}
/* no two players on one roster share a name (two Cooper Nwosus read as one
   player, a senior two years running): a repeat gets another first name, by
   hash so no random draw moves */
function distinctRoster(u,t,seen){
  const R=u.roster&&u.roster[t]; if(!R)return;
  seen=seen||new Set();
  R.forEach((p,i)=>{ if(!p||!p.n)return;
    if(seen.has(p.n)){ const sp=p.n.indexOf(" "), last=sp>0?p.n.slice(sp):""; let h=strHash(p.n+"|"+t+"|"+i), n=p.n;
      const F=typeof PNAMES_F!=="undefined"?PNAMES_F:FIRST;
      for(let k=0;k<F.length&&seen.has(n);k++)n=F[(h+k)%F.length]+last;
      p.n=n }
    seen.add(p.n) });
}
/* across the league: no two players anywhere share a name (in team order, so
   the same save always settles the same way) */
/* the player you featured last season: a pro develops this much faster (college: 3.8, in developRoster) */
const FEAT_DEV_PRO=2.5;
function featDev(ch,i){ return ch&&ch.featured!==null&&ch.featured!==undefined&&ch.featured===i?FEAT_DEV_PRO:0 }
/* round 137 (Grokbot: a log line read "Rangers's"): a name that already ends in s takes the apostrophe alone, so a
   commentary template writes {t}'s and this fills it. 99_app.js carries the same rule inline for the plan screens. */
function possName(n){ n=String(n==null?"":n); return n+(/s$/i.test(n)?"'":"'s") }
/* fill one token of a commentary template, its possessive form included; every occurrence, so a line can never
   reach the screen with a {t} still in it */
function fillTok(s,tok,name){ const t="{"+tok+"}"; return String(s).split(t+"'s").join(possName(name)).split(t).join(name) }
/* a surname for commentary: with a first initial when someone else in this game
   shares it (Instinct: "my goalie saving my own player's shot") */
function surnameIn(n,g){
  if(!n)return ""; const last=n.split(" ").slice(-1)[0], R=typeof SEA!=="undefined"&&SEA&&SEA.roster;
  if(!R||!g)return last;
  let c=0; [g.home,g.away].forEach(t=>(R[t]||[]).forEach(p=>{ if(p&&p.n&&p.n.split(" ").slice(-1)[0]===last)c++ }));
  const dup=c>1;
  return dup?n[0]+". "+last:last;
}
function distinctLeague(u,now){
  if(!u.roster)return;
  // college: thousands of players for about 3,000 possible names, so names stay
  // distinct within a roster only (a league-wide rule would run out of names)
  if(LEAGUE.classes&&LEAGUE.classes.length){ NAMES.forEach(t=>distinctRoster(u,t)); return }
  const all=[], count=new Map();
  NAMES.forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.n)return; all.push({p,t,i}); count.set(p.n,(count.get(p.n)||0)+1) }));
  if(now||(u.engV||0)>=60.99996)[u.pen,u.farm].forEach(G=>G&&Object.keys(G).forEach(t=>(G[t]||[]).forEach((p,i)=>{ if(!p||!p.n)return; all.push({p,t,i:i+100,v:1}); count.set(p.n,(count.get(p.n)||0)+1) })));   /* 60.99996: nor the name of a reliever or of a man in the minors, who keep theirs (a lefty is left-handed by his name) */
  const taken=new Set(count.keys()), F=typeof PNAMES_F!=="undefined"?PNAMES_F:FIRST;
  // a name held twice: one keeps it (see the sort);
  // the other gets a first name nobody in the league has with his surname
  const byName=new Map(); all.forEach(x=>{ if(count.get(x.p.n)>1){ if(!byName.has(x.p.n))byName.set(x.p.n,[]); byName.get(x.p.n).push(x) } });
  byName.forEach(list=>{
    // a player on a team someone coaches keeps his name (the recaps name him), then the longest-serving
    const mine=new Set(typeof S!=="undefined"&&S?[S.myTeam].concat((S.coaches||[]).map(c=>c.myTeam)):[]);
    // (round 74, engine 4: a man who has played a season keeps it over one who joined the league this summer: a keeper you
    // sold was renamed at his new club because a squad-filler at yours was drawn with his name)
    const vet=x=>x.v?2:ENGINE_V>=4&&x.p.peak!==undefined?1:0;
    /* round 167, engine 59, measured: seeding the draft class against the league took the renamed draftees in pro
       football from 48 of 211 to 9. The 9 left collide with men GENERATED LATER IN THE SUMMER (roster fillers and
       the like), who are newcomers too, so `vet` cannot separate them and a squad-filler at another club could
       take a name the draft board had already shown. A man drafted in this class has been seen by name, so he
       outranks a later newcomer. It sits BELOW `vet`, so round 74's rule is untouched: a man who has played a
       season still keeps his name over one who joined this summer. */
    const seenAtDraft=x=>(ENGINE_V>=59&&x.p.drafted&&x.p.draft&&x.p.draft.year>=((u&&u.year)||0)-1)?1:0;
    list.sort((a,b)=>(vet(b)-vet(a))||(seenAtDraft(b)-seenAtDraft(a))||((mine.has(b.t)?1:0)-(mine.has(a.t)?1:0))||((b.p.yrsHere||0)-(a.p.yrsHere||0))||((b.p.age||0)-(a.p.age||0)));
    list.slice(1).forEach(x=>{ const p=x.p, sp=p.n.indexOf(" "), last=sp>0?p.n.slice(sp):"", h=strHash(p.n+"|"+x.t+"|"+x.i);
      const NF=(natOn()||(LEAGUE.nat&&(u.engV||0)>=LEAGUE.nat.v))&&typeof natFirstPool==="function"?natFirstPool(p.n):null, G=NF||F;   // round 115: a first name from his country's pool (round 117: a new career's too, before its season sets the engine)
      let done=false; for(let k=0;k<G.length;k++){ const n=G[(h+k)%G.length]+last; if(!taken.has(n)&&!(NF&&natReal(n))){ p.n=n; taken.add(n); done=true; break } }
      // round 117: every first name of that pool taken with his surname (soccer's English pyramid: a common surname): the
      // other pools that have the surname, then the league's own list
      if(!done&&NF){ const G2=(typeof natFirstPools==="function"?natFirstPools(p.n):[]).concat(F); for(let k=0;k<G2.length;k++){ const n=G2[(h+k)%G2.length]+last; if(!taken.has(n)&&!natReal(n)){ p.n=n; taken.add(n); break } } } });
  });
}
function offseasonCoaching(u,rng,rec,elo,users){
  users=users||{};
  const isUser=t=>Object.prototype.hasOwnProperty.call(users,t);
  const userTeam=Object.keys(users)[0];
  const fired=[],hires=[],poached=[];
  if(!u.coach){u.coach={};NAMES.forEach(t=>{u.coach[t]=newCoach(rng,u.program[t]);u.coach[t].hired=false})}

  NAMES.forEach(t=>{
    const wp=rec[t][0]/Math.max(1,rec[t][0]+rec[t][1]);
    u.bad[t]= wp<HOT_SEAT ? u.bad[t]+1 : 0;
    if(u.coach[t]&&u.coach[t].you){
      if(isUser(t)&&users[t]){fired.push(t);u.bad[t]=0}
      return;
    }
    if(typeof bmSummer==="function"){ const open=bmSummer(u,rec,t,rng); if(open!==null){ if(open){ fired.push(t); u.bad[t]=0 } return } }   // an interim since the season: the job, or the door
    if(u.coach[t].r0){ delete u.coach[t].r0; return }   // appointed for good during the season: he gets his summer
    const heat=seatHeat(u,rec,elo,t);
    const change=(heat>=4.6)||(wp<0.25&&u.coach[t].t>=2);
    if(change&&rng.r()<0.82){fired.push(t);u.bad[t]=0}
  });

  // engine 26, college: a long-serving coach retires (no coach ever did: a 68-rated coach at the top program kept it for
  // twenty seasons, and UCLA won 6 of 20 titles in one career). From his tenth season, 5% a year and 2.5 more each year
  // after (about sixteen seasons for one who is never fired); drawn from a hash, so no other dice move
  const retired=[];
  if(eng26()&&(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab"))NAMES.forEach(t=>{
    const c=u.coach[t]; if(!c||c.you||isUser(t)||fired.indexOf(t)>=0||!(c.t>=10))return;
    if(hash01("cret|"+(u.seed||0)+"|"+t+"|"+u.year)<Math.min(0.35,0.05+0.025*(c.t-10))){
      retired.push({team:t,name:c.n,q:c.q,t:c.t});
      u.coach[t]=newCoach(rng,u.program[t]); u.coach[t].since=u.year+1;
      hires.push({team:t,name:u.coach[t].n,q:u.coach[t].q,reason:"replacing "+c.n+", who retired"}) } });
  const openings=fired.slice().sort((a,b)=>u.program[b]-u.program[a]);
  openings.forEach(job=>{
    if(isUser(job))return;                        // a person's job: they're told, then it's filled
    if(rng.r()>0.42)return;
    const cands=NAMES.filter(t=>fired.indexOf(t)<0 && !u.coach[t].you && u.coach[t].q>=22
      && u.program[t] < u.program[job]-140 && u.coach[t].t>=2
      && rec[t][0]>=rec[t][1]);
    if(!cands.length)return;
    cands.sort((a,b)=>u.coach[b].q-u.coach[a].q);
    const from=cands[0], c=u.coach[from];
    poached.push({to:job,from:from,name:c.n,q:c.q});
    u.coach[job]=Object.assign({},c,{t:0,hired:true,since:u.year+1});   // his record travels with him
    u.coach[from]=newCoach(rng,u.program[from]); u.coach[from].since=u.year+1;
    hires.push({team:from,name:u.coach[from].n,q:u.coach[from].q,reason:"replacing "+c.n});
    fired.splice(fired.indexOf(job),1);
    if(fired.indexOf(from)<0)fired.push(from);
  });

  // a hot coordinator can be the man a program hires
  const coordMoves=[];
  fired.slice().forEach(job=>{
    if(isUser(job))return;
    if(rng.r()>0.30)return;
    const pool=NAMES.filter(t=>fired.indexOf(t)<0 && u.oc[t] && u.oc[t].q>=26
      && u.program[t] < u.program[job]+90);
    if(!pool.length)return;
    const from=rng.pick(pool);
    const side=(u.dc[from]&&u.dc[from].q>u.oc[from].q)?"dc":"oc";
    const co=side==="oc"?u.oc[from]:u.dc[from];
    if(!co||co.q<26)return;
    coordMoves.push({name:co.n,from:from,to:job,side:side});
    u.coach[job]={id:COACH_ID++,n:co.n,q:Math.round(co.q*0.85),t:0,hired:true,since:u.year+1,
                  w:0,l:0,titles:0,confs:0,fired:0,stops:[]};
    const fresh=newCoordinator(rng,u.program[from],side);
    if(side==="oc")u.oc[from]=fresh; else u.dc[from]=fresh;
    fired.splice(fired.indexOf(job),1);
  });

  const userOpenBy={}, candidatesBy={}, staffOpenBy={};
  Object.keys(users).forEach(t=>{userOpenBy[t]=fired.indexOf(t)>=0; staffOpenBy[t]={oc:false,dc:false}});
  // your coordinator took a head job: you hire his replacement, as when one leaves any other way
  // (Grokbot: "takes the head job at Kansas City" and a stranger was simply in his chair)
  coordMoves.forEach(m=>{ if(isUser(m.from))staffOpenBy[m.from][m.side]=true });
  const openJobs=fired.slice();
  Object.keys(users).forEach(t=>{candidatesBy[t]=userOpenBy[t]?coachCandidates(rng,u.program[t]):null});

  fired.forEach(t=>{
    if(isUser(t))return;                          // a person's job, not an AI hire
    if(u.coach[t].hired&&u.coach[t].t===0)return;
    const old=u.coach[t].interim&&u.coach[t].af||u.coach[t].n;
    u.coach[t]=newCoach(rng,u.program[t]); u.coach[t].since=u.year+1;   // his first season (coachYear)
    hires.push({team:t,name:u.coach[t].n,q:u.coach[t].q,reason:"replacing "+old});
  });

  // ordinary staff churn everywhere else
  NAMES.forEach(t=>{
    ["oc","dc"].forEach(side=>{
      const st=side==="oc"?u.oc:u.dc;
      if(!st[t]){st[t]=newCoordinator(rng,u.program[t],side);return}
      st[t].t=(st[t].t||0)+1;
      const leaves = st[t].q>=34 ? rng.r()<0.20 : (st[t].q<=-26 ? rng.r()<0.30 : rng.r()<0.09);
      if(leaves){
        if(isUser(t)){staffOpenBy[t][side]=true;}
        else st[t]=newCoordinator(rng,u.program[t],side);
      }
    });
  });

  // engine 60.95: a winning coach's assistants get hired. The pool above only reaches clubs of about the job's own size,
  // so a good club never lost a man to a job of his own (measured: 0 in 200 summers in all seven games) and the coaching
  // tree stayed bare. Now an assistant who is leaving you anyway may turn out to be one of this summer's new head coaches
  if(ENGINE_V>=60.95)Object.keys(users).forEach(t=>["oc","dc"].forEach(side=>{
    const st=(side==="oc"?u.oc:u.dc)[t]; if(!st||!staffOpenBy[t][side]||coordMoves.some(m=>m.from===t&&m.side===side))return;
    const W=rec[t]||[0,1], wp=W[0]/Math.max(1,W[0]+W[1]), h=hash01("tree|"+(u.seed||0)+"|"+t+"|"+u.year+"|"+side);
    if(h>(wp>=0.6?0.8:wp>=0.5?0.5:0.12))return;
    const L=hires.filter(x=>!isUser(x.team)&&u.coach[x.team]&&u.coach[x.team].n===x.name&&!coordMoves.some(m=>m.to===x.team)).sort((a,b)=>Math.abs(u.program[a.team]-u.program[t])-Math.abs(u.program[b.team]-u.program[t]));
    if(!L.length)return; const job=L[0]; u.coach[job.team].n=st.n; job.name=st.n; coordMoves.unshift({name:st.n,from:t,to:job.team,side:side}) }));

  NAMES.forEach(t=>distinctStaff(u,t));
  return {fired:fired,hires:hires,poached:poached,retired:retired,openJobs:openJobs,coordMoves:coordMoves,
          userOpenBy:userOpenBy,staffOpenBy:staffOpenBy,candidatesBy:candidatesBy,
          userOpen:!!userOpenBy[userTeam],candidates:candidatesBy[userTeam]||null,
          staffOpen:staffOpenBy[userTeam]||{oc:false,dc:false}};
}

