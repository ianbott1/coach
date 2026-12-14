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

function bsTacOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }

function tacOf(sea,team){
  const out={plate:"bal",run:"bal"};
  if(!bsTacOn()||!sea||!team)return out;
  if(sea.userTeam===team){ const T=sea.tac||{};
    Object.keys(BS_TAC).forEach(k=>{ if(BS_TAC[k].opts[T[k]])out[k]=T[k] }); return out }
  /* a computer club leans on what its men are, from its own roster and a hash of its name: no new dice draw, so a
     replay is identical (the same contract football's and basketball's CPU picks use). */
  /* The plate axis is at the strength it was calibrated to. It was briefly softened on a wrong reading: bs-manager
     reported switch-hitters' split at .020 against its .020 cap on this build and .016 on the published one, which
     looked like the axis bending the league's platoon shape. Measuring the PUBLISHED build on two more seed pairs
     answered it: with no axis at all it reads .016, .012 and .010, so the test swings about .006 on seed alone and
     the single comparison proved nothing. The numbers are measured across the same three pairs below. */
  /* A computer club's shape is fixed for the SEASON, from its name and the year alone, and never from the roster
     as it stands when this is called. Round 151 measured why: it read the current nine, a trade changes the nine,
     and the axis feeds tacEdge, which feeds the edge that decides a simmed score. So replaying a game played BEFORE
     a trade gave it a different axis and a different result, and test/trades.js failed exactly there ("Boston's
     games before the trade still replay to their scores, 2 of 3"), in baseball alone of the five. A career's
     replay is the one thing in this codebase that may never drift. */
  try{
    const h=Math.abs(typeof strHash==="function"?strHash("bstac|"+team+"|"+(sea.year||0)):0);
    /* the same even draw football and basketball use: each option once, the middle twice, so no option is the
       league's default. The first table here was 40 per cent green, and green is 2.10x on the steal, which would
       have lifted league steal attempts by about a third by construction rather than by any club's choice. */
    Object.keys(BS_TAC).forEach((k,q)=>{ const ks=Object.keys(BS_TAC[k].opts).filter(o=>BS_TAC[k].opts[o].fit);
      if(!ks.length)return;
      const pick=(h>>(q*3))%(ks.length+2);
      out[k]=pick<ks.length?ks[pick]:"bal" });
  }catch(e){}
  return out;
}

const BS_SHK=["con","pow","eye","dis","spd","arm","fld","gap","stl","bsr","avk","clu"];   /* baseball's own names (ATTRS) */
function bsTacShape(sea,team){
  try{ const R=sea&&sea.roster&&sea.roster[team]; if(!R)return null;
    const T={}, n={}; BS_SHK.forEach(k=>{ T[k]=0; n[k]=0 });
    R.slice(0,9).forEach(p=>{ const A=typeof attrOf==="function"?attrOf(p):null; if(!A)return;
      BS_SHK.forEach(k=>{ if(typeof A[k]==="number"){ T[k]+=A[k]; n[k]++ } }) });
    let m=0,c=0; BS_SHK.forEach(k=>{ if(n[k]){ T[k]=T[k]/n[k]; m+=T[k]; c++ } });
    m=c?m/c:0; BS_SHK.forEach(k=>T[k]=(T[k]-m)/20);     /* a deviation from this club's own mean, on the 1-20 scale */
    return T }catch(e){ return null } }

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
    return v>0.12?"Your men are built for this.":v>0.04?"This suits your lineup.":
           v<-0.12?"This asks your men for what they haven't got.":v<-0.04?"Your lineup is better suited to something else.":
           "Your men take this either way.";
  }catch(e){ return "" } }
