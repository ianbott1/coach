/* Round 151: hockey's tactical axis (engine 51). Ian, 0.2: team and tactics should be a real lever in every game.

   Hockey already has the deepest tactical mechanic in the seven and the player could barely touch it: every side
   plays a SYSTEM (an aggressive forecheck, a neutral-zone trap, a grinding cycle), each scaling the shots it takes
   and the shots it allows; a club has a usual one; reading theirs and answering it is worth real goals (SYSTEM,
   HK.counter, HK.misprep in 50_game). A human side's system was picked from its PLAN: safe meant forecheck,
   aggressive meant trap, anything else meant cycle. So choosing to trap meant choosing to play for a coin flip, and
   the two could not be set apart.

   This makes the system its own standing choice, set outside a game and carried into every one. No new engine work:
   the engine has read it since engine 43. The ice time (S.deploy, engine 28) stays as it is. */

const HK_TAC={
  sys:{l:"System", q:"How do you want to play the game?", idx:0,
    opts:{
      forecheck:{l:"Forecheck",  d:"Pressure them in their own end. More shots at both ends and a quicker game.",
                 sys:"forecheck", fit:{up:["skt","chk"],dn:["def"]}},
      bal:      {l:"Your usual", d:"Whatever the week's plan calls for."},
      cycle:    {l:"Cycle it",   d:"Hold the puck down low and grind them. A little more for you, a little less for them.",
                 sys:"cycle", fit:{up:["pas","sht"],dn:["skt"]}},
      trap:     {l:"Trap",       d:"Clog the neutral zone. Few shots either way, and a one-goal game all night.",
                 sys:"trap", fit:{up:["def","chk"],dn:["sht"]}}
    }}
};

function hkTacOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }

function tacOf(sea,team){
  const out={sys:"bal"};
  if(!hkTacOn()||!sea||!team)return out;
  if(sea.userTeam===team){ const T=sea.tac||{}; if(HK_TAC.sys.opts[T.sys])out.sys=T.sys; return out }
  return out;        /* a computer side keeps the engine's own picker, which already favours its usual system */
}

function hkTacShape(sea,team){
  try{ const R=sea&&sea.roster&&sea.roster[team]; if(!R)return null;
    const H=sea.talent?new Set(sea.talent.active(team).map(x=>x.idx)):null;
    /* hkShapeOf answers {sk:{...skaters}, g:[...goalies], gl:[...]}, so the skater deviations are under .sk: read
       flat, every fit came out 0 and the page said "Your men take this either way" whatever the side was built for. */
    const Z=typeof hkShapeOf==="function"?hkShapeOf(R,H,null):null;
    return (Z&&Z.sk)||null }catch(e){ return null } }

function hkTacFit(S0,O){
  if(!O||!O.fit||!S0)return 0;
  const avg=L=>{ const xs=(L||[]).map(k=>S0[k]).filter(v=>typeof v==="number"); return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null };
  const up=avg(O.fit.up), dn=avg(O.fit.dn);
  return up==null?0:up-(dn==null?0:dn) }

const HK_TAC_K=0.5, HK_TAC_CAP=0.30;
function tacEdge(sea,team){
  if(!hkTacOn()||!sea||!team)return 0;
  try{ const T=tacOf(sea,team); const O=HK_TAC.sys.opts[T.sys]; if(!O||!O.fit)return 0;
    const S0=hkTacShape(sea,team); if(!S0)return 0;
    return HK_TAC_K*R_SLOPE*Math.max(-HK_TAC_CAP,Math.min(HK_TAC_CAP,hkTacFit(S0,O))) }catch(e){ return 0 } }

/* what the engine asks: the system this side is set to play, or null to leave it to the plan as before */
function hkTacSys(team){ if(!hkTacOn()||typeof SEA==="undefined"||!SEA||!team)return null;
  const O=HK_TAC.sys.opts[tacOf(SEA,team).sys]; return (O&&O.sys)||null }

/* what core draws */
function sportTacTable(){ return hkTacOn()?HK_TAC:null }
function sportTacNow(){ const T=(typeof SEA!=="undefined"&&SEA&&SEA.userTeam)?tacOf(SEA,SEA.userTeam):null; return T||{sys:"bal"} }
function sportTacFit(k,o){
  try{
    if(!hkTacOn()||typeof SEA==="undefined"||!SEA||!SEA.userTeam)return "";
    const A=HK_TAC[k]; if(!A||!A.opts[o]||!A.opts[o].fit)return "";
    const S0=hkTacShape(SEA,SEA.userTeam); if(!S0)return "";
    const v=hkTacFit(S0,A.opts[o]);
    return v>0.12?"Your men are built for this.":v>0.04?"This suits your side.":
           v<-0.12?"This asks your men for what they haven't got.":v<-0.04?"Your side is better suited to something else.":
           "Your men take this either way.";
  }catch(e){ return "" } }
