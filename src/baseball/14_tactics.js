/* Round 151: baseball's tactical axes (engine 51). Ian, 0.2: team and tactics should be a real lever in all seven.
   Baseball was the last of the seven with no tactical choice at all beyond the week's plan.

   Two axes, both on hooks the engine already has: the approach at the plate (BS's bb, k and s1, which modeMul
   already moves for the plan) and the running game (bsTryRate, how often a runner goes). Both are calibrated to be
   a choice and not a buff, measured by test/tac-fair.js at even strength.

   The bullpen is deliberately NOT an axis: its pull is decided by a spent or hit-hard starter rather than by one
   readable threshold, so there is no hook to set without rewriting that decision, and CLAUDE.md says to draw no
   control a sport's engine does not read. */

const BS_TAC={
  plate:{l:"At the plate", q:"How do you want them hitting?", idx:0,
    opts:{
      work: {l:"Work the count", d:"Take your walks and make him throw. More men on, and more strikeouts.",
             bb:1.10, k:1.07, s1:0.97, fit:{up:["eye","dis"],dn:["pow"]}},
      bal:  {l:"Normal",         d:"Hit what you like."},
      early:{l:"Swing early",    d:"Jump on the first good pitch. Fewer walks and fewer strikeouts, and the ball in play.",
             bb:0.89, k:0.93, s1:1.04, fit:{up:["con","gap"],dn:["eye"]}}
    }},
  run:{l:"On the bases", q:"How do you want them running?", idx:1,
    opts:{
      hold: {l:"Hold them",    d:"Station to station. You keep the out and give up the base.",
             go:0.45, fit:{up:["pow"],dn:["spd"]}},
      bal:  {l:"Normal",       d:"Go when the chance is there."},
      green:{l:"Green light",  d:"Run on him. More bases taken and more men thrown out.",
             go:2.10, fit:{up:["spd","stl","bsr"],dn:["pow"]}}
    }}
};

function bsV58(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=58 }
function bsTacOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }

function tacOf(sea,team){
  const out={plate:"bal",run:"bal"};
  if(!bsTacOn()||!sea||!team)return out;
  if(sea.userTeam===team){ const T=sea.tac||{};
    Object.keys(BS_TAC).forEach(k=>{ if(BS_TAC[k].opts[T[k]])out[k]=T[k] }); return out }
  /* The season's own table, built once when the season was (core 80_season), from the squad as it stood then.
     A reload rebuilds the season from the same universe before replaying a single coach move, so every load reads
     the same table, which is what makes a fit-based pick safe to replay: round 151 measured the alternative, where
     reading the roster at call time let a trade change the axis a game played BEFORE it replayed under. */
  const C0=sea._tacCpu&&sea._tacCpu[team];
  if(C0){ Object.keys(out).forEach(k=>{ if(C0[k]&&BS_TAC[k]&&BS_TAC[k].opts[C0[k]])out[k]=C0[k] }); return out }
  /* no table: a season object built straight by a test, or a career from before this engine. The even draw, which
     depends on nothing that moves. */
  try{
    const hx=k=>Math.abs(typeof strHash==="function"?strHash("bstac|"+team+"|"+k+"|"+(sea.year||0)):0);
    Object.keys(BS_TAC).forEach((k,q)=>{ const ks=Object.keys(BS_TAC[k].opts).filter(o=>BS_TAC[k].opts[o].fit);
      if(!ks.length)return;
      const pick=hx(k)%(ks.length+2);
      out[k]=(pick<ks.length?ks[pick]:"bal")||"bal" });
  }catch(e){}
  return out }

/* Every computer club's axes for THIS season, from the squad it starts with and nobody hurt yet. Each axis goes to
   the option its men fit best; a club whose shape says nothing takes the even draw, so no option is a league
   default. The shift is UNSIGNED: with a signed one a large hash goes negative, ks[negative] is undefined, and
   15 of baseball's 30 clubs were handed an undefined axis that the reader then took for the middle. Object.keys
   counted two keys and JSON.stringify printed {}, which is how it hid from the first measurement. Each axis then
   got its OWN hash, with the axis name in it, rather than three bits of a shared one: on shared bits baseball's
   run axis came out on the middle for 24 of 30 clubs where an even draw gives 15.
   Called once from the Season constructor and held off the save (non-enumerable), exactly as styleTable is.
   The injury set is empty on purpose: a season is built before anyone is hurt, so this reads the same on every load,
   and a club that loses a man mid-season keeps the tactics it set out with, which is what a real staff does. */
function sportTacCpu(sea){
  if(!bsTacOn()||!sea||!sea.roster)return null;
  const T=Object.keys(sea.roster).filter(t=>Array.isArray(sea.roster[t])&&(typeof NAMES==="undefined"||NAMES.indexOf(t)>=0));
  if(!T.length)return null;
  const out={};
  T.forEach(t=>{ const o={plate:"bal",run:"bal"};
    try{
      const S0=bsTacShape(sea,t);
      const hx=k=>Math.abs(typeof strHash==="function"?strHash("bstac|"+t+"|"+k+"|"+(sea.year||0)):0);
      Object.keys(BS_TAC).forEach((k,q)=>{ const ks=Object.keys(BS_TAC[k].opts).filter(x=>BS_TAC[k].opts[x].fit);
        if(!ks.length)return;
        let best="bal", bv=0;
        if(S0)ks.forEach(x=>{ const v=bsTacFit(S0,BS_TAC[k].opts[x]); if(v>bv+0.04){ bv=v; best=x } });
        if(best==="bal"){ const pick=hx(k)%(ks.length+2); best=(pick<ks.length?ks[pick]:"bal")||"bal" }
        o[k]=best });
    }catch(e){}
    out[t]=o });
  return out }
/* ENGINE 58: baseball's tactical shape, which until now did not exist.
   `BS_SHK` was read on the line below and DEFINED NOWHERE in src/, so this function threw on its first statement,
   its own catch returned null, and every consumer took a null branch: `tacEdge` returned 0 for all six options on
   the published build (measured), the advice line returned "", and the computer clubs fell back to a hash of club
   and year instead of their squads. `bsTacOn()` is ENGINE_V>=51, so baseball has carried visible tactics that did
   nothing since engine 51.
   The keys are the ones the options' own `fit` asks for, and only those a hitter really carries: `attrOf` gives a
   hitter con avk bnt ld opp vsl vsr clu pow gap pul eye dis spd fld frm blk cal err arm, and the fits name
   eye dis pow con gap spd stl bsr, so `stl` and `bsr` read nothing and are left out rather than invented.
   NO MEAN-CENTRING, which is the point. The old line divided each field by the club's own mean across fields
   (`(T[k]-m)/20`), so raising one attribute lowered every other field and no field could ever move alone.
   Basketball's bbShapeOf sums each man's gap to his OWN rating per field and nothing else, which is why its control
   holds at worstOther=0.000. This does the same: the mean over the nine who bat of (attribute - that man's rating),
   on the same /20 scale the advice bands were written for. */
const BS_SHK=["con","pow","eye","dis","spd","arm","fld","gap","stl","bsr","avk","clu"];   /* baseball's own names (ATTRS), as b48ae3f6 defined them */
/* The scale the advice bands read. The old divisor was 20 and had never run, so nothing calibrated it.
   CORRECTED 17 December on 360 fits (3 seeds; the earlier figure here came from ONE seed, 120 fits, and said the
   two strong bands never fire): the fits span -0.175..+0.206 and |v|>0.12 fired 4 and 6 times in 360, so those
   bands are RARE, NOT DEAD. They were recalibrated to 0.08/0.03 in sportTacFit below, measured there at
   6% / 22% / 38% / 24% / 10%. The divisor is unchanged: it feeds the simulation's own fit, the bands are words. */
const BS_SHK_DIV=20;   /* the scale this ran on while it worked, 13-14 December */
function bsTacShape(sea,team){
  /* Gated at 58, Ian's call of 16 December after the measurement below. Ungating to 51 was tried and reverted:
     a career played on the published build has its ALREADY-PLAYED season rewritten when opened on the new one
     (test/bs-upgrade.js: 454 games and the record changed, against a same-build control that left them identical).
     A save carries no finished scores, so rebuild() re-derives the season and a build whose tactics differ replays
     the past differently. The cost of this gate is small by comparison: a live career takes the repair at its next
     summer, when 99_app.js:1785 sets U.engV=ENGINE_NOW. */
  if(!bsV58())return null;
  try{ const R=sea&&sea.roster&&sea.roster[team]; if(!R)return null;
    const hurt=sea.talent?new Set(sea.talent.active(team).map(x=>x.idx)):null;
    const T={}, n={}; BS_SHK.forEach(k=>{ T[k]=0; n[k]=0 });
    R.slice(0,9).forEach((p,i)=>{ if(!p||(hurt&&hurt.has(i)))return;
      const A=typeof attrOf==="function"?attrOf(p):null; if(!A)return;
      const r=p.r||0;
      BS_SHK.forEach(k=>{ if(typeof A[k]==="number"){ T[k]+=(A[k]-r); n[k]++ } }) });
    let any=0; BS_SHK.forEach(k=>{ T[k]=n[k]?(T[k]/n[k])/BS_SHK_DIV:0; if(n[k])any=1 });
    return any?T:null }catch(e){ return null } }

function bsTacFit(S0,O){
  if(!O||!O.fit||!S0)return 0;
  const avg=L=>{ const xs=(L||[]).map(k=>S0[k]).filter(v=>typeof v==="number"); return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null };
  const up=avg(O.fit.up), dn=avg(O.fit.dn);
  return up==null?0:up-(dn==null?0:dn) }

const BS_TAC_K=0.5, BS_TAC_CAP=0.30;
function tacEdge(sea,team){
  if(!bsTacOn()||!sea||!team)return 0;
  try{ const T=tacOf(sea,team), S0=bsTacShape(sea,team); if(!S0)return 0; let fit=0;
    Object.keys(BS_TAC).forEach(k=>{ const O=BS_TAC[k].opts[T[k]]; if(O&&O.fit)fit+=bsTacFit(S0,O) });
    return BS_TAC_K*R_SLOPE*Math.max(-BS_TAC_CAP,Math.min(BS_TAC_CAP,fit)) }catch(e){ return 0 } }

/* what the engine asks for */
function bsTacPlate(team){ const o={bb:1,k:1,s1:1};
  if(!bsTacOn()||typeof SEA==="undefined"||!SEA||!team)return o;
  const O=BS_TAC.plate.opts[tacOf(SEA,team).plate]; if(!O)return o;
  return {bb:O.bb||1, k:O.k||1, s1:O.s1||1} }
function bsTacGo(team){ if(!bsTacOn()||typeof SEA==="undefined"||!SEA||!team)return 1;
  const O=BS_TAC.run.opts[tacOf(SEA,team).run]; return (O&&O.go)||1 }

/* the simmed box score's side of the axes, set before each club's stat loop (80_season) and cleared with it */
let BSTS=null;
function bsTacSimSet(sea,tm){ try{ BSTS=(bsTacOn()&&sea&&tm)?{go:bsTacGoFor(sea,tm), bb:bsTacPlateFor(sea,tm).bb}:null }catch(e){ BSTS=null } }
function bsTacGoFor(sea,tm){ const O=BS_TAC.run.opts[tacOf(sea,tm).run]; return (O&&O.go)||1 }
function bsTacPlateFor(sea,tm){ const O=BS_TAC.plate.opts[tacOf(sea,tm).plate]; return {bb:(O&&O.bb)||1} }

/* what core draws */
function sportTacTable(){ return bsTacOn()?BS_TAC:null }
function sportTacNow(){ const T=(typeof SEA!=="undefined"&&SEA&&SEA.userTeam)?tacOf(SEA,SEA.userTeam):null; return T||{plate:"bal",run:"bal"} }
function sportTacFit(k,o){
  try{
    if(!bsTacOn()||typeof SEA==="undefined"||!SEA||!SEA.userTeam)return "";
    const A=BS_TAC[k]; if(!A||!A.opts[o]||!A.opts[o].fit)return "";
    const S0=bsTacShape(SEA,SEA.userTeam); if(!S0)return "";
    const v=bsTacFit(S0,A.opts[o]);
    /* Round 167, calibrated against the fits this actually produces (tools/measure/bs-bands.js, 360 fits over
       3 seeds x 30 clubs x 4 fitted options): the span is -0.175..+0.206 with a median of -0.005, so the shipped
       0.12 fired "built for this" 4 times in 360 (1%) and "haven't got" 6 (2%), while flat took 54%. A band a
       player meets once in a hundred reads tells him nothing. These sit near the 10th and 90th percentile and the
       35th and 65th, which gives 6% / 23% / 37% / 24% / 10%.
       FOR THE RECORD: the earlier claim that the two strong bands NEVER fire was measured on 120 fits (one seed)
       and is wrong. They fire, rarely. Display only: these thresholds are words, not the simulation's own fit. */
    return v>0.08?"Your men are built for this.":v>0.03?"This suits your lineup.":
           v<-0.08?"This asks your men for what they haven't got.":v<-0.03?"Your lineup is better suited to something else.":
           "Your men take this either way.";
  }catch(e){ return "" } }
