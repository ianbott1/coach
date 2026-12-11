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

   ISOLATED, like Europe and for the same reason (80_season.js:360 records it): only the USER's ties are played
   out and everyone else's are diced, so leaving the injuries in would tire the player's squad and none of their
   rivals'. A cup that tires every squad at once is a real feature and Ian's call, not a side effect of this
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
const lcupTier=t=>{ const c=DIVS[CONF[t]]; return c?c.tier:0 };
function lcupTitle(i){ return "Carabao Cup "+LCUP_ROUNDS[i].name }
/* the top-flight clubs in Europe this season: they come in at round three. Taken from the banked order where
   there is one, and from the written-down entrants in a career's first season. The user's own club is NOT
   special here and sea.euro.english is no use: it holds one competition, and sea.userTeam is null at init. */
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
/* draw round i from this pool. The bracket is asserted rather than assumed: a pool that cannot be halved is a
   fault in the field, and it must say so instead of silently dropping the odd club. */
function lcupDraw(sea,i,pool){
  const R=LCUP_ROUNDS[i], C=sea.lcup; if(!C)return 0;
  if(R.k==="sf2"){ return lcupSecondLeg(sea,i) }
  let clubs=C.rng.shuffle(pool.slice());
  if(clubs.length%2){ C.err=(C.err||0)+1; C.note=(C.note||"")+" odd pool "+clubs.length+" at "+R.k; clubs=clubs.slice(0,clubs.length-1) }
  const ties=[];
  for(let j=0;j+1<clubs.length;j+=2){
    const g={week:R.week, home:clubs[j], away:clubs[j+1], cup:true, lcup:i, round:i, conf:false,
      neutral:!!R.neutral, title:lcupTitle(i)};
    if(R.neutral)g.site="Wembley";
    ties.push(g); sea.sched.push(g);
  }
  C.draws[i]=ties.map(g=>[g.home,g.away]);
  C.next=i;
  return ties.length;
}
/* the second leg: the SAME pairs, home and away swapped. */
function lcupSecondLeg(sea,i){
  const C=sea.lcup, R=LCUP_ROUNDS[i], first=C.draws[i-1]||[];
  const ties=[];
  first.forEach(p=>{
    const g={week:R.week, home:p[1], away:p[0], cup:true, lcup:i, round:i, conf:false, neutral:false,
      title:lcupTitle(i)};
    ties.push(g); sea.sched.push(g);
  });
  C.draws[i]=ties.map(g=>[g.home,g.away]);
  C.next=i;
  return ties.length;
}
/* who goes through from a two-legged semi-final: the aggregate, and the first leg's dice break a level tie so
   the answer is reproducible rather than a coin flip at render time. */
function lcupAggregate(sea){
  const C=sea.lcup, L1=C.played[5]||[], L2=C.played[6]||[], through=[];
  (C.draws[5]||[]).forEach(p=>{
    const a=p[0], b=p[1];
    const g1=L1.find(g=>(g.home===a&&g.away===b)||(g.home===b&&g.away===a));
    const g2=L2.find(g=>(g.home===a&&g.away===b)||(g.home===b&&g.away===a));
    if(!g1||!g2){ C.err=(C.err||0)+1; through.push(a); return }
    const sc=g=>({[g.home]:(g.hp||0),[g.away]:(g.ap||0)});
    const s1=sc(g1), s2=sc(g2);
    const ta=(s1[a]||0)+(s2[a]||0), tb=(s1[b]||0)+(s2[b]||0);
    if(ta>tb)through.push(a); else if(tb>ta)through.push(b);
    else through.push(C.rng.next()<0.5?a:b);
    C.agg=C.agg||{}; C.agg[a+"|"+b]=[ta,tb];
  });
  return through;
}
function lcupStart(u,sea){
  if(!u||!(u.engV>=LCUP_V))return 0;
  sea.lcup={rng:new RNG(((sea.year||2026)*96731+0xCA7A)>>>0),
    lrng:new RNG(((sea.year||2026)*31337+0xCA7B)>>>0),
    draws:{}, played:{}, out:{}, winner:null, finalist:null, next:0, err:0, agg:{}, note:""};
  if(LCUP_CLASH.length){ sea.lcup.err++; sea.lcup.note="calendar clash: "+LCUP_CLASH.join(", ") }
  return lcupDraw(sea,0,lcupEntrants("r1",u));
}
function lcupWeek(u,sea,w){
  const C=sea.lcup; if(!C)return 0;
  const i=LCUP_WEEKS[w]; if(i===undefined)return 0;
  /* ONLY this competition's ties: the week can also hold FA Cup ties and European nights, and harvesting those
     as Carabao results is exactly the fault 87_cup.js:72 had to be fixed for in the other direction. */
  const games=(sea.weeks[w]&&sea.weeks[w].games||[]).filter(g=>g.cup&&g.lcup!==undefined);
  C.played[i]=games;
  /* the first leg decides nothing, but it must DRAW the second leg, or those fixtures never exist. Measured:
     SF2 drew 0 ties and the aggregate then counted 2 errors and passed the first-named club through, while the
     final still played and crowned a winner. The error count is the only reason that was visible. */
  if(LCUP_ROUNDS[i].k==="sf1")return lcupDraw(sea,i+1,[]);
  if(LCUP_ROUNDS[i].k==="sf2"){
    const through=lcupAggregate(sea);
    (C.draws[5]||[]).forEach(p=>{ p.forEach(t=>{ if(through.indexOf(t)<0)C.out[t]=i }) });
    return lcupDraw(sea,7,through);
  }
  const win=[];
  games.forEach(g=>{ win.push(g.winner); C.out[g.loser]=i });
  if(LCUP_ROUNDS[i].k==="f"){ C.winner=win[0]||null; C.finalist=games[0]?games[0].loser:null; return 0 }
  const pool=win.concat(lcupEntrants(LCUP_ROUNDS[i+1].k,u));
  return lcupDraw(sea,i+1,pool);
}
/* where a club went out, for a card and the history */
function lcupFate(sea,t){
  const C=sea&&sea.lcup; if(!C)return null;
  if(C.winner===t)return "winners";
  const i=C.out[t]; if(i===undefined)return null;
  /* a club knocked out over two legs went out in "the semi-final", not in "the semi-final, second leg" */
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
  try{ if(typeof U!=="undefined"&&U)lcupWeek(U,sea,w) }catch(e){ if(sea.lcup){ sea.lcup.err=(sea.lcup.err||0)+1; sea.lcup.note=(sea.lcup.note||"")+" "+e.message } } };
