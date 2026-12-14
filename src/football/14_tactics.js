/* Round 151: football's tactical axes (engine 51). Ian, 0.2: "There should also be many more tactics that you can
   set that impact gameplay (as football manager does)".

   The contract is hockey's ice time, which has worked since engine 28: the choice is a coach's own (S.tac, in
   COACH_FIELDS), it is recorded with the step it was made at and replayed, and it reaches the SIM through an edge
   function (80_season.js) as well as the engine, so the win probability the screen shows and the game the engine
   plays cannot disagree.

   Every axis is a TRADE, never a buff, which is the rule AGGR has followed since round 89. An axis pays you for
   leaning towards what your men are good at and charges you for leaning away from it, so at even shape it is worth
   nothing and the game never tells you which to pick (CLAUDE.md). Fit comes from the 24 attributes, through
   fbShapeOf, which already sums them across the side. */

const FB_TAC={
  lean:{l:"Attack", q:"How do you want to move the ball?", idx:0,
    opts:{
      run: {l:"Run it",    d:"Keep it on the ground. Fewer turnovers, fewer long gains, and the clock runs.",
            pp:-0.11, fit:{up:["blk","str"],dn:["arm","acc"]}, td:-0.012, fg:+0.026, to:-0.014},
      bal: {l:"Mixed",     d:"Take what the defence gives you."},
      pass:{l:"Throw it",  d:"Put it in the air. More scores, more interceptions, and the clock stops.",
            pp:+0.11, fit:{up:["arm","acc","hnd"],dn:["blk","str"]}, td:+0.018, fg:-0.030, to:+0.024}
    }},
  tgt:{l:"The ball", q:"Who gets the ball?", idx:1,
    opts:{
      spread:{l:"Spread it around", d:"Everyone eats. Harder to take away, and your best man sees it less.",
              tw:0.55, fit:{up:["hnd"],dn:[]}, td:-0.006, to:-0.008},
      bal:   {l:"Take what comes",  d:"The read decides."},
      star:  {l:"Feed your best",   d:"The ball goes to your best hands. More from him, and the defence knows it.",
              tw:1.85, fit:{up:["hnd","rte"],dn:["acc"]}, td:+0.008, to:+0.012}
    }},
  prs:{l:"Pressure", q:"How do you come after the quarterback?", idx:2,
    opts:{
      sit:  {l:"Sit back",  d:"Keep everything in front of you. Fewer sacks, fewer plays given up behind you.",
             prs:-0.30, fit:{up:["cov"],dn:["rsh"]}, td:-0.010, to:-0.010},
      bal:  {l:"Normal",    d:"Rush four and read it."},
      blitz:{l:"Come after him", d:"Send them. More sacks and more turnovers, and more over the top of you.",
             prs:+0.42, fit:{up:["rsh","tkl"],dn:["cov"]}, td:+0.014, to:+0.026}
    }}
};

function fbTacOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }

/* The axes in force for a club. Yours are your own; a computer side picks from its own roster shape with a fixed
   hash, so it draws nothing from the game's dice and a simmer is not punished (CLAUDE.md). */
function tacOf(sea,team){
  const out={lean:"bal",tgt:"bal",prs:"bal"};
  if(!fbTacOn()||!sea||!team)return out;
  if(sea.userTeam===team){ const T=sea.tac||{}; Object.keys(out).forEach(k=>{ if(FB_TAC[k]&&FB_TAC[k].opts[T[k]])out[k]=T[k] }); return out }
  /* A computer club's shape is fixed for the SEASON, from its name and the year alone, never from the roster and the
     injury list as they stand when this is called. Round 151 measured why, in baseball first: it read the current
     men, a trade changes them, and the axis feeds tacEdge, which feeds the edge that decides a simmed score. So a
     game played BEFORE a trade replayed afterwards under a different axis, and test/trades.js failed exactly there.
     Football's and basketball's trades tests passed, but they read the roster the same way, so the break was latent
     in both. A career's replay is the one thing in this codebase that may never drift. */
  try{
    const h=Math.abs(typeof strHash==="function"?strHash("fbtac|"+team+"|"+(sea.year||0)):0);
    Object.keys(FB_TAC).forEach((k,q)=>{ const ks=Object.keys(FB_TAC[k].opts).filter(o=>FB_TAC[k].opts[o].fit);
      if(!ks.length)return;
      const pick=(h>>(q*3))%(ks.length+2);          /* two chances in (n+2) of staying on the middle */
      out[k]=pick<ks.length?ks[pick]:"bal" });
  }catch(e){}
  return out }
function fbTacFit(S0,O){
  if(!O||!O.fit)return 0;
  const pick=k=>{ const v=(S0.o&&S0.o[k]!=null)?S0.o[k]:(S0.d&&S0.d[k]!=null?S0.d[k]:null); return v };
  const avg=L=>{ const xs=(L||[]).map(pick).filter(v=>v!=null); return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null };
  const up=avg(O.fit.up), dn=avg(O.fit.dn);
  if(up==null)return 0;
  /* fbShapeOf already answers in deviations about zero (measured on a real roster: arm +0.103, blk +0.242,
     str -0.227), so the lean is the difference and nothing is divided. Dividing by their mean, which is what the
     first version did, put the mean near 0.001 and the edge at -241 elo: the axes stopped being a trade and the
     record went 3-6 to 7-2 on one of them. */
  return up-(dn==null?0:dn);
}

/* What an axis is worth to this club, in the same units deployEdge uses: its fit, less what it costs. Balanced is
   worth nothing, and a club that leans away from its men pays for it. */
/* In the units deployEdge works in: rating points through R_SLOPE. A well-fitted axis is worth about two elo and
   a badly fitted one costs about as much, so three axes at their extreme are worth about a seven-elo swing: real,
   and nothing like decisive. The cap is there so a freak roster cannot turn an axis into a buff. */
const FB_TAC_K=0.5, FB_TAC_CAP=0.30;
function tacEdge(sea,team){
  if(!fbTacOn()||!sea||!team||typeof FB_TAC==="undefined")return 0;
  try{
    const R=sea.roster&&sea.roster[team]; if(!R)return 0;
    const H=sea.talent?new Set(sea.talent.active(team).map(x=>x.idx)):new Set();
    const S0=typeof fbShapeOf==="function"?fbShapeOf(R,H):null; if(!S0)return 0;
    const T=tacOf(sea,team); let e=0;
    Object.keys(FB_TAC).forEach(k=>{ const o=T[k]; if(!o||o==="bal")return;
      const O=FB_TAC[k].opts[o]; if(!O)return;
      e+=FB_TAC_K*R_SLOPE*Math.max(-FB_TAC_CAP,Math.min(FB_TAC_CAP,fbTacFit(S0,O))) });
    return e;
  }catch(e){ return 0 } }

/* The engine's own reads. Each returns the neutral value when the axes are off or balanced. */
function fbTacPass(sea,team){ const T=tacOf(sea,team), O=FB_TAC.lean.opts[T.lean]; return O&&O.pp||0 }
function fbTacTw(sea,team){ const T=tacOf(sea,team), O=FB_TAC.tgt.opts[T.tgt]; return O&&O.tw||1 }
function fbTacPrs(sea,team){ const T=tacOf(sea,team), O=FB_TAC.prs.opts[T.prs]; return O&&O.prs||0 }
/* and the outcome trade, read the way AGGR's is */
function fbTacAggr(sea,team){ const T=tacOf(sea,team), out={td:0,fg:0,to:0};
  if(!fbTacOn())return out;
  Object.keys(FB_TAC).forEach(k=>{ const O=FB_TAC[k].opts[T[k]]; if(!O)return;
    out.td+=O.td||0; out.fg+=O.fg||0; out.to+=O.to||0 });
  return out }

/* What core draws. A sport with no axes defines none of this and the surface shows nothing. */
function sportTacTable(){ return fbTacOn()?FB_TAC:null }
function sportTacNow(){ const T=(typeof SEA!=="undefined"&&SEA&&SEA.userTeam)?tacOf(SEA,SEA.userTeam):null;
  return T||{lean:"bal",tgt:"bal",prs:"bal"} }
/* Fit in words, for the chosen option only, and never a number and never a ranking: the game does not tell you
   which to pick (CLAUDE.md). */
function sportTacFit(k,o){
  try{
    if(!fbTacOn()||typeof SEA==="undefined"||!SEA||!SEA.userTeam)return "";
    const A=FB_TAC[k]; if(!A||!A.opts[o]||!A.opts[o].fit)return "";
    const R=SEA.roster&&SEA.roster[SEA.userTeam]; if(!R)return "";
    const H=SEA.talent?new Set(SEA.talent.active(SEA.userTeam).map(x=>x.idx)):new Set();
    const S0=typeof fbShapeOf==="function"?fbShapeOf(R,H):null; if(!S0)return "";
    const v=fbTacFit(S0,A.opts[o]);
    return v>0.12?"Your men are built for this.":v>0.04?"This suits your side.":
           v<-0.12?"This asks your men for what they haven't got.":v<-0.04?"Your side is better suited to something else.":
           "Your men take this either way.";
  }catch(e){ return "" } }
