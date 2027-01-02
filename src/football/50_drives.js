/* ============ live game engine ============ */
/* Games are played out drive by drive and the score emerges from them, so a
   decision made in the fourth quarter genuinely changes the ending. */

const DRIVES_PER_TEAM = (LEAGUE.tuning&&LEAGUE.tuning.drives)||12;   // the league sets its pace
/* How much a rating gap is worth on the field. College gaps are enormous; a
   pro league's are small but decide more, so a league can steepen it. */
const GAP_SCALE = (LEAGUE.tuning&&LEAGUE.tuning.gapScale)||1;
/* A league can have teams manage the game late: sit on a three-score lead in
   the fourth quarter, take risks when well behind. Applies only to a side
   nobody is calling; a coach makes that choice for himself. */
const GAME_STATE = !!(LEAGUE.tuning&&LEAGUE.tuning.gameState);
function situational(aggr,i,total,mine,theirs){
  if(!GAME_STATE||i<total*0.75)return aggr;
  const d=mine-theirs;
  return d>=17?"sit":d<=-9?"chase":aggr;
}
const MAX_CALLS = 6;          // how many decisions a single game will ask of you (it was 3, and most games asked 2:
                              // testers, Nov 2026: "a coached game asks less of you than one real drive does")
/* a call worth asking: not in a game that's decided (a fourth and 12 at 37-17, a fourth and 1
   down 27 were asked and graded irrelevant: Instinct, Grokbot) */
function callMatters(q,diff){ const a=Math.abs(diff); return !(a>=28||(q>=3&&a>=21)||(q===4&&a>=17)) }
/* a rough chance of winning from the score, the quarter and the strengths: a fourth down asked when it was
   under 10% or over 90% moved 2.2-2.9 points; between, 9.2 (test/call-weight.js, 276 calls, Nov 2026; strength /15 fitted: kept 9.2, dropped 3.2) */
function inReach(q,diff,edge){ const frac=Math.max(0.05,(4-Math.min(4,q)+0.5)/4), z=(diff+edge/15*frac)/(13*Math.sqrt(frac));
  const p=0.5*(1+erfApprox(z/Math.SQRT2)); return p>=0.1&&p<=0.9 }
function erfApprox(x){ const t=1/(1+0.3275911*Math.abs(x)), y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return x>=0?y:-y }

/* Aggression presets, used both as a pre-game plan and as an in-game choice. */
/* A gameplan is a trade between talent and chance. gap scales how much the
   rating gap counts on the side's own drives: safe lets the better team's
   talent show, risk makes the game more of a coin flip. At even strength the
   three are worth the same; an underdog should take risks, a favourite
   should play it safe. td/fg/to only change how it looks (more field goals
   and fewer turnovers when safe; more touchdowns and turnovers when
   risky), set so they don't change who wins. See test/plans.js. */
const AGGR = {
  safe:      {td:-0.015, fg:+0.035, to:-0.015, gap:1.30},   // rebalanced Nov 2026 (turnovers now give the ball
                                                            // at the spot): even strength within 0.4 of each other over 40,000 games
  balanced:  {td: 0,     fg: 0,     to: 0,     gap:1.00},
  aggressive:{td:+0.022, fg:-0.045, to:+0.030, gap:0.55},
  // not a gameplan: the engine's own urgency, for overtime and for a fourth
  // down it has decided to go for (the old "aggressive" numbers)
  urgent:    {td:+0.082, fg:-0.060, to:+0.086, gap:1.00},
  // late-game management for sides nobody is calling (see situational):
  // sitting on a lead burns clock, chasing a deficit takes shots
  sit:       {td:-0.050, fg:+0.058, to:-0.070, gap:1.00},
  chase:     {td:+0.082, fg:-0.060, to:+0.086, gap:1.00},
  // your call to force it on a last possession: touchdown or bust. Right
  // when you need a touchdown; a mistake when a field goal would do.
  force:     {td:+0.080, fg:-0.120, to:+0.090, gap:1.00}
};

/* your defense on their late drive (the "defend" call): prevent gives up field goals and the clock to stop the
   touchdown; pressure takes the ball away more often and gives up more big plays. Which is right depends on the
   score: up 4 to 8 only a touchdown beats you; up 1 to 3 or level, a field goal does too. */
const FB_REST_DEF={td:+0.070, fg:+0.030, to:-0.025};   // your backups on defense
const DEF_MODE = {
  prevent: {td:-0.090, fg:+0.090, to:-0.035},
  pressure:{td:+0.035, fg:-0.070, to:+0.075}
};
/* Chance of each outcome on one drive, given the gap between the two teams. */
/* ============ engine 14 (round 91): the attributes play ============
   A team's shape (fbShapeOf, through gameCtx sh): each starter's lean (an attribute against his own rating) weighed by
   his group's weight for it and his position's share of the team (a hurt starter's backup in his place: football's
   backups play only then). Offense and defense apart. A man's leans weigh to nothing, and each term below is worth the
   same per point in wins (FB14.c, measured), so a lean changes how a team plays, not what it's worth. Your drives:
   Arm touchdowns (the deep ball); Accuracy fewer picks; Speed breakaways (touchdowns, more from a long field); Hands
   fewer fumbles and drops; Blocking where a stalled drive dies; Strength drives that keep going (short yardage).
   Their defense: Coverage takes touchdowns away and picks passes; Tackling stops breakaways and forces fumbles; Pass
   rush sacks (a stalled drive dies sooner); Strength stops short yardage; Speed runs down breakaways. Vision counts
   with each group's main term (a quarterback's with Accuracy, a back's with Speed, a receiver's with Hands, a lineman's
   with Blocking, a linebacker's and a safety's with Coverage). */
/* measured (scratch r91 marg.js, 400,000 games a term, common dice): each attribute worth FB14.a rating points of win
   value per point. A pick or a fumble mostly takes the place of a punt, so turnovers alone are worth little a drive:
   Accuracy and Hands are 30% fewer turnovers and 70% drives that keep going; Coverage and Tackling 75% touchdowns and
   breakaways, 25% turnovers. College's gaps are worth less a point (its win curve is flatter), so its terms are smaller.
   On a person's path (a live game, calls to the assistant: marg3.js) Blocking, Pass rush and the turnover terms are worth
   up to 16% more than on the computer's; those are set midway, so both paths are within about 7%. */
const FB14_C0={nfl:{arm:0.05344,acc:0.09618,accS:0.1212,spd:0.05574,hnd:0.09618,hndS:0.1212,blk:31.58, blkS:0.178,str:0.1779,covT:0.03803,covI:0.09751,tklB:0.03961,tklF:0.09681,rsh:34.21,strD:0.1721,spdD:0.05438},
               cfb:{arm:0.03667,acc:0.06155,accS:0.08418,spd:0.03811,hnd:0.06155,hndS:0.08418,blk:18.77, blkS:0.1258,str:0.1258,covT:0.02667,covI:0.06124,tklB:0.02791,tklF:0.06058,rsh:19.26,strD:0.1248,spdD:0.03914}};
const FB14_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
const FB14=Object.assign({a:+(FB14_ENV("FB14_A")||2.5),
  c:Object.assign({arm:0,acc:0,accS:0,spd:0,hnd:0,hndS:0,blk:0,blkS:0,str:0,covT:0,covI:0,tklB:0,tklF:0,rsh:0,strD:0,spdD:0},
    (FB14_C0[LEAGUE.id]||FB14_C0.cfb), FB14_ENV("FB14_C")?JSON.parse(FB14_ENV("FB14_C")):{}),
  g:+(FB14_ENV("FB14_G")||((LEAGUE.tuning&&LEAGUE.tuning.fb14g)||1)),
  gap:+(FB14_ENV("FB14_GAP")||((LEAGUE.tuning&&LEAGUE.tuning.fb14gap)||1)),
  pw:Object.assign({safe:{acc:1.5,hnd:1.5,blk:1.5,arm:0.6,spd:0.6}, aggressive:{arm:1.5,spd:1.5,acc:0.6,hnd:0.6,blk:0.6}}, FB14_ENV("FB14_PW")?JSON.parse(FB14_ENV("FB14_PW")):{})});
const FB_OK=["arm","acc","spd","hnd","blk","str"], FB_DK=["cov","tkl","rsh","str","spd"];
const FB_VIS={QB:"acc",RB:"spd",WR:"hnd",TE:"hnd",OL:"blk",LB:"cov",DB:"cov",DL:"str"};   // DL: engine 44 only (round 136: a lineman's Awareness reads the run; no older group of his has vis)
const FB43G=()=>+((typeof process!=="undefined"&&process.env&&process.env.FB43_G)||({nfl:1.03,cfb:1.035}[LEAGUE.id]||1));
// engine 43 (round 134): with scoring held up (FB43G) a field goal's range is worth a little less a point, so Blocking and
// Pass rush come up to stay worth what the other terms are (test/attrs-fb.js at engine 43: college 0.80 to 0.93)
const FB43BR=()=>typeof fbV43==="function"&&fbV43()?+((typeof process!=="undefined"&&process.env&&process.env.FB43_BR)||({nfl:1.04,cfb:1.15}[LEAGUE.id]||1)):1;
function fbV14(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=14 }
function fbV57(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=57 }
/* ============ round 167 (engine 59): the offensive line is four men, not one ============
   Measured on 58, and this is the whole reason for the change: fbShapeOf takes fbOn(R,i,H,0), the FIRST FIT man at
   each position, so the line is one man and his understudy. Week by week, the OL slot contributed slot 4 every
   step on one seed and stepped aside to slot 14 on others; slots 24 and 34 NEVER contributed at all, though the
   drawn eleven shows them as linemen (tools/measure/fb-line-who.js).
   So four profiles count now, each at a quarter of the position's weight times FB_LINE59_SCALE. The scale exists
   because averaging four gaps shrinks the league spread of each term, and it is MEASURED, not assumed: see
   tools/measure/fb-line-scale.js, which picks it so the league SD of blk and str on 59 matches 58's.
   A man missing or unfit counts at replacement level (a league-average profile, gap 0) rather than being dropped,
   because averaging only the fit men would mean losing your worst guard improves your line.
   FB_LINE59_SCALE=2.14 is MEASURED (tools/measure/fb-line-scale.js): on 58 the league SD of blk is 0.1440 and of
   str 0.1396; at 2.14 engine 59 gives 0.143 and 0.140, inside 1%, while arm and acc are untouched, which is the
   check that the change is confined to the two terms the line feeds. Without it, four averaged gaps shrink the
   league spread by about a third and 59 would quietly flatten the league.
   NOT claimed by this change: that a better-RATED lineman helps. He does not, and nor does a better-rated player
   anywhere in six of the seven games (docs/FOOTBALL-RATINGS-2026-12-17.md). The term is a gap between a man's
   attributes and his own rating, so what this buys is four PROFILES being read where one was. */
const FB_LINE59_N=4, FB_LINE59_SCALE=2.14, FB_LN_W=0.12/5*1.12;   /* thirteen wide the line's 0.12 is shared by five, and averaging five shrinks a club's difference by root 4/5 more: put back */
function fbLine59On(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=59 }
function fbLine59Pos(){ return 4 }                      /* the OL entry in POS, measured: 0 QB 1 RB 2 WR 3 WR2 4 OT */
/* every reader of the line counts the same men, so a figure on one screen cannot disagree with another */
function fbLine59Men(R,H){ const out=[];
  if(POS.length>10){ [[4,0],[4,1],[11,0],[11,1],[12,0]].forEach(([i,k])=>{ const j=fbOn(R,i,H,k); out.push(j!=null&&R[j]?R[j]:null) }); return out }   /* the five who play: two tackles, two guards, the centre */
  for(let k=0;k<FB_LINE59_N;k++){ const j=(typeof fbOn==="function")?fbOn(R,fbLine59Pos(),H,k):null;
    out.push(j!=null&&R&&R[j]?R[j]:null) }
  return out }

function fbShapeOf(R,H){ const O={}, D={}; FB_OK.forEach(k=>O[k]=0); FB_DK.forEach(k=>D[k]=0);
  if(!R||typeof attrOf!=="function")return {o:O,d:D};
  // round 119: the first fit man (two deep as before; four deep the next one in)
  POS.forEach((P,i)=>{
    /* engine 59: this spot is four men sharing the weight, not one (see the note above fbShapeOf) */
    if(fbLine59On()&&i===fbLine59Pos()){
      const men=fbLine59Men(R,H), wEach=(POS.length>10?FB_LN_W:P.w/FB_LINE59_N)*FB_LINE59_SCALE;
      men.forEach(p=>{ if(!p)return;                     /* missing: replacement level, a gap of 0, counted by dividing by N */
        const A=attrOf(p); if(!A)return;
        const g=attrGrp(p), W=ATTRS.w[g]||{}, T=/^(DL|LB|DB)$/.test(g)?D:O;
        const F43=typeof fbV43==="function"&&fbV43()?ATTRS.fam:null;
        Object.keys(W).forEach(k=>{ if(A[k]==null)return; const f=F43?F43[k]:k, kk=f==="vis"?FB_VIS[g]:f;
          if(kk&&kk in T)T[kk]+=wEach*W[k]*(A[k]-p.r) }) });
      return }
    if(i>10&&fbLine59On())return;   /* the guards and the centre are in the line above */
    const j=fbOn(R,i,H,0), p=j!=null?R[j]:null; if(!p)return; const A=attrOf(p); if(!A)return;
    const g=attrGrp(p), W=ATTRS.w[g]||{}, T=/^(DL|LB|DB)$/.test(g)?D:O;
    const F43=typeof fbV43==="function"&&fbV43()?ATTRS.fam:null;   // engine 43 (round 134): the 24 fold into the families' terms (44: FB44_FAM)
    Object.keys(W).forEach(k=>{ if(A[k]==null)return; const f=F43?F43[k]:k, kk=f==="vis"?FB_VIS[g]:f; if(kk&&kk in T)T[kk]+=P.w*W[k]*(A[k]-p.r) }) });
  const r3=v=>Math.round(v*1000)/1000; FB_OK.forEach(k=>O[k]=r3(O[k])); FB_DK.forEach(k=>D[k]=r3(D[k]));
  return {o:O,d:D} }
function fbShapeT(t){ try{ const H=SEA.talent?new Set(SEA.talent.active(t).map(x=>x.idx)):null; return fbShapeOf(SEA.roster[t],H) }catch(e){ return fbShapeOf(null) } }
/* one side's drives against the other's defense: changes to the drive's rates (td, to: chance a drive; brk: touchdown
   chance at a 73-yard field, scaled by the field's length; sus: touchdowns and field goals both, as a share; gain: yards
   on a stalled drive). The plan realises some terms more than others (FB14.pw). */
function fbDriveMod(O,D,plan){ if(!O||!D)return null; const c=FB14.c, w=FB14.pw[plan]||{}, m=k=>w[k]!=null?w[k]:1;
  return {td:c.arm*m("arm")*O.arm-c.covT*D.cov, to:-c.acc*m("acc")*O.acc-c.hnd*m("hnd")*O.hnd+c.covI*D.cov+c.tklF*D.tkl,
    brk:c.spd*m("spd")*O.spd-c.tklB*D.tkl-c.spdD*D.spd, gain:(c.blk*m("blk")*O.blk-c.rsh*D.rsh)*FB43BR(),
    sus:c.str*m("str")*O.str+c.accS*m("acc")*O.acc+c.hndS*m("hnd")*O.hnd-c.strD*D.str
        /* engine 57 (round 164): the line keeps drives ALIVE, not just the consolation yardage of dead ones.
           Measured first: c.blk is 31.58 against 0.038-0.18 for every other coefficient, so blocking was never
           underweighted; its whole weight went into `gain`, which 50_drives.js:229 computes only after the scoring
           branches have returned ("the drive stalled: where it died"). Hence the night's figures: the league's best
           line beat its worst by 7.5% on the ground and by nothing at all in points or wins. o.blk is a GAP from
           each man's own rating, so its league mean sits at ~0 and adding it here moves the clubs apart without
           moving the league's scoring level. The coefficient matches c.str, which this same term already pays. */
        +(fbV57()?c.blkS*m("blk")*O.blk:0)} }
/* engine 59.5 (24 December 2026): what the three axes and the book say they do ("more scores, more interceptions") reaches the drive. Their figures were
   written in round 151 and read by nothing: a season on any of them came out the same. The way you attack and your book are your own drives'; how you come after the
   quarterback is the other side's */
function fbSideMods(ctx,planH,planA,hum){ const M=fbSideMods0(ctx,planH,planA,hum); if(ENGINE_V<59.5||!ctx||!ctx.tm||typeof SEA==="undefined"||!SEA)return M;
  const D=[fbTacAggr(SEA,ctx.tm[0]),fbTacAggr(SEA,ctx.tm[1])]; ["home","away"].forEach((k,i)=>{ const a=D[i], b=D[1-i], td=a.td+b.dtd, fg=a.fg+b.dfg, to=a.to+b.dto; if(!td&&!fg&&!to)return; const m=M[k]||{td:0,to:0,brk:0,gain:0,sus:0,raw:1};   /* raw: no squad was read (a bare test), so none of the scaling that goes with one */
    M[k]=Object.assign({},m,{td:m.td+td,to:m.to+to,fg}) }); return M }
function fbSideMods0(ctx,planH,planA,hum){ const S=ctx&&ctx.sh; if(!fbV14()||!S||!S.home||!S.away)return {home:null,away:null};
  const M={home:fbDriveMod(S.home.o,S.away.d,planH), away:fbDriveMod(S.away.o,S.home.d,planA)};
  // engine 17 (round 94): the plan's fit amplified, the extra (Elo) through its channel: taking risks scores more touchdowns,
  // playing it safe keeps more drives going (a point of Arm adds c.arm to the touchdown rate and is worth FB14.a rating
  // points: c.arm/(a R_SLOPE) a touchdown point per Elo; Accuracy's drives the same through c.accS)
  if(planAmpV())[["home",planH],["away",planA]].forEach(([sd,pl])=>{ if(!M[sd]||!pl||pl==="balanced")return;
    const F=fbLg(hum&&hum[sd]?FB14_FIT:FB14_FITC)[pl]; if(!F)return; const f=fbFitOf(F,S[sd]), o=sd==="home"?"away":"home", E=(hum&&hum[sd]&&planVsV()?planVsTot(planAmp(f,FB17),-fbVsOf(S[o].d,pl),FB17.cap):planAmp(f,FB17))-f, u=E/(FB14.a*R_SLOPE);   // engine 23 (round 109): a person's plan against their defence
    if(pl==="aggressive")M[sd].td+=FB17.ga*u*FB14.c.arm; else if(pl==="safe")M[sd].sus+=FB17.gs*u*FB14.c.accS });
  return M }
/* the plan's fit: per point of lean, in rating points per point of FB14.a, on top of balanced. FB14_FIT on a person's
   path, FB14_FITC on the computer's (scratch r91 marg2.js, marg3.js) */
const FB14_FIT={nfl:{safe:{"o.arm":-0.371,"o.acc":0.495,"o.spd":-0.367,"o.hnd":0.495,"o.blk":0.515}, aggressive:{"o.arm":0.483,"o.acc":-0.422,"o.spd":0.492,"o.hnd":-0.422,"o.blk":-0.479}},
                 cfb:{safe:{"o.arm":-0.411,"o.acc":0.485,"o.spd":-0.395,"o.hnd":0.485,"o.blk":0.557}, aggressive:{"o.arm":0.456,"o.acc":-0.402,"o.spd":0.461,"o.hnd":-0.402,"o.blk":-0.453}}};   // 200,000 games a cell (college at its engine-14 gap)
const FB14_FITC={nfl:{safe:{"o.arm":-0.394,"o.acc":0.486,"o.spd":-0.393,"o.hnd":0.486,"o.blk":0.47}, aggressive:{"o.arm":0.51,"o.acc":-0.363,"o.spd":0.51,"o.hnd":-0.363,"o.blk":-0.366,"o.str":0.037}},
                  cfb:{safe:{"o.arm":-0.417,"o.acc":0.484,"o.spd":-0.404,"o.hnd":0.484,"o.blk":0.496}, aggressive:{"o.arm":0.479,"o.acc":-0.37,"o.spd":0.485,"o.hnd":-0.37,"o.blk":-0.414}}};   // the defense's terms move under 3% with the plan (noise): left at 0
/* a plan's own worth at a gap, no lean: Elo on the balanced curve [at even, per Elo of gap] (scratch r91 pv.js): safe lets
   talent count (gap 1.3x), so it pays a favourite and costs an underdog; taking risks the reverse */
const FB14_SHIFT={nfl:{safe:[-4.5,0.2432],aggressive:[6.7,-0.3604]}, cfb:{safe:[-5,0.1593],aggressive:[8.1,-0.2416]}};   // 200,000 games a point, gaps -225..225
const FB14_SHIFTH={nfl:{safe:[-7.6,0.2318],aggressive:[12,-0.3529]}, cfb:{safe:[-8,0.1552],aggressive:[10.1,-0.2395]}};   // 100,000 games a point
const fbLg=T=>T[LEAGUE.id]||T.cfb;
// round 95: a fit table's keys parsed once (FB_FITK): fbFitOf ran on every drive on engine 17 and splitting its keys each
// time made college football sim 1.25-1.6x slower than engine 16. Same sum, same order, so the same number to the bit.
const FB_FITK=new WeakMap();
function fbFitOf(F,T){ if(!F||!T)return 0; let K=FB_FITK.get(F); if(!K){ K=Object.keys(F).map(k=>{ const [s,a]=k.split("."); return [s,a,F[k]||0] }); FB_FITK.set(F,K) }
  let v=0; for(let i=0;i<K.length;i++){ const q=K[i], o=T[q[0]]; v+=q[2]*((o&&o[q[1]])||0) } return R_SLOPE*FB14.a*v }
/* round 94 (engine 17): one spread of fit (college 35 Elo, the pros 24: scratch r94 fitsd.js) to 8 points on each curve
   (57 and 43 Elo), held to 15 points (111, 83) */
const FB17=Object.assign({cfb:{m:1.6,cap:111,gs:1.6,ga:1.1,g:0.967}, nfl:{m:1.8,cap:83,gs:1.4,ga:1,g:0.966}}[typeof LEAGUE!=="undefined"&&LEAGUE.id==="nfl"?"nfl":"cfb"],
  FB14_ENV("FB17_M")?{m:+FB14_ENV("FB17_M")}:{}, FB14_ENV("FB17_GS")?{gs:+FB14_ENV("FB17_GS")}:{}, FB14_ENV("FB17_GA")?{ga:+FB14_ENV("FB17_GA")}:{}, FB14_ENV("FB17_G")?{g:+FB14_ENV("FB17_G")}:{});
function sportPlanFit(t,pl){ return fbV14()?planAmp(fbFitOf(fbLg(FB14_FIT)[pl],fbShapeT(t)),FB17):0 }
function sportPlanFitC(t,pl){ return fbV14()?planAmp(fbFitOf(fbLg(FB14_FITC)[pl],fbShapeT(t)),FB17):0 }
/* round 109 (engine 23): taking risks against their coverage and pass rush, playing it safe against their tackling and
   speed in space; each a mean of the two in league spreads (r109 spread.js: the pros cov 0.154 rsh 0.185 tkl 0.138 spd
   0.113, college 0.270 0.360 0.288 0.216), a spread worth two spreads of the plan's fit (the pros 39 and 37 Elo, college 52
   and 54), against you when they're good at it */
const FB23_VS={nfl:{aggressive:[["cov",0.154],["rsh",0.185],78], safe:[["tkl",0.138],["spd",0.113],74]},
               cfb:{aggressive:[["cov",0.270],["rsh",0.360],104], safe:[["tkl",0.288],["spd",0.216],108]}};   // doubled (r109 modal.js: at one
   // spread the gap's own shift kept a club's usual plan the card's pick in 71% (pros) and 80% (college) of live games; at two, 55-57%)
function fbVsOf(D,pl){ const V=D&&fbLg(FB23_VS)[pl]; if(!V)return 0; return -V[2]*((D[V[0][0]]||0)/V[0][1]+(D[V[1][0]]||0)/V[1][1])/2 }
function sportPlanVsC(o,pl){ return fbV14()?fbVsOf(fbShapeT(o).d,pl):0 }
function sportPlanCap(){ return FB17.cap }
const PLAN_VS_WORDS={aggressive:["cover deep and rush the passer","can't cover deep or rush the passer"], safe:["tackle well in space","miss tackles in space"]};
const PLAN_VS_NOUN={aggressive:"coverage and pass rush",safe:"tackling and speed"};   // round 110: the scouting card
function sportPlanShift(pl,gap){ return planShiftAt(fbLg(FB14_SHIFT)[pl],gap) }
function sportPlanShiftH(pl,gap){ return fbV14()?planShiftAt(fbLg(FB14_SHIFTH)[pl],gap):0 }
/* "Your shape": what the engine reads (Speed and Strength at both ends together; Vision is folded into each group's main term) */
function sportShape(t){ if(!fbV14())return null; const T=fbShapeT(t); return {arm:T.o.arm,acc:T.o.acc,hnd:T.o.hnd,blk:T.o.blk,spd:T.o.spd+T.d.spd,str:T.o.str+T.d.str,cov:T.d.cov,tkl:T.d.tkl,rsh:T.d.rsh} }
const PLAN_LEAN={safe:"accuracy, hands and blocking",aggressive:"arm and speed"};   // round 94: the reason line
function sportPlanFitLine(t,pl){ return fbV14()?planFitWords(t,pl,{safe:"accuracy, hands and blocking",aggressive:"arm and speed"}):"" }
/* Round 153, engine 53: the weather. It moves the same three numbers the plans move, and it moves them for BOTH
   sides, since a wet ball is wet for everyone. No home edge is added here: LEAGUE.venues already pays Green Bay,
   Buffalo and Denver for their cold, and paying it twice would be a thumb on the scale. Roofed grounds never
   reach this, because wxFor returns a dome with no conditions. Kicking suffers most in wind, which is the effect
   a watching player will recognise straight away. */
let FB_WX=null;
const FB_WX_D={
  rain:[{td:-0.010,fg:-0.012,to:+0.008},{td:-0.020,fg:-0.025,to:+0.018}],
  snow:[{td:-0.016,fg:-0.020,to:+0.014},{td:-0.030,fg:-0.040,to:+0.026}],
  wind:[{td:-0.004,fg:-0.018,to:+0.003},{td:-0.010,fg:-0.035,to:+0.007}],
  cold:[{td:-0.008,fg:-0.010,to:+0.005},{td:-0.016,fg:-0.020,to:+0.010}],
  heat:[{td:-0.006,fg:-0.004,to:+0.004},{td:-0.012,fg:-0.008,to:+0.008}] };
function fbWxDelta(){
  if(!FB_WX||typeof ENGINE_V==="undefined"||ENGINE_V<53)return null;
  const row=FB_WX_D[FB_WX.kind]; if(!row)return null;
  return row[Math.max(0,Math.min(row.length-1,(FB_WX.sev||1)-1))] }

function driveOdds(offElo, defElo, startYd, aggr, dmode, sm){
  const A0 = AGGR[aggr] || AGGR.balanced, D = typeof dmode==="string" ? DEF_MODE[dmode] : dmode;
  const A = D ? {td:A0.td+D.td, fg:A0.fg+D.fg, to:A0.to+D.to, gap:A0.gap} : A0;
  // risk makes a drive less about who is better; safe makes it more so
  // pro football softens a big mismatch (past 100 a gap counts half): a stacked roster went 17-0, 98%+ was shown in
  // 1.7% of games (Ian, round 39: "you never see 99% in pro football"); college, with its real mismatches, doesn't
  const SD=LEAGUE.tuning.softDrive, gq=offElo-defElo, ga=Math.abs(gq), gs=!SD||ga<=SD[0]?gq:Math.sign(gq)*(SD[0]+(ga-SD[0])*SD[1]);
  const x = gs * GAP_SCALE * gapScale25() / 470 * (A.gap || 1) * (sm||fbV14()?FB14.gap:1);   // engine 25: LEAGUE.tuning.gap25 (core gapScale25)   // engine 14: college's gap counts a little more (computer underdogs now take risks)
  const field = (startYd - 27) / 100;              // better starting spot helps
  let td = 0.238 + x * 0.115 + field * 0.24 + A.td;
  let fg = 0.170 + x * 0.0227 + field * 0.10 + A.fg;
  if(ENGINE_V>=2)fg*=(KICK2[LEAGUE.id]||KICK2.cfb).fg;   // round 71: kicks now miss at their odds; held to the same points
  let to = 0.135 - x * 0.0339 + A.to;
  if(sm){ td+=sm.td+sm.brk*(100-startYd)/73; to+=sm.to; if(sm.fg)fg+=sm.fg; td*=1+sm.sus; fg*=1+sm.sus }
  if(sm||fbV14()){ td*=FB14.g; fg*=FB14.g; if(planAmpV()){ td*=FB17.g; fg*=FB17.g } }
  if(sm&&!sm.raw&&typeof fbV43==="function"&&fbV43()){ const g43=FB43G(); td*=g43; fg*=g43 }   // engine 43 (round 134): real men's shapes lean less than the drawn ones did, so suited plans score a little less; held to the league's level   // engine 17: suited plans everywhere score more; held to the league's level   // engine 14: the computer's clubs now pick plans, and taking risks scores more; held to the league's level
  const W=fbWxDelta(); if(W){ td+=W.td; fg+=W.fg; to+=W.to }   /* round 153: the weather, before the clamps */
  td = Math.max(0.02, Math.min(0.62, td));
  fg = Math.max(0.03, Math.min(0.30, fg));
  to = Math.max(0.03, Math.min(0.30, to));
  return {td:td, fg:fg, to:to};
}

/* engine 20 (round 106): a fourth and N the drive could have reached, from a drawn one (no draw). G yards from a fresh
   first down: with no first down since, it's 10 - G exactly; with one at X (at least 10 past the start) it's X + 10 - the
   spot, so at least 20 - G; goal to go, the distance to the goal line. */
function fbTogo(t,start,stall){ const G=stall-start;
  if(start+10>=100)return Math.max(1,100-stall);
  if(G<10)t=t>=20-G?t:10-G; else if(G<19)t=Math.max(t,20-G);
  return Math.max(1,Math.min(t,100-stall)) }
/* 60.95: its flags first (55_penalties.js), then the drive they leave */
function rollDrive(rng, offElo, defElo, startYd, aggr, dmode, sm){ if(!fbpOn())return rollDrive0(rng,offElo,defElo,startYd,aggr,dmode,sm); return fbrRough(rng,startYd,rollDrive1(rng,offElo,defElo,startYd,aggr,dmode,sm),at=>rollDrive1(rng,offElo,defElo,at,aggr,dmode,sm)) }
function rollDrive1(rng, offElo, defElo, startYd, aggr, dmode, sm){
  FBP_NOW=fbpRoll(rng,startYd); const r=rollDrive0(rng,offElo,defElo,startYd,aggr,dmode,sm), F=FBP_NOW; FBP_NOW=null; const p0=fbpAutos(F); r.pf=fbpFit(F,startYd,r.kind==="TD"?98:r.stall); if(r.togo&&r.stall!=null&&(p0||fbpAutos(r.pf)))r.togo=fbTogo(r.togo,Math.min(startYd+fbpAutos(r.pf),r.stall),r.stall); return r }
function rollDrive0(rng, offElo, defElo, startYd, aggr, dmode, sm){
  const o = driveOdds(offElo, defElo, startYd, aggr, dmode, sm), PF=FBP_NOW&&FBP_NOW.length?FBP_NOW:null, PA=PF?fbpAutos(PF):0;
  if(fbrOn())o.td*=FBRT.td[fbpCfb()?1:0];   /* 57_returns.js: what the returns score comes out of here */
  if(ENGINE_V>=60.99998)o.to*=0.8;   /* fewer given away: the worst passer threw up to 32 interceptions, 17 in the real league; those drives end in a punt or a fourth down */
  if(FBP_NOW){ const v=fbpOdds(FBP_NOW); o.td=Math.min(0.75,o.td*v); o.fg=Math.min(0.32,o.fg*(1+FBX.fg*(v-1))) }
  /* engine 61: the drive is PLAYED, down by down, by named men (football/51_plays.js). It reproduces this very
     o.td for a flat roster by construction (c = o.td^(1/N) per set of downs, and fbPlayP preserves a pair's mean
     exactly), so the gate below 61 and a flat roster above it both land on the old numbers. A null means no men
     were reachable, and the old path runs unchanged. */
  let _fbStall=null, _fbPlays=null;
  if(typeof fbPlayOn==="function"&&fbPlayOn()&&typeof fbPlayDrive==="function"){
    const P=fbPlayDrive(rng,startYd,aggr,sm,o.td,o.fg,o.to);
    if(P&&P.kind==="TD")return P;
    if(P&&P.stalledAt!=null){ _fbStall=P.stalledAt; _fbPlays=P.plays }
  }
  /* The play loop has already decided this drive did NOT score, so the rest of the tail is drawn from the
     CONDITIONAL distribution given not-TD: r lands in [o.td,1) in the old proportions, and every line below runs
     exactly as it always has. That is deliberate - duplicating the kick, togo and punt rules here would be free
     to drift from the originals, and these are the rules a drive has always ended by. */
  const r = _fbStall!=null ? o.td+rng.r()*(1-o.td) : rng.r();
  if (r < o.td) return {pts:7, kind:"TD", stall:100};
  if (r < o.td + o.fg){
    if(ENGINE_V<2)return {pts:3, kind:"FG", stall:Math.min(92,startYd+Math.round(rng.range(12,40)))};
    // round 71: a drive that ends in a kick, from where real kicks come (about 36 yards, rarely past 55), made at its odds
    /* round 154 (engine 54): the ceiling was 60 and it was a WALL, not a tail. Measured on the round 153 build
       (tools/measure/fb-kicks.js, 40,000 drives): 50 of 7,999 attempts came out at exactly 60 yards, nothing was
       ever longer, and the longest made kick in the sample was 60. The real record is 68. Same draw, same mean,
       same spread: only the clamp moves, so the 0.6% that used to pile up on 60 now spread out behind it. */
    const dist=Math.round(Math.max(19,Math.min(ENGINE_V>=54?68:60,rng.gauss(38,9)))), stall=117-dist;
    // engine 20: the fourth and N a kick is asked at follows the drive too (it read "fourth and 3" whatever the drive; no draw)
    const kt=ENGINE_V>=20?fbTogo(3,PA?Math.min(startYd+PA,stall):startYd,stall):undefined;
    /* engine 61: every return carries the plays when the play engine ran. The first cut attached them only to the
       touchdown and the stalled-drive return, so drives ending in a kick or a turnover dropped theirs - and those
       are precisely the drives where a SERIES FAILED. The per-man tally therefore saw failures only from punts
       and downs, under-counted them, and reported conversion about 3 points ABOVE the chance it had itself used
       (0.8695 against 0.8374). The stopping rule was innocent: with success p the expected successes over
       expected series is exactly p. This was a reporting hole, not a maths error. */
    const _fgR=rng.r()<fgOdds(stall)?{pts:3,kind:"FG",stall:stall,togo:kt}:{pts:0,kind:"MISS",stall:stall,togo:kt};
    if(_fbPlays)_fgR.plays=_fbPlays;
    return _fgR }
  if (r < o.td + o.fg + o.to) {
    const _toR={pts:0, kind: rng.r()<0.55 ? "INT" : "FUM",
            stall:Math.min(96,startYd+Math.max(PA,Math.round(rng.range(0,42)))) };
    if(_fbPlays)_toR.plays=_fbPlays;
    return _toR;
  }
  // the drive stalled: where it died, and how far short, decide the options
  let gain = Math.round(rng.gauss(22,17)+(sm?sm.gain:0)+(FBP_NOW?fbpGain(FBP_NOW):0)); if(PA)gain=Math.max(gain,PA);
  /* engine 61: where the drive died is where the chains actually stopped, not a draw */
  /* THE STALL YARD COMES FROM THE CALIBRATED GAIN MODEL, NOT FROM THE PLAY ENGINE. Round 61 first took it from
     where the chains actually stopped, which is the truer mechanism but was never calibrated: measured over
     20,000 flat drives from yard 25, it moved the mean stall from 53.2 to 61.1 (sd 19.1 to 22.3), walking failed
     drives into kicking range and taking field goals from 0.1347 to 0.1902 with punts from 0.4339 to 0.3575.
     driveOdds's gain model is tuned; a play-derived yard line is not, so the tuned one decides the kick while the
     per-man draws decide the outcome. Nothing is lost: every play record carries its own `at` yard, so where the
     chains stopped is still recoverable from `plays`. Deriving field position from yardage per snap is the open
     piece of work, and it needs the yardage model built and calibrated first. */
  const stall = Math.max(startYd-6, Math.min(96, startYd+gain));
  const u = rng.r();
  let togo = u<0.24?1 : u<0.42?2 : u<0.56?3 : u<0.68?4 : u<0.78?5 :
               u<0.86?7 : u<0.93?9 : Math.round(rng.range(11,17));
  // engine 20 (round 106): the fourth and N follows how far the drive got. From a fresh first down a drive that gained
  // G < 10 yards is at least 10 - G short; goal to go, it's the distance to the goal line. Same draws (about 8% of
  // drives ended on an impossible state: fourth and 1 after 2 yards from a fresh first down)
  if(ENGINE_V>=20)togo=fbTogo(togo,PA?Math.min(startYd+PA,stall):startYd,stall);
  return fbStall(rng,startYd,stall,togo,_fbPlays) }
/* a drive that has stalled, on fourth and togo: kick, punt or go for it. Its own function since engine 60.9, whose challenge can leave a side on fourth down (54_challenge.js); the same draws in the same order */
function fbStall(rng,startYd,stall,togo,_fbPlays){
  const s = rng.r();
  let kind = s<0.70 ? "PUNT" : (s<0.86 ? "DOWNS" : "MISS");
  if (stall>=72 && kind==="PUNT") kind="MISS";       // you don't punt from there
  // round 71 (KICK2): a kick is a kick. Inside field-goal range a stalled drive kicks, and it goes in at the kick's odds
  // for its length; out of range the "miss" was a long one. Every miss was a stalled drive before, whatever the length,
  // and only 59% of kicks went in (NFL ~84%, college ~77%).
  if(ENGINE_V>=2&&kind==="MISS"){ const K=KICK2[LEAGUE.id]||KICK2.cfb;
    if(stall>=K.range&&rng.r()<K.kick){ const dist=fgDistance(stall); if(rng.r()<fgOdds(stall))return Object.assign({pts:3,kind:"FG",stall:stall,togo:togo,att:dist},_fbPlays?{plays:_fbPlays}:null); return Object.assign({pts:0,kind:"MISS",stall:stall,togo:togo,att:dist},_fbPlays?{plays:_fbPlays}:null) }
    // (round 106 tried a kick here inside their 28, not a punt: a quarter of all punts come from their 28 or closer. It made
    // yards on a stalled drive worth points, so blocking against the rush counted for more than any rating or plan fit
    // says: the pro chance shown missed the engine by up to 14 points on a pair (Denver-Arizona), the spread over random
    // pairs from 1.6 to 3.2 at the median. Taken out of engine 20; it needs its own round with the fit tables re-measured)
    kind=rng.r()<0.8?"PUNT":"DOWNS" }
  // engine 20 (round 106): nobody goes for it deep in his own end, or on a long fourth down in his own half, when nothing
  // forces it (the endgame's own rule goes for it when it must): a punt. Same draws.
  if(ENGINE_V>=20&&kind==="DOWNS"&&(stall<40||stall<55&&togo>=4))kind="PUNT";
  /* engine 59.5 (Ian, 22 December 2026: "my team just punted from the opponents 5 yard line"): nobody punts from inside their 35. Measured in 61
     watched games on 59: 65 of 474 punts were from there, 17 of them from inside the 10. Such a drive died further back, in punting range; one that
     began too close for that gives the ball up on downs. No points either way, and the same draws, so nothing after it in the game is dealt differently.
     59.5 and not 64: engines 60 to 63 are written and switched off, and this one can be switched on without them */
  if(ENGINE_V>=59.5&&kind==="PUNT"&&stall>=65){ if(startYd<=54)return Object.assign({pts:0,kind:"PUNT",stall:Math.max(startYd,50+Math.round((stall-65)*12/31)),togo:0},_fbPlays?{plays:_fbPlays}:null,{togo:fbTogo(togo,startYd,Math.max(startYd,50+Math.round((stall-65)*12/31)))}); kind="DOWNS" }
  return _fbPlays ? {pts:0, kind:kind, stall:stall, togo:togo, plays:_fbPlays}
                  : {pts:0, kind:kind, stall:stall, togo:togo};
}

/* Field-goal success by distance (stall yard -> attempt length). */
/* a smooth curve through the old steps' middles: every yard counts (it was a staircase: 80% from 33 to
   40 yards, 66% from 41 to 47, so a 41-yarder and a 47-yarder were the same kick: Grokbot, Instinct) */
const FG_CURVE=[[18,0.97],[25,0.95],[32,0.88],[40,0.78],[47,0.65],[54,0.48],[60,0.32],[70,0.15]];
/* round 71: each level's own curve (NFL 2015-24 by distance; college lower), with kick2 seasons. The fg rate per drive is
   raised to hold scoring where it was (KICK2[lg].fg), since the kicks that now miss used to be makes. range: the
   stall from which a stalled drive kicks (a 45-yarder and closer). */
const KICK2={nfl:{range:72,fg:1.0,kick:0.5,curve:[[18,0.99],[25,0.97],[32,0.93],[40,0.85],[47,0.76],[54,0.64],[60,0.48],[70,0.2]]},
             cfb:{range:72,fg:1.0,kick:0.65,curve:[[18,0.98],[25,0.94],[32,0.87],[40,0.77],[47,0.65],[54,0.5],[60,0.32],[70,0.12]]}};
function fgOdds(stall){
  const d=(100-stall)+17, C=ENGINE_V>=2?(KICK2[LEAGUE.id]||KICK2.cfb).curve:FG_CURVE;
  let p=C[C.length-1][1];
  if(d<=C[0][0])p=C[0][1];
  else for(let i=1;i<C.length;i++){ if(d<=C[i][0]){ const [a,pa]=C[i-1],[b,pb]=C[i]; p=pa+(pb-pa)*(d-a)/(b-a); break } }
  return FB_KS?1/(1+Math.exp(-(Math.log(p/(1-p))+FB_KS))):p;   // the kicker's own leg (pro football's front office)
}
/* The specialists (pro football's front office, src/leagues/nfl/28_specialists): a game's ctx.kp carries each side's kicker
   and punter as [shift in the kick's log-odds, yards on the punt]. Set at every drive for the side with the ball (its
   kicker) and the side without it (the punter whose kick started it). Only the odds and the punt's mean move, never a
   draw; with no kp (college football, a pro career begun before it) both stay 0 and nothing changes. */
/* the man who brings kicks back (31 December 2026, Ian: "does the quality of the punts and kick returns vary based on the player? It should if so"): FB_RS the quickness of the side with the ball's, against an ordinary one, for the kick that
   started its drive; FB_RD the other side's, for the punt this drive may end with. From engine 60.9995 (57_returns fbrKp); 0 before, and the draws are the same ones */
let FB_KS=0, FB_PS=0, FB_RS=0, FB_RD=0;
function fbSpecSet(ctx,home){ const K=ctx&&ctx.kp, o=K&&K[home?"home":"away"], d=K&&K[home?"away":"home"];
  /* engine 61: the play engine's pools ride the SAME setter, so the two can never drift out of step and the
     eight existing fbSpecSet sites need no edit. Guarded, because 51_plays.js may not be in a given build. */
  if(typeof fbPlaySet==="function")fbPlaySet(ctx,home);
  fbpSet(ctx,home);
  FB_KS=o?o[0]:0; FB_PS=d?d[1]:0; FB_RS=o&&o[2]||0; FB_RD=d&&d[2]||0 }
function fgDistance(stall){ return (100-stall)+17; }

/* Fourth-down conversion: distance is what matters, quality adjusts it. */
function goOdds(togo, offElo, defElo){
  const base = 0.68 / (1 + 0.165*(Math.max(1,togo)-1));
  const adj = (offElo-defElo) * GAP_SCALE / 3400;
  return Math.max(0.12, Math.min(0.82, base + adj));
}

/* The end of a game nobody is asked about: the computer's drives, and your assistant's when no call comes up.
   A drive's outcome was rolled without the score, so a team down 7 on its last possession kicked a field goal 18-19%
   of the time and punted more often still, and nobody went for two (Ian, round 39: 0 of ~220,000 touchdowns).
   d: the offense's margin before the drive; left: possessions to go, this one included (1: the last). */
const FB_END=true;
function endgameDrive(rng,res,d,left,offE,defE,sm){ return fbpJoin(res,endgameDrive0(rng,res,d,left,offE,defE,sm)) }
function endgameDrive0(rng,res,d,left,offE,defE,sm){
  if(!FB_END||left>2||d>=0)return res;
  const goFor=tg=>{                                     // fourth down, and it has to be a touchdown or at least points that matter
    if(rng.r()>=goOdds(tg,offE,defE))return {pts:0,kind:"DOWNS",stall:res.stall,togo:tg,converted:false,
      note:`needed ${d<=-4?"a touchdown":"points"}: went for it on fourth and ${tg} and came up short`};
    const r=rollDrive(rng,offE,defE,Math.min(90,(res.stall||60)+Math.max(2,tg)),"urgent",null,sm);
    const cv=res.stall!=null?[res.stall,tg]:null;   // round 101: where the fourth down was made, for the full match's plays (no draw)
    if(r.kind==="FG"&&d<=-4)return rng.r()<0.42?{pts:7,kind:"TD",stall:100,converted:true,cv:cv,note:`went for it on fourth and ${tg}, then scored`}
      :{pts:0,kind:"DOWNS",stall:Math.min(96,(res.stall||60)+15),converted:true,cv:cv,note:"needed a touchdown: turned it over on downs in the red zone"};
    if(r.kind==="PUNT"||r.kind==="MISS")return {pts:0,kind:"DOWNS",stall:r.stall,togo:r.togo,converted:true,cv:cv,note:`converted on fourth and ${tg}, then turned it over on downs`};
    return Object.assign(r,{converted:true,cv:cv,note:r.pts>0?`went for it on fourth and ${tg}, then scored`:`converted on fourth and ${tg}, drive stalled later`}) };
  if(res.kind==="FG"&&d<=-4){                            // three points don't help: from the red zone, go for the end zone
    if(rng.r()<0.40)return {pts:7,kind:"TD",stall:100,note:"passed up the field goal and scored"};
    return {pts:0,kind:"DOWNS",stall:res.stall,togo:res.togo,converted:false,note:"needed a touchdown: passed up the field goal and came up short"} }
  if(res.kind==="PUNT"||(res.kind==="MISS"&&(res.stall||0)<72&&d<=-4))return goFor(res.togo||4);   // nobody punts it away behind with the game ending
  return res;
}
/* two points or one, by the chart every coach carries late in a game: the margin after the touchdown. */
function twoChart(diff6,late){
  if(!FB_END)return false;
  if(diff6===-2)return true;                            // to tie, any time in the second half
  return late&&[-10,-5,1,5].indexOf(diff6)>=0;
}
/* Where a drive starts, given how the previous one ended, and where: a turnover or a miss gives the
   other side the ball at the spot (it was a random ~42 whatever the spot, so a fumble at their 10 handed
   them the ball near midfield: "a kickoff after a Denver fumble", "started own 72": Grokbot) */
const PUNT_GROSS=45;
function nextStart(rng, prevKind, at){
  const cl=(x,a,b)=>Math.round(Math.max(a,Math.min(b,x)));
  if (at!==undefined&&at!==null){
    if (prevKind === "INT") return cl(100-at+rng.gauss(6,9), 2, 95);      // and a return
    if (prevKind === "FUM") return cl(100-at+rng.gauss(2,4), 2, 95);
    if (prevKind === "DOWNS") return cl(100-at, 4, 95);
    if (prevKind === "MISS") return cl(Math.max(20,100-at+7), 20, 80);   // the spot of the kick, or the 20
    // a punt goes from where it's kicked: ~45 yards and a short return, or a touchback. It was the
    // opponent's 24 whatever the spot, so punting from your own 10 cost nothing and pinning them from
    // midfield gained nothing, and going for it won most fourth downs (Instinct)
    if (prevKind === "PUNT"){ const land=100-at-rng.gauss(PUNT_GROSS+FB_PS,7); return land<=0?20:cl(land+Math.max(0,rng.gauss(6+2.4*FB_RS,5)),2,70) }
  }
  if (prevKind === "SAF"&&fbrOn()) return cl(rng.gauss(38,6), 22, 60);     // the free kick after a safety, from the 20
  if (prevKind === "ONSIDE") return cl(rng.gauss(52,4), 40, 65);          // you recovered your own onside kick
  if (prevKind === "ONSIDEX") return cl(rng.gauss(58,5), 45, 75);         // they recovered it: a short field
  if (prevKind === "TD" || prevKind === "FG") return Math.round(rng.gauss(26+1.6*FB_RS, 6));
  if (prevKind === "PUNT") return Math.round(Math.max(4, Math.min(60, rng.gauss(24, 10))));
  if (prevKind === "INT" || prevKind === "FUM") return Math.round(Math.max(4, Math.min(75, rng.gauss(42, 16))));
  if (prevKind === "DOWNS") return Math.round(Math.max(10, Math.min(80, rng.gauss(48, 12))));
  if (prevKind === "MISS") return Math.round(Math.max(15, Math.min(60, rng.gauss(32, 8))));
  return Math.round(rng.gauss(26, 6));
}

/* ============ round 154 (engine 54): the overtimes the two sports really play ============
   Instinct, 14 December, ranked this first of everything in all seven games, and measured it: both titles played
   the SAME overtime, one alternating possession from the opponent's 25, and the loop below stopped the moment the
   scores differed. Reproduced here before anything was changed (tools/measure/fb-overtime.js, 4,000 seeded
   equal-strength games a title, round 153 build): 108 of 178 college overtime games and 119 of 188 pro ones ended
   after ONE possession, 35 of each on an opening field goal, because the side that kicked first won it before the
   other side had the ball at all.

   College plays the NCAA rule: both sides get their series in a round, a touchdown from the SECOND overtime
   carries a mandatory two-point try, and from the third the rounds are two-point tries alone.
   Pro plays the NFL rule: a kickoff starts it, the other side is guaranteed its possession, and only a safety ends
   it before that; after both have had the ball it is sudden death.

   Engine 54 and above. A career on 53 or below keeps the old loop, which is still here, unchanged. */
function fbOTv54(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=54 }
const FB_OT_STYLE=(LEAGUE.tuning&&LEAGUE.tuning.otStyle)||"college";
/* the pro ten minutes, counted in possessions: a 60-minute game is DRIVES_PER_TEAM*2 of them, so ten minutes is a
   sixth (pro football's 20 drives -> 3, at its own pace, which is the point of counting it this way) */
/* Measured, not assumed. At pro football's pace ten minutes is a sixth of a game, which is three possessions, and
   with the budget at three 64 of 188 overtimes were still level and would be ties: 1.6% of all games, against about
   0.5% in the real league. The engine's overtime possessions are whole drives with no clock in them, so three of
   them leave a level game far more often than ten real minutes do. Five gives 20 of 188, which is the real rate.
   OTPOS overrides it so the next person to look can measure another number instead of arguing about this one. */
const FB_OT_POS=Math.max(2,+(FB14_ENV("OTPOS")||5));
/* THE ONE PIECE OF THE REAL RULE THAT IS NOT ON. Core cannot record a level game outside soccer: 80_season.js:280
   puts three points on one side at random unless LEAGUE.draws, and LEAGUE.draws is also the switch that makes a
   league keep its books in pounds and call free agency the transfer window. So a pro regular-season overtime plays
   to a winner for now, and LEAGUE.tuning.otTie turns the ten-minute tie on once a league can say it keeps ties
   without saying it is soccer. The probe measures the share it would be. */
const fbOTTie=()=>!!(LEAGUE.tuning&&LEAGUE.tuning.otTie);   // read when it is asked, not at load: a const here cannot be measured
/* A safety is the exception the NFL rule names, and the only way a pro overtime ends before the other side has had
   the ball. It is tied to the thing that causes one: a possession pinned inside its own ten that scores nothing.
   The first cut keyed it on where the drive STALLED (<=6), and the probe showed why that was wrong: rollDrive's
   stall is at least startYd-6, so a possession from the 26 can never stall on its own 6 and the exception fired 0
   times in 4,000 games. Keyed on the START it is reachable, and the measured share is in the report. */
const FB_OT_SAF_AT=10, FB_OT_SAF_P=+(FB14_ENV("OTSAF")||0.10);   // OTSAF forces the branch in test/fb-ot.js: it is too rare to reach from a sample
/* a two-point try: a little under half, with the rating gap counting as it does on fourth down */
function fbTwoOdds(offElo,defElo){ return Math.max(0.18,Math.min(0.74,0.455+(offElo-defElo)*GAP_SCALE/3400)) }
/* Who has the ball in series n (1 up). Pro alternates from the side that took the kickoff. College alternates the
   round's FIRST series as well, which is the NCAA rule: the side that went second goes first the next round. */
function fbOTHome(n){
  if(FB_OT_STYLE==="pro")return n%2===1;
  const r=Math.ceil(n/2), firstHome=(r%2===1);
  return (n%2===1)?firstHome:!firstHome;
}
/* Is the overtime finished after n series have been played? Called BEFORE playing series n+1, so it is the same
   question in the simmed game and in the one being coached a drive at a time. */
function fbOTOver(n,h,a,post){
  if(n<=0)return h!==a;
  if(FB_OT_STYLE==="pro"){
    if(n<2)return false;                                  // the other side is guaranteed its possession
    if(h!==a)return true;                                 // level after both: sudden death, the next score wins
    return fbOTTie()&&!post&&n>=FB_OT_POS;                // ten minutes, and never a tied playoff game
  }
  if(n%2)return false;                                    // a round is not over until both sides have had a series
  return h!==a;
}
/* One overtime series, played with the dice it is handed. Returns the drive record; the caller puts the points on
   the board, because only the caller knows the running score. A safety's two points go to the side WITHOUT the
   ball, which is why they ride on `saf` and not on `pts`. */
function fbOTPlay(n,rng,eloH,eloA,mods,total,prev,at,post){
  const pro=FB_OT_STYLE==="pro", home=fbOTHome(n), rnd=Math.ceil(n/2);
  const offE=home?eloH:eloA, defE=home?eloA:eloH, sm=home?mods.home:mods.away;
  const d={home:home,q:5,start:75,pts:0,kind:"PUNT",n:total+n,aggr:"aggressive",note:"overtime",ot:true,
           converted:null,togo:null,otn:n};
  if(!pro&&rnd>=3){                                       // the third overtime on: two-point tries and nothing else
    const good=rng.r()<fbTwoOdds(offE,defE);
    return Object.assign(d,{kind:"TWO",pts:good?2:0,start:97,two:good,stall:97}) }
  const start=pro?(n===1?nextStart(rng,"TD"):nextStart(rng,prev,at)):75;
  d.start=start; if(pro&&n===1)d.ko=true;                 // the kickoff that starts a pro overtime
  const r=rollDrive0(rng,offE,defE,start,"urgent",null,sm);
  if(pro&&r.pts===0&&start<=FB_OT_SAF_AT&&rng.r()<FB_OT_SAF_P)
    return Object.assign(d,{kind:"SAF",pts:0,saf:2,stall:r.stall,togo:r.togo||null});
  if(!pro&&rnd>=2&&r.kind==="TD"){                        // the mandatory try, from the second overtime
    const good=rng.r()<fbTwoOdds(offE,defE);
    return Object.assign(d,{kind:"TD",pts:6+(good?2:0),stall:100,two:good,mand:true}) }
  return Object.assign(d,{pts:r.pts,kind:r.kind,stall:r.stall,togo:r.togo||null});
}

/* Play a whole game out, drive by drive. If a decision hook is supplied it may
   pause; otherwise the game runs start to finish. */
function playGame(rng, eloH, eloA, planH, planA, opts){
  opts=opts||{};
  FB_WX=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=53&&opts.wx&&!opts.wx.dome)?opts.wx:null;   /* round 153 */
  const st={
    h:0, a:0, drives:[], prev:"TD", idx:0,
    total:DRIVES_PER_TEAM*2,
    aggrH:planH||"balanced", aggrA:planA||"balanced",
    baseH:planH||"balanced", baseA:planA||"balanced",
    used:{}, rng:rng
  };
  const M=fbSideMods(opts.ctx,planH||"balanced",planA||"balanced",opts.decide?{home:!!opts.userIsHome,away:!opts.userIsHome}:(opts.userSide?{home:opts.userSide==="home",away:opts.userSide==="away"}:null));   /* round 172 */   // engine 14: each side's shape against the other's
  if(fbFinV())fbfGame(st,rng,eloH,eloA,M,opts); else
  for(let i=0;i<st.total||fbClockMore(st,i);i++){
    if(st.endAfter!==undefined&&i>st.endAfter)break;   // clock ran out
    /* round 155/156: the finish on a real clock. The window opens once (FB55_WIN possessions to go) and from
       there the game ends when the SECONDS run out, not when the possessions do. */
    if(fbClockV()){
      const _lf=st.total-i;
      if(st.sec===undefined&&_lf<=FB55_WIN){ st.sec=_lf*FB55_SEC; st.toH=FB55_TO; st.toA=FB55_TO; st.winAt=i }
      if(st.sec!==undefined&&st.sec<=0)break;
    }
    const home=i%2===0;
    fbSpecSet(opts.ctx,home);
    const start=nextStart(rng,st.prev,st.at);
    const q=Math.min(4,Math.floor(i/(st.total/4))+1);
    let aggr=home?st.aggrH:st.aggrA;
    /* round 172 (engine 63): the baseline game management applies to YOUR side too. Until 63 situational() was
       skipped for the side a person was watching, on the reasoning that the person makes those calls instead, so a
       passive watcher who leaves it to the assistant simply lost it: measured, pro football on safe came out +1.13
       wins of 17 for watching once the plan counter was equalised, against soccer's exact 0.00. Your own calls
       still win, because the decide block below OVERWRITES aggr after this line; this only sets what it starts
       from. 4th down and the extra point offer no assistant option at all, which is why a passive watcher there
       had nothing to fall back on. */
    if(!(opts.decide&&(home?opts.userIsHome:!opts.userIsHome))||(typeof planVsBothV==="function"&&planVsBothV()))
      aggr=situational(aggr,i,st.total,home?st.h:st.a,home?st.a:st.h);
    let forced=null;
    if(opts.decide){
      const isUser = home ? opts.userIsHome : !opts.userIsHome;
      if(isUser){
        const ctx={q:q, idx:i, total:st.total, startYd:start, used:st.used, rng:rng,
                     sec:fbClockAt(st,i), toH:st.toH, toA:st.toA, cHome:home,   /* round 156: the finish's real clock */
                   mine: opts.userIsHome?st.h:st.a, theirs: opts.userIsHome?st.a:st.h};
        const dp=decisionPoint(ctx,true);
        /* round 159, the one ledger on the LIVE header. The card's time is ctx.sec (fbClockAt): the number
           possLeft renders as "M:SS left". The header beside it was building its own time with fbClock, an
           interpolation, so the screen and the card could disagree in the SAME frame. Carrying the number on the
           decision itself is what makes them agree, and it is available exactly when a card is up, which a
           drive's recorded `left` is not: measured, that fired in 35 of 1092 frames and every one at 0:00. */
        if(dp&&ctx.sec!=null&&dp.sec==null)dp.sec=ctx.sec;
        if(dp){
          const choice=opts.decide(dp,ctx);
          st.used[dp.k]=true;
          if(dp.k==="fourth")forced=choice;
          else if(choice==="push")aggr=(dp.k==="chase"?"force":"chase");   // calls are game management,
          else if(choice==="sit"){                     // not the weekly gameplan
            aggr="sit";
            // running clock takes possessions off the board for both teams
            st.endAfter=Math.min(st.total-1, i+2);   // running clock really does end games
          }
          else aggr=home?st.baseH:st.baseA;
          if(home)st.aggrH=aggr; else st.aggrA=aggr;
        }
      }
    }
    let res;
    if(forced==="kick"){
      res = rng.r()< (0.62 + (start-55)*0.006) ? {pts:3,kind:"FG"} : {pts:0,kind:"MISS"};
    }else if(forced==="punt"){
      res = {pts:0,kind:"PUNT"};
    }else if(forced==="go"){
      const conv = rng.r() < 0.52;
      res = conv ? rollDrive(rng, home?eloH:eloA, home?eloA:eloH, Math.min(88,start+6), "urgent", null, home?M.home:M.away)
                 : {pts:0,kind:"DOWNS"};
      if(conv&&res.pts===0)res={pts:0,kind:res.kind};
    }else{
      res = rollDrive(rng, home?eloH:eloA, home?eloA:eloH, start, aggr, null, home?M.home:M.away);
    }
    if(home)st.h+=res.pts; else st.a+=res.pts;
    /* round 154 (engine 54): a simmed game keeps where the kick was taken from, as a coached game always has
       (the live push below). Without it every field goal in a simmed league was shown at a length the DISPLAY
       invented: 19 to 52 yards in the drive chart and the box score, and 42 yards in every single highlight clip,
       because mkKick falls back to the 75 when there is no stall. Kicks only: nothing else changes shape. */
    const dst=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=54&&(res.kind==="FG"||res.kind==="MISS"))?{stall:res.stall}:null;
    let _sp=null;
    if(fbClockV()&&st.sec!==undefined){ _sp=fbDriveSecs(res.kind,rng); st.sec-=_sp }
    st.drives.push(Object.assign({home:home,q:q,start:start,pts:res.pts,kind:res.kind,
                    h:st.h,a:st.a,n:i+1,aggr:aggr},_sp!=null?{secs:_sp,left:Math.max(0,Math.round(st.sec))}:{},dst||{}));
    st.prev=res.kind; st.at=res.stall;
  }
  // overtime rather than an arbitrary tiebreak
  if(st.h===st.a&&fbOTv54()){
    /* round 154: each sport's own overtime, played series by series (fbOTPlay). The end test is asked BEFORE the
       next series, which is what guarantees the other side its possession: the old loop asked it after, so an
       opening score ended the game. */
    const post=!!(opts.ctx&&opts.ctx.post);
    let n=0, prev=st.prev, at=st.at;
    while(n<24&&!fbOTOver(n,st.h,st.a,post)){
      n++;
      fbSpecSet(opts.ctx,fbOTHome(n));
      const d=fbOTPlay(n,rng,eloH,eloA,M,st.total,prev,at,post);
      if(d.saf){ if(d.home)st.a+=d.saf; else st.h+=d.saf }
      else if(d.home)st.h+=d.pts; else st.a+=d.pts;
      d.h=st.h; d.a=st.a; st.drives.push(d);
      prev=d.kind; at=d.stall;
      if(d.saf)break;                       // a safety ends it where it happens
    }
    if(st.h===st.a)st.draw=true;            // the pro ten minutes ran out level (see FB_OT_TIE)
  } else {
  let ot=0;
  while(st.h===st.a&&ot<24){
    ot++;
    const home=(ot%2===1); fbSpecSet(opts.ctx,home);
    const r=rollDrive(rng,home?eloH:eloA,home?eloA:eloH,75,"urgent",null,home?M.home:M.away);
    if(home)st.h+=r.pts; else st.a+=r.pts;
    st.drives.push({home:home,q:5,start:75,pts:r.pts,kind:r.kind,
                    h:st.h,a:st.a,n:st.total+ot,aggr:"aggressive",note:"overtime",ot:true});
  }
  }
  if(!st.F)fbClockLedger(st,rng);
  return st;
}

/* ---- their defense, and your answer (round 35) ----
   Every other game reads the opponent; football only had the scoreboard (Grokbot: decision weight 4 of 10, pro
   football under one call a game). Each club has a usual defense; a scouting report before kickoff, the drive
   chart's numbers in the second quarter and after half-time, and an answer for your offense that holds until
   you change it. Only in a game a person coaches against the computer: no other game moves. */
const SCHEMES={
  blitz:{l:"sending extra rushers",   counter:"quick"},
  shell:{l:"sitting back, two deep",  counter:"run"},
  box:  {l:"loading the box",         counter:"deep"}
};
const SCHEME_KEYS=["blitz","shell","box"];
const FB_ANSWERS={
  quick:{beats:"blitz", l:"Quick passes and screens", d:"Get it out before the rush gets there"},
  run:  {beats:"shell", l:"Run the ball",             d:"Lean on them while they sit back"},
  deep: {beats:"box",   l:"Take shots downfield",     d:"Throw over a defense crowding the line"}
};
/* round 43 (Ian: simming should do about what the computer coaches do; only good calls beat it): computer drives have
   no read layer, so "leave it to your assistant" keeps the plan as it stands (it read 45% for you, all upside: +3.6
   points a game for doing nothing), and a wrong read costs half what a right one gains, so a guess comes out even */
const FB_READ=Object.assign({right:{td:+0.090,fg:0,to:-0.030}, wrong:{td:-0.056,fg:0,to:+0.020},   // round 43: a right read hits harder (it was +0.070 a drive in touchdown chance)
  favW:3, scouted:6, sw:0.30, swBehind:0.50, tell:2.1, base:0.8}, (LEAGUE.tuning&&LEAGUE.tuning.fbRead)||{});
// per drive of yours, what their defense leaves in the numbers: blitzes, deep safeties, men in the box
const FB_TELL={blitz:[FB_READ.tell,FB_READ.base,FB_READ.base],shell:[FB_READ.base,FB_READ.tell,FB_READ.base],box:[FB_READ.base,FB_READ.base,FB_READ.tell]};
/* round 107: what the read card marks (each count per drive of the whole game at 1.5 or more): a pick answering a marked
   scheme fits the evidence and isn't graded wrong (Grokbot: halftime reads graded wrong on what the screen didn't show;
   the second read's best fit is from the counts since the break, the marks from the whole game) */
function readFlags(dp){ const T=dp&&dp.tell; if(!T)return []; const n=Math.max(1,T.n), k=["bl","sh","bx"], f=[];
  k.forEach((x,i)=>{ if(T[x]/n>=1.5)f.push(SCHEME_KEYS[i]) }); return f }
function fbRead(T){ const n=Math.max(1,T.n), v=[T.bl/n,T.sh/n,T.bx/n]; return SCHEME_KEYS[v.indexOf(Math.max(...v))] }
/* round 72 (engV 3, new seasons): a defense keeps to its usual scheme 5 games in 7 (was 3 in 5). Following the
   scouting report was right 55% of the time in college, 54% in the pros (measured, 200 games each; the most it could be
   was 60%, the scheme's own rate), against 60-90% in the other games, and Muse: "the report must predict better than a
   coin flip, or say it's a guess". At 5 the report followed is right about 69% (computed; measured below in ARCHITECTURE) */
const FB_FAVW3=5;
function fbFavW(){ return ENGINE_V>=3?FB_FAVW3:FB_READ.favW }
function clubScheme(t,year){ return rosterStyle(t,year)||SCHEME_KEYS[strHash(t+"|def|"+year)%SCHEME_KEYS.length] }
/* round 92: their defense: the blitz from Pass rush, the two-deep shell from Coverage, the loaded box from Strength and Tackling */
/* round 92 (engine 15, Ian: football's reads tied to the roster): the right answer is worth more when your offense suits
   it: quick passes with Accuracy, the run with Blocking and Strength, shots downfield with Arm and Speed. Each answer's
   term is taken against the league as the season opened (its mean and spread, gameCtx fbn), so across the league a right
   read is worth what it was; FBR.k a spread, held to FBR.lo..FBR.hi. */
const FBR={k:+(FB14_ENV("FBR_K")||0.3), lo:0.5, hi:1.5};
const FB_ANS_TERM={quick:O=>O.acc, run:O=>O.blk+O.str, deep:O=>O.arm+O.spd};
function fbReadFit(a,ctx,sd){ const N=ctx&&ctx.fbn, X=ctx&&ctx.sh&&ctx.sh[sd]; if(!N||!X||!N[a]||!(N[a].s>1e-9)||!FB_ANS_TERM[a])return 1;
  return Math.max(FBR.lo,Math.min(FBR.hi,1+FBR.k*(FB_ANS_TERM[a](X.o)-N[a].m)/N[a].s)) }
/* the league's offense terms for the answers, as the season opened (styleTable keeps them) */
function sportSeasonNorms(sea){ const o={}; Object.keys(FB_ANS_TERM).forEach(a=>{ const v=Object.keys(sea.roster).filter(t=>Array.isArray(sea.roster[t])).map(t=>FB_ANS_TERM[a](fbShapeOf(sea.roster[t],null).o));
  const m=v.reduce((x,y)=>x+y,0)/v.length; o[a]={m:m, s:Math.sqrt(v.reduce((x,y)=>x+(y-m)**2,0)/v.length)} }); return o }
const sportStyleAttrs={blitz:"Pass rush",shell:"Coverage",box:"Strength and Tackling"};
function sportStyleScores(R){ const T=fbShapeOf(R,null).d; return {blitz:T.rsh, shell:T.cov, box:T.str+T.tkl} }
/* round 154: `sea` is the season, passed by both call sites (core 80_season.js:265 and 99_app.js:160). The pro
   overtime needs to know a playoff game from a regular-season one, because only one of them may end level.
   Gated so that an engine-53 game's stored options are byte for byte what they were. */
function gameCtx(h,a,year,step,sea){ const _S=(typeof sea!=="undefined"&&sea)||(typeof SEA!=="undefined"?SEA:null);  /* round 154: the opponent's real games, for the scouting prior */
  return {fav:{home:clubScheme(h,year),away:clubScheme(a,year)}, seed:strHash(h+"|"+a+"|"+year+"|"+step),
  gp:{home:(typeof gamesPlayedBy==="function")?gamesPlayedBy(_S,h):null, away:(typeof gamesPlayedBy==="function")?gamesPlayedBy(_S,a):null},
  post:(typeof ENGINE_V!=="undefined"&&ENGINE_V>=54&&sea&&sea.phase&&sea.phase!=="week")?true:undefined,
  sh:fbV14()?{home:fbShapeT(h),away:fbShapeT(a)}:undefined, fbn:ENGINE_V>=15&&typeof SEA!=="undefined"&&SEA&&SEA._styles?SEA._styles.norm:undefined,
  kp:typeof fbKickCtx==="function"?fbrKp(fbKickCtx(h,a),h,a):undefined, pd:fbpCtx(h,a), tm:fbkOn()?[h,a]:undefined,
  /* engine 61: the men, for the play engine (football/51_plays.js). Same shape and same guard as kp, and
     undefined below 61, so a career under the gate carries no pl at all and plays exactly as it did. */
  pl:typeof fbPlayCtx==="function"?fbPlayCtx(h,a):undefined} }
function fbReport(fav,seed){
  const r=new RNG(seed>>>0), w=SCHEME_KEYS.map(k=>k===fav?fbFavW():1), tot=w.reduce((a,b)=>a+b), n={};
  SCHEME_KEYS.forEach(k=>n[k]=0);
  for(let g=0;g<FB_READ.scouted;g++){ let x=r.r()*tot, i=0; while(x>w[i]){x-=w[i];i++} n[SCHEME_KEYS[i]]++ }
  return n;
}
const FB_ASSIST=["normal","Leave it to your assistant"];
/* round 154: gp is the OPPONENT's real games played. The report itself is unchanged and sound, because it is
   built from how the side is put together; what was false was the card calling it their last six games when
   they had played none. scoutPrior(gp) in core decides the wording wherever this descriptor is read. */
function fbPrepCall(rep,gp){
  const top=SCHEME_KEYS.reduce((a,k)=>rep[k]>rep[a]?k:a,SCHEME_KEYS[0]);
  return {k:"prep",gp:gp,h:"Before kickoff: the scouting report",b:"Game-plan your offense for how they usually defend, or wait and see?",
    opts:Object.keys(FB_ANSWERS).map(a=>[a,FB_ANSWERS[a].l]).concat([["normal","Wait and see: leave it to your assistant"]]),
    report:Object.assign({},rep), n:FB_READ.scouted, pearl:top};
}
/* round 107: the header names the quarter it's asked in. The second read waits for two of your drives after the
   break (the evidence it reads), so it came in the third or fourth quarter headed "After half-time" (both testers,
   Nov 23: "After half-time" at Q4 12:33); the first read can come in the third too */
const FB_QN=["","First","Second","Third","Fourth"];
function fbReadCall(stage,T,T2,last,cur,q){
  const D=T2&&T2.n?T2:null, qn=q>=5?"Overtime":(FB_QN[q]||"Second")+" quarter";
  return {k:"read",stage:stage,h:stage===1?qn+": their defense":qn+": their defense since the break",
    b:stage===1?"How are they defending you? Pick your answer.":"Anything changed since the break? Adjust, or leave it.",
    opts:(cur&&FB_ANSWERS[cur]?[["keep","Keep it: "+FB_ANSWERS[cur].l]]:[]).concat(Object.keys(FB_ANSWERS).filter(a=>a!==cur).map(a=>[a,FB_ANSWERS[a].l])).concat([FB_ASSIST]),
    tell:Object.assign({},T), tell2:D?Object.assign({},D):null, best:fbRead(D||T), pearl:last?fbRead(last):fbRead(T)};
}

/* A game you step through one drive at a time. next() returns either a drive,
   a decision that needs an answer, or done. */

/* "fourth and 5", or "fourth and goal" when the line to gain is past the goal line (round 93, engine 16) */
function fourthAnd(tg,stall,cap){ const goal=typeof ENGINE_V!=="undefined"&&ENGINE_V>=16&&stall!=null&&tg>=100-stall;
  return (cap?"Fourth":"fourth")+" and "+(goal?"goal":tg) }
/* A decision offered when a drive dies in makeable territory. */
function fourthDownCall(stall, togo, offElo, defElo){
  // fourth and 10 or more: left to the assistant. It moved 4.7 points a call, 60% under 3 (test/call-weight.js,
  // 276 calls); Grokbot was asked about a fourth and 12 on the opening drive
  if (togo >= 10) return null;
  const dist = fgDistance(stall);
  const yard = Math.max(1, 100 - stall);
  const gp = Math.round(goOdds(togo, offElo, defElo)*100);
  const fp = Math.round(fgOdds(stall)*100);
  const where = stall>=50 ? `their ${yard}` : `your own ${stall}`;
  // round 93: inside their 10 with the line to gain past the goal line, it's fourth and goal (a tester: "4th and 5 at their 4")
  const fd = fourthAnd(togo,stall,true);
  if (stall >= 62) {
    return {k:"fourth", h:`${fd} at ${where}`,
      b:`${aN(dist,1)} ${dist}-yard attempt from here, or keep the drive alive.`,
      opts:[["go",`Go for it \u00b7 ${gp}% to convert`],
            ["kick",`Kick it \u00b7 ${dist} yds \u00b7 ${fp}% to make`],
            // a pooch punt from their 35 or further out; inside it a punt is a touchback (a tester: offered at their 24)
            (ENGINE_V>=25?stall<=65:stall<78)?["punt","Pin them deep"]:null].filter(Boolean)};
  }
  if (stall >= 44) {
    return {k:"fourth", h:`${fd} at ${where}`,
      // too far to kick, and it says so (Grokbot: "72 yards is a long way for the kicker", and Go or Punt
      // with no word on why there was no kick)
      b:`Too far to kick: it would be ${aN(dist)} ${dist}-yard try. Go for it, or punt and flip the field.`,
      opts:[["go",`Go for it \u00b7 ${gp}% to convert`],["punt","Punt it away"]]};
  }
  // fourth and short in your own half: the call coaches are second-guessed on most (added Nov 2026)
  if (stall >= 30 && togo <= 2) {
    return {k:"fourth", h:`${fd} at ${where}`,
      b:`Short yardage in your own half. Keep the drive alive, or punt and play the field?`,
      opts:[["go",`Go for it \u00b7 ${gp}% to convert`],["punt","Punt it away"]]};
  }
  return null;
}

/* After a touchdown, when the arithmetic makes two points interesting. */
function twoPointCall(mine, theirs, q, late){
  const d = (mine + 7) - theirs;
  if (q < 3) return null;
  if ([-5,-2,-1,1,2,4,5].indexOf(d) >= 0) {
    // in scores, not margins: "puts you at 0" read as a score of nothing
    const td=mine+6, say=(m,t)=>`${m}-${t}${m>t?", up "+(m-t):m<t?", down "+(t-m):", tied"}`;
    return {k:"two", h:`After the touchdown, ${td}-${theirs}`,
      b:`Kick it, or go for two? Two points makes it ${say(td+2,theirs)}; the kick makes it ${say(td+1,theirs)}.`,
      opts:[["kick","Kick the extra point"],["two","Go for two"]]};
  }
  return null;
}

/* humans: which sides a person is calling, {home, away}. A bare boolean is
   the one-coach form: true means the user is the home side. Each side has
   its own calls, asked only on its own drives, and an ask says whose it is. */
function makeLiveGame(rng, eloH, eloA, planH, planA, humans, knock, ctx){
  if(typeof humans!=="object"||humans===null)humans={home:!!humans, away:!humans};
  ctx=ctx||{};
  const st={h:0,a:0,drives:[],prev:"TD",i:0,total:DRIVES_PER_TEAM*2,
            aggrH:planH||"balanced",aggrA:planA||"balanced",
            baseH:planH||"balanced",baseA:planA||"balanced",
            usedH:{},usedA:{},callsH:0,callsA:0,humans:humans,
            rng:rng,endAfter:undefined,
            ask:null,stage:null,pend:null,answer:null};
  // their defense against each person's offense (a person facing the computer)
  st.D={}; st.ans={home:null,away:null}; st.log=[];
  ["home","away"].forEach(sd=>{ const o=sd==="home"?"away":"home"; if(!humans[sd]||humans[o])return;
    const fav=ctx.fav&&ctx.fav[o]; let sch;
    if(fav){ const w=SCHEME_KEYS.map(k=>k===fav?fbFavW():1); let x=rng.r()*w.reduce((a,b)=>a+b), i=0; while(x>w[i]){x-=w[i];i++} sch=SCHEME_KEYS[i] }
    else sch=SCHEME_KEYS[rng.int(3)];
    st.D[sd]={sch:sch,fav:fav,T:{bl:0,sh:0,bx:0,n:0},T2:{bl:0,sh:0,bx:0,n:0},last:null,asked:{}} });
  if(fbFinV()){ st.F=fbfNew(rng); fbfHalf(st) }
  const smOf=home=>{ const M=fbSideMods(ctx,st.baseH,st.baseA,humans); return home?M.home:M.away };   // engine 14 (the plan as it stands)
  const readMod=sd=>{ const D=st.D[sd], a=st.ans[sd]; if(!D||!a||!FB_ANSWERS[a])return null; if(FB_ANSWERS[a].beats!==D.sch)return FB_READ.wrong;
    const f=fbReadFit(a,ctx,sd); return f===1?FB_READ.right:{td:FB_READ.right.td*f, fg:FB_READ.right.fg*f, to:FB_READ.right.to*f} };
  const tellDrive=sd=>{ const D=st.D[sd]; if(!D)return; const t=FB_TELL[D.sch], pz=l=>{ let k=0,p=Math.exp(-l),c=p,u=rng.r(); while(u>c&&k<12){k++;p*=l/k;c+=p} return k };
    const x={bl:pz(t[0]),sh:pz(t[1]),bx:pz(t[2]),n:1}; ["bl","sh","bx","n"].forEach(k=>{ D.T[k]+=x[k]; if(D.half)D.T2[k]+=x[k] }); D.last=x };

  function push(home,q,start,res,aggr){
    if(st.F&&!res.ot)res=fbrSaf(rng,res);
    if(home)st.h+=res.pts; else st.a+=res.pts; if(res.saf){ if(home)st.a+=res.saf; else st.h+=res.saf }
    /* round 156: the finish's clock on the LIVE path too. This is the path a WATCHED game takes and it is where
       the cards are asked, so without it the clock would run only in simmed games and every card would still be
       speaking possessions. Same window, same durations and same seeding as the simmed loop. */
    let _cs=null; const F=st.F, w0=F&&fbfWin(F), t0=F?(st.t0!=null?st.t0:F.sec):0;
    if(F){ if(!w0)F.sec-=st.part!=null?fbfRest(F,st.part,res.kind,!!res.converted,rng):fbfSecs(F,res.kind,res.kind==="TD"?100-start:res.stall!=null?res.stall-start:20,rng,aggr==="sit"?1.2:1); st.part=null; st.partR=0; _cs=t0-F.sec; q=fbfEndQ(fbfLeft(F)) }
    else if(fbClockV()){
      const _lf=st.total-st.i;
      if(st.sec===undefined&&_lf<=FB55_WIN){ st.sec=_lf*FB55_SEC; if(st.toH==null)st.toH=FB55_TO; if(st.toA==null)st.toA=FB55_TO }
      if(st.sec!==undefined){
        _cs=fbDriveSecs(res.kind,rng);
        /* timeouts the OTHER side called on this drive: each stops the clock, so the drive spends less of it */
        if(st.toSpend>0){ const n=Math.min(st.toSpend,FB55_TO);
          _cs=Math.max(18,_cs-n*FB55_TOSEC);
          if(home){ st.toA=Math.max(0,(st.toA==null?FB55_TO:st.toA)-n) } else { st.toH=Math.max(0,(st.toH==null?FB55_TO:st.toH)-n) }
          st.toSpend=0 }
        st.sec-=_cs;
      }
    }
    const drive={home:home,q:q,start:start,pts:res.pts,kind:res.kind,
                 h:st.h,a:st.a,n:st.i+1,aggr:aggr,note:res.note||null,
                 converted:(res.converted===undefined?null:res.converted),
                 togo:res.togo||null};
    if(st.atk&&st.atk.side===(home?"home":"away"))drive.atk=st.atk.to;   /* 60.995: drawn and counted the way they have gone (61_attack.js) */
    if(F){ drive.secs=_cs; drive.left=fbfLeft(F); drive.clocked=true; drive.toH=F.toH; drive.toA=F.toA; if(res.tp)drive.tp=res.tp; if(res.los!=null)drive.los=res.los; if(res.notry)drive.notry=1; st.t0=null }
    else if(_cs!=null){ drive.secs=_cs; drive.left=Math.max(0,Math.round(st.sec)); drive.toH=st.toH; drive.toA=st.toA }
    if(res.saf){ drive.saf=res.saf; drive.stall=res.stall } { const v=res.rv||st.rvK; st.rvK=null; if(v)drive.rv=v; } fbpKeep(drive,res); fbrAfter(st,rng,drive,res);   /* 60.8: a call that was looked at, whatever the end of the drive was made of after it */
    if(res.kind==="FG"||res.kind==="MISS")drive.stall=res.stall;   // where the kick was from: the box score says how long
    // round 101: where a turnover on downs happened and where a fourth down was made, for the full match's plays
    if(res.kind==="DOWNS"&&res.stall!=null)drive.stall=res.stall; if(res.cv)drive.cv=res.cv; if(res.rk&&res.cv){ drive.rk=1; fbrRkKeep(drive,res) }
    /* round 80: a turnover's return is drawn with the next drive's start (nextStart, its first draw); for the clip, the
       same draw read ahead on a copy of the dice, so nothing the game draws moves (Ian: "no turnover returns"). Where
       the ball was lost (stall) and where they took over (retTo, from their own goal). */
    if((res.kind==="INT"||res.kind==="FUM"||res.kind==="PUNT")&&res.stall!=null){   // (round 81: a punt's flight and return too)
      drive.lost=res.stall; fbSpecSet(ctx,!home); if(drive.retTo==null)try{ const cp=new RNG(0); cp.a=rng.a; cp.sp=rng.sp; drive.retTo=nextStart(cp,res.kind,res.stall) }catch(e){} }
    st.drives.push(drive);
    st.prev=res.kind; st.at=res.stall; st.i++; st.pend=null; st.stage=null;
    if(F)fbfHalf(st,fbfDone(F,home));
    return drive;
  }

  /* overtime with every play called (59_every.js): one series, a snap at a time and with no clock. d is the series as fbOTPlay would keep it */
  function otDrill(D){ if(D.try2&&!D.lk)fbkSet(rng,D,!!D.mo); const home=D.home, d=D.od, me=home?humans.home:humans.away, th=home?humans.away:humans.home, mine=home?st.h:st.a, theirs=home?st.a:st.h, res=D.try2?(D.tA?null:(D.tA=1,D.mo?{askS:true}:{askD:true})):fbfRun(D,rng,null,me,!me&&th); if(!res){ st.stage=null; st.pend=null; return otKeep(fbtTry(D,rng,D.doS)) }
    if(res.askD||res.askS){ st.stage=res.askS?"snap":"snapd"; st.pend={q:5,start:D.start,aggr:"aggressive",home,D}; st.startHold=undefined; return {ask:fbkCard(D,!!res.askS),mine:res.askS?mine:theirs,theirs:res.askS?theirs:mine,q:5,side:home===!!res.askS?"home":"away"} }
    st.stage=null; st.pend=null; Object.assign(d,{kind:res.kind,pts:res.pts,stall:res.stall,togo:res.togo||null,tp:D.plays}); if(res.los!=null)d.los=res.los; if(D.cv&&res.kind!=="DOWNS")d.cv=[D.cv[0],D.cv[1],1];
    if(FB_OT_STYLE==="pro"&&!d.pts&&d.start<=FB_OT_SAF_AT&&res.kind==="PUNT"&&rng.r()<FB_OT_SAF_P){ d.kind="SAF"; d.saf=2 }
    if(FB_OT_STYLE!=="pro"&&d.otn>2&&d.kind==="TD"){ const good=rng.r()<fbTwoOdds(home?eloH:eloA,home?eloA:eloH); d.pts=6+(good?2:0); d.two=good; d.mand=true }
    return otKeep(d) }
  function otKeep(d){ if(d.saf){ if(d.home)st.a+=d.saf; else st.h+=d.saf; st.otEnd=true } else if(d.home)st.h+=d.pts; else st.a+=d.pts;
    d.h=st.h; d.a=st.a; st.drives.push(d); st.prev=d.kind; st.at=d.stall; return {drive:d,h:st.h,a:st.a} }

  /* 60.5: the last possessions of a half, a snap at a time (53_finish.js). Your fourth down is asked where it comes, with the seconds left on it */
  function drill(D,home,q,start,aggr,do4,his){ if(fbkOn()&&D.tm===undefined){ const T=ctx&&ctx.tm; D.tm=T?T[home?0:1]:""; D.mom=ctx&&ctx.mom?1:0; D.bk=null; try{ D.bk=fbBookOf(typeof SEA!=="undefined"?SEA:null,D.tm).book }catch(e){} if(D.bk==="own")D.bk=null } if(st.F.all)q=fbeDrive(st,D,home); if(st.atk&&st.atk.side===(home?"home":"away"))fbaHand(st,D); const F=st.F, isUser=home?humans.home:humans.away, used=home?st.usedH:st.usedA, calls=home?st.callsH:st.callsA; if(do4)D.do4=do4;
    const mine=home?st.h:st.a, theirs=home?st.a:st.h, offE=(home?eloH:eloA)-pxO(home?"home":"away"), defE=home?eloA:eloH; let dp=null;
    const res=fbfRun(D,rng,isUser&&calls<MAX_CALLS?(d,rolled)=>{ if((used.fourth||0)>=4||!callMatters(q,mine-theirs))return false; const z=fourthDownCall(d.yd,d.togo,offE,defE); if(!z||!z.opts.some(o=>o[0]===rolled))return false; z.rolled=rolled; z.sec=d.sec+(d.half===1?1800:0); z.b+=` ${fbSecSay(d.sec)} left in the ${d.half===1?"half":"game"}.`; dp=z; return true }:null,isUser,!isUser&&(home?humans.away:humans.home));
    if(res.askD){ st.stage="snapd"; q=fbeQ(D,q); st.pend={q,start,aggr,home,D}; st.startHold=undefined; return {ask:fbkCard(D,false),mine:theirs,theirs:mine,q,side:home?"away":"home"} }
    if(res.askS){ st.stage="snap"; q=fbeQ(D,q); st.pend={q,start,aggr,home,D}; st.startHold=undefined; return {ask:fbkOn()?fbkCard(D,true):fblCard(D),mine,theirs,q,side:home?"home":"away"} }
    if(res.ask4){ used.fourth=(used.fourth||0)+1; if(home)st.callsH++; else st.callsA++; st.stage="fourth"; st.pend={q,start,aggr,home,D,rolled:res.rolled}; st.startHold=undefined;
      return {ask:dp,mine,theirs,q,side:home?"home":"away"} }
    fbfClose(F,D,home); res.tp=D.plays; const cv=D.cv; if(cv&&res.kind!=="DOWNS"){ res.cv=[cv[0],cv[1],1]; res.converted=true }
    fbfNote(D,res);
    if(res.kind==="TD"&&isUser&&(used.two||0)<2&&calls<MAX_CALLS&&(F.sec>0||F.half===2&&mine+7===theirs)){ const z=F.sec>0?twoPointCall(mine,theirs,q,true):{k:"two",h:`No time left, ${mine+6}-${theirs}`,b:"One kick ties it and it goes to overtime. Two yards wins it, or loses it, right here.",opts:[["kick","Kick for overtime"],["two","Go for the win"]],sec:0}; if(z){ used.two=(used.two||0)+1; if(home)st.callsH++; else st.callsA++; st.stage="two"; st.pend={q,start,res,aggr}; if(home)st.h+=6; else st.a+=6; return {ask:z,mine:mine+6,theirs,q,side:home?"home":"away"} } }
    fbfTry(rng,res,mine-theirs,F);
    return {drive:push(home,q,start,res,aggr),h:st.h,a:st.a} }

  /* 60.993: a star hurt in a big game (core 59_playhurt.js). He goes down on one of his side's drives, misses their next one at least, and is worth what he is worth on their drives alone */
  const PX=st.ph=typeof phDeal==="function"?phDeal(ctx,humans):null, pxEv=[], pxO=sd=>!PX||!PX.st||PX.side!==sd?0:Math.min(200,1.6*PX.c)*(phOut(PX)?1:phLose(PX)); if(PX){ PX.own=0; PX.miss=0 }
  const pxTurn=(home,q,L)=>{ if(PX.side!==(home?"home":"away"))return; if(PX.st==="wait"&&q>=4){ PX.st="on"; PX.left=Math.max(1,12-PX.own); pxEv.push(phEv(PX,"back")); return }
    if(PX.st!=="down"||PX.miss<1)return; if(Math.abs(L)>=25){ PX.st="off"; pxEv.push(phEv(PX,"off")); return } if(humans[PX.side])return;
    PX.st=phRule(PX,L,17); PX.left=Math.max(1,12-PX.own); pxEv.push(phEv(PX,PX.st==="on"?"back":"off")) };
  const pxSeg=d=>{ if(!d||d.phs)return; const out=phOut(PX), own=d.home===(PX.side==="home")&&d.start!=null; Object.defineProperty(d,"phs",{value:1,enumerable:false}); if(out)d.phx=[ctx.tm&&ctx.tm[PX.side==="home"?0:1],PX.i];
    if(PX.tg){ const e=ruTarget(PX,d); if(e)d.ev=(d.ev||[]).concat([e]); return } if(pxEv.length)d.ev=(d.ev||[]).concat(pxEv.splice(0)); if(!own)return; PX.own++;
    if(!PX.st){ if(PX.own===PX.at&&d.q<=3&&Math.abs(st.h-st.a)<=PH.football.reach)d.ev=(d.ev||[]).concat([phDown(PX,st.drives.length)]); else if(PX.own>=PX.at)PX.at=-1 }
    else if(PX.st==="down")PX.miss++; else if(PX.st==="on"&&d.q<=4&&!d.ot&&phAgain(PX,PX.left))d.ev=(d.ev||[]).concat([phBreak(PX,st.drives.length)]) };
  fbeActs(st,humans,ctx);
  st.next=function(){
    if(st.F&&!st.stage)fbeLatch(st);
    /* round 156: in the finish the LIVE game ends on the clock too, exactly as the simmed loop does. Without this
       the live path still ended on the possession count, so the seconds a timeout saved bought nothing and the
       card had no effect at all: measured, always taking one answer gave results bit-identical to always taking
       the other, 205-193-2 either way. */
    const F=st.F, _clk = !F&&fbClockV()&&st.sec!==undefined;
    const regOver = F ? F.half>2 : (_clk ? (st.sec<FB55_MINPOSS&&st.i>=st.total) || st.i>=st.total+FB55_EXTRA
                          : st.i>=st.total)
                    ||(st.endAfter!==undefined&&st.i>st.endAfter);
    if(regOver){
      if(fbOTv54()){
        /* round 154: the same overtime the simmed game plays, one series per call of st.next, so a game being
           coached and a game being simmed end the same way. */
        const post=!!(ctx&&ctx.post), n0=st.otGuard||0;
        if(st.stage&&st.pend&&st.pend.D&&st.pend.D.ot){ const D=st.pend.D, v=st.answer; st.answer=null; fbeTell(st,st.pend,v); st.stage=null; fbkAnswer(D,v); return otDrill(D) }
        if(st.otEnd||n0>=24||fbOTOver(n0,st.h,st.a,post)){
          if(!F)fbClockLedger(st,rng);
          return {done:true,h:st.h,a:st.a,drives:st.drives} }
        const n=st.otGuard=n0+1;
        fbSpecSet(ctx,fbOTHome(n));
        if(F&&fbeOT(st,n)){ const D=fbeOTNew(st,rng,n,eloH-pxO("home"),eloA-pxO("away"),smOf(fbOTHome(n))), T=ctx&&ctx.tm; D.tm=T?T[D.home?0:1]:""; D.mom=0; try{ D.bk=fbBookOf(typeof SEA!=="undefined"?SEA:null,D.tm).book }catch(e){} if(D.bk==="own")D.bk=null; return otDrill(D) }
        if(F&&fbtTryOn(st,n)){ const hm=fbOTHome(n), oH=eloH-pxO("home"), oA=eloA-pxO("away"), D=fbtTryNew(st,rng,n,hm?oH:oA,hm?oA:oH,smOf(hm)), T=ctx&&ctx.tm; D.tm=T?T[hm?0:1]:""; return otDrill(D) }   /* 62_clock.js: the two-point tries */
        return otKeep(fbOTPlay(n,rng,eloH-pxO("home"),eloA-pxO("away"),{home:smOf(true),away:smOf(false)},st.total,st.prev,st.at,post));
      }
      if(st.h!==st.a||st.otGuard>24){
        fbClockLedger(st,rng);
        return {done:true,h:st.h,a:st.a,drives:st.drives} }
      // overtime, both teams from the opponent's 25
      st.otGuard=(st.otGuard||0)+1;
      const home=(st.otGuard%2===1); fbSpecSet(ctx,home);
      const r=rollDrive(rng,home?eloH:eloA,home?eloA:eloH,75,"urgent",null,smOf(home));
      if(home)st.h+=r.pts; else st.a+=r.pts;
      st.drives.push({home:home,q:5,start:75,pts:r.pts,kind:r.kind,
                      h:st.h,a:st.a,n:st.total+st.otGuard,aggr:"aggressive",
                      note:"overtime",ot:true,converted:null,togo:null});
      return {drive:st.drives[st.drives.length-1],h:st.h,a:st.a};
    }

    const i=F?fbfIdx(F):st.i, home=F?F.home:i%2===0; fbSpecSet(ctx,home); if(F)st.sec=fbfLeft(F),st.toH=F.toH,st.toA=F.toA;
    const isUser = home ? humans.home : humans.away;
    const q=F?fbfQ(F):Math.min(4,Math.floor(i/(st.total/4))+1);
    // asks only ever go to the side with the ball, so the score is theirs
    const mine=home?st.h:st.a, theirs=home?st.a:st.h;
    const side=home?"home":"away", sideNow=side;
    const used=home?st.usedH:st.usedA;
    const calls=()=>home?st.callsH:st.callsA, called=()=>{if(home)st.callsH++;else st.callsA++};
    const late = i>=st.total-7;
    if(PX&&!st.stage)pxTurn(home,q,mine-theirs);
    let offE=(home?eloH:eloA)-pxO(side); const defE=home?eloA:eloH;

    /* how a drive ends once it is known what it came to: your fourth down or your try, then the board */
    const endDrive=(res,aggr,start)=>{
    // ---- a call the situation creates ----
    if(isUser&&calls()<MAX_CALLS){
      // asked at every stall, a made kick too: asked only after a miss, a punt or a failed try, every call was a
      // second chance (round 43)
      if((res.kind==="PUNT"||res.kind==="DOWNS"||res.kind==="MISS"||res.kind==="FG")&&(used.fourth||0)<4&&callMatters(q,mine-theirs)&&inReach(q,mine-theirs,home?eloH-eloA:eloA-eloH)){
        const dp=fourthDownCall(res.stall,res.togo||3,offE,defE);
        if(dp)dp.rolled=res.kind==="FG"||res.kind==="MISS"?"kick":res.kind==="DOWNS"?"go":"punt";
        if(dp&&dp.opts.some(o=>o[0]===dp.rolled)){
          used.fourth=(used.fourth||0)+1; called();
          st.stage="fourth"; st.pend={q:q,start:start,res:res,aggr:aggr};
          return {ask:dp,mine:mine,theirs:theirs,q:q,side:side};
        }
      }
      if(res.kind==="TD"&&(used.two||0)<2){
        const dp=twoPointCall(mine,theirs,q,late);
        if(dp){
          used.two=(used.two||0)+1; called();
          st.stage="two"; st.pend={q:q,start:start,res:res,aggr:aggr};
          if(home)st.h+=6; else st.a+=6;          // the touchdown is on the board while you decide
          return {ask:dp,mine:mine+6,theirs:theirs,q:q,side:side};
        }
      }
    }
    { const effT=F?st.total+9:st.endAfter!==undefined?Math.min(st.total,st.endAfter+1):st.total;
      const r2=endgameDrive(rng,res,mine-theirs,effT-i,offE,defE,smOf(home));
      if(r2.kind==="TD"&&r2.pts===7&&twoChart(mine+6-theirs,q>=4||effT-i<=8)){
        const ok=rng.r()<0.47; r2.pts=ok?8:6; r2.note=(r2.note?r2.note+"; ":"")+(ok?"went for two and got it":"went for two and was stopped") }
      return {drive:push(home,q,start,r2,aggr),h:st.h,a:st.a}; }
    };
    /* 60.8: a call the officials got wrong and nobody challenged: the drive goes on from there */
    const fbcOn=(aggr)=>(at,tg)=>{ if(tg)return fbcFourth(rng,at,tg); const r2=rollDrive(rng,offE,defE,Math.max(1,Math.min(95,at)),aggr,null,smOf(home)); return r2 };
    // ---- resume from a decision ----
    if(st.stage){
      let choice=st.answer; st.answer=null;
      const P=st.pend, stage=st.stage;
      if(stage==="strategy"){
        st.stage=null;
        // calls are game management, not the weekly gameplan
        if(choice==="push"){ const m=(P.k==="chase"?"force":"chase"); if(home)st.aggrH=m; else st.aggrA=m }
        else if(choice==="sit"){
          if(home)st.aggrH="sit"; else st.aggrA="sit";
          if(F){ if(!fbfWin(F))F.W=Math.max(180,F.W-60) } else st.endAfter=Math.min(st.total-1,i+3);
        } else { if(home)st.aggrH=st.baseH; else st.aggrA=st.baseA }
        // fall through and play the drive normally
      } else if(stage==="review"){
        st.stage=null; const flag=choice==="chal"||choice!=="let"&&P.R.eye;
        return endDrive(fbcSettle(st,home,P.res,P.R,flag&&fbcCan(st,fbcSide(P.R,home)),fbcOn(P.aggr)),P.aggr,P.start);
      } else if(stage==="snapd"||stage==="snap"&&fbkOn()){ st.stage=null; if(P.D.all)fbeTell(st,P,choice); { const e=!P.D.all||fbeLate(P.D)?fbkLog(P.D,choice):null, h=stage==="snap"?P.home:!P.home; if(e)st.log.push(Object.assign({side:h?"home":"away"},e)) } fbkAnswer(P.D,choice);
        return drill(P.D,P.home,P.q,P.start,P.aggr,null);
      } else if(stage==="snap"){ st.stage=null; { const e=fblLog(P.D,choice); if(e)st.log.push(Object.assign({side:P.home?"home":"away"},e)) } fblAnswer(P.D,choice);
        return drill(P.D,P.home,P.q,P.start,P.aggr,null);
      } else if(stage==="fourth"&&P.D){
        return drill(P.D,P.home,P.q,P.start,P.aggr,choice==="go"||choice==="kick"||choice==="punt"?choice:P.rolled,choice==="go"||choice==="kick"||choice==="punt");
      } else if(stage==="fourth"){
        let res;
        // the call comes at the stall with the drive's end already rolled: choosing what was rolled keeps it. A missed
        // kick asked about and kicked again got a second try the computer never gets (round 43: +5.5 points a game
        // for leaving every call to your assistant)
        const rolled=P.res.kind==="FG"||P.res.kind==="MISS"?"kick":P.res.kind==="DOWNS"?"go":"punt";
        if(choice===undefined||choice===null||choice==="normal")choice=rolled;
        if(choice===rolled&&P.res.kind!=="PUNT"){ res=Object.assign({},P.res); }
        else if(choice==="go"){
          const tg=P.res.togo||3;
          if(rng.r()<goOdds(tg,offE,defE)){
            // converted: the drive carries on from there
            const r2=rollDrive(rng,offE,defE,Math.min(90,P.res.stall+Math.max(2,tg)),"urgent",null,smOf(home));
            res=r2;
            res.converted=true; res.cv=fbReal()?[P.res.stall,tg,1]:[P.res.stall,tg];   /* the 1 (22 December 2026): from here the touchdown is no longer than the field that was left; a game already played has no 1 and keeps its words */   // round 101: where it was made (no draw)
            res.note = r2.pts>0 ? `converted on fourth and ${tg}, then scored`
                                : `converted on fourth and ${tg}, drive stalled later`;
          } else {
            res={pts:0,kind:"DOWNS",stall:P.res.stall,togo:tg,
                 converted:false,
                 note:`went for it on fourth and ${tg} and came up short`};
          }
        } else if(choice==="kick"){
          res = rng.r()<fgOdds(P.res.stall)
            ? {pts:3,kind:"FG",stall:P.res.stall,note:"kicked a "+fgDistance(P.res.stall)+"-yard field goal"}
            : {pts:0,kind:"MISS",stall:P.res.stall,note:"missed a "+fgDistance(P.res.stall)+"-yard field goal"};
        } else res={pts:0,kind:"PUNT",stall:P.res.stall,note:"punted it away"};
        if(res.togo==null&&!res.cv&&res.kind!=="TD")res.togo=P.res.togo||3;   // round 101: the fourth and N it was asked at (the full match's plays end on it; no draw)
        return {drive:push(home,P.q,P.start,fbpJoin(P.res,res),P.aggr),h:st.h,a:st.a};
      } else if(stage==="fbread"){
        st.stage=null; const side=P.side||sideNow, D=st.D[side], dp=P.dp;   // round 113: the scouting report can come before their first drive
        const pick=choice==="keep"?st.ans[side]:FB_ANSWERS[choice]?choice:null;
        if(pick&&FB_ANSWERS[pick]){
          const e={side:side,h:dp.h,k:dp.k,pick:pick,truth:D.sch,right:FB_ANSWERS[pick].beats===D.sch};
          if(dp.k==="read"){ e.evid=dp.best; e.sig=readSig(dp); if(FB_ANSWERS[pick]&&(FB_ANSWERS[pick].beats===dp.best||ENGINE_V>=21&&readFlags(dp).includes(FB_ANSWERS[pick].beats)))e.fe=true } if(dp.k==="prep"){ const a=Object.values(dp.report).sort((x,y)=>y-x); if(a[0]===a[1])e.unclear=true; const ks=Object.keys(dp.report).sort((x,y)=>dp.report[y]-dp.report[x]); if(!e.unclear&&FB_ANSWERS[pick].beats===ks[0]){ e.followed=true; e.fav=ks[0] } }   // round 71: followed the report
          st.log.push(e); st.ans[side]=pick }
        else if(dp.k==="prep"&&dp.report){   // waiting is graded too: right when the report's favourite was wrong (round 42; the
          const ks=Object.keys(dp.report).sort((a,b)=>dp.report[b]-dp.report[a]);   // other four games had it from round 39)
          st.log.push({side:side,h:dp.h,k:"prep",pick:"wait",waited:true,fav:ks[0],truth:D.sch,right:ks[0]!==D.sch,unclear:dp.report[ks[0]]===dp.report[ks[1]]}) }
        // "leave it to your assistant": the plan stays as it is, as for the computer's offense (round 43)
        else if(dp.tn){ st.ans[side]=null }   /* 60.98: they have stopped what your plan was for, so he goes back to the usual one */
        // fall through and play the drive
      } else if(stage==="hurt"){
        st.stage=null; const R=phTake(PX,P.dp,choice,mine-theirs,17); pxEv.push(phEv(PX,R.to==="on"?"back":R.to==="late"?"wait":"off"));
        if(R.log)st.log.push(Object.assign({side},R.log)); else st.autoDid=R.did; offE=(home?eloH:eloA)-pxO(side);
        // fall through and play the drive
      } else if(stage==="atk"){   /* 60.995: how you answer their new way of attacking (61_attack.js) */
        st.stage=null; { const e=fbaTake(st.atk,P.dp,choice); if(e)st.log.push(Object.assign({side:st.atk.me},e)) }
      } else if(stage==="rest"){
        st.stage=null;
        if(choice==="rest"){ if(PX&&PX.side===side&&/^(on|wait)$/.test(PX.st))PX.st="ok"; /* he sits with the rest of them */ st.rest=st.rest||{}; st.rest[side]=true; if(home)st.aggrH="sit"; else st.aggrA="sit" }
        st.log.push({side:side,k:"rest",pick:choice==="rest"?"rest":"keep",unclear:true});
        // fall through and play the drive
      } else if(stage==="onside"){
        // asked of the side that just scored, before the other side's possession
        st.stage=null;
        if(choice==="onside"){ const ok=rng.r()<ONSIDE_P;
          if(ok){ st.drives.push({home:home,q:q,start:null,pts:0,kind:"ONSIDE",h:st.h,a:st.a,n:st.i+1,aggr:"balanced",
              note:"never had it: the onside kick was recovered",converted:null,togo:null});
            if(F)fbfOns(st,home,q);
            st.prev="ONSIDE"; st.at=null; st.i++; return {drive:st.drives[st.drives.length-1],h:st.h,a:st.a} }
          st.prev="ONSIDEX"; st.at=null; st.onsideMiss=true }
        // fall through: their possession, from wherever the kick left it
      } else if(stage==="clock"){
        /* round 156: the answer rides the same path every other call does, so a replay spends the same timeouts.
           push() reads st.toSpend on the drive it is about to time. */
        st.stage=null; st.toSpend=(choice==="stop")?FB55_TO:0;
        // fall through and play their drive with the clock stopped or running
      } else if(stage==="defend"){
        st.stage=null; st.dmode=(choice==="prevent"||choice==="pressure")?choice:null;
        // fall through and play their drive against it
      } else if(stage==="two"){
        let res;
        if(choice==="two"){
          res = rng.r()<0.47 ? {pts:8,kind:"TD",stall:100,note:"scored, and the two-point try was good"}
                             : {pts:6,kind:"TD",stall:100,note:"scored, but the two-point try failed"};
        } else {
          res = rng.r()<0.97 ? {pts:7,kind:"TD",stall:100}
                             : {pts:6,kind:"TD",stall:100,note:"scored, but missed the extra point"};
        }
        if(home)st.h-=6; else st.a-=6;            // put on the board at the question; push adds the whole score
        if(P.res&&P.res.tp){ res.tp=P.res.tp; res.los=P.res.los; if(P.res.note)res.note=res.note?P.res.note+"; "+res.note.replace(/^scored, (and|but) /,""):P.res.note; if(P.res.cv){ res.cv=P.res.cv; res.converted=true } }
        if(P.res&&P.res.pf){ res.pf=P.res.pf; if(P.res.pfn!=null)res.pfn=P.res.pfn }
        return {drive:push(home,P.q,P.start,res,P.aggr),h:st.h,a:st.a};
      }
    }

    // ---- before their possession: your onside kick, or your defense on a late drive ----
    // (asked of the side without the ball: the other one, a person facing the computer)
    const oth=home?"away":"home", othUser=home?humans.away:humans.home, othCalls=home?st.callsA:st.callsH;
    if(othUser&&!isUser&&!st.stage&&!st.lateAsked&&othCalls<MAX_CALLS){
      const oMine=home?st.a:st.h, oTheirs=home?st.h:st.a, d=oMine-oTheirs, left=st.total-i;   // left: possessions to go, this one included
      const oUsed=home?st.usedA:st.usedH;
      // you just scored and still trail, with too few possessions to win it the slow way
      if(!oUsed.onside&&(st.prev==="TD"||st.prev==="FG")&&d<0&&d>=-16&&(F?F.half===2&&fbeEnd(F):left<=4)){
        oUsed.onside=true; if(home)st.callsA++; else st.callsH++; st.lateAsked=true;
        st.stage="onside"; st.pend={q:q};
        return {ask:Object.assign(onsideCall(d,left,{sec:st.sec,toH:st.toH,toA:st.toA,cHome:!home}),{sec:st.sec}),mine:oMine,theirs:oTheirs,q:q,side:oth} }
      /* round 156: their late drive with the clock live. Offered whether you lead or trail, because the timeout
         matters either way, and only while you still have one to spend. */
      /* round 156: THE CARD IS NOT ASKED. It was built, measured and withdrawn in the same round, and the reason is
         recorded here so nobody rebuilds it the same way. Paired by seed over 177 cards it was a BEST BUTTON:
         "Use your timeouts" finished with a better margin in 36 games, "let it run" in 4, and behind by a score
         "let it run" was better in 0 of 87. Three fixes were measured and none worked:
           - FB55_EXTRA 1 to 2, so the opponent could answer the drive a stop buys: changed NOTHING, the same 4 to
             36 and the same 106 extra drives, because the 90-second floor binds first;
           - the offence spending its own timeouts to shorten its own drive: cut the card from 177 firings in 900
             seeds to 6, because the auto-spend ate the player's timeouts before the decision existed;
           - urgency following the timeouts (a side holding one plays `aggr:"urgent"`, which is this file's own
             two-minute-drill model): 4 to 29, barely moved.
         The structural reason they all fail: a stopped clock saves 114 seconds and a possession costs about 150,
         so stopping can only ever add YOUR last drive and the opponent can never reply. Until a possession can be
         answered, any way of adding one is free, and a free option is a best button.
         The clock itself stays, and it is the round's real feature: the finish runs on recorded seconds and the
         cards that do exist quote them. Ian's rule is that the game never tells the player which plan is best, so
         a card with a right answer does not ship. */
      if(false&&fbClockV()&&!oUsed.clock&&st.sec!=null&&st.sec<=FB55_ASK&&st.sec>=30&&d>=-16&&d<=8&&((!home?st.toH:st.toA)>0)){
        oUsed.clock=true; if(home)st.callsA++; else st.callsH++; st.lateAsked=true;
        st.stage="clock"; st.pend={q:q};
        return {ask:clockCall(d,{sec:st.sec,toH:st.toH,toA:st.toA,cHome:!home}),mine:oMine,theirs:oTheirs,q:q,side:oth} }
      // their late drive, you ahead by a score or level
      if(!fbkOn()&&!oUsed.defend&&d>=0&&d<=8&&(F?F.half===2&&fbeEnd(F):left<=3)){
        oUsed.defend=true; if(home)st.callsA++; else st.callsH++; st.lateAsked=true;
        st.stage="defend"; st.pend={q:q};
        return {ask:Object.assign(defendCall(d,left,{sec:st.sec,toH:st.toH,toA:st.toA,cHome:!home}),{sec:st.sec}),mine:oMine,theirs:oTheirs,q:q,side:oth} }
    }
    if(!st.stage)st.lateAsked=false;
    /* the computer's side that has scored and still trails with no time left tries the onside kick, as yours is asked to (60.5) */
    if(F&&!st.stage&&!othUser&&(st.prev==="TD"||st.prev==="FG")&&st.startHold===undefined&&fbfOnside(F,(home?st.a-st.h:st.h-st.a))){ if(rng.r()<ONSIDE_P){ st.drives.push({home:home,q:q,start:null,pts:0,kind:"ONSIDE",h:st.h,a:st.a,n:st.i+1,aggr:"balanced",note:"never had it: the onside kick was recovered",converted:null,togo:null}); fbfOns(st,home,q); st.prev="ONSIDE"; st.at=null; st.i++; return {drive:st.drives[st.drives.length-1],h:st.h,a:st.a} } st.prev="ONSIDEX"; st.at=null; st.onsideMiss=true }

    if(F&&!st.stage&&st.startHold===undefined){ const R9=fbrTake(st,rng,home,q); if(R9&&R9.drive){ st.i++; st.pend=null; return {drive:R9.drive,h:st.h,a:st.a} } if(R9)st.startHold=R9.start }
    const start=st.startHold!==undefined?st.startHold:nextStart(rng,st.prev,st.at); st.startHold=undefined;

    // ---- their defense: the half-time change, and your reads (before your drive) ----
    if(!st.stage&&(F?F.half===2:i>=st.total/2)){ ["home","away"].forEach(sd=>{ const D=st.D[sd]; if(!D||D.half)return; D.half=true;
        const behind=(sd==="home"?st.a-st.h:st.h-st.a)<0;   // their side behind
        const rt=typeof tnOn==="function"&&tnOn(ctx,humans)&&!!st.ans[sd]&&FB_ANSWERS[st.ans[sd]].beats===D.sch, Q=rt?tnQuit({seed:ctx.seed,side:sd,cur:D.sch,right:true,L:st.h-st.a}):null; if(Q){ D.sch=Q.to; D.tnQ=Q }   /* 60.98: you had an answer for it, so they stop doing it, and the next read says so (core 58_turn.js) */
        if(!rt&&rng.r()<(behind?FB_READ.swBehind:FB_READ.sw)){ const ks=SCHEME_KEYS.filter(k=>k!==D.sch); D.sch=ks[rng.int(ks.length)] } }) }
    // round 113 (Ian: "your call before the first drive happens into the first quarter... have it before the game starts"):
    // when they have the ball first, the scouting report still comes before kickoff (the same report, the same draws)
    if(ENGINE_V>=27&&(F?st.i===0:i===0)&&!isUser&&othUser&&!st.stage&&st.D[oth]&&!st.D[oth].asked.prep&&st.D[oth].fav){ const D=st.D[oth]; D.asked.prep=true;   /* engine 27: a season begun before replays its calls in their order */
      const dp=fbPrepCall(fbReport(D.fav,(ctx.seed||0)+(oth==="home"?2:1)),(ctx.gp||{})[oth==="home"?"away":"home"]);
      st.stage="fbread"; st.pend={q:q,dp:dp,side:oth}; st.startHold=start; return {ask:dp,mine:theirs,theirs:mine,q:q,side:oth} }
    if(isUser&&!st.stage&&st.D[side]){ const D=st.D[side]; let dp=null;
      if(!D.asked.prep&&D.fav){ D.asked.prep=true; dp=fbPrepCall(fbReport(D.fav,(ctx.seed||0)+(side==="home"?2:1)),(ctx.gp||{})[side==="home"?"away":"home"]); if(i>0)dp.h="Before your first drive: the scouting report" }   // round 79: they had the ball first ("Before kickoff" came after their score: Ian)
      else if(!D.asked.r1&&q>=2&&D.T.n>=2){ D.asked.r1=true; dp=fbReadCall(1,D.T,null,D.last,st.ans[side],q) }
      else if(!D.asked.r2&&D.half&&D.T2.n>=2&&callMatters(q,mine-theirs)){ D.asked.r2=true; dp=fbReadCall(2,D.T,D.T2,D.last,st.ans[side],q); if(D.tnQ)tnTell(dp,D.tnQ) }
      if(dp){ st.stage="fbread"; st.pend={q:q,dp:dp}; st.startHold=start; return {ask:dp,mine:mine,theirs:theirs,q:q,side:side} } }

    /* 60.993: a star hurt in a big game: is he going back out? (core 59_playhurt.js) */
    if(isUser&&!st.stage&&PX&&PX.side===side&&PX.st==="down"&&PX.miss>=1){ PX.st="ask1"; PX.asked=1; PX.left=Math.max(1,12-PX.own);
      const dp=phCard(PX,{late:q<4,at:`They have had him in the tent, and he has tried it out on the sideline. ${PX.bk||"The next man"} has had his snaps.`});
      st.stage="hurt"; st.pend={q:q,dp}; st.startHold=start; return {ask:dp,mine,theirs,q,side} }
    /* 60.995: their first possession after the half: they change how they attack you, and say so (61_attack.js) */
    if(F&&!st.stage&&othUser&&!isUser&&F.half===2&&!st.atkAsk&&!fbeEnd(F)&&fbaOn(ctx,humans)){ st.atkAsk=1; const T=st.drives.filter(d=>d.home===home&&d.start!=null&&d.kind!=="END"), sh=ctx.sh&&ctx.sh[oth]&&ctx.sh[side]?{d:ctx.sh[oth].d,o:ctx.sh[side].o}:null;
      const C=fbaDeal({seed:ctx.seed,side,L:mine-theirs,S:{n:T.length,sc:T.filter(d=>d.pts>0).length},sh}); if(C){ st.atk=C; C.me=oth;
        if(F.all&&fbeSide(st,false))C.own=1; else { const dp=fbaCard(C); st.stage="atk"; st.pend={q:q,dp:dp}; st.startHold=start; return {ask:dp,mine:theirs,theirs:mine,q:q,side:oth} } } }

    // ---- a decided game, your ball: rest the starters? (Muse: a 24-point fourth-quarter lead asked nothing) ----
    // round 136 (Ian): it says the time left, not the possessions left
    // ...and from the third quarter in a rout (Muse, round 39: a 61-17 win asked nothing after the second quarter)
    const RL=mine-theirs, restNow=(q>=4&&RL>=14&&RL<=24)||(q>=3&&RL>=21&&RL<=40);
    if(isUser&&!st.stage&&restNow&&!(home?st.usedH:st.usedA).rest){
      (home?st.usedH:st.usedA).rest=true; st.stage="rest"; st.pend={q:q}; st.startHold=start;
      return {ask:{k:"rest",h:`Up ${mine-theirs} in the ${q>=4?"fourth":"third"} quarter`,
        b:`Rest your starters? The backups run the clock out: a lead this size usually holds, though not always, and nobody gets hurt on the sideline. ${(c=>c?c+" left in the "+(q>=4?"game":"third quarter")+".":"")(st._clk=st.sec!=null?(F?fbClockOf(q,st.sec):fbSecSay(st.sec)):fbClock(q,i,st.total))}`,
        opts:[["rest","Rest the starters"],["keep","Keep them in until it's safe"],["normal","Leave it to your assistant"]],sec:st.sec,clk:fbClockV()?st._clk:null},mine:mine,theirs:theirs,q:q,side:side} }

    // ---- strategic call before the snap ----
    if(isUser&&calls()<MAX_CALLS&&!st.stage&&!fbeCovers(st,home)){
      const ctx={q:q,idx:i,total:st.total,startYd:start,used:used,rng:rng,
                     sec:fbClockAt(st,i), toH:st.toH, toA:st.toA, cHome:home,   /* round 156: the finish's real clock */
                 mine:mine,theirs:theirs};
      const dp=decisionPoint(ctx,true);
      if(dp&&ctx.sec!=null&&dp.sec==null)dp.sec=ctx.sec;
      if(dp){
        used[dp.k]=true; called();
        st.stage="strategy"; st.pend={q:q,start:start,k:dp.k};
        // round 80 (engine 8): the drive starts where it stood when the call came (it drew its start again on resuming,
        // so a pick's return in the clip and the drive after a call could disagree)
        if(ENGINE_V>=8)st.startHold=start;
        return {ask:dp,mine:mine,theirs:theirs,q:q,side:side};
      }
    }

    const aggr=isUser?(home?st.aggrH:st.aggrA)
                     :situational(home?st.aggrH:st.aggrA,i,st.total,mine,theirs);
    let dm=!isUser?st.dmode:readMod(side); if(!isUser)st.dmode=null;
    // their drive against your rested starters: the backups give up more (the price of resting them)
    if(!isUser&&st.rest&&st.rest[home?"away":"home"]){ const D0=typeof dm==="string"?DEF_MODE[dm]:dm, R0=FB_REST_DEF;
      dm={td:(D0?D0.td:0)+R0.td, fg:(D0?D0.fg:0)+R0.fg, to:(D0?D0.to:0)+R0.to} }   // your defense, this drive only; your offense's answer, until you change it
    if(!isUser&&st.atk)dm=fbaMod(st,side,dm);
    if(F&&fbfWin(F)){ st.t0=F.sec; if(isUser)tellDrive(side); const u=home?st.aggrH:st.aggrA;
      const D=fbfDrill(rng,F,home,start,mine-theirs,offE,defE,fbfPlan(aggr,home?st.baseH:st.baseA),dm,smOf(home),{push:isUser&&(u==="force"||u==="chase"),sit:isUser&&u==="sit"});
      return drill(D,home,q,start,aggr) }
    const res=rollDrive(rng,offE,defE,start,aggr,dm,smOf(home));
    if(isUser)tellDrive(side);
    if(dm&&!isUser&&(typeof dm==="string"||ENGINE_V<60.995))res.note=(res.note?res.note+"; ":"")+(dm==="prevent"?"against your prevent defense":"against your pressure");
    if(st.onsideMiss){ st.onsideMiss=false; res.note=(res.note?res.note+"; ":"")+"after recovering the onside kick" }

    /* 60.8: the officials' call on it, which you may challenge (54_challenge.js) */
    if(fbChOn()){ const R=fbcRoll(rng,F,start,res); if(R){ const sd=fbcSide(R,home), can=fbcCan(st,sd)&&(R.k!=="fum"||fbcCollege());
      if(can&&humans[sd]){ st.stage="review"; st.pend={q:q,start:start,res:res,aggr:aggr,R:R}; const y=sd===side; return {ask:fbcAsk(st,home,R),mine:y?mine:theirs,theirs:y?theirs:mine,q:q,side:sd} }
      return endDrive(fbcAuto(st,home,res,R,fbcOn(aggr)),aggr,start) } }
    return endDrive(res,aggr,start);
  };
  st.reply=function(v){ st.answer=v; };
  /* 60.5: every question carries the clock it is asked at. One asked part of the way through a possession is asked when that much of it has gone */
  if(st.F){ const nx=st.next; st.next=function(){ const r=nx(); if(r&&r.done)fbeSum(st); if(r&&r.ask&&r.ask.sec==null&&st.F.half<3){ const F=st.F, P=st.pend, R=P&&P.res; if(R&&st.stage==="review"){ st.part=fbfPart(F,"PUNT",P.R.at-P.start,rng); st.partR=1 } else if(R&&!R.tp&&(st.stage==="fourth"||st.stage==="two")&&(st.part==null||st.partR)){ const p0=st.partR?st.part+30:0; st.partR=0; st.part=Math.min(F.sec-61,Math.max(p0,fbfPart(F,R.kind,R.kind==="TD"?100-P.start:R.stall!=null?R.stall-P.start:20,rng))) } const l=fbfLeft(F)-(st.part||0); r.ask.sec=l; r.q=fbfEndQ(l-1) } return r } }
  if(PX){ const nx=st.next; st.next=function(){ const r=nx(); if(r&&r.drive)pxSeg(r.drive); return r } }
  return st;
}

/* ============ engine 55 (round 156): pro football's finish on a real clock ============
   Instinct: "Pro football's last two minutes as a real decision: clock and timeouts, not possessions left."
   The trap this file already records is that "About 6 minutes" used to be a GUESS laid over possessions, which a
   tester caught, so the fix was to speak in exact possessions. Converting possessions back into minutes for the
   card would be that same guess again. So the clock here is REAL: once the finish opens, the window carries
   seconds, every drive in it spends its own duration, and how many possessions still fit EMERGES from the time
   rather than being counted out in advance.
   Anchored, not invented: a pro side holds the ball about 30 minutes a game over DRIVES_PER_TEAM drives, which is
   150 seconds a possession, and that is this file's own pace (12 a team, 24 a game, 3600 seconds). The split
   BETWEEN kinds is modelled, not measured: a scoring drive runs longer than a three-and-out, and the averages are
   set so the mean still lands on 150 and a 60-minute game still holds.
   Body of the game untouched: before the window nothing is timed and nothing is drawn, so any drift is capped to
   the finish. Pro only (college shares this file and has its own clock rules) and gated on ENGINE_V>=55, so a
   season already in progress plays out exactly as it would have. */
const FB55_V=55, FB55_SEC=150, FB55_TO=3, FB55_WIN=4
const FB55_EXTRA=1;    /* the finish may run this many possessions past the old count, if the clock still has time in it */
const FB55_ASK=170;    /* Instinct asked for the LAST TWO MINUTES, so that is when the timeout is asked about, even
                          though the clock itself runs from the start of the finish. Measured without this: the card
                          came up at 7:16, which is late but is not the two-minute drill. */
const FB55_TOSEC=38;   /* a timeout stops the clock: about what stopping it saves between plays late on */
const FB55_MINPOSS=90; /* and only if there is time for a possession at all: eight seconds on the clock is not a drive.
                          Measured without this: the leftover from four drives (600 seconds seeded, mean 148 spent) is a
                          few seconds, which granted a whole fifth possession in almost every game and put scoring a
                          point high (45.7 a game against 54's 44.7). Nor is twenty enough: the spread on four drives
                          leaves that much about half the time, and 45.8 said so. Ninety is both the closest to the
                          baseline and the honest number, since a possession that has to produce a score takes about
                          that long. Measured over 1024 games against 54's 44.7 points, 43.0% one-score, 0.3% overtime:
                          at 20, 45.8 / 42.8 / 0.4; at 60, 44.9 / 43.0 / 0.6; at 90, 44.8 / 42.8 / 0.2. */   /* the window: the last four possessions, the same point onsideCall already treats as late */
const FB55_DUR={TD:172,FG:158,PUNT:138,DOWNS:124,TO:96};
/* round 156: inside the finish the game ENDS ON THE CLOCK, not on the possession count. Without this the window
   could only ever end a finish EARLY, never extend one, and that asymmetry cost real points: measured over 1024
   games, engine 55 came in at 44.4 points a game against 54's 44.7, one-score finishes 41.8% against 43.0%, and
   overtime 0.0% against 0.3%. A finish whose drives ran quick now fits another possession, which is what gives
   those back. Capped, so a pathological run cannot go on for ever. */
/* round 156: the clock a card should quote. The window seeds itself inside the drive (push, on the live path),
   which runs AFTER the decision, so the first card of the finish saw no clock and fell back to counting
   possessions: "Tied late ... Possessions left: 2 for you, 2 for them", caught by test/fb-clock.js. This returns
   the value the window is about to take, the same arithmetic the window itself uses, so the card and the game
   cannot disagree. */
function fbClockAt(st,i){ if(st&&st.F)return st.sec;
  if(!fbClockV()||!st)return undefined;
  if(st.sec!==undefined)return st.sec;
  const lf=st.total-i;
  return (lf<=FB55_WIN&&lf>0)?lf*FB55_SEC:undefined;
}
function fbClockMore(st,i){ return fbClockV()&&st&&st.sec!==undefined&&st.sec>=FB55_MINPOSS&&i<st.total+FB55_EXTRA }
function fbClockV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FB55_V&&typeof LEAGUE!=="undefined"&&LEAGUE&&LEAGUE.id==="nfl" }
function fbClockNext(){ return typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=FB55_V }
/* a drive's own duration. Deterministic from the game's rng, so a replay spends the same seconds. */
function fbDriveSecs(kind,rng){
  const b=(FB55_DUR[kind]!=null)?FB55_DUR[kind]:FB55_SEC;
  return Math.max(18, Math.round(b+(rng?rng.range(-34,34):0))) }
/* round 156, the one ledger (Instinct #2, Muse #1: "one event record feeds all three surfaces"). Until now every
   drive line on the rewatch took its clock from `fbClock(q,idx,total)`, which INTERPOLATES: 3600*(total-idx)/total
   with a ((idx*37)%40) jitter on top. That is the same shape as the "About 6 minutes" guess a tester already caught,
   laid over possessions. So the game now RECORDS how long each drive took, and the screen reads that record.
   The finish's drives keep the exact seconds they really spent, so the decision and the display cannot disagree;
   the earlier drives are scaled to fill what is left of the hour. Durations do not feed any outcome outside the
   finish's own window, so this moves no result: proved by the forced-54 goldens and the engine-55 point totals. */
function fbClockLedger(st,rng){
  if(!fbClockV()||!st||!st.drives||!st.drives.length)return;
  const ds=st.drives, GAME=3600;
  /* Its OWN rng, seeded from this game's own record. Drawing from the game's rng here moved NINE golden fields at
     engine 55, `games`, `rec`, `history` and `champion` among them: the pass consumed from the shared stream and
     every game after it in the season came out different. Measured, not reasoned: the forced-54 fingerprints were
     identical throughout, which is what hid it. A clock written after the fact must not touch the stream that
     decided the game. */
  const lrng=new RNG(1+(((st.h|0)*73856093)^(((st.a|0)*19349663)>>>0)^((ds.length*83492791)>>>0)));
  let spent=0, loose=[];
  ds.forEach(d=>{ if(d.secs!=null)spent+=d.secs; else loose.push(d) });
  if(loose.length){
    const raw=loose.map(d=>fbDriveSecs(d.kind,lrng));
    const want=Math.max(loose.length*24, GAME-spent), sum=raw.reduce((t,v)=>t+v,0)||1;
    const k=want/sum;
    loose.forEach((d,i)=>{ d.secs=Math.max(24,Math.round(raw[i]*k)) });
  }
  let el=0;
  ds.forEach(d=>{ el+=d.secs; d.left=Math.max(0,GAME-el); d.clocked=true;
    /* and the QUARTER comes off the clock, not off an even split of the drive list. Measured before this: 18 of 142
       rows carried a time that did not belong to the quarter the row claimed, and 23 sat pinned at 0:00 or 15:00
       because fbClockOf clamps to 0..900 and the clamp hid the disagreement. A drive that ENDS exactly on a
       boundary belongs to the quarter it was played in, hence the -1. Overtime keeps its own numbering. */
    if(!(d.q>=5)){ const endQ=Math.min(4,Math.max(1,4-Math.floor(Math.max(0,d.left-1)/900)));
      d.q=endQ; } });
}
function fbSecSay(sec){ const v=Math.max(0,Math.round(sec)); const m=Math.floor(v/60), ss=v%60;
  return m+":"+(ss<10?"0":"")+ss }
function fbTOSay(n){ return n<=0?"no timeouts":n===1?"one timeout":n===2?"two timeouts":"all three timeouts" }

/* how much game is left, in the engine's own clock: possessions. "About 6 minutes" was a guess on top of it
   (Grokbot: late calls without the exact time); the drives left are exact. left counts this one. */
function possLeft(left,mineNext,C){
  /* round 156: inside the finish the game really is carrying seconds, so the card says the time and the timeouts.
     Outside it, and on engine 54 and below, it still says possessions, which is this file's older exact answer. */
  if(C&&C.sec!=null){
    const yours=C.cHome?C.toH:C.toA;
    /* round 156: the timeouts are NOT spoken here. With the card withdrawn nothing spends them, and measured over
       400 games the sentence had exactly one form: 352 cards, 352 of them "all three timeouts". A line that is
       always the same tells the player nothing, so the card says the clock and stops. The timeouts stay on the
       drive record (`drive.toH`/`toA`), which is what test/fb-clock.js keys the finish on, so they are there for
       the day a decision spends them again. */
    if(fbFinV()){ const q=fbfEndQ(C.sec-1); return `${fbClockOf(q,C.sec)} left${q<4?" in the "+["first","second","third"][q-1]+" quarter":""}.` }
    return `${fbSecSay(C.sec)} left.`;
  }
  const you=mineNext?Math.ceil(left/2):Math.floor(left/2), them=left-you;
  return `Possessions left: ${you} for you, ${them} for them.`;
}
const ONSIDE_P=(LEAGUE.tuning&&LEAGUE.tuning.onside)||0.12;   // about one in eight recovered, under today's kickoff rules
function onsideCall(diff,left,C){
  // left: possessions to go, theirs next. Kick deep and they get theirs; recover it and theirs is gone.
  const need=-diff<=3?"a field goal":-diff<=8?"a touchdown":"two scores", you=Math.floor(left/2);
  // round 93: with no possession left for you, a deep kick hands them the game (a tester: the advice said "one more stop")
  const ask=you===0?"Kick it deep and you won't see the ball again unless they give it away: the onside kick is the way back."
    :-diff>8&&you<2?"Kick it deep and you get one more possession for the two scores you need: the onside kick buys another."
    :"Kick it deep and make a stop, or try the onside kick?";
  return {k:"onside",h:`Down ${-diff} after your score`,
    b:`You need ${need}. ${ask} About one in eight is recovered; a miss hands them a short field. ${possLeft(left,false,C)}`,
    opts:[["onside","Onside kick"],["normal","Kick it deep, as your assistant would"]],left:left,diff:diff,you:you};
}
/* round 156 (Instinct: the last two minutes as a real decision). Its own card, because the defend card is already
   asking how to defend and a card carries one intent. The trade is the real one: a timeout spent stopping their
   clock now is one you will not have to stop it with later, and the clock you save is the clock your own drive
   needs. It never says which is better. */
function clockCall(diff,C){
  const yours=C&&(C.cHome?C.toH:C.toA), n=(yours==null?FB55_TO:yours);
  const need=diff===0?"You are level.":diff<0?`You are down ${-diff}.`:`You are up ${diff}.`;
  return {k:"clock", h:`${fbSecSay(C&&C.sec)} left, they have the ball`,
    b:`${need} Stopping the clock keeps time for a drive of your own; every timeout you spend here is one you will not have to stop it with later. You have ${fbTOSay(n)}.`,
    opts:[["stop","Use your timeouts"],["run","Let it run, as your assistant would"]], left:null, diff:diff};
}
function defendCall(diff,left,C){
  // round 93: up 7 a touchdown ties it, up 8 it takes a touchdown and two (a tester: "only a touchdown beats a seven-point lead")
  const what=diff===0?"Any score beats you.":diff<=3?"A field goal "+(diff===3?"ties it":"beats you")+".":diff<=6?"Only a touchdown beats you.":diff===7?"Only a touchdown ties it.":"Only a touchdown and a two-point try tie it.";
  return {k:"defend",h:diff===0?"Tied, and they have the ball":`Up ${diff}, and they have the ball`,
    b:`${what} Prevent defense gives up yards and field goals to stop the big play; pressure takes the ball away more often and gives up more touchdowns. ${possLeft(left,false,C)}`,
    opts:[["prevent","Prevent: nothing deep"],["pressure","Bring pressure"],["normal","Play it straight, as your assistant would"]],left:left,diff:diff};
}

/* Is this a moment worth stopping the game for? */
const FB_LATE2=true;
function decisionPoint(state, isUser){
  if (!isUser) return null;
  const q=state.q, idx=state.idx, total=state.total, mine=state.mine,
        theirs=state.theirs, startYd=state.startYd, used=state.used;
  const late = idx >= Math.floor(total * 0.78);
  const veryLate = idx >= total - 7;
  const diff = mine - theirs;
  // roughly how long is left: drives come about evenly through the game (Grokbot: a late call showed the quarter, not the clock)
  // before the fourth it's the quarter's clock: "About 18 minutes left" at "end of the third" read as wrong (Grokbot;
  // it was 3 in the quarter plus the fourth)
  const left = Math.max(1, Math.round(60*(total-idx)/total)), inQ = Math.min(15, Math.max(1, left-(4-Math.min(4,q))*15)),
        _C = (state.sec!=null)?{sec:state.sec,toH:state.toH,toA:state.toA,cHome:state.cHome}:null,
        /* round 156, the one ledger: where the game HAS a clock, every card quotes it. This line counted
           possessions in the fourth quarter even once the finish was running on recorded seconds, which is the
           exact disagreement the ledger exists to end; test/fb-clock.js caught it ("a card still counts
           possessions while the game has a clock"). Outside the finish there is no live clock, so the quarter
           wording stays. */
        clock = _C ? " "+possLeft(total-idx,true,_C)
              : q>=4 ? " "+possLeft(total-idx,true) : ` About ${inQ} minute${inQ===1?"":"s"} left in the ${["first","second","third"][q-1]||"third"} quarter.`;

  // asked on your last possession, when what you need is known: a field
  // goal to win or tie, or nothing less than a touchdown
  const lastBall = idx >= total - 2;
  if (lastBall && diff < 0 && diff >= -8 && !used.chase && !(fbFinV()&&state.sec>200)) {
    return {
      k:"chase",
      h:fbFinV()&&_C?`Down ${-diff}, ${fbSecSay(_C.sec)} to play`:`Down ${-diff}, last possession`,
      b:(-diff<=3 ? `A field goal ${-diff===3?"ties it":"wins it"}. Take what they give you, or go for the touchdown?`
                  : `Only a touchdown will do. Force it downfield, or work it and trust the clock?`)+clock,
      opts:[["push","Open it up"],["normal","Stay patient"]]
    };
  }
  // round 40: one-score finishes with the ball and no call (4 of 7 in pro football): level late is a real choice
  // (13.5 points a call in pro football, 12.5 in college)
  if (FB_LATE2 && veryLate && diff === 0 && !used.tied) {
    return { k:"tied", h:q>=4?"Tied late":"Tied in the third",
      b:`Go for the win, or play it safe and don't hand it to them?`+clock,
      opts:[["push","Go for the win: attack downfield"],["sit","Play it safe: run it, protect the ball"],["normal","Leave it to your assistant"]] };
  }
  // cut (round 40): "hurry-up now?" behind with two or three possessions left moved about 4 points, over half the calls under 3
  if (veryLate && diff > 0 && diff <= 10 && !used.protect) {   // up 12 to 14 the choice moved nothing (test/call-weight.js, Nov 2026)
    return {
      k:"protect",
      h: q>=4?`Up ${diff} late`:`Up ${diff} in the third`,   // it can come in the third (Grokbot: "up 4 late" in Q3)
      b:`Sit on it and shorten the game, or keep the throttle down.`+clock,
      opts:[["sit","Bleed the clock"],["keep","Keep attacking"]]
    };
  }
  // two scores either way at the break, but not three: up 24 at half, "manage it" was asked and
  // changed nothing (Grokbot; Instinct: "comfortable-lead busywork")
  // cut (round 33): asked only at two scores or more, where it never moved anything (0 to 1.3 points a call, 100%
  // either way in every measured case); the close games' half-time is the fourth downs' and the late calls' job
  if (false && q === 3 && idx === Math.floor(total/2) && Math.abs(diff) >= 14 && callMatters(q,diff) && !used.half) {
    return {
      k:"half",
      h: diff < 0 ? `Down ${-diff} at the break` : `Up ${diff} at the break`,
      b: diff < 0 ? `You need something different in the second half.`
                  : `You can put your foot down or start managing this.`,
      opts: diff < 0 ? [["push","Take more risks"],["normal","Stick with it"]]
                     : [["sit","Manage it"],["normal","Keep going"]]
    };
  }
  return null;
}


