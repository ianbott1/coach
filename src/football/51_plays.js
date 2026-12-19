/* ============ engine 61: the play engine ============
   Round 172, Ian: "Every pixel of player movement and action should ultimately be determined by their rating.
   That's how the real world works." He asked for the play engine on 19 December.

   WHAT WAS ALREADY TRUE, measured before this file existed, because the first design got it wrong:
   the roster DOES reach a drive. fbShapeT (50_drives.js:143) reads SEA.roster[t] and SEA.talent.active(t), and
   fbDriveMod (:147) turns the side's attributes into the drive's own rates - arm against coverage, blocking
   against pass rush, speed against tackling - arriving as `sm`, which rollDrive already adds. A second
   team-level pass/rush term would have duplicated engine 14 outright, so this file does not build one.

   WHAT IS MISSING, and what this file is for: PLAYS. rollDrive resolves a WHOLE DRIVE in about three dice (one
   for TD/FG/none, one gauss(22,17) for yards, one for fourth down). No down is played, so no quarterback throws
   and no back carries. The roster shapes a drive's rates; no man performs an action.

   HOW THE MEN REACH A PLAY. rollDrive does not receive ctx - its signature is
   (rng, offElo, defElo, startYd, aggr, dmode, sm) and all nine call sites pass elo. The kicker already solves
   this with a module-level setter: fbSpecSet writes FB_KS/FB_PS, and it runs 3,344,584 times against fgOdds's
   638,796 reads, so it is set five times per read and is measured NOT stale. This copies that pattern exactly,
   so no call site changes.

   THE TWO TRAPS, both found by measurement in other sports rather than by reasoning here:
   1. LEVEL IS ALREADY COUNTED. talent.base is seeded from rosterElo (football/10_players.js:56,
      ratingToElo(teamRating(roster))), proven in this session: Boston 81.5 wins at rating 80 against 36.3 at 40.
      So a man's term must be his deviation from HIS OWN SIDE'S mean, never from the league's. The kicker centres
      on the league mean legitimately only because the invented specialists live in u.spec, outside the 40 that
      rosterElo reads.
   2. CENTRING THE RATING IS NOT ENOUGH. hockey/50_game.js:239 carries the round-172 finding: at HK_SHOT_W 0.05
      with rating-centring alone, 3.1507 goals a team a game against 3.0350 at 0.02, about +3.8%, with the
      favourite's win rate unmoved (0.5882 to 0.5896) - pure scoring drift, not a competitive change. At a low
      base the logistic is CONVEX, so spreading men in log-odds raises the average conversion even when the
      centre is exactly right. Basketball's free throws failed the same way. The cure is to divide through by the
      pool's own expected conversion, which makes the weighted mean exactly the base at ANY weight. fbPlayP below
      does that, and it is why a flat roster can be required to reproduce driveOdds exactly.

   GATED AT 61. Below it this file defines functions and changes nothing: fbPlayCtx returns undefined, so
   fbPlaySet stores nothing and rollDrive never takes the play path. The gate-off golden hashes recorded in
   docs/RESUME.md (cfb 5fb84f7b5177da45, nfl 8391e126d54ddc3f) must come back unchanged. */

/* The ten positions both football sports carry, 4 deep, every man rated. MEASURED on both pages the same day:
   nfl Kansas City 40 men, 40 rated, QB 71/58/47; cfb Alabama 40 men, 40 rated, QB 76/64/58. */
const FB61_POS=["QB","RB","WR","WR2","OT","EDGE","DT","LB","CB","S"];
/* Log-odds per rating point. Deliberately LOW to start: hockey raised its own weight only after the probability
   renormalisation below made the mean exact at any weight, and the same discipline applies here. */
const FB61_W=0.02;
/* How often each man at a position is the one who acts, by depth. A starter takes most of the snaps; the fourth
   man is a rotation body. Not tuned against anything yet: it is a declared assumption, and the per-man tally is
   what will test it. */
const FB61_DEPTH=[0.62,0.24,0.10,0.04];

/* One side's men, grouped by position, best first, with the injured left out.
   Injuries: talent.active(t) is the same source fbShapeT reads, so a hurt starter drops out HERE as well as in
   engine 14's shape. eff() also folds inj into the side's elo, so a man must not be penalised twice: this pool
   only decides WHO acts, never how strong the side is. */
function fbPlayPool(t){
  try{
    if(typeof SEA==="undefined"||!SEA||!SEA.roster)return null;
    const R=SEA.roster[t]; if(!R||!R.length)return null;
    const H=(SEA.talent&&typeof SEA.talent.active==="function")
      ? new Set(SEA.talent.active(t).map(x=>x.idx)) : null;
    const by={}, all=[];
    R.forEach((p,i)=>{ if(!p||!p.n||typeof p.r!=="number")return;
      if(H&&!H.has(i))return;                       /* hurt or not dressed: he does not act */
      if(FB61_POS.indexOf(p.p)<0)return;
      (by[p.p]||(by[p.p]=[])).push({n:p.n,p:p.p,r:p.r,i:i});
      all.push(p.r) });
    if(!all.length)return null;
    FB61_POS.forEach(k=>{ if(by[k])by[k].sort((x,y)=>y.r-x.r) });
    /* the side's OWN mean, which is what a man's term is measured against (trap 1 above) */
    let s=0; all.forEach(r=>s+=r);
    return {by:by, mean:s/all.length, n:all.length};
  }catch(e){ return null }
}

/* What a game knows of both sides' men. Same shape and same gate as fbKickCtx, and added to gameCtx beside kp. */
function fbPlayCtx(h,a){
  if(typeof ENGINE_V==="undefined"||ENGINE_V<61)return undefined;
  const H=fbPlayPool(h), A=fbPlayPool(a);
  if(!H||!A)return undefined;
  return {home:H,away:A};
}

/* The module-level pools the play loop reads, written per possession exactly as fbSpecSet writes FB_KS/FB_PS. */
let FB_OFFMEN=null, FB_DEFMEN=null;
function fbPlaySet(ctx,home){
  const P=ctx&&ctx.pl;
  FB_OFFMEN=P?(home?P.home:P.away):null;
  FB_DEFMEN=P?(home?P.away:P.home):null;
}
function fbPlayOn(){ return !!(FB_OFFMEN&&FB_DEFMEN&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=61) }

/* The man who acts at a position, drawn on the depth weights above. Takes a unit draw so the caller owns the rng
   and the count of dice spent stays visible. */
function fbPlayMan(pool,pos,u){
  const L=pool&&pool.by&&pool.by[pos];
  if(!L||!L.length)return null;
  let x=(u<0?0:u>1?1:u), acc=0;
  for(let i=0;i<L.length;i++){ acc+=(FB61_DEPTH[i]!=null?FB61_DEPTH[i]:0.02);
    if(x<=acc||i===L.length-1)return L[i] }
  return L[0];
}

/* A per-man probability that preserves the side's average EXACTLY, at any weight (trap 2 above).
   `off` and `def` are the men acting; `base` is what the drive engine would have used with nobody named. The
   correction divides through by the pool's own expected conversion over the SAME depth weights the man was drawn
   on, so a flat roster returns `base` to the last decimal and driveOdds is reproduced by construction. */
function fbPlayP(base,off,def,offPool,defPool,pos,dpos){
  const b=Math.max(1e-6,Math.min(1-1e-6,+base||0));
  /* Gated on the engine and on its OWN ARGUMENTS, never on the module-level pools. The first cut gated on
     fbPlayOn(), which reads FB_OFFMEN/FB_DEFMEN, and that hidden coupling made the first unit check a false
     pass: with the pools unset it returned `base` for every man, so a 92 and a 40 both came back at exactly
     0.2500 and twelve drift figures read 0.0000% because nothing had been exercised. A function handed its
     pools must depend on nothing else. */
  if(typeof ENGINE_V==="undefined"||ENGINE_V<61)return b;
  if(!off||!def||!offPool||!defPool)return b;
  const L0=Math.log(b/(1-b)), sg=x=>1/(1+Math.exp(-x));
  const om=offPool.mean, dm=defPool.mean;
  const z=L0+((off.r-om)-(def.r-dm))*FB61_W;
  /* expected conversion over both depth ladders, so the pair's mean is the base */
  const OL=(offPool.by&&offPool.by[pos])||[], DL=(defPool.by&&defPool.by[dpos])||[];
  let Tw=0, ex=0;
  for(let i=0;i<OL.length;i++){ const ow=(FB61_DEPTH[i]!=null?FB61_DEPTH[i]:0.02);
    for(let j=0;j<DL.length;j++){ const dw=(FB61_DEPTH[j]!=null?FB61_DEPTH[j]:0.02), w=ow*dw;
      if(!(w>0))continue; Tw+=w;
      ex+=w*sg(L0+((OL[i].r-om)-(DL[j].r-dm))*FB61_W) } }
  const corr=(Tw>0&&ex>0)?b/(ex/Tw):1;
  const p=sg(z)*corr;
  return Math.max(1e-6,Math.min(1-1e-6,p));
}
