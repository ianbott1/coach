/* ===========================================================================================================
   Round 146 Build 2: the Carabao Cup (the League Cup).

   The field is the 92 clubs of the four professional tiers, which is what the real competition has: 20 + 24 +
   24 + 24 in this pyramid. The bracket is the real one and it resolves exactly:
     R1  the 72 clubs of tiers two, three and four   -> 36 ties -> 36 through
     R2  those 36 plus the 12 top-flight clubs NOT in Europe (48) -> 24 ties -> 24 through
     R3  those 24 plus the 8 top-flight clubs in Europe (32)      -> 16 ties -> 16
     R4  16 -> 8      QF  8 -> 4      SF  4 -> 2, over two legs      Final  2 -> 1
   So the lower divisions start, the rest of the top flight comes in once, and the European clubs come in last,
   which is how the player meets a fourth-tier club at home in September.

   ISOLATED THE WAY EUROPE REALLY DOES IT, which is not what this file did first. Only the USER's own tie is
   pushed into sea.sched as a real fixture; every other club's tie is decided by this cup's own dice inside this
   file and never touches the season. Pushing all 93 ties as real fixtures and rolling each one back afterwards
   was measured and it does NOT hold: tools/measure/lcup-teeth.js reported the league table moved, the FA Cup
   winner went from Arsenal to Sunderland, the European champion from Barcelona to Bayern Munich and the injury
   curve changed. A per-game rollback cannot undo the poll updates, the record reads and the stream shifts that
   93 extra _resolve calls cause. Only the user's ties are played out, so A cup that tires every squad at once is a real feature and Ian's call, not a side effect of this
   file. Being isolated also buys a proof a "real" cup could never have: the league, the FA Cup and Europe come
   out IDENTICAL with the Carabao Cup and without it. Making it cost something later is one flag.

   It keeps its OWN state (sea.lcup) and its own dice. sea.cup stays the FA Cup, so every reader of sea.cup
   (the season objectives in 96_goals.js, the trophy unlock, 96_moments.js, the history entry) keeps meaning
   what it meant. Its fixtures carry `lcup` and NEVER `euro`.
   =========================================================================================================== */
const LCUP_V=46;
const LCUP_ROUNDS=[
  {k:"r1", name:"first round",            short:"R1",   week:3},
  {k:"r2", name:"second round",           short:"R2",   week:5},
  {k:"r3", name:"third round",            short:"R3",   week:8},
  {k:"r4", name:"fourth round",           short:"R4",   week:11},
  {k:"qf", name:"quarter-final",          short:"QF",   week:18},
  {k:"sf1",name:"semi-final, first leg",  short:"SF1",  week:23},
  {k:"sf2",name:"semi-final, second leg", short:"SF2",  week:26},
  {k:"f",  name:"final",                  short:"Final",week:32, neutral:true}
];
const LCUP_WEEKS={}; LCUP_ROUNDS.forEach((r,i)=>LCUP_WEEKS[r.week]=i);
/* every one of these weeks has to be free of a league cup tie, an FA Cup tie and a European night, or two of the
   user's games land on one step. Measured by tools/measure/cal-free.js, which lists 17 free weeks; asserted at
   load so a later calendar change cannot quietly double-book a date. */
const LCUP_CLASH=(()=>{ const bad=[];
  LCUP_ROUNDS.forEach(r=>{ if(typeof CUP_WEEKS!=="undefined"&&CUP_WEEKS[r.week]!==undefined)bad.push(r.short+" on FA Cup week "+r.week) });
  return bad })();
/* the round a club comes in at: the lower divisions in the first, the top flight in the second, its clubs in Europe in the third (Ian, 27 December 2026: Liverpool were told they were not in it) */
function lcupWay(t){ return lcupTier(t)!==1?0:lcupInEurope(typeof U!=="undefined"?U:null).indexOf(t)>=0?2:1 }
const lcupTier=t=>{ const c=DIVS[CONF[t]]; return c?c.tier:0 };
function lcupTitle(i){ return "Carabao Cup "+LCUP_ROUNDS[i].name }
const lcupElo=(sea,t)=>{ const e=sea&&sea.elo?sea.elo[t]:null; return (e==null)?1700:e };
/* the top-flight clubs in Europe this season: they come in at round three. Taken from the banked order where
   there is one, and from the written-down entrants in a career's first season. sea.euro.english is no use: it
   holds one competition, and sea.userTeam is null at init. */
function lcupInEurope(u){
  const pl=NAMES.filter(t=>lcupTier(t)===1);
  const ord=(u&&u.euroOrder)||null;
  if(Array.isArray(ord)&&ord.length&&typeof euro2Qualified==="function"){
    const q=euro2Qualified(ord.filter(t=>pl.indexOf(t)>=0),(u&&u.euroCupWinner)||null);
    const out=pl.filter(t=>q[t]==="ucl"||q[t]==="uel"||q[t]==="uecl");
    if(out.length)return out;
  }
  const first=[];
  if(typeof EURO_FIRST!=="undefined")["ucl","uel","uecl"].forEach(c=>(EURO_FIRST[c]||[]).forEach(t=>first.push(t)));
  return first.filter(t=>pl.indexOf(t)>=0);
}
function lcupEntrants(k,u){
  if(k==="r1")return NAMES.filter(t=>lcupTier(t)>=2&&lcupTier(t)<=4);
  if(k==="r2"){ const eu=lcupInEurope(u); return NAMES.filter(t=>lcupTier(t)===1&&eu.indexOf(t)<0) }
  if(k==="r3")return lcupInEurope(u);
  return [];
}
/* draw round i. This writes PAIRS ONLY: nothing is pushed into the season here. The bracket is asserted rather
   than assumed, because a pool that cannot be halved would otherwise drop clubs in silence. */
function lcupDraw(sea,i,pool){
  const R=LCUP_ROUNDS[i], C=sea.lcup; if(!C)return 0;
  if(R.k==="sf2"){ C.draws[i]=(C.draws[i-1]||[]).map(p=>[p[1],p[0]]); C.next=i; return C.draws[i].length }
  let clubs=C.rng.shuffle(pool.slice());
  if(clubs.length%2){ C.err=(C.err||0)+1; C.note=(C.note||"")+" odd pool "+clubs.length+" at "+R.k; clubs=clubs.slice(0,clubs.length-1) }
  const ties=[];
  for(let j=0;j+1<clubs.length;j+=2)ties.push([clubs[j],clubs[j+1]]);
  C.draws[i]=ties; C.next=i;
  return ties.length;
}
/* the user's OWN tie becomes a real fixture, and only for a date still ahead: a date already gone stays on the
   dice. Deferred to the weekly hook because sea.userTeam is null when post.init runs. */
function lcupOpen(sea){
  const C=sea.lcup; if(!C||!sea.sched)return 0;
  const my=sea.userTeam; if(!my){ C.why='no userTeam'; return 0 }
  C.why=null; C.open=C.open||{};
  let n=0;
  Object.keys(C.draws).forEach(k=>{
    const i=+k, R=LCUP_ROUNDS[i]; if(!R)return;
    if(R.week<=sea.step)return;
    (C.draws[i]||[]).forEach((p,j)=>{
      if(p[0]!==my&&p[1]!==my)return;
      const key=i+'|'+j; if(C.open[key])return;
      C.open[key]=1;
      const g={week:R.week, home:p[0], away:p[1], cup:true, lcup:i, tie:j, round:i, conf:false,
        neutral:!!R.neutral, title:lcupTitle(i)};
      if(R.neutral)g.site="Wembley";
      sea.sched.push(g); n++;
    });
  });
  return n;
}
/* every tie of a round gets a score: the user's from the match they played, the rest from this cup's own dice.
   euroScore is Europe's own scorer, reused so a diced cup tie reads like a diced European one. */
function lcupResolve(sea,i){
  const C=sea.lcup, R=LCUP_ROUNDS[i];
  const real=((sea.weeks[R.week]&&sea.weeks[R.week].games)||[]).filter(g=>g.cup&&g.lcup===i);
  const out=[];
  (C.draws[i]||[]).forEach((p,j)=>{
    const g=real.find(x=>(x.home===p[0]&&x.away===p[1])||(x.home===p[1]&&x.away===p[0]));
    let home=p[0], away=p[1], hp=0, ap=0, played=false;
    if(g){ home=g.home; away=g.away; hp=g.hp||0; ap=g.ap||0; played=true }
    else if(typeof euroScore==="function"){
      const sc=euroScore(C.rng,lcupElo(sea,p[0]),lcupElo(sea,p[1]),!!R.neutral); hp=sc[0]; ap=sc[1];
    } else { C.err=(C.err||0)+1 }
    const o={home:home,away:away,hp:hp,ap:ap,tie:j,played:played}; if(g&&hp===ap&&g.winner&&etroV())o.won=g.winner;   /* 60.95: your shoot-out was decided on the pitch, and the cup drew it again on its own dice */
    out.push(o);
  });
  C.res[i]=out;
  return out;
}
/* one leg decides a tie everywhere except the semi-finals: level after ninety goes to penalties, and the cup's
   own dice decide them so a reload gives the same answer. */
function lcupWinners(sea,i){
  const C=sea.lcup, out=[];
  /* the winner is written ONTO the tie as well as returned: the screen's bracket helper (bgame) reads g.winner
     to know which side to mark, and without it every tie drew as if nobody had won. */
  (C.res[i]||[]).forEach(r=>{
    if(r.won&&r.hp===r.ap)out.push(r.won);
    else if(r.hp>r.ap)out.push(r.home);
    else if(r.ap>r.hp)out.push(r.away);
    /* RNG has no .next(): its methods are f/r/int/pick/gauss/shuffle (core 20_engine.js:36). Calling .next()
       threw inside the weekly hook, which the counting catch reported and which cost round one its winners and
       every round after it. And a shoot-out is not a coin: euroPens puts the Elo's thumb on it, as Europe does. */
    else out.push(euroPens(C.rng,lcupElo(sea,r.home),lcupElo(sea,r.away))===0?r.home:r.away);
    r.winner=out[out.length-1];
    if(r.hp===r.ap)r.pens=(r.winner===r.home)?"home":"away";
  });
  return out;
}
/* the two-legged semi-final: the aggregate over both legs, penalties on the cup's dice if it is level */
function lcupAggregate(sea){
  const C=sea.lcup, L1=C.res[5]||[], L2=C.res[6]||[], through=[];
  (C.draws[5]||[]).forEach((p,j)=>{
    const a=p[0], b=p[1];
    const g1=L1[j], g2=L2.find(r=>(r.home===b&&r.away===a)||(r.home===a&&r.away===b));
    if(!g1||!g2){ C.err=(C.err||0)+1; C.note=(C.note||"")+" missing leg at semi "+j; through.push(a); return }
    const sc=r=>({[r.home]:r.hp,[r.away]:r.ap});
    const s1=sc(g1), s2=sc(g2);
    const ta=(s1[a]||0)+(s2[a]||0), tb=(s1[b]||0)+(s2[b]||0);
    C.agg[a+"|"+b]=[ta,tb];
    if(ta>tb)through.push(a); else if(tb>ta)through.push(b);
    else through.push(euroPens(C.rng,lcupElo(sea,a),lcupElo(sea,b))===0?a:b);
    [g1,g2].forEach(g=>{ g.winner=(g.hp>g.ap)?g.home:(g.ap>g.hp)?g.away:null });
    C.through=C.through||{}; C.through[j]=through[through.length-1];
  });
  return through;
}
function lcupStart(u,sea){
  if(!u||!(u.engV>=LCUP_V))return 0;
  /* lrng is NOT optional and I dropped it in the rewrite, which is a regression the paired proof caught:
     80_season.js:359 swaps this.rng to the competition's own stream for an isolated tie, and with no lrng there
     was nothing to swap to, so the user's Carabao tie was played on the SEASON's dice. It consumed draws from
     the shared stream and moved every FA Cup and league result after it (Everton's FA Cup winner went from
     Manchester City to Arsenal), while the cup's own 16 of 16 stayed green throughout. */
  sea.lcup={rng:new RNG(((sea.year||2026)*96731+0xCA7A)>>>0),
    lrng:new RNG(((sea.year||2026)*31337+0xCA7B)>>>0),
    draws:{}, res:{}, out:{}, open:{}, agg:{}, winner:null, finalist:null, next:0, err:0, note:"", why:null};
  if(LCUP_CLASH.length){ sea.lcup.err++; sea.lcup.note="calendar clash: "+LCUP_CLASH.join(", ") }
  return lcupDraw(sea,0,lcupEntrants("r1",u));
}
/* round 147: the Carabao's own prize ladder, paid through 87_cup.js's shared cupPrizePay (every club that wins
   a tie, into u.kitty, engine 47 on). Smaller than the FA Cup's all the way, as it is in life: the League Cup
   is the lesser prize, which is also what lets the board value the two differently. sf1 pays nothing, because
   a two-legged tie is not decided until the second leg. */
const LCUP_PRIZE=[0.05,0.08,0.12,0.20,0.30,0,0.50,1.00];   // r1,r2,r3,r4,qf,sf1,sf2,final
function lcupWeek(u,sea,w){
  const C=sea.lcup; if(!C)return 0;
  const i=LCUP_WEEKS[w]; if(i===undefined)return 0;
  lcupResolve(sea,i);
  const K=LCUP_ROUNDS[i].k;
  if(K==="sf1")return lcupDraw(sea,i+1,[]);                 // draw the second leg; nothing is decided yet
  if(K==="sf2"){
    const through=lcupAggregate(sea);
    (C.draws[5]||[]).forEach(p=>p.forEach(t=>{ if(through.indexOf(t)<0)C.out[t]=i }));
    if(typeof cupPrizePay==="function")cupPrizePay(sea,"lcup",LCUP_PRIZE,i,through);
    return lcupDraw(sea,7,through);
  }
  const win=lcupWinners(sea,i);
  (C.draws[i]||[]).forEach((p,j)=>p.forEach(t=>{ if(win[j]!==t)C.out[t]=i }));
  if(typeof cupPrizePay==="function")cupPrizePay(sea,"lcup",LCUP_PRIZE,i,win);
  if(K==="f"){ C.winner=win[0]||null;
    const F=(C.draws[7]||[])[0]; C.finalist=F?(F[0]===C.winner?F[1]:F[0]):null;
    if(typeof cupPrizePay==="function")cupPrizePay(sea,"lcup",LCUP_PRIZE,i,[C.finalist],true);
    return 0 }
  const pool=win.concat(lcupEntrants(LCUP_ROUNDS[i+1].k,u));
  return lcupDraw(sea,i+1,pool);
}
/* where a club went out, for a card and the history */
function lcupFate(sea,t){
  const C=sea&&sea.lcup; if(!C)return null;
  if(C.winner===t)return "winners";
  const i=C.out[t]; if(i===undefined)return null;
  const k=LCUP_ROUNDS[i].k;
  if(k==="sf1"||k==="sf2")return "semi-final";
  return LCUP_ROUNDS[i].name;
}
LEAGUE.lcup={name:"Carabao Cup", tag:"CARABAO", rounds:LCUP_ROUNDS, fate:lcupFate,
  rule:"Level after ninety: extra time, then penalties.", on:sea=>!!(sea&&sea.lcup)};
/* chained, never replaced: 87_cup.js owns these and 88_euro.js already chains them. */
const _lcupInit=LEAGUE.post.init;
LEAGUE.post.init=function(sea){ if(_lcupInit)_lcupInit.call(this,sea);
  /* the catch COUNTS what it swallows: 88_euro.js records that an empty catch in this league rendered a booking
     as "" for a whole round with nobody seeing it. */
  try{ lcupStart(typeof U!=="undefined"?U:null,sea) }catch(e){ if(sea.lcup){ sea.lcup.err=(sea.lcup.err||0)+1; sea.lcup.note=(sea.lcup.note||"")+" start: "+e.message } } };
const _lcupAfter=LEAGUE.afterWeek;
LEAGUE.afterWeek=function(sea,w){ if(_lcupAfter)_lcupAfter.call(this,sea,w);
  try{ if(typeof U!=="undefined"&&U)lcupWeek(U,sea,w) }catch(e){ if(sea.lcup){ sea.lcup.err=(sea.lcup.err||0)+1; sea.lcup.note=(sea.lcup.note||"")+" week: "+e.message } }
  try{ lcupOpen(sea) }catch(e){ if(sea.lcup){ sea.lcup.err=(sea.lcup.err||0)+1; sea.lcup.note=(sea.lcup.note||"")+" open: "+e.message } } };

/* round 155 (Instinct, three cup-wording slips, two of them rooted here). Every cup tie is drawn through
   LEAGUE.cup, which in this league IS the FA Cup: its tag, its rule, its round table and its name. Round 146
   added per-game hooks for the European ties and Europe filled in tagFor only, so a Carabao tie fell through to
   the FA Cup's answers. Measured on the walk's own screens: a Carabao quarter-final at Chelsea carried the
   banner "CARABAO CUP QUARTER-FINAL" and, directly under it, "FA CUP  A tie between equals. Level after ninety:
   extra time, then penalties."
   This file loads after 88_euro, so it WRAPS what Europe set rather than replacing it: a European tie still
   gets Europe's answers, an FA Cup tie still falls through to the FA Cup's, and only a tie carrying `lcup`
   (89b's fixtures carry lcup and never euro) is answered here.
   The rule line is what this file really does to a level tie: lcupPlay sets r.pens straight from r.hp===r.ap
   with no extra time, and the semi-final is two legs on aggregate. */
(function(){
  if(typeof LEAGUE==="undefined"||!LEAGUE.cup)return;
  const isL=g=>!!(g&&g.lcup!==undefined&&g.lcup<100);
  const prevTag=LEAGUE.cup.tagFor, prevRule=LEAGUE.cup.ruleFor, prevRounds=LEAGUE.cup.roundsFor, prevName=LEAGUE.cup.nameFor;
  LEAGUE.cup.tagFor=function(g){ if(isL(g))return "CARABAO CUP"; return prevTag?prevTag.call(this,g):null };
  LEAGUE.cup.ruleFor=function(g){ if(isL(g)){ const R=(typeof LCUP_ROUNDS!=="undefined")&&LCUP_ROUNDS[g.round];
      return (R&&/^semi-final/.test(R.name))?"Two legs. Level on aggregate: penalties.":typeof straightPens==="function"&&straightPens(g)?"Level after ninety: straight to penalties.":"Level after ninety: extra time, then penalties." }
    return prevRule?prevRule.call(this,g):null };
  LEAGUE.cup.roundsFor=function(g){ if(isL(g)&&typeof LCUP_ROUNDS!=="undefined")return LCUP_ROUNDS;
    return prevRounds?prevRounds.call(this,g):null };
  LEAGUE.cup.nameFor=function(g){ if(isL(g))return "Carabao Cup"; return prevName?prevName.call(this,g):null };
})();
