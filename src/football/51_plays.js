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
/* round 174: MEASURED, not guessed. The old ladder, [0.62,0.24,0.10,0.04], was invented when this engine was
   written tonight and never checked. Three Kansas City seasons at engine 59, decoding the game's own d.pn over
   3,738 credits (tools/measure/fb-depth.js), say the game allocates 70.7% / 27.0% / 2.2% / 0.0%. The old tail was
   wildly heavy: it handed 14% of plays to the third and fourth man where the game gives 2.2% and nothing at all,
   letting deep backups sway outcomes they never touch. And one ladder cannot serve every position, since the same
   run measured QB at 85/15, RB at 79/21, WR at 65/26/9 and WR2 at 56/44.
     d.pn credits only the men who handle the ball, so QB, RB, WR and WR2 are measured while the linemen and the
   five defensive positions are NOT. Those fall back to the measured aggregate, far closer than the old guess but
   still a fallback: defensive backs in particular rotate more than any of this allows. */
const FB61_DEPTH=[0.707,0.270,0.023];
const FB61_DEPTH_BY={ QB:[0.85,0.15], RB:[0.79,0.21], WR:[0.65,0.26,0.09], WR2:[0.56,0.44] };
/* the SAME weights must feed the draw in fbPlayMan and the expectation in fbPlayP, or the correction that holds
   the pair's mean at the base is computed over a different ladder than the one actually drawn from. */
const fbDepthW=(pos,i)=>{ const L=FB61_DEPTH_BY[pos]||FB61_DEPTH; return L[i]!=null?L[i]:0 };

/* One side's men, grouped by position, best first, with the injured left out.
   `talent.active(t)` is the same source fbShapeT reads, and its NAME IS A TRAP that cost this engine a silent
   no-op: core/20_engine.js:340 is `active(t){ const L=this.inj[t]; return L?L.filter(e=>e.w>0):[] }`, so it
   returns the men whose INJURY is active - the ones who are OUT - not the men available. The first cut here read
   it as the available list and skipped everyone absent from it, so with a healthy roster (an empty array before
   the season) all 40 men were excluded, every pool came back null, ctx.pl was undefined and the engine never ran
   at all. The flat-roster gate reported 0 drives carrying plays, which is the only reason it was caught.
   eff() also folds inj into the side's elo, so a man must not be penalised twice: this pool only decides WHO
   acts, never how strong the side is. */
function fbPlayPool(t){
  try{
    if(typeof SEA==="undefined"||!SEA||!SEA.roster)return null;
    const R=SEA.roster[t]; if(!R||!R.length)return null;
    const H=(SEA.talent&&typeof SEA.talent.active==="function")
      ? new Set(SEA.talent.active(t).map(x=>x.idx)) : null;
    const by={}, all=[];
    R.forEach((p,i)=>{ if(!p||!p.n||typeof p.r!=="number")return;
      if(H&&H.has(i))return;                        /* his injury is active: he does not act */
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
  for(let i=0;i<L.length;i++){ acc+=fbDepthW(pos,i);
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
  for(let i=0;i<OL.length;i++){ const ow=fbDepthW(pos,i);
    for(let j=0;j<DL.length;j++){ const dw=fbDepthW(dpos,j), w=ow*dw;
      if(!(w>0))continue; Tw+=w;
      ex+=w*sg(L0+((OL[i].r-om)-(DL[j].r-dm))*FB61_W) } }
  const corr=(Tw>0&&ex>0)?b/(ex/Tw):1;
  const p=sg(z)*corr;
  return Math.max(1e-6,Math.min(1-1e-6,p));
}

/* ============ the drive, played as downs ============
   THE CONSTRUCTION, and why it is exact rather than approximately calibrated.
   A drive from startYd must cover (100-startYd) yards, which is N = ceil(dist/10) sets of downs. If each set
   converts with probability c, the drive scores with probability c^N. So c = o.td^(1/N) reproduces driveOdds's
   touchdown rate EXACTLY for a flat roster, and because fbPlayP preserves a pair's weighted mean to the last
   decimal (measured: 0.0000% drift at bases 0.08, 0.25 and 0.45, flat and lopsided), the chain still returns
   o.td when the men are average, while a 92 against a 40 moves it hard (0.2856 against 0.1324 at base 0.25).
   That is what lets the gate "a flat roster matches driveOdds" be a real test instead of a tuning exercise.

   WHAT IS SIMULATED AND WHAT IS NARRATED, stated plainly because the difference matters. The SERIES is decided by
   one per-man draw: a named man on each side, his rating against his opposite number, mean-preserving. The three
   or four plays inside the series are then narrated consistently with that outcome - the men who acted are real
   and their ratings chose the deciding draw, but the individual yardages are not independently simulated. Making
   each snap its own draw would require re-deriving the yards model, which would move every scoring rate in both
   sports and could not be gated this cleanly; that is the next step, not this one.

   The position matchups follow the ten positions both sports carry: a pass puts QB and a receiver against CB and
   S with EDGE against OT, a run puts RB against DT and LB behind OT. */
const FB61_PASSW={balanced:0.56,aggressive:0.68,urgent:0.78,safe:0.44};
function fbPlayCall(aggr,u){ const w=FB61_PASSW[aggr]!=null?FB61_PASSW[aggr]:0.56; return u<w?"pass":"run" }

/* ONE DOWN. Its own call, its own carrier, its own defender, its own draw. */
function fbPlayDown(rng,d,aggr){
  const O=FB_OFFMEN, D=FB_DEFMEN;
  if(!O||!D)return null;
  const kind=fbPlayCall(aggr,rng.r());
  /* who touches it, and who meets him */
  const oPos=kind==="pass"?(rng.r()<0.62?"WR":"WR2"):"RB";
  const dPos=kind==="pass"?(rng.r()<0.70?"CB":"S"):(rng.r()<0.58?"LB":"DT");
  const man=fbPlayMan(O,oPos,rng.r()), stop=fbPlayMan(D,dPos,rng.r());
  const qb=kind==="pass"?fbPlayMan(O,"QB",rng.r()):null;
  if(!man||!stop)return null;
  /* the quarterback is half of a passing down: his deviation joins the receiver's */
  let off=man;
  if(qb){ off={n:man.n,p:man.p,r:(man.r+qb.r)/2,i:man.i} }
  const p=fbPlayP(d,off,stop,O,D,oPos,dPos);
  return {kind:kind,man:man,stop:stop,qb:qb,p:p,got:rng.r()<p};
}

/* FB61_DOWNS downs to move the chains, and EVERY ONE IS ITS OWN PER-MAN DRAW.
   The first cut decided a whole series on a single roll and narrated the downs inside it, which left the SERIES
   deciding rather than the play. Ian's rule is about the play, so each down now has its own carrier, its own
   defender and its own draw, and the chains move if any of them breaks through.
   Still exact, which is what lets the flat-roster gate stand: with 1-(1-d)^D = c, d = 1-(1-c)^(1/D) in closed
   form, so a flat roster converts a series at exactly c and the drive still returns driveOdds's own td rate.
   What this is NOT: yardage accumulated down by down, which is how football really moves the chains. That needs
   the yardage model re-derived, and the yardage is the very thing that moved the punt/FG mix Ian has yet to rule
   on, so it waits for him rather than being tuned twice. */
const FB61_DOWNS=4;
function fbPlaySeries(rng,c,aggr){
  const cc=Math.max(1e-9,Math.min(1-1e-9,c));
  const d=1-Math.pow(1-cc,1/FB61_DOWNS);
  const downs=[];
  for(let i=0;i<FB61_DOWNS;i++){
    const x=fbPlayDown(rng,d,aggr);
    if(!x)return null;
    downs.push(x);
    if(x.got)return {kind:x.kind,man:x.man,stop:x.stop,qb:x.qb,p:x.p,got:true,downs:downs,on:i+1};
  }
  const last=downs[downs.length-1];
  return {kind:last.kind,man:last.man,stop:last.stop,qb:last.qb,p:last.p,got:false,downs:downs,on:FB61_DOWNS};
}

/* The drive. Mirrors rollDrive's contract exactly: {pts, kind, stall, togo?} plus `plays`.
   `oTd` is driveOdds's own touchdown rate; the non-scoring tail is left to rollDrive, which draws it from the
   conditional distribution given not-TD and runs its original kick, togo and punt rules unchanged. */
function fbPlayDrive(rng,startYd,aggr,sm,oTd,oFg,oTo){
  const dist=Math.max(1,100-startYd), N=Math.max(1,Math.ceil(dist/10));
  const c=Math.pow(Math.max(1e-9,Math.min(1-1e-9,oTd)),1/N);
  const plays=[];
  let yd=startYd;
  for(let k=0;k<N;k++){
    const s=fbPlaySeries(rng,c,aggr);
    if(!s)return null;                                  /* no men: the caller falls back to the old path */
    /* every DOWN is recorded, not just the one that settled the series, so a tally counts real snaps */
    (s.downs||[s]).forEach(x=>plays.push({at:yd,kind:x.kind,man:x.man.n,pos:x.man.p,r:x.man.r,
      stop:x.stop.n,stopPos:x.stop.p,stopR:x.stop.r,qb:x.qb?x.qb.n:null,
      p:Math.round(x.p*1000)/1000,got:x.got}));
    if(!s.got){
      /* the chains stopped here. Where the drive died is where the series was working. */
      const stall=Math.max(startYd-6,Math.min(96,yd+Math.round(rng.gauss(6,5)+(sm?sm.gain*0.3:0))));
      return {stalledAt:stall,plays:plays,by:s.stop.n,byPos:s.stop.p};
    }
    yd=Math.min(99,yd+10+Math.round(rng.gauss(2,4)));
  }
  return {pts:7,kind:"TD",stall:100,plays:plays,by:plays[plays.length-1].man};
}
