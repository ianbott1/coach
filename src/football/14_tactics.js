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
  /* The season's own table, built once when the season was (core 80_season), from the squad as it stood then.
     A reload rebuilds the season from the same universe before replaying a single coach move, so every load reads
     the same table, which is what makes a fit-based pick safe to replay: round 151 measured the alternative, where
     reading the roster at call time let a trade change the axis a game played BEFORE it replayed under. */
  const C0=sea._tacCpu&&sea._tacCpu[team];
  if(C0){ Object.keys(out).forEach(k=>{ if(C0[k]&&FB_TAC[k]&&FB_TAC[k].opts[C0[k]])out[k]=C0[k] }); return out }
  /* no table: a season object built straight by a test, or a career from before this engine. The even draw, which
     depends on nothing that moves. */
  try{
    const hx=k=>Math.abs(typeof strHash==="function"?strHash("fbtac|"+team+"|"+k+"|"+(sea.year||0)):0);
    Object.keys(FB_TAC).forEach((k,q)=>{ const ks=Object.keys(FB_TAC[k].opts).filter(o=>FB_TAC[k].opts[o].fit);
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
  if(!fbTacOn()||!sea||!sea.roster)return null;
  const T=Object.keys(sea.roster).filter(t=>Array.isArray(sea.roster[t])&&(typeof NAMES==="undefined"||NAMES.indexOf(t)>=0));
  if(!T.length)return null;
  const out={};
  T.forEach(t=>{ const o={lean:"bal",tgt:"bal",prs:"bal"};
    try{
      const S0=(typeof fbShapeOf==="function")?fbShapeOf(sea.roster[t],new Set()):null;
      const hx=k=>Math.abs(typeof strHash==="function"?strHash("fbtac|"+t+"|"+k+"|"+(sea.year||0)):0);
      Object.keys(FB_TAC).forEach((k,q)=>{ const ks=Object.keys(FB_TAC[k].opts).filter(x=>FB_TAC[k].opts[x].fit);
        if(!ks.length)return;
        let best="bal", bv=0;
        if(S0)ks.forEach(x=>{ const v=fbTacFit(S0,FB_TAC[k].opts[x]); if(v>bv+0.04){ bv=v; best=x } });
        if(best==="bal"){ const pick=hx(k)%(ks.length+2); best=(pick<ks.length?ks[pick]:"bal")||"bal" }
        o[k]=best });
    }catch(e){}
    out[t]=o });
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
function fbTacPass(sea,team){ const T=tacOf(sea,team), O=FB_TAC.lean.opts[T.lean], K=fbBookTrade(sea,team); return (O&&O.pp||0)+(K?K.pp:0) }
function fbTacTw(sea,team){ const T=tacOf(sea,team), O=FB_TAC.tgt.opts[T.tgt]; return O&&O.tw||1 }
function fbTacPrs(sea,team){ const T=tacOf(sea,team), O=FB_TAC.prs.opts[T.prs]; return O&&O.prs||0 }
/* and the outcome trade, read the way AGGR's is */
function fbTacAggr(sea,team){ const T=tacOf(sea,team), out={td:0,fg:0,to:0,dtd:0,dfg:0,dto:0};
  if(!fbTacOn())return out;
  ["lean","tgt"].forEach(k=>{ const O=FB_TAC[k].opts[T[k]]; if(!O)return; out.td+=O.td||0; out.fg+=O.fg||0; out.to+=O.to||0 });
  { const O=FB_TAC.prs.opts[T.prs]; if(O){ out.dtd=O.td||0; out.dfg=O.fg||0; out.dto=O.to||0 } }   /* on the other side's drives */
  { const K=fbBookTrade(sea,team); if(K){ out.td+=K.td; out.fg+=K.fg; out.to+=K.to } }
  return out }

/* What core draws. A sport with no axes defines none of this and the surface shows nothing. */
function sportTacTable(){ return fbTacOn()?FB_TAC:null }   /* the books (52_playbook.js) are not in here: every loop above, and the engine, reads this table */
function sportTacNow(){ const T=(typeof SEA!=="undefined"&&SEA&&SEA.userTeam)?tacOf(SEA,SEA.userTeam):null;
  return Object.assign({},T||{lean:"bal",tgt:"bal",prs:"bal"},typeof SEA!=="undefined"&&SEA?fbBookOf(SEA,SEA.userTeam):{book:"own",dbook:"own"}) }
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
