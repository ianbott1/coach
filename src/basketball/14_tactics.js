/* Round 151: basketball's tactical axes (engine 51), on the same contract as football's and hockey's ice time:
   a coach's own choice, recorded with the step it was made at and replayed, reaching the sim through tacEdge as
   well as the engine. Every axis is a TRADE. Basketball's three plans already carried a tempo and a three-point
   rate together; these pull them apart and add what you do at the other end. */

const BB_TAC={
  pace:{l:"Pace", q:"How fast do you want to play?", idx:0,
    opts:{
      slow:{l:"Slow it down", d:"Fewer possessions. A close game stays close, and a bad night stays survivable.",
            tempo:0.90, fit:{up:["id","pd"],dn:["ath","sta"]}},
      bal: {l:"Normal",       d:"Take the game as it comes."},
      run: {l:"Run",          d:"Get out and go. More possessions for both sides, and the ball looser at both ends.",
            tempo:1.12, fit:{up:["ath","sta"],dn:["id"]}}
    }},
  shot:{l:"Shot selection", q:"Where do you want your shots from?", idx:1,
    opts:{
      /* sto: what the side itself gives away. Measured (tac-fair, 2400 games at even strength): leaning to the
         three cost 2.5 points of win rate and cost the UNDERDOG too, which variance should not do, because pushing
         past the engine's efficient mix loses expected points with nothing paying it back. A three-point offence
         gives the ball away less, since nobody is driving into traffic, and an inside one gives it away more. That
         is the trade, and it is true of the real game. */
      paint:{l:"Pound it inside", d:"Get to the rim and to the line. Fewer cold nights, a lower ceiling, and the ball in traffic.",
             share:-0.16, fit:{up:["fin","reb"],dn:["sht"]}},
      bal:  {l:"Mixed",         d:"Take what the defence gives you."},
      three:{l:"Let it fly",    d:"Hunt threes. More blowouts, in both directions, and fewer balls lost inside.",
             share:+0.18, fit:{up:["sht","ply"],dn:["fin","reb"]}}
    }},
  def:{l:"Defence", q:"How do you want to guard them?", idx:2,
    opts:{
      /* Calibrated twice. The first numbers made press a 4.6-point BUFF and pack a 6.9-point nerf, so each got the
         other side wired: press pays at the line (f2, the foul rate on a two) and pack is paid at the rim (dp2, how
         often their twos go in). The SECOND pass found that round wrong: every cell of tac-fair was a single
         seeded sample, and at 2,400 games the standard error on a 50% rate is about a point, so the baseline sat
         3 points high and every option looked level with it. Over four seeds a cell the engine with no axis set
         wins 49.2 at even strength and nearly every option of mine sat at 52 to 53: the compensations were flat
         buffs, not trades. They are out, and what remains is a choice whose benefit and cost are in the same
         currency as each other. */
      pack: {l:"Pack the paint", d:"Wall off the rim and live with the open three. They shoot it from outside; inside, they have to earn it.",
             dto:-0.012, dshare:+0.15, dp2:-0.008, fit:{up:["id","reb"],dn:["pd"]}, td:-0.008, to:-0.010},
      bal:  {l:"Normal",         d:"Guard your man and help where you can."},
      press:{l:"Press",          d:"Pick them up full court. More turnovers, and more trips to the line for them.",
             dto:+0.004, dshare:-0.03, dfoul:1.22, fit:{up:["pd","ath","sta"],dn:["id"]}, td:+0.010, to:+0.022}
    }}
};

function bbTacOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }

function tacOf(sea,team){
  const out={pace:"bal",shot:"bal",def:"bal"};
  if(!bbTacOn()||!sea||!team)return out;
  if(sea.userTeam===team){ const T=sea.tac||{}; Object.keys(out).forEach(k=>{ if(BB_TAC[k]&&BB_TAC[k].opts[T[k]])out[k]=T[k] }); return out }
  /* The season's own table, built once when the season was (core 80_season), from the squad as it stood then.
     A reload rebuilds the season from the same universe before replaying a single coach move, so every load reads
     the same table, which is what makes a fit-based pick safe to replay: round 151 measured the alternative, where
     reading the roster at call time let a trade change the axis a game played BEFORE it replayed under. */
  const C0=sea._tacCpu&&sea._tacCpu[team];
  if(C0){ Object.keys(out).forEach(k=>{ if(C0[k]&&BB_TAC[k]&&BB_TAC[k].opts[C0[k]])out[k]=C0[k] }); return out }
  /* no table: a season object built straight by a test, or a career from before this engine. The even draw, which
     depends on nothing that moves. */
  try{
    const hx=k=>Math.abs(typeof strHash==="function"?strHash("bbtac|"+team+"|"+k+"|"+(sea.year||0)):0);
    Object.keys(BB_TAC).forEach((k,q)=>{ const ks=Object.keys(BB_TAC[k].opts).filter(o=>BB_TAC[k].opts[o].fit);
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
  if(!bbTacOn()||!sea||!sea.roster)return null;
  const T=Object.keys(sea.roster).filter(t=>Array.isArray(sea.roster[t])&&(typeof NAMES==="undefined"||NAMES.indexOf(t)>=0));
  if(!T.length)return null;
  const out={};
  T.forEach(t=>{ const o={pace:"bal",shot:"bal",def:"bal"};
    try{
      const S0=bbTacShape(sea,t);
      const hx=k=>Math.abs(typeof strHash==="function"?strHash("bbtac|"+t+"|"+k+"|"+(sea.year||0)):0);
      Object.keys(BB_TAC).forEach((k,q)=>{ const ks=Object.keys(BB_TAC[k].opts).filter(x=>BB_TAC[k].opts[x].fit);
        if(!ks.length)return;
        let best="bal", bv=0;
        if(S0)ks.forEach(x=>{ const v=bbTacFit(S0,BB_TAC[k].opts[x]); if(v>bv+0.04){ bv=v; best=x } });
        if(best==="bal"){ const pick=hx(k)%(ks.length+2); best=(pick<ks.length?ks[pick]:"bal")||"bal" }
        o[k]=best });
    }catch(e){}
    out[t]=o });
  return out }
function bbTacShape(sea,team){
  try{ const R=sea&&sea.roster&&sea.roster[team]; if(!R)return null;
    const H=sea.talent?new Set(sea.talent.active(team).map(x=>x.idx)):null;
    return typeof bbShapeOf==="function"?bbShapeOf(R,H):null }catch(e){ return null } }

/* bbShapeOf answers in deviations about zero, as football's does, so the lean is the difference and nothing is
   divided (football's first version divided by their mean, which is ~0.001, and the edge came out at -241 elo). */
function bbTacFit(S0,O){
  if(!O||!O.fit||!S0)return 0;
  const avg=L=>{ const xs=(L||[]).map(k=>S0[k]).filter(v=>typeof v==="number"); return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null };
  const up=avg(O.fit.up), dn=avg(O.fit.dn);
  return up==null?0:up-(dn==null?0:dn) }

const BB_TAC_K=0.5, BB_TAC_CAP=0.30;
function tacEdge(sea,team){
  if(!bbTacOn()||!sea||!team)return 0;
  try{ const S0=bbTacShape(sea,team); if(!S0)return 0;
    const T=tacOf(sea,team); let e=0;
    Object.keys(BB_TAC).forEach(k=>{ const o=T[k]; if(!o||o==="bal")return; const O=BB_TAC[k].opts[o]; if(!O)return;
      e+=BB_TAC_K*R_SLOPE*Math.max(-BB_TAC_CAP,Math.min(BB_TAC_CAP,bbTacFit(S0,O))) });
    return e }catch(e){ return 0 } }

/* the engine's reads */
function bbTacTempo(team){ if(!bbTacOn()||typeof SEA==="undefined"||!SEA||!team)return 1;
  const O=BB_TAC.pace.opts[tacOf(SEA,team).pace]; return (O&&O.tempo)||1 }
function bbTacShare(team,oppTeam){ if(!bbTacOn()||typeof SEA==="undefined"||!SEA||!team)return 0;
  const O=BB_TAC.shot.opts[tacOf(SEA,team).shot], D=oppTeam?BB_TAC.def.opts[tacOf(SEA,oppTeam).def]:null;
  return ((O&&O.share)||0)+((D&&D.dshare)||0) }       /* their defence pushes you out or walls you off */
function bbTacTO(team,oppTeam){ if(!bbTacOn()||typeof SEA==="undefined"||!SEA)return 0;
  let v=0;
  if(oppTeam){ const D=BB_TAC.def.opts[tacOf(SEA,oppTeam).def]; v+=(D&&D.dto)||0 }           /* their press */
  if(team){ const T=tacOf(SEA,team); Object.keys(BB_TAC).forEach(k=>{ const O=BB_TAC[k].opts[T[k]]; if(O&&O.sto)v+=O.sto }) }   /* your own shape */
  return v }
/* sp2: your own shape's effect on how often your twos go in. Pace costs win rate in BOTH directions, because the
   engine's per-possession efficiency is tuned at the default pace, so each end is paid back with something true of
   the real game: running produces easier early shots, slowing it down produces better execution.
   what their defence does to your two-point shooting, and what their press gives you at the line */
function bbTacSelfP2(team){ if(!bbTacOn()||typeof SEA==="undefined"||!SEA||!team)return 0;
  const T=tacOf(SEA,team); let v=0;
  Object.keys(BB_TAC).forEach(k=>{ const O=BB_TAC[k].opts[T[k]]; if(O&&O.sp2)v+=O.sp2 });
  return v }
function bbTacP2(team,oppTeam){ if(!bbTacOn()||typeof SEA==="undefined"||!SEA||!oppTeam)return 0;
  const D=BB_TAC.def.opts[tacOf(SEA,oppTeam).def]; return (D&&D.dp2)||0 }
function bbTacFoul(team,oppTeam){ if(!bbTacOn()||typeof SEA==="undefined"||!SEA||!oppTeam)return 1;
  const D=BB_TAC.def.opts[tacOf(SEA,oppTeam).def]; return (D&&D.dfoul)||1 }

/* what core draws */
function sportTacTable(){ return bbTacOn()?BB_TAC:null }
function sportTacNow(){ const T=(typeof SEA!=="undefined"&&SEA&&SEA.userTeam)?tacOf(SEA,SEA.userTeam):null;
  return T||{pace:"bal",shot:"bal",def:"bal"} }
function sportTacFit(k,o){
  try{
    if(!bbTacOn()||typeof SEA==="undefined"||!SEA||!SEA.userTeam)return "";
    const A=BB_TAC[k]; if(!A||!A.opts[o]||!A.opts[o].fit)return "";
    const S0=bbTacShape(SEA,SEA.userTeam); if(!S0)return "";
    const v=bbTacFit(S0,A.opts[o]);
    return v>0.12?"Your men are built for this.":v>0.04?"This suits your side.":
           v<-0.12?"This asks your men for what they haven't got.":v<-0.04?"Your side is better suited to something else.":
           "Your men take this either way.";
  }catch(e){ return "" } }
