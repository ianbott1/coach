/* Round 172: soccer's standing instructions (engine 63). Soccer was the only one of the five engines with NO
   tactical axes: football and basketball have three each, baseball two, hockey one since round 151, and soccer
   none. Formations and the XI (55_squad) are SELECTION, not instructions.

   What made this worth building is what the engine already does with an approach. Every side plays one of four
   (press, block, wing, direct), each leaving its own tells in the numbers, each with a counter that beats it
   (COUNTERS, SC.counter, SC.misprep in 50_game), and reading theirs is worth real goals. But a human side's
   approach came from the week's PLAN:

       if(humans[side]){ if(m==="safe")return "press"; if(m==="aggressive")return "block";
         return rng.pick(["wing","direct"]) }

   So two of the four were unreachable except by coin flip, and on Balanced, which is the default every career
   starts on, YOUR SIDE'S APPROACH WAS RANDOM EVERY MATCH (pickApp runs once at kickoff, 50_game.js:633; the
   half-time switch at :890 is computer-only, `if(humans[sd])return`). Round 151 fixed the same fault in hockey:
   choosing to trap meant choosing to play for a coin flip, and the two could not be set apart. Soccer kept it.

   This makes the approach its own standing choice, set outside a game and carried into every one. No new engine
   work: the engine has read `app` since engine 11. Below 63 the plan mapping stands exactly as it was. */

const SC_TAC={
  app:{l:"Approach", q:"How do you want to play the game?", idx:0,
    opts:{
      press:  {l:"Press them high", d:"Win it back in their half. More of the ball and more chances, and more behind you when it breaks.",
               app:"press",  fit:{up:["sta","tck"],dn:["pos"]}},
      wing:   {l:"Get it wide",     d:"Attack the flanks and put it in the box early.",
               app:"wing",   fit:{up:["pac","hed"],dn:["pas"]}},
      bal:    {l:"Your usual",      d:"Whatever the week's plan calls for."},
      direct: {l:"Go direct",       d:"Skip the midfield. Fewer passes, more second balls, a scrappier game.",
               app:"direct", fit:{up:["hed","fin"],dn:["pas"]}},
      block:  {l:"Sit in a block",  d:"Keep your shape and make them come onto you. Fewer chances either way.",
               app:"block",  fit:{up:["pos","tck"],dn:["sta"]}}
    }}
};

function scTacOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=63 }

function tacOf(sea,team){
  const out={app:"bal"};
  if(!scTacOn()||!sea||!team)return out;
  if(sea.userTeam===team){ const T=sea.tac||{}; if(SC_TAC.app.opts[T.app])out.app=T.app; return out }
  return out;        /* a computer side keeps the engine's own picker, which already leans to its usual approach */
}

/* scShapeOf answers a FLAT object keyed by SC_SHK (fin pas pac tck hed sta pos han), unlike hockey's, whose
   skater deviations sit under .sk. Reading hockey's shape flat made every fit come out 0 there, so this is the
   one line worth being sure about. */
function scTacShape(sea,team){
  try{ const R=sea&&sea.roster&&sea.roster[team]; if(!R)return null;
    const H=sea.talent?new Set(sea.talent.active(team).map(x=>x.idx)):null;
    return typeof scShapeOf==="function"?scShapeOf(R,H):null }catch(e){ return null } }

function scTacFit(S0,O){
  if(!O||!O.fit||!S0)return 0;
  const avg=L=>{ const xs=(L||[]).map(k=>S0[k]).filter(v=>typeof v==="number"); return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null };
  const up=avg(O.fit.up), dn=avg(O.fit.dn);
  return up==null?0:up-(dn==null?0:dn) }

const SC_TAC_K=0.5, SC_TAC_CAP=0.30;
function tacEdge(sea,team){
  if(!scTacOn()||!sea||!team)return 0;
  try{ const T=tacOf(sea,team); const O=SC_TAC.app.opts[T.app]; if(!O||!O.fit)return 0;
    const S0=scTacShape(sea,team); if(!S0)return 0;
    return SC_TAC_K*R_SLOPE*Math.max(-SC_TAC_CAP,Math.min(SC_TAC_CAP,scTacFit(S0,O))) }catch(e){ return 0 } }

/* what the engine asks: the approach this side is set to play, or null to leave it to the plan as before */
function scTacApp(team){ if(!scTacOn()||typeof SEA==="undefined"||!SEA||!team)return null;
  const O=SC_TAC.app.opts[tacOf(SEA,team).app]; return (O&&O.app)||null }

/* what core draws (soccer keeps its own team page, sportTacticsView in 55_squad, so these are read there too) */
function sportTacTable(){ return scTacOn()?SC_TAC:null }
function sportTacNow(){ const T=(typeof SEA!=="undefined"&&SEA&&SEA.userTeam)?tacOf(SEA,SEA.userTeam):null; return T||{app:"bal"} }
function sportTacFit(k,o){
  try{
    if(!scTacOn()||typeof SEA==="undefined"||!SEA||!SEA.userTeam)return "";
    const A=SC_TAC[k]; if(!A||!A.opts[o]||!A.opts[o].fit)return "";
    const S0=scTacShape(SEA,SEA.userTeam); if(!S0)return "";
    const v=scTacFit(S0,A.opts[o]);
    return v>0.12?"Your men are built for this.":v>0.04?"This suits your side.":
           v<-0.12?"This asks your men for what they haven't got.":v<-0.04?"Your side is better suited to something else.":
           "Your men take this either way.";
  }catch(e){ return "" } }
