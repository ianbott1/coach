/* ============ the game engine: soccer ============ */
/* Ninety minutes as eighteen five-minute spells. In each, each side scores at a
   rate shaped by its edge (Poisson), by how both sides are playing, and by how
   tired each side's units are. A league game can be drawn; a knockout tie goes
   to thirty minutes of extra time and then penalties.

   Every side plays an approach: a high press, a low block, overloading the
   flanks, or going direct. It shows in the numbers (turnovers forced in your
   half, possession, crosses, long balls) and in the commentary. The right
   counter blunts it; the wrong one costs a little. Sides change approach at
   half-time now and then. Legs go: defence, midfield and attack tire at
   different rates (a press runs the front players, a block the back four), a
   tired unit creates or stops less, and a substitution freshens one. Bookings
   pile up; a centre-back on a yellow can see a second.

   Your calls: the read (25', and again at 55'), at half-time when you're
   ahead or behind, your changes (60', or wait to 70'), and the last twenty
   minutes when it's within a goal. Every call's last option is "carry on": what a skipped game does. */
const SEGS = 18;
const DRIVES_PER_TEAM = 9;                     // the live clock's pace: 18 spells a game
const SC_BASE = {
  goals:1.31,        // goals per side per game, even teams, before home advantage (calibrated)
  edge:0.0021,       // per Elo of edge: log of the scoring-rate ratio
  chase:0.22,        // last half hour: the side behind scores this much more...
  exposed:0.20,      // ...and concedes this much more on the break
  etGoals:0.30,      // extra time's share of a normal game's goals (tired legs)
  penEdge:0.12,      // how much edge counts in a shoot-out
  counter:{own:1.20, opp:0.72},   // reading them right: you create more, they create less (round 43: 1.12/0.82)
  misread:0.89,      // the wrong counter: your own chances, fewer (0.95)
  fit:[0.65,1.45],   // how hard each unit finds the day: a per-game spread on the drain
  drain:0.021,       // energy lost per spell, before approach and unit
  tiredOwn:0.55,     // chances made at zero energy, relative to fresh: 1 - this
  tiredOpp:0.55,     // chances allowed at zero energy: 1 + this
  yellow:0.034,      // bookings per side per spell
  red:{own:0.70, opp:1.32},  // down to ten
  flank:{right:1.17, wrong:0.93}, // overloading their weak flank, or the wrong one
  cueTrue:0.6,       // commentary that describes how a side really plays (else a random approach)
  flankTell:2.0,     // attacks that get through down the weak flank, against the other
  favW:7,            // a club's usual approach: this many times as likely as any other (was 4: the report's top
                     // approach was the one played 49% of the time; Instinct: about two-thirds. Nov 2026)
  scouted:6,         // games in a scouting report
  misprep:{own:0.88, opp:1.08},   // round 43 (0.93/1.05)  // set up from kick-off for the wrong thing: out of shape until you change it
  prepped:{own:1.05, opp:0.95}   // ...and for the right thing: drilled all week, sharper than a change made mid-game
};
const SC = Object.assign({}, SC_BASE, (typeof LEAGUE!=="undefined"&&LEAGUE.tuning&&LEAGUE.tuning.sc)||{}, (typeof SC_TRY!=="undefined"?SC_TRY:{}));
/* ============ engine 12 (round 89): the attributes play ============
   The team's shape on the pitch (scShapeOf, through gameCtx sh): each man's lean (an attribute against his own rating)
   weighed by his position's weight for it and his minutes (a position's share; the man behind him the rest). A man's
   leans weigh to nothing and each term is worth the same per point (SC12.c, measured: scratch r89), so a lean changes
   how a team plays, not what it is worth. Passing and Pace: chances made. Tackling and Positioning: chances allowed.
   Heading: half at each end (set pieces). Finishing: goals from the chances made (not more shots); Handling, the
   keeper's: goals from the chances allowed. Stamina: how fast the legs go, and the last half hour's chances. Plans realise some more than others
   (SC12.pw): taking the game to them is a passing game, sitting deep a game of pace on the break and of shape. */
const SC12_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
const SC12=Object.assign({a:+(SC12_ENV("SC12_A")||2.5), g:+(SC12_ENV("SC12_G")||1.025),   // g: the league's goals, recentred (the computer's clubs sitting deep cost 2.5%: 2.66 a game against 2.73 on engine 11, r89 level.js)

  c:Object.assign({fin:0.0476,pas:0.0478,pac:0.0478,tck:0.0513,pos:0.0513,hedO:0.0249,hedD:0.0249,han:0.0512,sta:0.0972,staL:0.0405},   // measured: a point of any is worth SC12.a rating points of result (league points; equal goal margin first, r89 marg-sc.js, then by value, fitv.js, 100,000 games)
    SC12_ENV("SC12_C")?JSON.parse(SC12_ENV("SC12_C")):{}),
  pw:Object.assign({safe:{pas:1.4,pac:0.7,tck:1.15}, aggressive:{pac:2.0,pas:0.7,pos:1.75}},
    SC12_ENV("SC12_PW")?JSON.parse(SC12_ENV("SC12_PW")):{})});
const SC_SHK=["fin","pas","pac","tck","hed","sta","pos","han"];
function scV12(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=12 }
/* engine 43: the 24 fold into the eight team terms (each term's worth per point as measured on engine 12), so a point of
   any attribute is worth what a point of its term is, and the plan tables (SC12_FIT) hold: making chances (Passing:
   passing, vision, first touch, crossing, set pieces, the keeper's distribution; Pace: pace, dribbling, part of
   strength), stopping them (Tackling: tackling, marking, work rate, part of strength; Positioning: positioning,
   anticipation), Heading, Finishing (finishing, long shots, composure), the keeper's Handling (handling, reflexes,
   one-on-ones, command, his composure), Stamina. The chains' contests then decide who, inside those totals. */
const SC43_FOLD={pas:"pas",vis:"pas",fto:"pas",crs:"pas",set:"pas",dis:"pas",pac:"pac",dri:"pac",str:["pac",0.4,"tck",0.6],tck:"tck",mrk:"tck",wrk:"tck",
  pos:"pos",ant:"pos",hed:"hed",fin:"fin",lsh:"fin",cmp:"fin",han:"han",ref:"han",ooo:"han",cmd:"han",sta:"sta"};
/* engine 44 (round 136): a keeper's twenty. They fold into his engine-43 terms with the same totals (shot-stopping into
   Handling .78, positioning and anticipation into Positioning .14, kicking, throwing and footwork into Passing .08), and
   lean the shot he faces by its kind with the same weight in each as 43's keys had (box .33: reflexes, one-on-ones,
   rushing out, part of agility, bravery, concentration, diving, decisions; distance .28: handling, diving, part of
   agility, reflexes, concentration, composure; a header off a cross .27: command, aerial reach, punching, communication,
   strength, part of bravery, decisions, reflexes; and positioning and anticipation on every shot .14), and his restarts
   (a goal kick mostly his kicking, his own ball mostly his throwing; the two mixed as restarts come, 9 to 16, are 43's
   Distribution). */
const SC44_GK={fold:{ref:"han",han:"han",div:"han",ooo:"han",cmd:"han",air:"han",agi:"han",cnc:"han",pun:"han",rsh:"han",bra:"han",cmp:"han",com:"han",dec:"han",str:"han",
    pos:"pos",ant:"pos",kck:"pas",thr:"pas",fwk:"pas"},
  box:{ref:1,ooo:1,rsh:1,agi:0.5,bra:0.5,cnc:0.5,div:0.3,dec:0.5}, dist:{han:1,div:1,agi:0.5,ref:0.3,cnc:0.5,cmp:0.5},
  head:{cmd:1,air:1,pun:1,com:1,str:1,bra:0.5,dec:0.5,ref:0.5}, gpos:{pos:1,ant:1}, dsg:{kck:1.25,fwk:1,thr:0.5}, dsk:{kck:0.75,thr:1.5,fwk:1}};
// a keeper's score against a shot of kind ty (box, dist, head) from his weighted leans G: engine 43's keys, or 44's twenty
function sc44Keep(G,ty){ const F=SC43F; if(!G)return 0;
  if(!G.k44)return F.gpos*(G.pos||0)+(ty==="box"?F.ref*(G.ref||0)+0.5*F.ooo*(G.ooo||0):ty==="dist"?F.han*(G.han||0)+0.3*F.ref*(G.ref||0):F.cmd*(G.cmd||0)+0.5*F.ref*(G.ref||0));
  const K=SC44_GK[ty]; let z=0; for(const k in K)z+=K[k]*(F[k]||1)*(G[k]||0); for(const k in SC44_GK.gpos)z+=F.gpos*(G[k]||0); return z }
function scShapeOf(R,H){ const T={}; SC_SHK.forEach(k=>T[k]=0); if(!R||typeof attrOf!=="function")return T; const F43=typeof scV43==="function"&&scV43();
  const add=(p,m)=>{ if(!p||!(m>0))return; const A=attrOf(p); if(!A)return; const g=attrGrp(p), W=ATTRS.w[g]||{};
    if(F43){ const G44=g==="GK"&&typeof scV44==="function"&&scV44(); for(const k in W){ if(A[k]==null||!W[k])continue; let to=G44?SC44_GK.fold[k]:SC43_FOLD[k]; if(g==="GK"&&k==="cmp")to="han"; if(!to)continue; const v=m*W[k]*(A[k]-p.r); if(Array.isArray(to)){ T[to[0]]+=v*to[1]; T[to[2]]+=v*to[3] } else T[to]+=v } return }
    SC_SHK.forEach(k=>{ if(A[k]!=null&&W[k])T[k]+=m*W[k]*(A[k]-p.r) }) };
  POS.forEach((P,i)=>{ const hs=H&&H.has(i), hb=H&&H.has(BK(i));
    const w=posW(P); if(hs)add(hb?null:R[BK(i)],w); else { add(R[i],w*(1-P.bench)); if(!hb)add(R[BK(i)],w*P.bench) } });
  SC_SHK.forEach(k=>T[k]=Math.round(T[k]*1000)/1000); return T }
function scShapeT(t){ try{ const H=SEA.talent?new Set(SEA.talent.active(t).map(x=>x.idx)):null; return scShapeOf(SEA.roster[t],H) }catch(e){ return scShapeOf(null) } }
/* the plan's fit (round 89): taking the game to them is a passing game, sitting deep a game of pace on the break and of
   shape (SC12.pw). Measured (scratch r89 fit-sc.js, 150,000 games a cell): per point of lean, in rating points per
   point of SC12.a, on top of balanced; SC12_FIT on a person's path (the plan also picks a person's approach), SC12_FITC
   on the computer's */
const SC12_FIT={safe:{fin:0.046,pas:0.306,pac:-0.154,tck:0.170,hed:0.048,sta:0.04,pos:0.061,han:0.063}, aggressive:{fin:-0.217,pas:-0.336,pac:0.183,tck:-0.274,hed:-0.236,sta:-0.02,pos:0.047,han:-0.277}};
const SC12_FITC={safe:{fin:0.025,pas:0.286,pac:-0.169,tck:0.134,hed:0.031,sta:0.04,pos:0.034,han:0.030}, aggressive:{fin:-0.156,pas:-0.278,pac:0.274,tck:-0.169,hed:-0.162,sta:-0.02,pos:0.170,han:-0.171}};
/* a plan's own worth at a gap, no lean, in league points: Elo on the balanced curve [at even, per Elo of gap] (pv.js,
   60,000 games a point). Sitting deep costs about 25 at even (draws: a point, not three) and pays only an underdog */
const SC12_SHIFT={safe:[7.3,0.026], aggressive:[-25.1,-0.163]};
function scFitOf(F,T){ if(!F)return 0; let v=0; SC_SHK.forEach(k=>v+=(F[k]||0)*T[k]); return R_SLOPE*SC12.a*v }
/* round 94 (engine 17): one spread of fit (11-17 Elo across the pyramid: scratch r94 fitsd.js) to 8 points on soccer's
   W/D/L model (123 Elo: soccer's draws flatten win chance), held to 15 points (226); played through the plan's channel: taking the game to them makes more
   chances, sitting deep makes more on the break */
const SC24_PLAY=+((typeof process!=="undefined"&&process.env&&process.env.SC24_PLAY)||1.18);   // round 110: see ampE
const SC17_ENV=k=>SC12_ENV(k)&&+SC12_ENV(k);
const SC17={m:SC17_ENV("SC17_M")||8.8, cap:SC17_ENV("SC17_CAP")||226, gs:SC17_ENV("SC17_GS")||1.2, ga:SC17_ENV("SC17_GA")||1.2, g:SC17_ENV("SC17_G")||0.95};   // g: the league's goals held (2.81 a game on 17 before, 2.66 on 16)   // g: the league's chances back to 2.7 goals (more clubs sit deep on 17)
function sportPlanFit(t,pl){ return scV12()?planAmp(scFitOf(SC12_FIT[pl],scShapeT(t)),SC17):0 }
function sportPlanFitC(t,pl){ return scV12()?planAmp(scFitOf(SC12_FITC[pl],scShapeT(t)),SC17):0 }
function sportPlanCap(){ return SC17.cap }   // round 109: planVs holds a person's plan to the same cap
function sportPlanShift(pl,gap){ return planShiftAt(SC12_SHIFT[pl],gap) }
/* the same on a person's path (the plan also sets your approach: a press, a low block), measured (r89 pvh.js, 60,000
   games a point): Ian (round 89) chose to put it in the chance before a game */
const SC12_SHIFTH={safe:[-11.7,0.0614], aggressive:[-19.9,-0.241]};
function sportPlanShiftH(pl,gap){ return scV12()?planShiftAt(SC12_SHIFTH[pl],gap):0 }
function sportShape(t){ return scV12()?scShapeT(t):null }
const PLAN_LEAN={safe:"passers",aggressive:"pace and shape"};   // round 94: the reason line
function sportPlanFitLine(t,pl){ return scV12()?planFitWords(t,pl,{safe:"passers",aggressive:"pace and shape"}):"" }

/* gameplans and in-game modes: how many chances a side creates, and allows */
const LATE_SEG=(typeof process!=="undefined"&&process.env&&+process.env.SC_LSEG)||13;   // the late call at 65' (round 33: 8.7 points a call, 4% close either way; at 70' 5.9, 29%; at 60' 7.2, but it halved the reading edge over Pearl, 1.2 -> 0.5)
const LATE_K=(()=>{ const e=k=>{ const v=typeof process!=="undefined"&&process.env&&process.env[k]; return typeof v==="string"&&v?v.split(",").map(Number):null };
  return {push:e("SC_LPUSH")||[1.9,1.6], sit:e("SC_LSIT")||[0.38,0.62], win:e("SC_LWIN")||[1.55,1.35], point:e("SC_LPOINT")||[0.6,0.58]} })();
const SC18_ENV=k=>{ const v=typeof process!=="undefined"&&process.env&&process.env[k]; return typeof v==="string"&&v?+v:null };
function scV18(){ return (typeof ENGINE_V!=="undefined"&&ENGINE_V>=18)||SC18_ENV("SC18")===1 }
const SC18={a0:SC18_ENV("SC18_A0")??1.8, a1:SC18_ENV("SC18_A1")??2.0, ao:SC18_ENV("SC18_AO")??1.6, ao1:SC18_ENV("SC18_AO1")??0.8, k0:SC18_ENV("SC18_K0")??1.25, k1:SC18_ENV("SC18_K1")??0.5, ko:SC18_ENV("SC18_KO")??0.75, ko1:SC18_ENV("SC18_KO1")??0.7, kd:SC18_ENV("SC18_KD")??1.35, noise:SC18_ENV("SC18_N")??8};
const SC_SUBS=2;   // round 108: the changes a side makes (your assistant's two at 60' and 70', or yours, when you like)
/* engine 26 (review round 2): the matchday, as a Premier League manager has it. Every game, the computer's too:
   - The team sheet (ctx.xi, from 55_squad's scSheet): who starts in each unit, the first choice or the man behind him,
     and the formation. Each stretch a side plays the strength of the men on the pitch, by the formation's weights
     (FORMATIONS: the engine-23 shares moved a little toward the units the shape leans on), against what its rating
     already counts (teamRating: the first choice for most of the game, the man behind him for the bench share). So a
     rested star costs his gap for as long as he sits, a formation that leans on your best units is worth a little, and
     a change brings on a better or a worse man as well as fresh legs.
   - Five changes in three windows, half-time free, one more (and a window) in extra time: IFAB Law 3
     (theifab.com/laws/latest/the-players). The computer makes its changes at 60', 70' and 80', the most tired line
     first, and keeps a much better man on unless his legs have gone: about four a match (Premier League 2023-24: about
     four a team a match, all five in 42.5% of matches, the first at about the hour: kwestthoughts.substack.com/p/
     data-dump-2023-24-substitution-trends, theanalyst.com/articles/assessing-each-premier-league-teams-substitutions-
     2023-24). A change freshens its share of its line's legs (SC26.sh).
   - Condition from the last games (55_squad scCond): a man who played three days ago starts with less in his legs
     (SC26.cnK). Small on purpose: an extra day of rest matters only at three days or fewer (Scoppa 2015, IZA dp7519),
     and clubs playing midweek in Europe keep their league form (CIES for UEFA: 1.74 points a game within five days of
     a European match, 1.74 without), because they rotate. */
const SC26_V=26;
/* engine 35 (round 122): who makes your changes. The assistant's are the computer's own rule (the most tired line, unless
   the man behind is much worse) */
const SC_CM={asst:{l:"Assistant, and me on top",d:"Your assistant makes his changes when they're due; any you make are extra."},
  until:{l:"Assistant until I make one",d:"Once you make a change, the bench is yours for the rest of the game."},
  me:{l:"Only me",d:"Your assistant makes no changes. Every change is yours."}};
/* engine 30 (round 117): with every unit's bench open the computer's planned four always went in, and the fifth on
   tired legs made 75% of matches end with all five used by one side or both (real 42.5%). At 80' a side ahead keeps its
   men on unless their legs are going; level or a goal down it makes one (two on tired legs); two down, two */
const SC30_LEGS80=+((typeof process!=="undefined"&&process.env&&process.env.SC30_LEGS80)||0.6);
function scV26(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=SC26_V }
const SC26_ENV=k=>{ const v=typeof process!=="undefined"&&process.env&&process.env[k]; return typeof v==="string"&&v?+v:null };
const SC26={subs:5, windows:3, ht:9,
  sh:[0.6,0.5,0.5,0.6,0.5,0.5],    // a change's share of its line's legs: GK, CB, FB, CM, W, ST
  grp:[0,0,0,1,2,2],               // the engine's legs (defence, midfield, attack) each unit's men run in
  cnK:SC26_ENV("SC26_CNK")??0.6,   // condition at kick-off to legs: 1 - cnK x (1 - condition/100)
  keep:SC26_ENV("SC26_KEEP")??20,  // the computer keeps a man this much better on unless his line's legs are gone
  auto:{12:2,14:1,16:1},           // the computer's changes at 60', 70', 80' (one more at 80' when behind or tired)
  topG:SC26_ENV("SC26_TOPG")??1.08,   // the top flight's goals against the pyramid's (ctx.xi.gf: 55_squad scGoalF)
  awayW:SC26_ENV("SC26_AWAYW")??1};    // the top flight's stronger away side goes for the win when level late
/* formations: each unit's weight moved from the engine-23 shares (GK, CB, FB, CM, W, ST); every row sums to zero, so a
   squad equally good everywhere plays every shape alike. lean: the units the shape asks most of, for the team sheet.
   pop: the computer's (and your assistant's) leaning to the shapes clubs play now, in the same units as the fit (no
   effect on a game): the Premier League's 2024-25 shapes were 4-2-3-1 in about 54% of teams' games, a back three 15%,
   4-3-3 15%, 4-1-4-1 4% and 4-4-2 3% (https://www.premierleague.com/news/4323030); with these the clubs' picks come out
   about 61%, 14%, 16%, 8% and 2% (scratch fmpop.js, 984 squads) */
const FORMATIONS={
  "4-2-3-1":{d:[0,0,-0.01,0.03,0,-0.02], pop:0, lean:"midfield", l:"Two holding midfielders and a number ten behind one striker"},
  "4-3-3":  {d:[0,-0.01,-0.01,0,0.03,-0.01], pop:-0.2, lean:"wingers", l:"Three in midfield, two wide forwards and a striker"},
  "4-4-2":  {d:[0,-0.01,-0.01,-0.02,0.01,0.03], pop:-0.6, lean:"strikers", l:"Two banks of four and two up front"},
  "3-5-2":  {d:[0,0.02,0.02,0.01,-0.06,0.01], pop:-0.4, lean:"centre-backs and wing-backs", l:"Three centre-backs, wing-backs and a strike pair, no wingers"},
  "4-1-4-1":{d:[0,0.01,0,0.02,0.01,-0.04], pop:-0.2, lean:"midfield and centre-backs", l:"A holding midfielder behind four, one striker"}};
const FM_KEYS=Object.keys(FORMATIONS);
const SC_UNITW=["keeper","centre-back","full-back","midfield","wide","striker"];
const SC_APPL={press:"Press higher",block:"Sit deeper",wing:"Work it wide",direct:"Go direct"};
const fmW=(fm,u)=>posW(POS[u])+(fm&&FORMATIONS[fm]?FORMATIONS[fm].d[u]||0:0);   // no shape: the usual shares
const scLegs0=c=>Math.max(0.3,Math.min(1,1-SC26.cnK*(1-(c==null?100:c)/100)));
/* a side's strength from its men on the pitch, against what its rating counts (Elo, before GAP_SCALE). Q: ctx.xi[side]
   (u: each unit's first choice s and the man behind him b, ratings; av: who's fit, "both", "s", "b" or ""); on: who's
   on in each unit now (0 the first choice, 1 the man behind him) */
function scXiElo(Q,on){ if(!Q||!Q.u)return 0; let v=0;
  Q.u.forEach((q,u)=>{ if(!q.av)return; const P=POS[u], rs=q.av==="b"?q.b:q.s, rb=q.av==="s"?q.s:q.b;
    const usual=q.av!=="both"?(q.av==="b"?q.b:q.s):u===0?q.s:(1-P.bench)*q.s+P.bench*q.b;
    v+=fmW(Q.fm,u)*(on[u]?rb:rs)-posW(P)*usual });
  return R_SLOPE*v }
const AGGR = {
  safe:      {own:1.12, opp:1.08},   // take the game to them: more football, both ways
  balanced:  {own:1.00, opp:1.00},
  aggressive:{own:0.60, opp:0.63},   // sit deep and counter: fewer chances, more luck
  push:      {own:1.55, opp:1.45},   // all-out attack (was 1.35/1.30; sit 0.62/0.84; win 1.18/1.15: the late call moved 1.6 points. Nov 2026)
  sit:       {own:0.50, opp:0.80},   // park the bus
  win:       {own:1.35, opp:1.25},   // level late: go for the win
  point:     {own:0.75, opp:0.78},   // level late: take the point
  urgent:    {own:1.00, opp:1.00},
  // your late call (20 minutes left): sharper than the computer's own late modes, so the choice is a real one
  // against your assistant, who plays as the computer does. The computer's games never use these, so the league's
  // scoring and draws don't move (round 33: the late call was close either way in 35% of competitive games)
  upush:     {own:LATE_K.push[0], opp:LATE_K.push[1]},
  usit:      {own:LATE_K.sit[0],  opp:LATE_K.sit[1]},
  uwin:      {own:LATE_K.win[0],  opp:LATE_K.win[1]},
  upoint:    {own:LATE_K.point[0],opp:LATE_K.point[1]},
  upress:    {own:1, opp:1},          // round 95: both from their legs (rateOf)
  uprobe:    {own:1, opp:1}
};
/* approaches: what a side does with and without the ball. own and opp scale
   its chances and the chances it allows; legs is how hard it runs each unit
   (defence, midfield, attack); the counter that beats it. */
const APPROACH = {
  press: {l:"a high press",           own:1.06, opp:1.05, legs:[0.9,1.35,1.35], counter:"long"},
  block: {l:"a low block",            own:0.86, opp:0.84, legs:[1.35,1.0,0.8],  counter:"wide"},
  wing:  {l:"overloading the flanks", own:1.05, opp:1.01, legs:[1.0,1.0,1.15],  counter:"double"},
  direct:{l:"going direct",           own:1.00, opp:1.02, legs:[1.0,0.85,1.1],  counter:"second"}
};
/* the same four inside a sentence: "they came out pressing high", "built to press high" */
const APP_ING={press:"pressing high",block:"sitting in a low block",wing:"overloading the flanks",direct:"going direct"}, APP_TO={press:"press high",block:"sit in a low block",wing:"overload the flanks",direct:"go direct"};
const APPROACH_KEYS=["press","block","wing","direct"];
const COUNTERS = {
  long:  {beats:"press",  l:"Go long over the press", d:"Skip midfield and turn their high line"},
  wide:  {beats:"block",  l:"Stretch them: width and crosses", d:"Get it wide and in the box, early"},
  double:{beats:"wing",   l:"Double up on the flanks", d:"Full-back and winger together on their wide men"},
  second:{beats:"direct", l:"Drop off and win the second balls", d:"Deeper line, midfield on the knock-downs"}
};
/* what each approach puts in the numbers, per spell: [turnovers forced in the
   other half, crosses, long balls, possession swing (points)] */
const TELL = {
  press: [2.0,0.5,0.6,  5],
  block: [0.3,0.4,0.5,-16],
  wing:  [0.5,1.8,0.6,  2],
  direct:[0.5,0.6,2.3, -6]
};
const TELL_BASE=[0.7,0.6,0.7,0];
const UNIT=["defence","midfield","attack"];

function poisson(rng,lam){ const L=Math.exp(-lam); let k=0,p=1; do{k++;p*=rng.r()}while(p>L&&k<12); return k-1 }
function halfCall(lead){
  return lead<0
    ? {k:"half",h:`Down ${-lead} at half-time`,q:"Forty-five minutes. Chase it now?",
       opts:[["push","Chase it: more bodies forward"],["normal","Be patient"]]}
    : {k:"half",h:`Up ${lead} at half-time`,q:"Forty-five minutes. Sit on it?",
       opts:[["sit","Sit on it"],["normal","Keep playing our game"]]};
}
function lateLeft(){ return ["","","","","","","","","","","forty","thirty-five","thirty","twenty-five","twenty","fifteen"][LATE_SEG]||String(90-LATE_SEG*5) }
/* ten minutes left, within a goal: the second late call (round 40: nothing was asked after 65' in 29 of 29 close
   matches; Grokbot: an attacking change or parking the bus at 80') */
const SC_FINAL=true;
/* round 95 (engine 18; Grokbot's point 6, Ian: rebuild the 80' call): every answer at 80' had one right answer (down one,
   push 180 of 180; up one, sit 180 of 182; level, go for the win 172 of 201: scratch r95 lc.js). Now the question is how,
   and the answer is in their legs: going at them pays against a back line that's gone (their defence and midfield's
   energy, the stamina model's own), and against fresh legs it opens you up; keeping the ball is the steady option. The
   call shows each side's legs as the staff read them (a little off: SC18.noise). Your answers only: the computer's late
   modes and every other game are as before. */
const scLegsZ=X=>Math.max(-1,Math.min(1,((X.F[0]*0.7+X.F[1]*0.3)-1.05)/0.4));   // how hard the day has been on a back line (the defence's and the midfield's drain this game, SC.fit): +1 gone, -1 fresh
function finalCall18(lead,ko,legs){
  const A=["normal","Leave it to your assistant"], P=["press","Go at them: fresh legs on, press high"], Q=["probe","Keep the ball: make them chase it"];
  if(lead<0)return {k:"final",legs:legs,h:`Down ${-lead}, ten minutes left`,q:"How do you chase it?",opts:[P,Q,A]};
  if(lead>0)return {k:"final",legs:legs,h:`Up ${lead}, ten minutes left`,q:"How do you see it out?",opts:[Q,["sit",ENGINE_V>=34?"Park the bus: sit deep and see it out":"Park the bus: a defender on"],A]};
  if(ko)return {k:"final",ko:true,legs:legs,h:"Level, ten minutes left",q:"Go for it, keep the ball, or keep it tight for extra time?",opts:[P,Q,["point","Keep it tight: extra time if it comes"],A]};
  return {k:"final",legs:legs,h:"Level, ten minutes left",q:"Go for the win, keep the ball, or take the point?",opts:[P,Q,["point","Take the point"],A]};
}
function finalCall(lead,ko){
  const A=["normal","Leave it to your assistant"];
  // round 44, graded in league points: down one, everyone forward was the best answer in 128 of 144 matches; up one,
  // parking the bus in 108 of 122 (scratchpad scfinal.js). A question with one answer: asked only when it beats your
  // assistant's by 3 points on the replays (spread). Level, the answers split (win 138, carry on 55, the point 37 of 230).
  if(lead<0)return {k:"final",spread:true,h:`Down ${-lead}, ten minutes left`,q:"Everyone forward?",
    opts:[["push","Everyone forward: a striker on for a defender"],["keep","Stay patient"],A]};
  if(lead>0)return {k:"final",spread:true,h:`Up ${lead}, ten minutes left`,q:"Close it out?",
    opts:[["sit",ENGINE_V>=34?"Park the bus: sit deep and see it out":"Park the bus: a defender on"],["keep","Keep the ball, keep playing"],A]};
  // round 79: a knockout has no point to take; level goes to extra time (Ian: "take the point" in a cup tie)
  if(ko)return {k:"final",ko:true,h:"Level, ten minutes left",q:"Go for the win, or keep it tight and take it to extra time?",
    opts:[["win","Go for the win: fresh legs up front"],["point","Keep it tight: extra time if it comes"],A]};
  return {k:"final",h:"Level, ten minutes left",q:"Go for the win, or take the point?",
    opts:[["win","Go for the win: fresh legs up front"],["point","Take the point"],A]};
}
function lateCall(lead,ko){
  const A=["normal","Leave it to your assistant"];
  if(lead<0)return {k:"late",h:`Down ${-lead}, ${lateLeft()} minutes left`,q:"Throw everything at it?",
    opts:[["push","All-out attack"],["keep","Keep our shape"],A]};
  if(lead>0)return {k:"late",h:`Up ${lead}, ${lateLeft()} minutes left`,q:"See it out?",
    opts:[["sit","Park the bus"],["keep","Keep going"],A]};
  if(ko)return {k:"late",ko:true,h:`Level, ${lateLeft()} minutes left`,q:"Go for the win, or keep it tight and take it to extra time?",
    opts:[["win","Go for the win"],["point","Keep it tight: extra time if it comes"],A]};
  return {k:"late",h:`Level, ${lateLeft()} minutes left`,q:"Go for the win, or take the point?",
    opts:[["win","Go for the win"],["point","Take the point"],A]};
}
/* the evidence on one side's approach so far: each tell against its baseline */
function readScore(T){
  const n=Math.max(1,T.n), out={};
  APPROACH_KEYS.forEach(k=>{ const t=TELL[k]; let s=0;
    s+=(T.to/n-TELL_BASE[0])*(t[0]-TELL_BASE[0]);
    s+=(T.cr/n-TELL_BASE[1])*(t[1]-TELL_BASE[1]);
    s+=(T.lb/n-TELL_BASE[2])*(t[2]-TELL_BASE[2]);
    s+=(T.pos/n)*(t[3])/60;
    out[k]=s; });
  return out;
}
/* round 107: what the read card marks, from the same counts and the same marks it shows. A pick that answers a marked
   style fits the evidence and is never graded wrong, like the best fit (Grokbot: two marks on the card and a hard cross;
   soccer's card marked crosses and the grade went by going long) */
function readFlags(dp){ const T=dp&&dp.tell; if(!T)return []; const n=Math.max(1,T.n), f=[];
  if(T.to/n>=1.15||T.pos>=56)f.push("press"); if(T.cr/n>=1.05)f.push("wing"); if(T.lb/n>=1.3)f.push("direct"); if(T.pos<=42)f.push("block");
  return f }
function bestRead(T){ const s=readScore(T); return APPROACH_KEYS.reduce((a,k)=>s[k]>s[a]?k:a,APPROACH_KEYS[0]) }
// round 110: mine === false: the setup is his assistant's (Grokbot: "Keep your setup" named one he never picked)
function readCall(stage,T,hint,cur,early,mine){
  // "keep your setup" first when you have one: re-picking it from the list was the only way, and a
  // mis-tap changed it (Instinct). "Leave it to your assistant" hands the read back, which is different.
  const opts=(cur&&COUNTERS[cur]?[["keep",(mine===false?"Keep the setup your assistant chose: ":"Keep your setup: ")+COUNTERS[cur].l]]:[]).concat(Object.keys(COUNTERS).filter(c=>c!==cur).map(c=>[c,COUNTERS[c].l])).concat([["normal","Leave it to your assistant"]]);
  return {k:"read",stage:stage,h:early?early:stage===1?"Twenty-five minutes in":"Ten minutes into the second half",
    q:stage===1?"How are they playing it? Pick the answer.":"Anything changed? Adjust, or leave it.",
    opts:opts, tell:{to:T.to,cr:T.cr,lb:T.lb,pos:Math.round(50+T.pos/Math.max(1,T.n)),n:T.n},
    best:bestRead(T), pearl:hint||bestRead(T)};
}
/* the flank: every side has a weaker one (a full-back having a hard day);
   attacks down it get through more often. At sixty minutes, where do you go? */
function flankCall(F,last){
  return {k:"flank",h:"Half-time: the flanks",q:"Where are we getting joy? Overload one side for the second half, or leave it.",
    opts:[["left","Overload the left"],["right","Overload the right"],["normal","Keep it balanced: neither side"]],   // "leave it to your assistant" didn't read as a choice (Ian, round 39: "should there be a balance?")
    flank:F.slice(), pearl:last||"normal"};
}
function subCall(E,booked,canWait,lead){
  const opts=[["att","Fresh legs up front"],["mid","Fresh legs in midfield"],["def","Fresh legs at the back"]];
  const why=[]; [0,1,2].forEach(u=>why.push(Math.round(E[u]*100)));
  if(booked)opts.push(["card","Take off the booked centre-back"]);
  if(canWait)opts.push(["wait","Wait ten minutes"]);
  opts.push(["normal","Leave it to your assistant"]);
  return {k:"subs",h:canWait?"Sixty minutes":"Seventy minutes",
    q:canWait?"Two changes to make. Your pick first; your assistant makes the other at seventy.":"Your pick, then your assistant's.",
    opts:opts, energy:why, booked:!!booked, lead:lead};
}

/* the scouting report: how a club set up in its last few games (its usual
   approach, weighed against the others as it would be against an even side),
   drawn from its own seed so it never moves the game */
function scoutReport(fav,seed){
  const r=new RNG(seed>>>0), w=APPROACH_KEYS.map(k=>k===fav?SC.favW:1), tot=w.reduce((a,b)=>a+b), n={};
  APPROACH_KEYS.forEach(k=>n[k]=0);
  for(let g=0;g<SC.scouted;g++){ let x=r.r()*tot, i=0; while(x>w[i]){x-=w[i];i++} n[APPROACH_KEYS[i]]++ }
  return n;
}
function prepCall(rep,gp){
  const top=APPROACH_KEYS.reduce((a,k)=>rep[k]>rep[a]?k:a,APPROACH_KEYS[0]);
  const opts=Object.keys(COUNTERS).map(c=>[c,COUNTERS[c].l]).concat([["normal","Wait and see: leave it to your assistant"]]);
  return {k:"prep",gp:gp,h:"Before kick-off: the scouting report",q:"Set up for how they usually play, or wait and see?",
    opts:opts, report:Object.assign({},rep), n:SC.scouted, pearl:top};
}
/* engine 42 (round 129; docs/MATCH-ENGINE.md, Ian Dec 1: "go ahead ... attributes from their own stats wherever
   possible"): the stretch is played as possessions, each a short chain by named men. Slice one: the chains carry the
   same expected goals as the stretch's rate (goals lam; shots and on target at the real game's rates, SC42), so every
   calibrated result is the old one's; what changes is that each goal, shot and turnover
   is one man's, with the pass before it another's. Attributes stay neutral here (engine 44 turns them on one at a time).
   The chains are kept on the stretch as d.ch, not enumerable (saves stay their size; a replay re-runs them). */
const SC42_V=42;
function scV42(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=SC42_V }
/* engine 43 (Dec 2, Ian: hold 42, keep going): the chains carry what the contests need. The man sent off plays no
   more chains (X.offJ); a side's fouls won, corners and offsides are flags on its own chains at the league's rates (the
   full match's targets, about 10.5 fouls, 5 corners and 1.8 offsides a side a match: the rates a little above, as some stretches have no move to carry one; corners less, as a save makes some too), each foul with the man who made it ('f'); a booking is one of
   those fouls, its man named (e.nm), and a red the booked man's second yellow. */
const SC43_ENV0=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
const SC43_V=43, SC43={topG:+(SC43_ENV0("SC43_TOPG")||0.96), foul:0.64, corner:0.25, off:0.125, fouler:{GK:0,CB:26,FB:20,CM:36,W:11,ST:7}};
function scV43(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=SC43_V }
/* engine 44 (round 136): one ledger (Muse: the live panel counted every shot a keeper faced as a save; a man sent off came
   back on as a change and kept his ninety minutes). The man sent off goes on his unit's list of men gone off (no change
   brings him back, the team page lists him nowhere), his minutes stop at the card (55_squad scMinutes30), extra time keeps
   its shots and saves on its stretch (d.st), and a keeper's saves are the shots on target he faced less the goals he let
   in, the same in the live panel, the box and the season. And keepers carry about 20 attributes (10_players ATTRS.w44). */
const SC44_V=44;
function scV44(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=SC44_V }

/* ---- Round 154, engine 54: added time ------------------------------------------------------------------------
   Regulation ended at 90:00 flat, with no added time and no last restart. Instinct and Muse both asked for it, and
   it is the one part of a real match where the clock itself is the drama.

   The minutes are a pure function of what HAPPENED, with no RNG at all, so a replay adds exactly the same time:
   the fourth official's board is not a dice roll. Goals, bookings and changes are what stop the clock in a real
   match, and they are what stop it here. The jitter is the fixture's own hash, not a roll, for the same reason.
   A floor of one minute and a ceiling of eight, which is roughly the real spread outside the freak cases. */
const SC54_V=54;
function scV54(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=SC54_V }
function scAddedMins(st,seed){
  if(!scV54())return 0;
  let secs=30;                                                   /* the restarts nobody counts */
  secs+=((st.h|0)+(st.a|0))*30;                                   /* a goal: the celebration and the walk back */
  const SS=[st.S&&st.S.home,st.S&&st.S.away].filter(Boolean);     /* side0(): booked is a COUNT, red a flag, subs a count */
  SS.forEach(X=>{ secs+=((X.booked|0))*25;                        /* a booking stops it while the name goes down */
    secs+=((X.subs|0))*20;                                        /* every change */
    if(X.red)secs+=45 });                                         /* a sending off takes longer than a booking */
  /* the fixture's own seed, which gameCtx already built from home, away, year and step. makeLiveGame is never
     told which clubs are playing: that is the same scope trap that cost me the ledger earlier tonight. */
  const h=(typeof strHash==="function")?strHash(String(seed||0)+"|added"):0;
  secs+=((h>>>7)%91)-30;                                          /* the official's own judgement, deterministic */
  return Math.max(1,Math.min(8,Math.round(secs/60))) }
/* engine 43, the contests. Each man's attributes against his rating, each weighed by its weight in his rating (so a
   man's weighted leans sum to nothing: a lean changes what he is good at, not how good he is), are shared out among
   the chains' contests, and a point of the team's term for any attribute is worth about the same (measured: worth.js):
   - make: a move's chance of a shot, its men's passing, vision, first touch, dribbling, pace, crossing, strength and
     composure (the first man's set pieces on a free kick, the keeper's distribution on his own restart) against the
     men who mark them (the opposite unit): tackling, marking, positioning, anticipation, pace, strength, heading,
     work rate (the keeper's command);
   - shot: the shooter's finishing (in the box), long shots (from distance) or heading (a header), and composure,
     against the keeper's reflexes, handling, one-on-ones, command and positioning.
   Stamina stays the legs' (team-wide, as before); Aggression weighs nothing in a rating and makes fouls and cards.
   The plan still decides how much each kind counts (SC12.pw: keeping it, passing; sitting deep, pace and shape). */
const SC43K={make:{pas:1,vis:1,fto:1,dri:1,pac:0.6,crs:1,str:0.4,cmp:0.4,set:1,dis:1},
  mark:{tck:1,mrk:1,pos:1,ant:1,pac:0.4,str:0.6,hed:0.5,wrk:1,cmd:0.5},
  shot:{fin:1,lsh:1,hed:0.5,cmp:0.6}, keep:{ref:1,han:1,ooo:1,cmd:0.5,pos:1},
  pw:{pas:"pas",vis:"pas",fto:"pas",dri:"pac",pac:"pac",tck:"tck",mrk:"tck",str:"tck",pos:"pos",ant:"pos"}};
const SC43_E=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
const SC43C=Object.assign({make:0.25,mark:0.25,shot:0.15,keep:0.15,agg:0.035,g:1}, SC43_E("SC43C")?JSON.parse(SC43_E("SC43C")):{});
// what a side's men score on average this stretch (the contests are against it, so the team terms keep the totals):
// the make and mark scores of the men on (outfield), the shooters' (as chosen: by unit share and finishing lean, the
// kinds of shot mixed), the keeper's over the kinds of shot. Kept on the side until its men change
/* the same men on, sent off and plans give the same averages, so they are kept on the side's sheet (25 December 2026: worked out again every stretch of every replay, a quarter of the time your calls take to grade) */
function sc43Exp(st,XI,sd,od,md,mo){ const X=st.S[sd], O=st.S[od], Q=XI[sd], QO=XI[od]; let C=Q.__E; if(!C||C.o!==QO){ C={o:QO,m:new Map()}; Object.defineProperty(Q,"__E",{value:C,enumerable:false,configurable:true,writable:true}) }
  const k=X.on.join("/")+"|"+X.offJ+"|"+O.on.join("/")+"|"+O.offJ+"|"+md+"|"+mo+"|"+ENGINE_V; let e=C.m.get(k); if(!e)C.m.set(k,e=sc43ExpOf(st,XI,sd,od,md,mo)); return e }
function sc43ExpOf(st,XI,sd,od,md,mo){ const X=st.S[sd], O=st.S[od], Q=XI[sd], QO=XI[od], F=SC43F;
  // the men a chain would pick in unit u (as sc42Man: a 3-5-2's wide play through its wing-backs, else midfield)
  const uMen=(Y,u)=>{ let J=sc43On(Y,u); if((!J||!J.length)&&u===4)J=sc43On(Y,2); if(!J||!J.length)J=sc43On(Y,3); return J||[] };
  const avg=(Y,QQ,u,f)=>{ const J=uMen(Y,u); return J.length?J.reduce((t,j)=>t+f(sc43L(QQ,u,j)),0)/J.length:0 };
  let a=0, d=0; for(let u=0;u<6;u++){ a+=SC43_UA[u]*avg(X,Q,u,L=>sc43Score(L,SC43K.make,md)-((L&&L.set)||0)-((L&&L.dis)||0)); d+=SC43_UA[u]*avg(O,QO,SC43_MARK[u],L=>sc43Score(L,SC43K.mark,mo)) }
  // the first man's set pieces on a free kick (one move in eight, a defender, midfielder or wide man) and the keeper's distribution on his restarts (one in four), a touch in three
  a+=(0.12*(avg(X,Q,2,L=>(L&&L.set)||0)+avg(X,Q,3,L=>(L&&L.set)||0)+avg(X,Q,4,L=>(L&&L.set)||0))/3+0.25*avg(X,Q,0,L=>(L&&L.dis)||0))*0.391;   // (the first man's share of a move's average)
  // the shot as it is taken (sc42Stretch): a centre-back's a header; anyone else's a header off a wide man's cross two
  // times in five, else from distance about one in three for a full back, midfielder or wide man, else in the box;
  // a header carries the crosser's crossing
  const AW=SC42.ast, at=Object.keys(AW).reduce((t,k)=>t+AW[k],0), pw=((AW.FB||0)+(AW.W||0))/at;
  const crsOf=uu=>avg(X,Q,uu,L=>(L&&L.crs)||0), cAny=Object.keys(AW).reduce((t,k)=>t+AW[k]/at*crsOf(SC_UNIT[k]),0), cWide=pw?((AW.FB||0)*crsOf(2)+(AW.W||0)*crsOf(4))/at/pw:0;
  const sc=(L,u)=>{ if(!L)return 0; const ph=u===1?1:pw*0.4, pd=u>=2&&u<=4?(1-ph)*0.35:0, pb=1-ph-pd;
    return F.cmp*(L.cmp||0)*SC43K.shot.cmp+pb*F.fin*(L.fin||0)+pd*F.lsh*(L.lsh||0)+ph*F.hed*(L.hed||0)*SC43K.shot.hed+F.crs*(u===1?cAny:pw*0.4*cWide) };
  const Wu=sc42ShotW(X,Q); let tw=0, ts=0; for(const k in Wu){ const u=SC_UNIT[k], J=(sc43On(X,u)||[]).map(j=>Q.u[u].m.find(m=>m.j===j)).filter(Boolean), tf=J.reduce((t,m)=>t+(m.f||1),0); if(!tf)continue;
    J.forEach(m=>{ const w=Wu[k]*(m.f||1)/tf; tw+=w; ts+=w*sc(sc43L(Q,u,m.j),u) }) }
  let ph=0, pd=0; for(const k in Wu){ const u=SC_UNIT[k]; if(!(sc43On(X,u)||[]).length)continue; const w=Wu[k]/Object.values(Wu).reduce((x,y)=>x+y,0), h=u===1?1:pw*0.4; ph+=w*h; pd+=w*(u>=2&&u<=4?(1-h)*0.35:0) }
  const K=(sc43On(O,0)||[])[0], G=K!=null?sc43L(QO,0,K):null, pb=1-ph-pd, g=!G?0:G.k44?pb*sc44Keep(G,"box")+pd*sc44Keep(G,"dist")+ph*sc44Keep(G,"head")   // engine 44: his twenty, by the kinds of shot
    :F.gpos*(G.pos||0)+pb*(F.ref*(G.ref||0)+0.5*F.ooo*(G.ooo||0))+pd*(F.han*(G.han||0)+0.3*F.ref*(G.ref||0))+ph*(F.cmd*(G.cmd||0)+0.5*F.ref*(G.ref||0));
  return {a:a,d:d,s:tw?ts/tw:0,g:g} }
// a man's weighted leans (rating points x his rating's weight for each); a keeper's positioning is a keeper's
function sc43LeanOf(p){ const A=typeof attrOf==="function"?attrOf(p):null; if(!A)return null; const g=attrGrp(p), W=ATTRS.w[g]||{}, o={};
  for(const k in W){ if(A[k]==null)continue; o[k]=Math.round(W[k]*(A[k]-p.r)*1000)/1000 } o.agg=A.agg!=null?Math.round((A.agg-p.r)*10)/10:0; if(g==="GK")o.gk=1;
  // engine 44: a keeper's twenty (sc44Keep reads them); his restarts, a goal kick's and his own ball's, and the two as they come (43's Distribution)
  if(g==="GK"&&W.kck!=null){ const d=K=>Object.keys(K).reduce((t,k)=>t+K[k]*(o[k]||0),0); o.k44=1; o.dsg=Math.round(d(SC44_GK.dsg)*1000)/1000; o.dsk=Math.round(d(SC44_GK.dsk)*1000)/1000; o.dis=Math.round((9*o.dsg+16*o.dsk)/25*1000)/1000 }
  return o }
// a contest's score for one man: his weighted leans in the contest's keys (the plan's weight on each)
const SC43_CO={};   // each contest's keys and weights for a plan, worked out once
function sc43Co(K,mode,nm){ const M=SC43_CO[mode]||(SC43_CO[mode]={}); let c=M[nm]; if(c)return c; c=[]; for(const k in K){ const pk=SC43K.pw[k]; c.push(k,K[k]*(SC43F[k]||1)*(pk&&SC12.pw[mode]&&SC12.pw[mode][pk]||1)) } return M[nm]=c }
function sc43Score(L,K,mode){ if(!L)return 0; const mk=K===SC43K.mark, c=sc43Co(K,mode,mk?"mark":"make"); let z=0;
  for(let i=0;i<c.length;i+=2){ const k=c[i], v=L[k]; if(!v||k==="pos"&&mk===!!L.gk)continue; z+=v*c[i+1] } return z }
function sc43Agg(Q,j){ const L=sc43L(Q,0,j); return L&&L.agg||0 }
// a side's mean Aggression (rating points over the men's ratings): its fouls and bookings go up by SC43C.agg a point
function sc43AggF(Y,Q){ if(!Q||!Q.u)return 1; let t=0, n=0; for(let u=0;u<6;u++)(sc43On(Y,u)||[]).forEach(j=>{ t+=sc43Agg(Q,j); n++ }); return n?Math.exp(SC43C.agg*t/n):1 }
function sc43L(Q,u,j){ let C=Q.__L; if(!C){ C={}; Q.u.forEach(U=>U.m.forEach(x=>{ if(x.L)C[x.j]=x.L })); Object.defineProperty(Q,"__L",{value:C,enumerable:false,configurable:true}) } return C[j]||null }   // (a man's leans by his roster index, kept on the sheet)
const SC43_DBG=!!SC43_E("SC43DBG"), SC43_MARK=[5,5,4,3,2,1], SC43_UA=[0.097,0.035,0.202,0.524,0.113,0.029];   // each unit's share of a move's average (measured, 300 matches): the averages the contests are against
// each attribute's own factor in its contests, measured so a point of each team term is worth the same (worth.js)
const SC43F=Object.assign({fin:1,lsh:1,hed:1,cmp:1,crs:1,ref:1,han:1,ooo:1,cmd:1,gpos:1,pas:1,vis:1,fto:1,dri:1,pac:1,str:1,set:1,dis:1,tck:1,mrk:1,pos:1,ant:1,wrk:1}, SC43_E("SC43F")?JSON.parse(SC43_E("SC43F")):{});   // who marks a man of unit u: GK, CB -> their strikers; FB -> wide men; CM -> CM; W -> FB; ST -> CB
// the men of unit u a chain can use: not the man sent off (engine 43)
function sc43On(X,u){ const J=X.on[u]; return J&&X.offJ!=null&&scV43()?J.filter(j=>j!==X.offJ):J }
const SC42={poss:+((typeof process!=="undefined"&&process.env&&process.env.SC42_POSS)||11.2),   // possessions a stretch (~200 a match)
  tilt:0.35,          // possession share: 0.5 + tilt x the rates' difference over their sum
  // shots and on target per unit of chance (lam over finishing). Engine 41 drew 3.4 and 1.1 (about 7 shots and 2.5 on
  // target a side, half the real game's); here the real ones: the Premier League 25.3-27.2 shots a match in 2021-24 at
  // 2.8-3.2 goals (theanalyst.com/2024/03/numbers-behind-premier-league-goal-explosion), about one shot in nine a goal,
  // a third on target. Goals are the stretch's rate as before: more shots, the same goals
  shotK:+((typeof process!=="undefined"&&process.env&&process.env.SC42_SHOTK)||8.0), sotK:+((typeof process!=="undefined"&&process.env&&process.env.SC42_SOTK)||2.1),
  assisted:0.74,      // goals with an assist (Premier League 2023-24: about three in four)
  // the unit that plays the last ball before a shot: midfield and the wide men most
  ast:{CB:4, FB:14, CM:32, W:30, ST:20},
  // the unit that wins the ball back
  win:{GK:3, CB:34, FB:22, CM:30, W:6, ST:5},
  // how a possession starts
  start:[["won",46],["gk",9],["throw",17],["fk",12],["kick",0],["corner",0],["keeper",16]]};
const SC42_ST_T=SC42.start.reduce((t,x)=>t+x[1],0);
// one of the men on in unit u for side X (engine 30 slots); a 3-5-2's empty wide unit plays through its wing-backs
function sc42Man(rng,X,Q,u){ let J=sc43On(X,u); if((!J||!J.length)&&u===4)J=sc43On(X,2); if(!J||!J.length){ u=3; J=sc43On(X,3) } if(!J||!J.length)return null;
  const j=J[rng.int(J.length)], m=Q.u[u].m.find(x=>x.j===j); return m?{u:u,j:j,n:m.n}:null }
function sc42Unit(rng,W){ let T=0; for(const k in W)T+=W[k]; let v=rng.r()*T; for(const k in W){ v-=W[k]; if(v<0)return k } return Object.keys(W)[0] }
// the shooter's unit: engine 26's shares by the men each unit has on against the usual shape's (as scScorer)
// and its lean (the mean finishing lean of the men it has on, 1 when the sheet carries none)
function sc42Lean(X,Q,i){ let J=X.on[i]; if(!J.length&&i===4)J=X.on[2]; const L=J.map(j=>{ const m=Q.u[i===4&&!X.on[4].length?2:i].m.find(x=>x.j===j); return m&&m.f!=null?m.f:1 }); return L.length?L.reduce((a,b)=>a+b,0)/L.length:1 }
function sc42ShotW(X,Q){ const W={}; for(const k in SC_GOAL26){ const i=SC_UNIT[k], n=k==="FB"?X.on[i].length+(X.on[4].length?0:X.on[i].length*0.5):X.on[i].length; W[k]=SC_GOAL26[k]*n/SC30_NREF[i]*sc42Lean(X,Q,i) } return W }
// the shooter within his unit: by his finishing lean
/* engine 60.99998: who takes the shots that don't go in. A good finisher's lean counted in every shot, so the league's top man took 210 to 240 of them (the real one 130) for his 27 to 30 goals. Now it counts in full in the goals and a little in the rest: the same goals, from fewer shots */
const SC_MISS=0.12;
function scMissMan(rng,X,Q){ const W={}; for(const k in SC_GOAL26){ const i=SC_UNIT[k], n=k==="FB"?X.on[i].length+(X.on[4].length?0:X.on[i].length*0.5):X.on[i].length; W[k]=({CB:1.25,FB:1.3,CM:1.12,W:1,ST:0.84}[k]||1)*SC_GOAL26[k]*n/SC30_NREF[i]*Math.pow(sc42Lean(X,Q,i),SC_MISS) }
  const u=SC_UNIT[sc42Unit(rng,W)]; let J=sc43On(X,u), uu=u; if((!J||!J.length)&&u===4){ J=sc43On(X,2); uu=2 } if(!J||!J.length)return sc42Man(rng,X,Q,u); const M=J.map(j=>Q.u[uu].m.find(x=>x.j===j)).filter(Boolean); if(!M.length)return null;
  const w=M.map(m=>Math.pow(m.f||1,SC_MISS)); let v=rng.r()*w.reduce((a,b)=>a+b,0); for(let i=0;i<M.length;i++){ v-=w[i]; if(v<0)return {u:uu,j:M[i].j,n:M[i].n} } const m=M[M.length-1]; return {u:uu,j:m.j,n:m.n} }
function sc42Shooter(rng,X,Q,u){ let J=sc43On(X,u), uu=u; if((!J||!J.length)&&u===4){ J=sc43On(X,2); uu=2 } if(!J||!J.length)return sc42Man(rng,X,Q,u);
  const M=J.map(j=>Q.u[uu].m.find(x=>x.j===j)).filter(Boolean); if(!M.length)return null; const T=M.reduce((t,m)=>t+(m.f||1),0); let v=rng.r()*T;
  for(const m of M){ v-=(m.f||1); if(v<0)return {u:uu,j:m.j,n:m.n} } const m=M[M.length-1]; return {u:uu,j:m.j,n:m.n} }
/* the chains, packed small for a game that is kept (your games keep their stretches, and Rewatch replays them): a chain
   is side, outcome, flags and start, its minute, then each touch as unit.man.act; ";" between chains */
/* own goals (28 December 2026, Ian: "Are own goals part of the game yet?"; engine 60.5): about three goals in a hundred go in off a defender, a match in ten, as in the Premier League (30 to 49 a season). The score, the shot and
   the dice are what they were: the draw is the goal's own, from its minute and its men. Never one from the spot. Who: a centre back most often, a full back, now and then a midfielder, of the men on at the time */
const OG={rate:0.034};
/* engine 60.95 (30 December 2026, the realism audit): set pieces at goal and the reasons for a sending off. A penalty was only ever scored, by whichever midfielder the words fell on; nobody had one saved, nobody scored
   from a free kick, and every red card was a second yellow. The shot's outcome is drawn as before, so no more goals and no fewer: this says which of them came from the spot or over the wall, and gives it to the man who
   takes them (the best dead-ball striker on the pitch). By outcome, from the Premier League (whose referees also book about four men a match, where these booked one and a half): .27 penalties a match, 79 in 100 scored, 16 saved; free kicks at goal .9 a match, 1 in 18 scored, a third kept out */
const SCX={pen:{g:0.079,v:0.0066,x:0.0013},fk:{g:0.024,v:0.04,x:0.036},red:0.0021,yel:2.5,second:0.14,rk:[["dogso",0.35,[0,3,2,1,0,0]],["serious",0.42,[0,3,2,4,1,1]],["violent",0.23,[0,2,1,2,1,2]]]};
function scXV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95 }
function scTaker(X,Q,fk){ let b=null; for(let u=1;u<6;u++)(sc43On(X,u)||[]).forEach(j=>{ const L=sc43L(Q,u,j), m=Q.u[u].m.find(x=>x.j===j); if(!L||!m)return; const v=(L.set||0)+0.3*((fk?L.lsh:L.fin)||0)+(u===1?-0.05:0); if(!b||v>b.v)b={v,u,j,n:m.n} }); return b }
function scSetPiece(rng,X,Q,a,o,m,spk){ const x=rng.r(), k=x<SCX.pen[o]?"pen":x<SCX.pen[o]+SCX.fk[o]?"fk":""; if(!k||spk&&k==="pen")return null; /* in a match you watch a penalty is dealt on its own (57_spot.js) */ const t=scTaker(X,Q,k==="fk"); if(!t)return null;
  for(let i=a.length-1;i>=0;i--)if(a[i][2]==="a"||a[i][2]==="s")a.splice(i,1); a.push([t.u,t.j,"s",t.n]); return {k,t} }
/* a straight red: the last man, a bad one, or a loss of temper; the harder the side plays the likelier */
function scStraight(rng,X,XI,f){ if(X.red||!(rng.r()<SCX.red*f))return null; let v=rng.r(), k=SCX.rk[2]; for(const q of SCX.rk){ v-=q[1]; if(v<0){ k=q; break } } const w=k[2], T=w.reduce((s,y)=>s+y,0); let z=rng.r()*T, u=1; for(let i=0;i<6;i++){ z-=w[i]; if(z<0){ u=i; break } }
  const M=sc42Man(rng,X,XI,u); return M&&M.u>0?{red:true,rk:k[0],bu:M.u,j:M.j,at:rng.r()*0.9}:null }
function scOG(X,Q,e,sh,kp){ if(!(ENGINE_V>=60.5)||!sh||!X||!Q||(strHash("own|"+[e.m,e.side,e.u,sh.n,kp&&kp.n].join("|"))>>>0)%1000>=OG.rate*1000)return null; const q=new RNG(strHash("ogw|"+[e.m,e.u,sh.n].join("|"))), x=q.r(), M=sc42Man(q,X,Q,x<0.58?1:x<0.88?2:3); return M&&M.u>0?M.n:null }
const SC42_O={g:"g",v:"v",x:"x",t:"t",out:"o"}, SC42_OI={g:"g",v:"v",x:"x",t:"t",o:"out"};
function sc42Pack(ch){ return ch.map(c=>(c.sd==="home"?0:1)+SC42_O[c.o]+(c.cr?"c":"")+(c.lb?"l":"")+(c.hi?"h":"")+(c.fo?"f":"")+(c.co?"n":"")+(c.of?"s":"")+(c.bk?"y":"")+(c.og?"w":"")+":"+c.m+":"+c.a.map(z=>z[0]+"."+z[1]+"."+z[2]).join(",")).join(";") }
function sc42Unpack(s){ if(!s)return null; return String(s).split(";").map(t=>{ const [h,m,a]=t.split(":"); return {sd:h[0]==="0"?"home":"away",o:SC42_OI[h[1]],cr:h.indexOf("c",2)>0?1:0,lb:h.indexOf("l",2)>0?1:0,hi:h.indexOf("h",2)>0?1:0,fo:h.indexOf("f",2)>0?1:0,co:h.indexOf("n",2)>0?1:0,of:h.indexOf("s",2)>0?1:0,bk:h.indexOf("y",2)>0?1:0,og:h.indexOf("w",2)>0?1:0,m:+m,
  a:a?a.split(",").map(z=>{ const q=z.split("."); return [+q[0],+q[1],q[2]] }):[]} }) }
function sc42Stretch(rng,s,st,XI,lam,fin,ev){ const C43=scV43()&&XI&&XI.home&&XI.home.u&&XI.home.u[0].m[0]&&XI.home.u[0].m[0].L!==undefined;
  // engine 43: each side's averages, once a stretch (again after a man is sent off)
  const md43=sd=>(st.m43&&st.m43[sd])||"balanced", E43={}; if(C43){ E43.home=sc43Exp(st,XI,"home","away",md43("home"),md43("away")); E43.away=sc43Exp(st,XI,"away","home",md43("away"),md43("home")); st.__E43=()=>{ E43.home=sc43Exp(st,XI,"home","away",md43("home"),md43("away")); E43.away=sc43Exp(st,XI,"away","home",md43("away"),md43("home")) } }
  const L=lam.home+lam.away, shH=Math.max(0.2,Math.min(0.8,0.5+SC42.tilt*(L>0?(lam.home-lam.away)/L:0)));
  const n=Math.floor(SC42.poss)+(rng.r()<SC42.poss%1?1:0), t0=s*5, out={home:0,away:0}, pos={home:0,away:0}, ch=[];
  for(let i=0;i<n;i++){
    const sd=rng.r()<shH?"home":"away", od=sd==="home"?"away":"home", X=st.S[sd], O=st.S[od], Q=XI[sd], QO=XI[od];
    const m=Math.min(t0+5,t0+1+Math.floor((i+rng.r())*5/n)), E=n*(sd==="home"?shH:1-shH), c=lam[sd]/fin[sd];
    const pG=lam[sd]/E, pT=Math.min(0.9,(lam[sd]+SC42.sotK*c)/E), pS=Math.min(0.95,Math.max(pT,(lam[sd]+SC42.shotK*c)/E));
    pos[sd]++;
    // how it starts, and the passes that carry it up the pitch
    let v=rng.r()*SC42_ST_T, st0="won"; for(const x of SC42.start){ v-=x[1]; if(v<0){ st0=x[0]; break } }
    const a=[], first=st0==="gk"||st0==="keeper"?sc42Man(rng,X,Q,0):sc42Man(rng,X,Q,st0==="won"?[1,2,3,3,3][rng.int(5)]:[2,3,4][rng.int(3)]);
    if(first)a.push([first.u,first.j,"p",first.n]);
    const nP=1+Math.floor(-Math.log(1-rng.r()*0.999)*1.6);   // passes: one, often three or four
    for(let k=0;k<nP;k++){ const mm=sc42Man(rng,X,Q,[1,2,3,3,4,4,5][Math.min(6,1+k+rng.int(3))]); if(mm)a.push([mm.u,mm.j,"p",mm.n]) }
    // engine 43: the move's men against the men who mark them: its chance of a shot (goals with it, the rest the shot's own)
    let M43=1; if(C43){ const md=(st.m43&&st.m43[sd])||"balanced", mo=(st.m43&&st.m43[od])||"balanced"; let za=0, zd=0, n=0;
      for(let q=0;q<a.length;q++){ const z=a[q], L=sc43L(Q,z[0],z[1]); let v=sc43Score(L,SC43K.make,md);   // (set pieces and distribution: only the first man's, on his own restart)
        if(L&&q>0)v-=(L.set||0)+(L.dis||0); else if(L&&q===0){ if(st0!=="fk")v-=(L.set||0); if(st0!=="gk"&&st0!=="keeper")v-=(L.dis||0); else if(L.k44)v+=(st0==="gk"?L.dsg:L.dsk)-L.dis }   // (engine 44: a goal kick his kicking, his own ball his throwing)
        za+=v; n++; const dm=sc42Man(rng,O,QO,SC43_MARK[z[0]]); if(dm)zd+=sc43Score(sc43L(QO,dm.u,dm.j),SC43K.mark,mo) }
      if(n){ za/=n; zd/=n } const E=E43[sd]; M43=Math.max(0.3,Math.min(3,1+SC43C.make*(za-E.a)-SC43C.mark*(zd-E.d)));   // against what the side's men make on average: who, not how many
    }
    const x=rng.r(); let o, X9="";
    if(x<(C43?Math.min(0.95,pS*M43):pS)){ o=C43?"s":x<pG?"g":x<pT?"v":"x";
      const su=SC_UNIT[sc42Unit(rng,sc42ShotW(X,Q))]; let sh=sc42Shooter(rng,X,Q,su), sp9=null;
      // the last ball: a man of another unit's (or the same unit's other man), an assist on a goal three times in four
      let as=null; if(o!=="g"||rng.r()<SC42.assisted){ for(let t=0;t<4&&!as;t++){ const am=sc42Man(rng,X,Q,SC_UNIT[sc42Unit(rng,SC42.ast)]); if(am&&sh&&am.j!==sh.j)as=am } }
      if(as)a.push([as.u,as.j,"a",as.n]);
      if(sh)a.push([sh.u,sh.j,"s",sh.n]);
      const keeper=sc42Man(rng,O,QO,0);
      // engine 43: the shot, his finishing (or long shots, or heading off a cross) and composure against their keeper
      if(C43){ const L=sh?sc43L(Q,sh.u,sh.j):null, G=keeper?sc43L(QO,0,keeper.j):null, wide=as&&(as.u===2||as.u===4);
        const ty=sh&&sh.u===1||wide&&rng.r()<0.4?"head":sh&&sh.u>=2&&sh.u<=4&&rng.r()<0.35?"dist":"box", F=SC43F;
        let za=0, zg=0; if(L){ za=F.cmp*(L.cmp||0)*SC43K.shot.cmp+(ty==="box"?F.fin*(L.fin||0):ty==="dist"?F.lsh*(L.lsh||0):F.hed*(L.hed||0)*SC43K.shot.hed); if(ty==="head"&&as){ const AL=sc43L(Q,as.u,as.j); if(AL)za+=F.crs*(AL.crs||0) } }
        if(G){ zg=G.k44?sc44Keep(G,ty):F.gpos*(G.pos||0)+(ty==="box"?F.ref*(G.ref||0)+0.5*F.ooo*(G.ooo||0):ty==="dist"?F.han*(G.han||0)+0.3*F.ref*(G.ref||0):F.cmd*(G.cmd||0)+0.5*F.ref*(G.ref||0)) }
        const E=E43[sd], pg=Math.min(0.95,pG/pS*Math.max(0.3,Math.min(3,1+SC43C.shot*(za-E.s)-SC43C.keep*(zg-E.g)))*SC43C.g);
        if(SC43_DBG){ const D=globalThis.__s43=globalThis.__s43||{}, k=sd+(sh?sh.u:"x"), d=D[k]=D[k]||{n:0,za:0,es:0,q:0}; d.n++; d.za+=za; d.es+=E.s; d.q+=Math.max(0.3,Math.min(3,1+SC43C.shot*(za-E.s)-SC43C.keep*(zg-E.g))) }
        o=rng.r()<pg?"g":rng.r()<(pT-pG)/Math.max(1e-9,pS-pG)?"v":"x";
        if(o==="g"&&as&&!(rng.r()<SC42.assisted)){ a.splice(a.findIndex(z=>z[2]==="a"),1); as=null } }   // a goal's last ball three times in four, as before
      if(C43&&sh&&o!=="g"&&truV()){ const q=scMissMan(rng,X,Q), i=a.findIndex(z=>z[2]==="s"); if(q&&q.j!==sh.j&&i>=0&&!(as&&as.j===q.j)){ sh=q; a[i]=[q.u,q.j,"s",q.n] } }
      if(C43&&sh&&scXV()){ sp9=scSetPiece(rng,X,Q,a,o,m,st.spk); if(sp9){ sh=sp9.t; as=null; X9=sp9.k } }
      if(o==="g"){ out[sd]++; ev.push({m:m,side:sd,k:"goal",u:rng.int(100),nm:sh?sh.n:undefined,un:sh?POS[sh.u].p:undefined,as:as&&o==="g"?as.n:undefined}); const oe=ev[ev.length-1], og=sp9?null:scOG(O,QO,oe,sh,keeper); if(sp9)oe.x9=sp9.k; if(og){ oe.og=og; delete oe.as } }
      else if(keeper&&o==="v")a.push([keeper.u,keeper.j,"v",keeper.n]);
    } else { o=rng.r()<0.62?"t":"out";   // lost: a tackle or an interception, or the ball out
      if(o==="t"){ const w=sc42Man(rng,O,QO,SC_UNIT[sc42Unit(rng,SC42.win)]); if(w)a.push([w.u,w.j,"w",w.n]) } }
    const cc={sd:sd,m:m,st:st0,a:a,o:o}; if(X9)cc.x9=X9; if(o==="g"&&ev[ev.length-1].og)cc.og=1; ch.push(cc);
    const K=st.c43&&st.c43[od]; if(K&&!K.done&&o==="t"&&i>=K.at*n)sc43Card(rng,st,XI,od,cc,K,ev);
  }
  // a booking still to make: on the last move of theirs we lost, else none to hang it on
  if(st.c43){ ["home","away"].forEach(cd=>{ const K=st.c43[cd]; if(!K||K.done)return; let L=ch.filter(c=>c.sd!==cd&&c.o==="t"); if(!L.length){ L=ch.filter(c=>c.sd!==cd&&c.o==="out"); if(L.length&&!K.red)L[L.length-1].o="t" }   // (none lost: one that went out was the foul)
    sc43Card(rng,st,XI,cd,L.length&&!K.red?L[L.length-1]:null,K,ev,s*5+5) }); st.c43=null }   // (a red with no move after its moment: at the stretch's end, so he played every chain before it)
  // engine 43 (round 129): what each side's approach puts in the numbers is what its chains did. A side's crosses and long
  // balls ride on its moves that didn't end in a shot, its balls won high on the other side's moves it won back, each at
  // the approach's own rate (TELL, a stretch's counts), so the read's numbers are the play's
  const T={home:{to:0,cr:0,lb:0},away:{to:0,cr:0,lb:0}};
  // (balls won high first: a move that dies in its own third carries no cross or long ball)
  ["home","away"].forEach(sd=>{ const od=sd==="home"?"away":"home", t=TELL[st.S[sd].app], won=ch.filter(c=>c.sd===od&&c.o==="t"&&!c.bk), ph=Math.min(0.95,t[0]/Math.max(1,won.length));
    won.forEach(c=>{ if(rng.r()<ph){ c.hi=1; T[sd].to++ } }) });
  ["home","away"].forEach(sd=>{ const t=TELL[st.S[sd].app], mine=ch.filter(c=>c.sd===sd&&(c.o==="t"||c.o==="out")&&!c.hi);
    const pc=Math.min(0.95,t[1]/Math.max(1,mine.length)), pl=Math.min(0.95,t[2]/Math.max(1,mine.length));
    mine.forEach(c=>{ if(rng.r()<pc){ c.cr=1; T[sd].cr++ } if(rng.r()<pl){ c.lb=1; T[sd].lb++ } }) });
  // engine 43: fouls won and offsides on a side's lost moves (not one won high), corners on its moves out, each foul by a
  // named man of theirs
  if(scV43())["home","away"].forEach(sd=>{ const od=sd==="home"?"away":"home", lost=ch.filter(c=>c.sd===sd&&c.o==="t"&&!c.hi&&!c.bk), outs=ch.filter(c=>c.sd===sd&&c.o==="out");
    const pf=Math.min(0.95,SC43.foul*(C43?sc43AggF(st.S[od],XI[od]):1)/Math.max(1,lost.length)), po=Math.min(0.95,SC43.off/Math.max(1,lost.length)), pk=Math.min(0.95,SC43.corner/Math.max(1,outs.length));
    lost.forEach(c=>{ const x=rng.r(); if(x<pf){ c.fo=1; sc43Foul(rng,st.S[od],XI[od],c) } else if(x<pf+po)c.of=1 });
    outs.forEach(c=>{ if(rng.r()<pk)c.co=1 }) });
  return {h:out.home,a:out.away,ch:ch,share:pos.home/Math.max(1,pos.home+pos.away),T:T} }
// the man who fouls on a chain: one of theirs on, by unit (a defence's and midfield's most); the ball winner's entry
// gives way to the foul
function sc43Foul(rng,O,QO,c,notJ){ let f=null; for(let t=0;t<8&&!f;t++){ const x=sc42Man(rng,O,QO,SC_UNIT[sc42Unit(rng,SC43.fouler)]); if(x&&!(notJ&&notJ.has(x.j)))f=x }
  // engine 43: Aggression. Of him and another man who might have gone in, the harder man more often
  if(f&&scV43()&&QO&&QO.u){ const y=sc42Man(rng,O,QO,SC_UNIT[sc42Unit(rng,SC43.fouler)]), af=sc43Agg(QO,f.j), ay=y?sc43Agg(QO,y.j):0;
    if(y&&y.j!==f.j&&!(notJ&&notJ.has(y.j))&&rng.r()<1/(1+Math.exp(-SC43C.agg*2*(ay-af))))f=y }
  if(c){ const w=c.a.findIndex(z=>z[2]==="w"); if(w>=0)c.a.splice(w,1); if(f)c.a.push([f.u,f.j,"f",f.n]) } return f }
// a booking (engine 43) for side cd on chain c (one of the other side's moves it ended): a yellow to the man who fouled,
// a red to the booked man, who leaves the chains from here
function sc43Card(rng,st,XI,cd,c,K,ev,mEnd){ K.done=1; const X=st.S[cd], t0=c?c.m:mEnd!=null?mEnd:null;
  if(K.red){ const j=K.j!=null?K.j:X.bookedJ, U=XI[cd].u[K.bu], mm=U?U.m.find(x=>x.j===j):null; X.red=true; X.offJ=j; if(K.j==null||K.j===X.bookedJ){ X.booked=0; X.bookedJ=null }
    if(X.on[K.bu])X.on[K.bu]=X.on[K.bu].filter(q=>q!==j);   // off the pitch: no chain, and no change can take him off
    if(scV44()&&X.off&&X.off[K.bu]&&X.off[K.bu].indexOf(j)<0)X.off[K.bu].push(j);   // engine 44: and none brings him back on (he had stayed on the bench list)
    if(st.__E43)st.__E43();
    if(c){ c.fo=1; c.bk=1; c.of=0; const w=c.a.findIndex(z=>z[2]==="w"); if(w>=0)c.a.splice(w,1); c.a.push([K.bu,j,"f",mm?mm.n:undefined]) }
    ev.push(Object.assign({m:t0!=null?t0:st.seg*5+1,side:cd,k:"red",nm:mm?mm.n:undefined,j:j},K.rk?{rk:K.rk}:null)); return }
  // a yellow: a man not booked yet (one with no move to hang it on is still named)
  const B=X.bkd=X.bkd||new Set(), f=sc43Foul(rng,X,XI[cd],c,B); if(c){ c.fo=1; c.bk=1; c.of=0 } if(f)B.add(f.j);
  const def=!!f&&(f.u===1||f.u===2); if(def&&!X.booked){ X.booked=1; X.bookedJ=f.j }
  ev.push(f?{m:t0!=null?t0:st.seg*5+1,side:cd,k:"yellow",def:def,u:rng.int(100),nm:f.n,j:f.j}:{m:st.seg*5+1,side:cd,k:"yellow",def:false,u:rng.int(100)}) }
function makeLiveGame(rng, eloH, eloA, planH, planA, humans, knockout, ctx){
  ctx=ctx||{};
  const fav=ctx.fav||{};
  if(typeof humans!=="object"||humans===null)humans={home:!!humans, away:!humans};
  const gap=(eloH-eloA)*(typeof GAP_SCALE!=="undefined"?GAP_SCALE:1);
  const side0=()=>({weak:rng.r()<0.5?"left":"right", fl:[0,0], aim:null, F:[0,1,2].map(()=>SC.fit[0]+rng.r()*(SC.fit[1]-SC.fit[0])), E:[1,1,1], app:null, ctr:null, booked:0, red:false, subs:0,
    tell:{to:0,cr:0,lb:0,pos:0,n:0}, sh:0, sot:0});
  const st={h:0,a:0,drives:[],seg:0,humans:humans,lines:{h:blankTeamLine(),a:blankTeamLine()},
    mode:{home:planH,away:planA}, late:{home:null,away:null}, asked:{}, queue:[], ask:null,
    ot:0, so:false, done:false, playoff:!!knockout, draw:false,
    S:{home:side0(), away:side0()}};
  st.gap=gap;
  const other=s=>s==="home"?"away":"home";
  const lead=side=>side==="home"?st.h-st.a:st.a-st.h;
  // engine 12 (round 89): the shapes. Chances made and allowed; goals from them; legs
  const SH=scV12()&&ctx.sh&&ctx.sh.home&&ctx.sh.away?ctx.sh:null;
  const pwOf=(md,k)=>(SC12.pw[md]&&SC12.pw[md][k])||1;
  const makeF=(sd,mX,mY)=>{ if(!SH)return 1; const X=SH[sd], Y=SH[other(sd)], c=SC12.c;
    return Math.max(0.3,1+SC12.a*(c.pas*pwOf(mX,"pas")*X.pas+c.pac*pwOf(mX,"pac")*X.pac+c.hedO*X.hed-c.tck*pwOf(mY,"tck")*Y.tck-c.pos*pwOf(mY,"pos")*Y.pos-c.hedD*Y.hed)) };
  const finF=(sd)=>{ if(!SH)return 1; const X=SH[sd], Y=SH[other(sd)], c=SC12.c; return Math.max(0.3,1+SC12.a*(c.fin*X.fin-c.han*Y.han)) };
  // engine 17 (round 94): the plan's fit amplified, the extra (Elo) through its channel at soccer's own rates (a point of
  // Passing moves chances made by a*c.pas and is worth a rating points: c.pas/R_SLOPE a chance factor per Elo)
  const ampMemo={home:{},away:{}};
  const ampE=(sd,pl)=>{ if(!SH||!planAmpV()||!pl||pl==="balanced"||!SC12_FIT[pl])return 0; const M=ampMemo[sd]; if(M[pl]!==undefined)return M[pl];
    const f=scFitOf((humans[sd]?SC12_FIT:SC12_FITC)[pl],SH[sd]);
    // engine 23 (round 109): a person's plan against tonight's opponent's roster (planVs), played on the same channel
    // engine 24 (round 110): the opponent's part at double weight played 0.85 of what the card's chance said (scratch r110
    // vs2-soccer-coach.txt, 4 clubs x 3,000 games on common dice): played up by SC24_PLAY on that part alone
    if((humans[sd]||planVsBothV())&&planVsV()){ const a=planAmp(f,SC17), t=planVsTot(a,planAmp(scFitOf(SC12_FIT[pl],SH[other(sd)]),SC17),SC17.cap); return M[pl]=a-f+(ENGINE_V>=24?SC24_PLAY:1)*(t-a) }   /* round 172: at 63 every manager's plan is read, not just yours */
    return M[pl]=planAmp(f,SC17)-f };
  const ampF=sd=>{ if(!SH||!planAmpV())return 1; let f=SC17.g; const o=other(sd); if(st.mode[sd]==="safe")f*=1+SC17.gs*ampE(sd,"safe")*SC12.c.pas/R_SLOPE;
    if(st.mode[sd]==="aggressive")f*=1+SC17.ga*ampE(sd,"aggressive")*SC12.c.pac/R_SLOPE; return Math.max(0.3,f) };   // sitting deep: the extra is the counter, chances on the break (cutting theirs drew 32% of games)
  // Stamina: the legs go slower, and the last half hour's chances are a fitter side's (a drain alone saturated: no legs to lose)
  const legsF=(sd)=>SH?Math.max(0.5,1-SC12.a*SC12.c.sta*SH[sd].sta):1;
  const lateF=(sd,s)=>SH&&s>=12?Math.max(0.5,1+SC12.a*SC12.c.staL*(SH[sd].sta-SH[other(sd)].sta)):1;
  /* each side's approach: the computer's from its edge (the better side
     presses or attacks the flanks, the weaker sits deep or goes direct), a
     person's from the gameplan they picked */
  const pickApp=(side)=>{
    const m=st.mode[side];
    if(humans[side]){
      /* round 172 (engine 63): your own standing approach, if you have set one. Before this a human side's
         approach came from its PLAN alone, and on Balanced, the default every career starts on, it was
         rng.pick(["wing","direct"]): RANDOM EVERY MATCH (this runs once at kickoff; the half-time switch below is
         computer-only). Two of the four approaches were unreachable except by coin flip. Round 151 fixed the same fault in hockey. With none set, the old mapping stands exactly.
         ctx.tm is {home,away} here, an OBJECT, where hockey's is indexed ctx.tm[0]/[1]: copying hockey's line
         verbatim passes undefined and the whole feature silently does nothing. */
      const own=(typeof scTacApp==="function"&&ctx&&ctx.tm)?scTacApp(side==="home"?ctx.tm.home:ctx.tm.away):null;
      if(own)return own;
      if(m==="safe")return "press"; if(m==="aggressive")return "block";
      return rng.pick(["wing","direct"]) }
    const e=(side==="home"?gap:-gap);
    const w=(e>60?[3,1,3,1]:e<-60?[1,4,1,3]:[2,2,2,2]).map((x,i)=>APPROACH_KEYS[i]===fav[side]?x*SC.favW:x);
    let x=rng.r()*w.reduce((a,b)=>a+b), i=0; while(x>w[i]){x-=w[i];i++} return APPROACH_KEYS[i];
  };
  st.S.home.app=pickApp("home"); st.S.away.app=pickApp("away");
  // engine 26: the team sheets (no draws). Each side's men on the pitch, its changes and windows, its legs at kick-off
  const XI=scV26()&&ctx.xi&&ctx.xi.home&&ctx.xi.away?ctx.xi:null;
  // engine 30 (round 117; 11_deep): the units are places. Each side's men on in each unit are slots (X.on[u] a list), a
  // change brings one bench man on for one man (55_squad scSub30), and the legs at kick-off are the starters'
  const D30=!!(XI&&XI.v===30);
  if(D30)["home","away"].forEach(sd=>{ const X=st.S[sd], Q=XI[sd];
    X.on=Q.u.map(q=>q.on.slice()); X.chg=Q.u.map(()=>0); X.off=Q.u.map(()=>[]); X.win={}; X.slog=[]; X.on0=X.on.map(a=>a.slice());
    X.E=scLegsOn30(Q,X.on) });
  else if(XI)["home","away"].forEach(sd=>{ const X=st.S[sd], Q=XI[sd];
    X.on=Q.u.map(q=>q.av==="b"?1:q.av==="s"?0:(q.on?1:0)); X.chg=Q.u.map(()=>0); X.win={}; X.slog=[]; X.on0=X.on.slice();
    const g=[[0,0],[0,0],[0,0]]; Q.u.forEach((q,u)=>{ if(u===0)return; const w=posW(POS[u]), G=SC26.grp[u]; g[G][0]+=w*scLegs0(X.on[u]?q.cb:q.cs); g[G][1]+=w });
    X.E=g.map(x=>x[1]?x[0]/x[1]:1) });
  const benchMine=sd=>{ if(!(ENGINE_V>=22&&humans[sd]))return false;   // round 108: once you've made a change yourself the bench is yours
    /* engine 35 (round 122, Ian Dec 1: "the assistant should be able to choose who comes off but the player can make
       additional substitutions. Maybe this is a setting"): who makes the changes, "cm:" in the game's own moves (so a
       reload or a replay plays it the same). asst: your assistant makes his changes and yours are on top (the default);
       until: his until you make one (as before); me: only yours */
    if(ENGINE_V>=35){ const m=(st.cm&&st.cm[sd])||"asst"; if(m==="asst")return false; if(m==="me")return true }
    return !!(st.bench&&st.bench[sd]) };
  const xiE=sd=>XI?(D30?scXiElo30(XI[sd],st.S[sd].on):scXiElo(XI[sd],st.S[sd].on)):0;
  const GS=typeof GAP_SCALE!=="undefined"?GAP_SCALE:1;
  const subAv=(sd,u)=>{ const X=st.S[sd], q=XI&&XI[sd].u[u]; if(D30)return !!(q&&u>0&&X.subs<SC26.subs&&!st.done&&X.chg[u]<X.on[u].length&&scSub30(q,X.on[u],X.off[u]));
    return !!(q&&u>0&&q.av==="both"&&!X.chg[u]&&X.subs<SC26.subs&&!st.done) };
  const winAv=sd=>{ const X=st.S[sd], s=st.seg; return s===SC26.ht||!!X.win[s]||Object.keys(X.win).length<SC26.windows+(s>=SEGS?1:0) };
  const doSub=(sd,u)=>{ if(D30)return doSub30(sd,u); const X=st.S[sd], q=XI[sd].u[u], was=X.on[u]; X.on[u]=1-was; X.chg[u]=1; X.subs++; if(st.seg!==SC26.ht)X.win[st.seg]=1;
    const G=SC26.grp[u]; X.E[G]+=(scLegs0(X.on[u]?q.cb:q.cs)-X.E[G])*SC26.sh[u]; if(u===1)X.booked=0;
    X.slog.push([st.seg,u]); subMark(sd,G);
    (st.subEv=st.subEv||[]).push({side:sd,k:"sub",u:u,pin:X.on[u]?q.nb:q.ns,pout:X.on[u]?q.ns:q.nb}) };
  // engine 30: the man off (the least in his legs at kick-off, the lower rated on a tie) for the best man on the bench;
  // the change freshens its share of the line's legs, as before
  const doSub30=(sd,u)=>{ const X=st.S[sd], q=XI[sd].u[u], c=scSub30(q,X.on[u],X.off[u]); if(!c)return;
    X.on[u]=X.on[u].map(j=>j===c.out?c.in:j); X.off[u].push(c.out); X.chg[u]++; X.subs++; if(st.seg!==SC26.ht)X.win[st.seg]=1;
    const G=SC26.grp[u]; X.E[G]+=(scLegs0(c.ci)-X.E[G])*SC26.sh[u]; if(u===1)X.booked=0;
    X.slog.push([st.seg,u,c.out,c.in]); subMark(sd,G);
    (st.subEv=st.subEv||[]).push({side:sd,k:"sub",u:u,pin:c.nin,pout:c.nout}) };
  // round 121 (Ian: "you can substitute anyone for anyone"; choose who comes off): your change by name, the man coming off
  // and the man going on, both of the unit; the same bookkeeping as doSub30
  const doSub30x=(sd,u,jin,jout)=>{ const X=st.S[sd], q=XI[sd].u[u], mi=q.m.find(x=>x.j===jin), mo=q.m.find(x=>x.j===jout); if(!mi||!mo)return;
    X.on[u]=X.on[u].map(j=>j===jout?jin:j); X.off[u].push(jout); X.chg[u]++; X.subs++; if(st.seg!==SC26.ht)X.win[st.seg]=1;
    const G=SC26.grp[u]; X.E[G]+=(scLegs0(mi.c)-X.E[G])*SC26.sh[u]; if(u===1)X.booked=0;
    X.slog.push([st.seg,u,jout,jin]); subMark(sd,G);
    (st.subEv=st.subEv||[]).push({side:sd,k:"sub",u:u,pin:mi.n,pout:mo.n}) };
  st.actOk=(side,id)=>{ if(String(id).indexOf("cm:")===0)return !!(XI&&ENGINE_V>=35&&humans[side]&&!st.done&&SC_CM[String(id).slice(3)]&&((st.cm&&st.cm[side])||"asst")!==String(id).slice(3));
    if(!XI||!D30||!humans[side]||st.done)return false; const [u,jin,jout]=String(id).slice(1).split(":").map(Number), X=st.S[side], q=XI[side].u[u];
    return !!(q&&u>0&&X.subs<SC26.subs&&winAv(side)&&X.on[u].indexOf(jout)>=0&&X.on[u].indexOf(jin)<0&&X.off[u].indexOf(jin)<0&&q.m.some(x=>x.j===jin)) };
  // the computer's pick (and your assistant's): the line whose legs are lowest, unless the man behind is much worse
  const subPicks=(sd,n)=>{ const X=st.S[sd], Q=XI[sd];
    return [1,2,3,4,5].filter(u=>subAv(sd,u)).map(u=>{ const q=Q.u[u], c=D30?scSub30(q,X.on[u],X.off[u]):null, dq=D30?c.rin-c.rout:X.on[u]?q.s-q.b:q.b-q.s, legs=1-X.E[SC26.grp[u]];
      return {u:u,dq:dq,legs:legs,v:legs*40+dq} }).filter(c=>c.dq>-SC26.keep||c.legs>0.5).sort((a,b)=>b.v-a.v||a.u-b.u).slice(0,n).map(c=>c.u) };
  const autoSubs=(sd,n)=>{ if(!winAv(sd))return; subPicks(sd,n).forEach(u=>doSub(sd,u)) };
  const queueCall=(side,dp)=>{ if(!humans[side]||st.asked[dp.k+(dp.stage||"")+side])return;
    st.asked[dp.k+(dp.stage||"")+side]=true; st.queue.push({side:side,dp:dp}) };
  // the computer: chase a deficit late, see out a lead, the home side goes for the win
  const cpuMode=(side,s)=>{ const L=lead(side);
    if(s>=13&&L<0)return "push"; if(s>=13&&L>=1)return "sit";
    if(s>=13&&L===0&&side==="home")return "win";
    // engine 26, the top flight: the stronger away side goes for the win too (a favourite chases the three points)
    if(s>=13&&L===0&&XI&&XI.gf>1&&SC26.awayW&&gap<0)return "win"; return st.mode[side] };
  const modeOf=(s,side)=>{ const L=humans[side]&&st.late[side];
    if(L==="auto"||!humans[side])return cpuMode(side,s);
    return L||st.mode[side] };
  /* the computer's reads and changes */
  // it reads the other side right about half the time, and otherwise leaves it
  const readIt=(side,p)=>{ if(rng.r()<p){st.S[side].ctr=APPROACH[st.S[other(side)].app].counter; st.S[side].prepd=false; st.S[side].ctrMine=false} };
  const cpuRead=(side,p)=>{ if(!humans[side])readIt(side,p) };
  const assistantRead=(side,stage)=>readIt(side,stage===2?0.3:0.45);
  // the flank: spotted about four times in ten
  const aimIt=(side)=>{ if(rng.r()<0.4)st.S[side].aim=st.S[other(side)].weak };
  /* 60.993: a star hurt in a big game (core 59_playhurt.js). Nobody comes back on once he is off, so it is asked while he is still being looked at */
  const PX=st.ph=XI&&D30&&typeof phDeal==="function"?phDeal(ctx,humans):null, pxU=PX?PX.i%POS.length:0, pxOn=()=>st.S[PX.side].on[pxU].indexOf(PX.i)>=0;
  const pxIn=()=>{ const X=st.S[PX.side], q=XI[PX.side].u[pxU]; return X.subs<SC26.subs&&winAv(PX.side)?q.m.filter(x=>X.on[pxU].indexOf(x.j)<0&&X.off[pxU].indexOf(x.j)<0).sort((a,b)=>b.r-a.r||a.j-b.j)[0]||null:null };
  const pxE=(ev)=>{ (st.subEv=st.subEv||[]).push(ev) };
  const pxOff=()=>{ const z=pxIn(); if(z)doSub30x(PX.side,pxU,z.j,PX.i); return z };
  /* what he costs his side while he plays hurt, in Elo: part of what he is worth over the man who would come on */
  const pxLose=sd=>{ if(!PX||PX.side!==sd||PX.st!=="on"||!pxOn())return 0; const X=st.S[sd], q=XI[sd].u[pxU], z=PX.zj!=null?PX.zj:null; if(z==null)return 0; const on=X.on.map((a,u)=>u===pxU?a.map(j=>j===PX.i?z:j):a); return phLose(PX)*Math.max(12,scXiElo30(XI[sd],X.on)-scXiElo30(XI[sd],on)) };
  const pxSeg=(d,s)=>{ if(!PX||!d)return d; const sd=PX.side;
    if(!PX.st){ if(s+1===PX.at&&pxOn()){ const z=pxIn(); if(z&&Math.abs(st.h-st.a)<=PH.soccer.reach){ PX.bk=z.n; PX.zj=z.j; d.ev.push(Object.assign({m:s*5+5},phDown(PX,st.drives.length))) } else PX.at=-1 } else if(s+1>=PX.at)PX.at=-1 }
    else if(PX.st==="on"){ if(!pxOn())PX.st="ok"; else if(s+1<SEGS&&pxIn()&&phAgain(PX,PX.left)){ d.ev.push(Object.assign({m:s*5+5},phBreak(PX,st.drives.length))); pxOff() } }
    return d };
  const pxDue=s=>{ if(!PX)return false; if(PX.due){ PX.due=0; pxOff() } if(PX.st!=="ask"||PX.asked)return false; if(!pxOn()){ PX.st="ok"; return false }   /* you have changed him yourself */ const sd=PX.side; PX.left=SEGS-s;
    if(!humans[sd]){ PX.st=phRule(PX,lead(sd),1); pxE(phEv(PX,PX.st==="on"?"stay":"off",{stay:1,bk:null})); if(PX.st==="off")pxOff(); return false }
    PX.asked=1; queueCall(sd,phCard(PX,{at:`He went down off the ball. ${PX.bk} is warming up.`})); return st.queue.length>0 };
  const segment=(s,lenF)=>{   /* round 154: lenF scales a stretch to a part of the usual five minutes, which is what added time is */
    const H=st.S.home, A=st.S.away, e=(gap+(XI?(xiE("home")-xiE("away")-(PX?pxLose("home")-pxLose("away"):0))*GS:0))*SC.edge, ev=[];
    if(st.subEv){ st.subEv.forEach(x=>ev.push(Object.assign({m:Math.max(1,s*5)},x))); st.subEv=null }   // engine 26: the changes made as this stretch starts
    const m={home:modeOf(s,"home"), away:modeOf(s,"away")};
    const rateOf=(side)=>{
      const X=st.S[side], O=st.S[other(side)], ap=APPROACH[X.app], oap=APPROACH[O.app];
      let own=ap.own*oap.opp*(AGGR[m[side]]||AGGR.balanced).own*(AGGR[m[other(side)]]||AGGR.balanced).opp;
      // counters: yours against their approach, theirs against yours
      if(X.ctr&&!(st.tn&&st.tn[other(side)])){ if(COUNTERS[X.ctr].beats===O.app)own*=SC.counter.own; else own*=SC.misread }
      if(st.tn&&st.tn[other(side)])own*=TN.soccer.opp;
      if(st.tn&&st.tn[side])own*=1+tnWorth(st,side,X.app); else   /* 60.98: they have changed how they stop you (core 58_turn.js) */
      if(O.ctr&&COUNTERS[O.ctr].beats===X.app)own*=SC.counter.opp;
      if(X.prepd)own*=COUNTERS[X.ctr].beats===O.app?SC.prepped.own:SC.misprep.own;
      if(O.prepd)own*=COUNTERS[O.ctr].beats===X.app?SC.prepped.opp:SC.misprep.opp;
      if(X.aim)own*=(X.aim===O.weak?SC.flank.right:SC.flank.wrong);
      // legs: your attack and midfield make chances, their defence and midfield stop them
      const myLegs=(X.E[2]*0.6+X.E[1]*0.4), theirLegs=(O.E[0]*0.6+O.E[1]*0.4);
      own*=(1-SC.tiredOwn*(1-myLegs))*(1+SC.tiredOpp*(1-theirLegs));
      if(X.red)own*=SC.red.own; if(O.red)own*=SC.red.opp;
      // round 95: going at them pays against a back line that's gone and opens you up against fresh legs; keeping the ball
      // is the steady way, a little better against tired legs too (they can't get it back)
      { const zo=scLegsZ(O), zx=scLegsZ(X); if(m[side]==="upress")own*=SC18.a0+SC18.a1*zo; else if(m[side]==="uprobe")own*=(SC18.k0+SC18.k1*zo)*(lead(side)<0?SC18.kd:1);   // behind, keeping it is still a chase: bodies forward, patiently
        const mo=m[other(side)]; if(mo==="upress")own*=SC18.ao-SC18.ao1*zx; else if(mo==="uprobe")own*=SC18.ko-SC18.ko1*zx }
      return own*makeF(side,m[side],m[other(side)])*lateF(side,s)*ampF(side);
    };
    const fH=finF("home"), fA=finF("away");
    const G0=(scV12()?SC.goals*SC12.g:SC.goals)*(XI&&XI.gf||1)*scWxMul();   /* round 153: the weather */   // engine 26: the division's own scoring
    const LF=(typeof lenF==="number"&&lenF>0)?lenF:1;   /* round 154: a short stretch makes proportionally fewer chances */
    let lamH=G0/SEGS*LF*Math.exp(e/2)*rateOf("home")*fH;
    let lamA=G0/SEGS*LF*Math.exp(-e/2)*rateOf("away")*fA;
    if(cldOn(ctx)&&s>=CLD.from.soccer){ lamH*=CLD.quiet.soccer; lamA*=CLD.quiet.soccer }
    if(s>=12&&st.h!==st.a){ if(st.h<st.a){lamH*=1+SC.chase;lamA*=1+SC.exposed} else {lamA*=1+SC.chase;lamH*=1+SC.exposed} }
    const C42=scV42()&&D30;   // engine 42: the stretch as possessions by named men (sc42Stretch)
    const t0=s*5;
    const minute=()=>t0+1+rng.int(5);
    let gH,gA,ch42=null;
    // engine 43: this stretch's bookings, decided first (as before, a press and a chase make more; a booked defender can
    // see a second) and made inside the stretch on a move of theirs that we lose, so a man sent off plays no chain after
    if(C42&&scV43()){ const K={}; ["home","away"].forEach(sd=>{ const X=st.S[sd], md=m[sd], p=SC.yellow*(X.app==="press"?1.35:1)*(md==="push"?1.3:1)*(lead(sd)<0?1.1:1)*(XI[sd]&&XI[sd].u[0].m[0]&&XI[sd].u[0].m[0].L?sc43AggF(X,XI[sd]):1);
        if(rng.r()<p*(scXV()?SCX.yel:1)){ const bu=X.bookedJ==null?-1:X.on.findIndex(J=>J&&J.indexOf(X.bookedJ)>=0);   // (a booked man taken off sees no second)
          const red=!!(X.booked&&!X.red&&bu>=0&&rng.r()<0.42*(scXV()?SCX.second:1)); K[sd]={red:red,bu:bu,at:rng.r()*(red?0.6:1)} } if(scXV()&&!K[sd]&&XI[sd]&&XI[sd].u[0].m[0]&&XI[sd].u[0].m[0].L){ const q=scStraight(rng,X,XI[sd],p/SC.yellow); if(q)K[sd]=q } }); st.c43=K }
    if(C42)st.m43=m;
    if(st.spk){ lamH*=1-SCX.pen.g; lamA*=1-SCX.pen.g }
    if(C42){ /* engine 60.99998: a side four up eases off, six up more (there were four wins by ten in 24 seasons; the real league has had none) */ if(truV()){ const L9=st.h-st.a, k9=Math.abs(L9)>=6?0.3:Math.abs(L9)>=4?0.6:1; if(k9<1){ if(L9>0)lamH*=k9; else lamA*=k9 } }
      const r=sc42Stretch(rng,s,st,XI,{home:lamH,away:lamA},{home:fH,away:fA},ev);
      if(st.cld&&st.cld.s===s&&!st.cld.done){ const C=st.cld, a=C.att?C.w2:other(C.w2), o=other(a), [p,as]=cldPlay(C), X=st.S[a], Q=XI[a], man=(q,L)=>{ for(const k of [L[rng.int(L.length)],3,4,5,2,1]){ const z=sc42Man(rng,X,q,k); if(z)return z } return null }; C.done=1; const sh=man(Q,{wing:[5,5,4],through:[5,5,4],distance:[3,3,4],far:[1,1,5],near:[5,1,4],edge:[3,3,4]}[as]), kp=sc42Man(rng,st.S[o],XI[o],0);
        if(sh){ let am=null; for(let t=0;t<5&&!am;t++){ const z=man(Q,{wing:[4,2],through:[3,4],distance:[3,4],far:[3,4],near:[3,4],edge:[3,4]}[as]); if(z&&z.j!==sh.j)am=z } const pg=p*Math.exp((a==="home"?e:-e)/2), go=rng.r()<pg?"g":rng.r()<0.52?"v":"x", A=[]; const w=man(Q,[3,2]); if(w&&!/far|near|edge/.test(as))A.push([w.u,w.j,"p",w.n]); if(am)A.push([am.u,am.j,"a",am.n]); A.push([sh.u,sh.j,"s",sh.n]); if(go==="v"&&kp)A.push([0,kp.j,"v",kp.n]);
          r.ch.unshift({sd:a,m:t0+1,st:"won",a:A,o:go,cp:as}); if(go==="g")r[a==="home"?"h":"a"]++;
          ev.unshift(Object.assign({m:t0+1,side:a,k:go==="g"?"goal":go==="v"?"save":"miss",u:rng.int(100),nm:sh.n,un:POS[sh.u].p,cp:as},go==="g"&&am?{as:am.n}:null,go==="v"&&kp?{gk:kp.n}:null)) } }
      { const C=st.spC; if(C&&C.s===s&&!C.done&&C.t){ C.done=1; const a=C.sd, t=C.t, kp=sc42Man(rng,st.S[other(a)],XI[other(a)],0); let go=C.r1<t.p?"g":C.r2<SPK.saved?"v":"x"; if(go==="v"&&!kp)go="x"; C.o=go; const A=[[t.u,t.j,"s",t.n]]; if(go==="v")A.push([0,kp.j,"v",kp.n]);
          r.ch.unshift({sd:a,m:C.m,st:"won",a:A,o:go,x9:"pen",spk:1}); if(go==="g")r[a==="home"?"h":"a"]++; if(C.lg)C.lg.read=spkRead(C);
          ev.unshift(Object.assign({m:C.m,side:a,k:go==="g"?"goal":go==="v"?"save":"miss",u:C.u%100,nm:t.n,un:POS[t.u].p,x9:"pen"},C.lg?{pk:1}:null /* you were asked who takes it: the picture shows at once how it was won */,go==="v"?{gk:kp.n}:null)) } }
      gH=r.h; gA=r.a; ch42=r; st.h+=gH; st.a+=gA;
      // shots and the chances the commentary calls, from the chains: every shot a shot, every save on target
      ["home","away"].forEach(sd=>{ const X=st.S[sd], C=r.ch.filter(c=>c.sd===sd), shots=C.filter(c=>c.o!=="t"&&c.o!=="out").length, sot=C.filter(c=>c.o==="g"||c.o==="v").length;
        X.sh+=shots; X.sot+=sot; st.lines[sd==="home"?"h":"a"].sog+=sot;
        // the big chances read out: engine 41 called about 0.9 a unit of chance, 55% saves; here each save the chains made
        // is read out at 0.9 x 0.55 / sotK and each miss at 0.9 x 0.45 / (shotK - sotK), the same counts
        C.filter(c=>(c.o==="v"||c.o==="x")&&!c.cp&&!c.spk).forEach(c=>{ if(!(rng.r()<(c.o==="v"?0.9*0.55/SC42.sotK:0.9*0.45/(SC42.shotK-SC42.sotK)))&&c.x9!=="pen")return; const shm=c.a.find(z=>z[2]==="s"); const gk=c.a.find(z=>z[2]==="v"); ev.push(Object.assign({m:c.m,side:sd,k:c.o==="v"?"save":"miss",u:rng.int(100),nm:shm?shm[3]:undefined,un:shm?POS[shm[0]].p:undefined,gk:gk?gk[3]:undefined},c.x9?{x9:c.x9}:null)) }) }) }
    else{ gH=poisson(rng,lamH); gA=poisson(rng,lamA);
    for(let i=0;i<gH;i++)ev.push({m:minute(),side:"home",k:"goal",u:rng.int(100)});
    for(let i=0;i<gA;i++)ev.push({m:minute(),side:"away",k:"goal",u:rng.int(100)});
    st.h+=gH; st.a+=gA; }
    // shots, big chances that didn't go in
    if(!C42)[["home",lamH/fH,gH],["away",lamA/fA,gA]].forEach(([sd,lam,g])=>{   // the chances: Finishing turns more into goals, not more into shots
      const X=st.S[sd]; let shots=g+poisson(rng,lam*3.4), sot=g+Math.min(shots-g,poisson(rng,lam*1.1));
      // a chance the commentary calls (a save, a miss) is a shot in the numbers too:
      // a match once showed 0 shots and two great saves (same draws, same order)
      if(poisson(rng,lam*0.9)>0){ const e={m:minute(),side:sd,k:rng.r()<0.55?"save":"miss",u:rng.int(100)}; ev.push(e);
        if(e.k==="save")sot=Math.max(sot,g+1); shots=Math.max(shots,sot+(e.k==="miss"?1:0)) }
      X.sh+=shots; X.sot+=sot; st.lines[sd==="home"?"h":"a"].sog+=sot;
    });
    // the tells: what each side's approach puts in the numbers
    ["home","away"].forEach(sd=>{ const X=st.S[sd], O=st.S[other(sd)];
      const l=poisson(rng,0.55*(O.weak==="left"?SC.flankTell:1)), r=poisson(rng,0.55*(O.weak==="right"?SC.flankTell:1));
      X.fl[0]+=l; X.fl[1]+=r; if(l!==r)X.flLast=l>r?"left":"right"; });
    ["home","away"].forEach(sd=>{ const X=st.S[sd], t=TELL[X.app], T=X.tell;
      if(ch42){ const c=ch42.T[sd]; T.to+=c.to; T.cr+=c.cr; T.lb+=c.lb }   // engine 43: counted off the chains
      else{ T.to+=poisson(rng,t[0]); T.cr+=poisson(rng,t[1]); T.lb+=poisson(rng,t[2]) }
      T.pos+=t[3]+rng.gauss(0,6); T.n++;
      // the same numbers since half-time, for the second-half read: the whole-match ones mostly
      // describe the first half (Instinct: they lagged the change). No dice of their own.
      // the whole match too, never reset: the read's own numbers start again when they change their
      // approach at half-time, and the "whole match" column showed the same as "since half-time" (Instinct)
      { const W=X.tellAll=X.tellAll||{to:0,cr:0,lb:0,pos:0,n:0}, k=X.tellLast||{to:0,cr:0,lb:0,pos:0,n:0};
        W.to+=T.to-k.to; W.cr+=T.cr-k.cr; W.lb+=T.lb-k.lb; W.pos+=T.pos-k.pos; W.n+=T.n-k.n }
      if(st.seg>=9){ const U=X.tell2=X.tell2||{to:0,cr:0,lb:0,pos:0,n:0}, k=X.tellLast;
        if(k){ U.to+=T.to-k.to; U.cr+=T.cr-k.cr; U.lb+=T.lb-k.lb; U.pos+=T.pos-k.pos; U.n+=T.n-k.n } }
      X.tellLast={to:T.to,cr:T.cr,lb:T.lb,pos:T.pos,n:T.n};
      // a line of commentary on it, now and then; once in a while a misleading one
      if(rng.r()<0.32){ const k=rng.r()<SC.cueTrue?X.app:rng.pick(APPROACH_KEYS), u=rng.int(100);
        ev.push({m:minute(),side:sd,k:"cue",cue:k,u:u}); if(u%3===0)X.lastCue=k }   // the ones the commentary reads out
    });
    // legs
    ["home","away"].forEach(sd=>{ const X=st.S[sd], ap=APPROACH[X.app], md=m[sd];
      const hard=(md==="push"||md==="win")?1.25:(md==="sit"||md==="point")?0.9:md==="safe"?1.12:1;
      const lf=legsF(sd); [0,1,2].forEach(u=>{ X.E[u]=Math.max(0,X.E[u]-SC.drain*ap.legs[u]*X.F[u]*hard*lf*(0.85+rng.r()*0.3)) }) });
    // bookings: a press and a chase make more; a booked centre-back can see red
    ["home","away"].forEach(sd=>{ const X=st.S[sd], md=m[sd];
      const p=SC.yellow*(X.app==="press"?1.35:1)*(md==="push"?1.3:1)*(lead(sd)<0?1.1:1);
      if(C42&&scV43())return;   // engine 43: the bookings were made inside the stretch (sc43Card)
      if(rng.r()<p){
        if(X.booked&&!X.red&&rng.r()<0.42){ X.red=true; X.booked=0; ev.push({m:minute(),side:sd,k:"red"}) }
        else{ const def=rng.r()<0.45; if(def)X.booked=1; ev.push({m:minute(),side:sd,k:"yellow",def:def,u:rng.int(100)}) }
      }
    });
    ev.sort((x,y)=>x.m-y.m);
    // momentum: the home side's share of the play in this spell
    const mom=ch42?Math.max(0.12,Math.min(0.88,ch42.share)):Math.max(0.12,Math.min(0.88,lamH/(lamH+lamA)+rng.gauss(0,0.07)));   // engine 42: the share of the possessions
    const d={seg:s,h:gH,a:gA,sh:st.h,sa:st.a,shots:[0,0],pp:[false,false],en:null,ot:0,mom:mom,ev:ev,
      E:{home:H.E.map(x=>Math.round(x*100)),away:A.E.map(x=>Math.round(x*100))},
      T:{home:Object.assign({},H.tell),away:Object.assign({},A.tell)},
      T2:{home:H.tell2?Object.assign({},H.tell2):null,away:A.tell2?Object.assign({},A.tell2):null},
      TA:{home:H.tellAll?Object.assign({},H.tellAll):null,away:A.tellAll?Object.assign({},A.tellAll):null},
      st:{home:[H.sh,H.sot],away:[A.sh,A.sot]}};
    if(ENGINE_V>=22){ d.ap={home:H.app,away:A.app}; d.md={home:m.home,away:m.away}; if(st.subQ&&(st.subQ.home.length||st.subQ.away.length)){ d.sub=st.subQ; st.subQ=null } }   // round 108: how each side is playing and the mode it played the stretch in (the computer's late push or sit too), for the pitch (no draws)   // round 108: how each side is playing, for the pitch (no draws)
    if(XI){ if(s===0){ d.xi0={home:D30?H.on0.map(a=>a.slice()):H.on0.slice(),away:D30?A.on0.map(a=>a.slice()):A.on0.slice(),fm:{home:XI.home.fm,away:XI.away.fm}}; if(D30)d.xi0.v=30 }
      /* Round 154, engine 54: the XI above is ROSTER INDICES, and a roster re-packs when a man leaves, so a box
         built from it credits whoever now holds the slot, or drops him. Measured: Everton's Marcus Morgan scored
         twice at step 28, moved to Leeds, and his two goals and two shots fell out of that match's box while the
         panel, which reads the events, still named him. So the record now also carries WHO PLAYED: his stable rid
         and his name, which no transfer changes. Old careers have no .men and fall back to the indices. */
      if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=54&&s===0&&typeof SEA!=="undefined"&&SEA&&SEA.roster){
        const TM=ctx&&ctx.tm, mk=t=>{ const R=(t&&SEA.roster[t])||[], o={}; R.forEach((m,i)=>{ if(m&&m.rid)o[i]={rid:m.rid,n:m.n,p:m.p} }); return o };
        if(TM&&TM.home&&TM.away)d.xi0.men={home:mk(TM.home),away:mk(TM.away)} }
      ["home","away"].forEach(sd=>{ const L=st.S[sd].slog.filter(x=>x[0]===s); if(L.length){ d.sb=d.sb||{home:[],away:[]}; d.sb[sd]=L.map(x=>D30?x.slice(1):x[1]) } }) }   // engine 30: a change is [unit, the man off, the man on] (slots)   // engine 26: who started, and the changes as this stretch began (55_squad's minutes)
    if(ch42){ Object.defineProperty(d,"ch",{value:ch42.ch,enumerable:false,writable:true}); d.cz=sc42Pack(ch42.ch) }   // engine 42: the chains, and packed (kept with your games)
    st.drives.push(d); return d;
  };
  const koWords=c=>{ if(ctx&&ctx.np&&c&&c.ko){ const z=s=>s.replace("take it to extra time","take it to penalties").replace("for extra time","for penalties").replace("extra time if it comes","penalties if it comes to that"); c.np=1; c.q=z(c.q); c.opts=c.opts.map(o=>[o[0],z(o[1])]) } return c };   /* no extra time in this tie, so nobody offers it */
  const extraTime=()=>{
    if(ctx&&ctx.np){ const e=(gap+(XI?(xiE("home")-xiE("away"))*GS:0))*SC.edge, p=0.5+Math.tanh(e)*SC.penEdge; st.so=true; st.pens=rng.r()<p?"home":"away";   /* 60.96: level after ninety, and straight to the shoot-out */
      st.drives.push({seg:SEGS,sh:st.h,sa:st.a,so:true,pens:st.pens,h:0,a:0,shots:[0,0],pp:[false,false],ev:[]}); return }
    if(XI)["home","away"].forEach(sd=>{ if(humans[sd]&&benchMine(sd))return; st.seg=SEGS; autoSubs(sd,1) });   // engine 26: one more change, in its own window
    const e=(gap+(XI?(xiE("home")-xiE("away"))*GS:0))*SC.edge; st.ot=1;
    const G0=(scV12()?SC.goals*SC12.g:SC.goals)*(XI&&XI.gf||1)*scWxMul();   /* round 153: the weather */
    let gH, gA, chE=null; const ev=[];
    if(scV42()&&D30){   // engine 42: extra time as six more stretches of chains, the same expected goals
      const LH=G0*SC.etGoals*Math.exp(e/2)*makeF("home","balanced","balanced")*finF("home"), LA=G0*SC.etGoals*Math.exp(-e/2)*makeF("away","balanced","balanced")*finF("away");
      gH=0; gA=0; chE=[]; for(let k=0;k<6;k++){ const r=sc42Stretch(rng,SEGS+k,st,XI,{home:LH/6,away:LA/6},{home:finF("home"),away:finF("away")},ev); gH+=r.h; gA+=r.a; chE=chE.concat(r.ch) }
      ["home","away"].forEach(sd=>{ const X=st.S[sd], C=chE.filter(c=>c.sd===sd); X.sh+=C.filter(c=>c.o!=="t"&&c.o!=="out").length; X.sot+=C.filter(c=>c.o==="g"||c.o==="v").length }) }
    else{ gH=poisson(rng,G0*SC.etGoals*Math.exp(e/2)*makeF("home","balanced","balanced")*finF("home")); gA=poisson(rng,G0*SC.etGoals*Math.exp(-e/2)*makeF("away","balanced","balanced")*finF("away"));
      for(let i=0;i<gH;i++)ev.push({m:91+rng.int(30),side:"home",k:"goal",u:rng.int(100)});
      for(let i=0;i<gA;i++)ev.push({m:91+rng.int(30),side:"away",k:"goal",u:rng.int(100)}) }
    st.h+=gH; st.a+=gA;
    ev.sort((x,y)=>x.m-y.m);
    if(st.h===st.a){ st.so=true; const p=0.5+Math.tanh(e)*SC.penEdge; st.pens=rng.r()<p?"home":"away" }
    if(st.subEv){ st.subEv.forEach(x=>ev.unshift(Object.assign({m:91},x))); st.subEv=null }
    const dE={seg:SEGS,sh:st.h,sa:st.a,ot:1,so:st.so,pens:st.pens||null,h:gH,a:gA,shots:[0,0],pp:[false,false],ev:ev};
    if(XI)["home","away"].forEach(sd=>{ const L=st.S[sd].slog.filter(x=>x[0]===SEGS); if(L.length){ dE.sb=dE.sb||{home:[],away:[]}; dE.sb[sd]=L.map(x=>D30?x.slice(1):x[1]) } });
    if(chE){ Object.defineProperty(dE,"ch",{value:chE,enumerable:false,writable:true}); dE.cz=sc42Pack(chE) }   // (no d.st here: the keeper's saves stay regulation's, as before)
    if(chE&&scV44())dE.st={home:[st.S.home.sh,st.S.home.sot],away:[st.S.away.sh,st.S.away.sot]};   // engine 44: extra time's shots and saves in the box, as its goals and the men's shots are
    st.drives.push(dE);
  };
  // your assistant makes the other change: the most tired unit
  const assistantSub=(side)=>{ const X=st.S[side]; const u=[0,1,2].reduce((a,b)=>X.E[b]<X.E[a]?b:a,0);
    X.E[u]=1; X.subs++; if(u===0)X.booked=0; subMark(side,u) };
  const subMark=(side,u)=>{ if(ENGINE_V>=22){ st.subQ=st.subQ||{home:[],away:[]}; st.subQ[side].push(u) } };   // round 108: the stretch's changes, for the pitch
  st.log=[];            // the person's reads, and what was true (for the result screen)
  const apply=(side,dp,v)=>{
    const X=st.S[side];
    if(dp.k==="rule"){ const C=st.spC; if(!C)return; const j=ruNamed(dp,v)?+String(v).slice(3):-1, t=C.M.find(m=>m.j===j); C.t=t||spkBest(C.M); if(t)st.log.push(C.lg=ruLog(side,dp,v,"")); else st.autoDid=`gave it to ${C.t.n}`; return }
    if(dp.k==="hurt"){ const R=phTake(PX,dp,v,lead(side),1); pxE(phEv(PX,R.to==="on"?"stay":"off",{stay:1,bk:null})); if(R.to!=="on")pxOff(); if(R.log)st.log.push(Object.assign({side},R.log)); else st.autoDid=R.did; return }
    if(dp.k==="turn"){ const R=tnTake(st.tn[side],dp,v); X.app=R.to; if(R.log)st.log.push(Object.assign({side},R.log)); else st.autoDid=R.did; return }
    if(dp.k==="prep"){ if(COUNTERS[v]){ const t=st.S[other(side)].app; X.ctr=v; X.prepd=true; X.ctrMine=true;
      st.log.push({side:side,h:dp.h,k:"prep",pick:v,truth:t,right:COUNTERS[v].beats===t,split:(()=>{const a=Object.values(dp.report).sort((x,y)=>y-x);return a[0]===a[1]?a.filter(x=>x>0).join("-"):false})()}); { const L=st.log[st.log.length-1]; if(L.split)L.unclear=true } { const L=st.log[st.log.length-1], ks=Object.keys(dp.report).sort((a,b)=>dp.report[b]-dp.report[a]); if(!L.split&&COUNTERS[v]&&COUNTERS[v].beats===ks[0]){ L.followed=true; L.fav=ks[0] } }   /* round 71: set up for what the report said most */   // a split report is a coin flip: not graded either way (Grokbot: 3-3 graded "right")
      } else if(v!==undefined&&dp.report){ const t=st.S[other(side)].app, ks=Object.keys(dp.report).sort((a,b)=>dp.report[b]-dp.report[a]);
        // waiting is a decision too, graded on whether the report's favourite was right (Muse, round 39: no trace on the card)
        st.log.push({side:side,h:dp.h,k:"prep",pick:"wait",waited:true,fav:ks[0],truth:t,right:ks[0]!==t,unclear:dp.report[ks[0]]===dp.report[ks[1]]}) } return }
    if(dp.k==="read"&&v==="keep"&&COUNTERS[X.ctr]){ const t=st.S[other(side)].app; st.log.push({side:side,h:dp.h,k:"read",pick:X.ctr,truth:t,right:COUNTERS[X.ctr].beats===t,evid:dp.best,sig:readSig(dp),fe:COUNTERS[X.ctr].beats===dp.best||(ENGINE_V>=21&&readFlags(dp).includes(COUNTERS[X.ctr].beats))}); return }
    if(dp.k==="read"&&COUNTERS[v]){ const t=st.S[other(side)].app; st.log.push({side:side,h:dp.h,k:"read",pick:v,truth:t,right:COUNTERS[v].beats===t,evid:dp.best,sig:readSig(dp),fe:COUNTERS[v].beats===dp.best||(ENGINE_V>=21&&readFlags(dp).includes(COUNTERS[v].beats))}) }
    // a near-even count is a coin flip: not graded (Grokbot: Left 10, Right 9, graded on the truth behind it)
    if(dp.k==="flank"&&(v==="left"||v==="right")){ const t=st.S[other(side)].weak, F=dp.flank||[0,0], near=Math.abs(F[0]-F[1])<=Math.max(1,0.12*(F[0]+F[1]));
      st.log.push({side:side,h:dp.h,k:"flank",pick:v,truth:t,right:v===t,unclear:near}) }
    if(dp.k==="flank"){ if(v==="left"||v==="right")X.aim=v; else aimIt(side); return }
    if(dp.k==="read"){ if(v&&COUNTERS[v]){ if(v!==X.ctr)X.prepd=false; X.ctr=v; X.ctrMine=true } else { const was=X.ctr; if(dp.tn)readIt(side,0.65); else assistantRead(side,dp.stage); st.autoDid=X.ctr!==was&&COUNTERS[X.ctr]?"read them himself and switched to "+COUNTERS[X.ctr].l.split(":")[0].toLowerCase():"read them himself and left the setup as it was" } return }
    if(dp.k==="cha"||dp.k==="chd"){ const e=cldLog(st.cld,dp,v); st.cld.v=e?v:null; if(e)st.log.push(Object.assign({side},e)); else st.autoDid=dp.k==="cha"?"let them play it as they saw it":"left them to it"; return }
    if(dp.k==="corner"||dp.k==="cornerd"){ const C=st.lc, e=sclLog(C,dp,v); C.v=e?v:null; if(e)st.log.push(Object.assign({side},e)); else st.autoDid=dp.k==="cornerd"?"left the marking as it was":C.kp?"sent the goalkeeper up, with nothing left to lose":"kept the goalkeeper at home"; return }
    if(dp.k==="subs"){
      if(v==="wait"){ st.waitSub=st.waitSub||{}; st.waitSub[side]=true; return }
      if(v==="normal"){ assistantSub(side); if(dp.stage===2)assistantSub(side); st.autoDid="changed the most tired unit"; return }
      const u=v==="att"?2:v==="mid"?1:0; X.E[u]=1; X.subs++; if(u===0||v==="card")X.booked=0;
      if(dp.stage===2)assistantSub(side);
      return }
    // late: "keep" holds your plan; "normal" hands it to your assistant (the computer's rule)
    if(dp.k==="late"||dp.k==="final"){ st.late[side]=v==="keep"?st.mode[side]:v==="normal"?"auto":(AGGR["u"+v]?"u"+v:v); if(v==="normal")st.autoDid="played the score: on the attack when behind, deep on a lead, going for the win when level at home"; return }
    st.late[side]=v==="normal"?null:v;
  };
  st.next=function(){
    const fin=()=>({done:true,h:st.h,a:st.a,drives:st.drives,pens:st.pens||null});
    if(st.done)return fin();
    if(st.pendingSide){ const P=st.pendingSide, v=st.answer; st.pendingSide=null; st.answer=null; st.autoDid=null; apply(P.side,P.dp,v) }
    if(st.queue.length){const Q=st.queue.shift(); st.pendingSide=Q;
      const r={ask:Q.dp,mine:Q.side==="home"?st.h:st.a,theirs:Q.side==="home"?st.a:st.h,q:st.seg,side:Q.side};
      st.waiting=r; return r}
    const s=st.seg;
    if(s===0&&!st.p0){st.p0=true; ["home","away"].forEach(sd=>{ const o=other(sd);
      if(humans[sd]&&!humans[o]&&fav[o])queueCall(sd,prepCall(scoutReport(fav[o],(ctx.seed||0)+(o==="home"?1:2)),ctx&&ctx.gp?ctx.gp[o]:null)) });
      if(st.queue.length)return st.next()}
    // two down before the first read: it comes now, not at 25' (Instinct: 0-3 and nothing to decide)
    if(s>=3&&s<5&&!st.r1){ ["home","away"].forEach(sd=>{ if(!humans[sd]||lead(sd)>-2||(st.r1e||{})[sd])return; (st.r1e=st.r1e||{})[sd]=true;
      const d=readCall(1,st.S[other(sd)].tell,st.S[other(sd)].lastCue,null,`${s*5} minutes, ${["","one","two","three","four","five"][-lead(sd)]||-lead(sd)} down`); (st.p1=st.p1||{})[sd]=d.pearl; (st.b1=st.b1||{})[sd]=d.best; queueCall(sd,d) }); if(st.queue.length)return st.next()}
    if(s===5&&!st.r1){st.r1=true; ["home","away"].forEach(sd=>{cpuRead(sd,0.45); if((st.r1e||{})[sd])return;
      { const d=readCall(1,st.S[other(sd)].tell,st.S[other(sd)].lastCue); (st.p1=st.p1||{})[sd]=d.pearl; (st.b1=st.b1||{})[sd]=d.best; queueCall(sd,d) }}); if(st.queue.length)return st.next()}
    if(pxDue(s))return st.next();
    if(s===7&&!st.tnq){ st.tnq=true; if(typeof tnOn==="function"&&tnOn(ctx,humans)&&ctx.sh)["home","away"].forEach(sd=>{ if(!humans[sd])return; const X=st.S[sd], O=st.S[other(sd)], M=ctx.sh[sd], E=ctx.sh[other(sd)], T=X.tell, ans=APPROACH[X.app].counter;
        const C=tnDeal({seed:ctx.seed,side:sd,cur:X.app,known:O.ctr===ans,L:lead(sd),raw:{press:(M.sta+M.tck)/2-E.pas,block:M.pac-E.pac,wing:M.hed-E.hed,direct:M.fin-E.tck}}); if(!C)return; (st.tn=st.tn||{})[sd]=C; O.ctr=ans; O.prepd=false;
        queueCall(sd,tnCard(C,"They've changed how they play you",X.app==="press"?`You've won the ball back in their half ${T.to} times.`:X.app==="wing"?`You've put in ${T.cr} crosses.`:X.app==="direct"?`You've hit ${T.lb} long balls.`:`You've had ${Math.round(50+T.pos/Math.max(1,T.n))}% of the ball.`)) });
      if(st.queue.length)return st.next()}
    if(s===9&&!st.ht){st.ht=true;
      // what the first half's numbers said, before anyone changes: Pearl answers her 25-minute read with it
      st.ht1={home:bestRead(st.S.away.tell),away:bestRead(st.S.home.tell)};
      // half-time: the computer changes its approach now and then, more often when behind
      ["home","away"].forEach(sd=>{ if(humans[sd])return; const X=st.S[sd], Y=st.S[other(sd)], rt=typeof tnOn==="function"&&tnOn(ctx,humans)&&!!Y.ctr&&COUNTERS[Y.ctr].beats===X.app, Q=rt?tnQuit({seed:ctx.seed,side:sd,cur:X.app,right:true,L:lead(sd)}):null;
        if(Q){ X.app=Q.to; X.tell={to:0,cr:0,lb:0,pos:0,n:0}; X.tellLast={to:0,cr:0,lb:0,pos:0,n:0}; X.lastCue=null; (st.tnQ=st.tnQ||{})[other(sd)]=Q }
        else if(!rt&&rng.r()<(lead(sd)<0?0.5:0.25)){ X.app=rng.pick(APPROACH_KEYS.filter(k=>k!==X.app));
          X.tell={to:0,cr:0,lb:0,pos:0,n:0}; X.tellLast={to:0,cr:0,lb:0,pos:0,n:0}; X.lastCue=null } });
      const mem=(sd,d)=>Object.assign(d,{pearl1:(st.p1||{})[sd],ht1:st.ht1[sd]});
      ["home","away"].forEach(sd=>{ const L=lead(sd), hc=L!==0&&Math.abs(L)<=2; if(hc)queueCall(sd,mem(sd,halfCall(L)));   // three up at half, it's gone
        if(humans[sd]){ const f=flankCall(st.S[sd].fl,st.S[sd].flLast); queueCall(sd,hc&&humans[sd]?f:mem(sd,f)) } else aimIt(sd) });   // she says it once
      if(st.queue.length)return st.next()}
    if(s===11&&!st.r2){st.r2=true; ["home","away"].forEach(sd=>{ if(!(typeof tnOn==="function"&&tnOn(ctx,humans)))cpuRead(sd,0.3);
      { const d=readCall(2,st.S[other(sd)].tell,st.S[other(sd)].lastCue,st.S[sd].ctr,undefined,st.S[sd].ctrMine); d.pearl1=(st.p1||{})[sd]; d.best1=(st.b1||{})[sd]; if(st.tnQ&&st.tnQ[sd])tnTell(d,st.tnQ[sd]); queueCall(sd,d) }}); if(st.queue.length)return st.next()}   // what Pearl read at 25
    // round 108: once you've made a change yourself the bench is yours (your assistant made both at 60' and 70' regardless)
    if(!XI){
    if(s===12&&!st.s1){st.s1=true; ["home","away"].forEach(sd=>{ if(!benchMine(sd))assistantSub(sd) }) }
    if(s===14&&!st.s2){st.s2=true; ["home","away"].forEach(sd=>{ if(!benchMine(sd))assistantSub(sd) }) } }
    else if(SC26.auto[s]&&!(st.sA||{})[s]){ (st.sA=st.sA||{})[s]=true; ["home","away"].forEach(sd=>{ if(benchMine(sd))return;
      const X=st.S[sd], n=D30&&s===16?((lead(sd)<=0||Math.min(...X.E)<SC30_LEGS80?1:0)+(lead(sd)<=-2||(lead(sd)<0&&Math.min(...X.E)<SC30_LEGS80)?1:0)):SC26.auto[s]+(s===16&&(lead(sd)<0||Math.min(...X.E)<0.55)?1:0); autoSubs(sd,n) }) }
    if(SC_FINAL&&s===16&&!st.fn){st.fn=true; ["home","away"].forEach(sd=>{ if(Math.abs(lead(sd))>1)return;
      if(scV18()&&humans[sd]){ const rd=X=>Math.round(Math.max(5,Math.min(95,65-25*scLegsZ(X)+rng.gauss(0,SC18.noise))));   // the staff's read of each back line's legs, 0-100; drawn only for a person's side
        queueCall(sd,koWords(finalCall18(lead(sd),st.playoff,{mine:rd(st.S[sd]),theirs:rd(st.S[other(sd)])}))) }
      else queueCall(sd,koWords(finalCall(lead(sd),st.playoff))) }); if(st.queue.length)return st.next()}
    if(s===LATE_SEG&&!st.lt){st.lt=true; ["home","away"].forEach(sd=>{ if(Math.abs(lead(sd))<=1)queueCall(sd,koWords(lateCall(lead(sd),st.playoff))) }); if(st.queue.length)return st.next()}   // at 75', within one goal: 2.4 points a call (test/call-weight.js); at 70' with the modes below sharpened: 5.5. Two up or down, nothing either way
    /* 60.97: in The Moment, one chance in every five minutes is yours to call (core 57_called.js) */
    if(cldOn(ctx)&&s>=CLD.from.soccer&&s<SEGS&&(humans.home!==humans.away)&&st.cldS!==s){ st.cldS=s; const w=humans.home?"home":"away"; st.cld=cldDeal(ctx.seed,s,lead(w),st.cldN=(st.cldN||0)+1); st.cld.w2=w; st.queue.push({side:w,dp:cldCard(st.cld,lead(w))}); return st.next() }
    /* Round 154, engine 54: added time, played before anything is settled, because a goal in it changes the result.
       One stretch scaled to its own minutes, so three added minutes make three minutes' worth of chances and not a
       whole five. The drive carries add:<minutes> so the board can read 90+n and the box can tell it apart from
       extra time, which is a different thing and already carries ot. */
    if(s>=SEGS&&scV54()&&!st.addT&&!st.playoffET){
      const n=scAddedMins(st,ctx&&ctx.seed);
      st.addT=n;
      if(n>0){ const d=segment(s,n/5*(sclOn()?SCL.quiet:1)); if(d)d.add=n; st.seg++; return {drive:d,h:st.h,a:st.a} } }
    /* 60.95: the last corner (56_lastcorner.js), once added time is up */
    if(s>=SEGS&&sclOn()&&XI&&D30&&st.addT&&!st.lcX&&!st.playoffET){ const z=lastCorner(); if(z)return z }
    if(s>=SEGS){ if(st.h===st.a){ if(st.playoff&&!(ctx&&ctx.leg))extraTime(); else st.draw=true } st.done=true; return fin() }
    /* a penalty in this stretch, and who takes it (57_spot.js) */
    if(st.spk===undefined)st.spk=!!(XI&&D30&&scV43()&&ctx.tm&&typeof spkPlan==="function"&&spkPlan(ctx,humans));
    if(st.spk&&st.spS!==s){ st.spS=s; st.spC=null; for(const sd of ["home","away"]){ const r=ruDice(ctx.seed,"pen"+s+sd), x=r(); if(x>=SPK.rate/2/SEGS*Math.exp((sd==="home"?gap:-gap)*SC.edge/2))continue; const M=spkMen(st.S[sd],XI[sd],ctx.tm[sd]||ctx.tm[sd==="home"?0:1],s,lead(sd)); if(!M)continue;
        const C=st.spC={s,sd,m:s*5+1,M,r1:r(),r2:r(),u:Math.floor(r()*1000)}; if(humans[sd]){ st.queue.push({side:sd,dp:spkCard(C,M,lead(sd))}); return st.next() } C.t=spkBest(M); break } }
    const d=pxSeg(segment(s),s); st.seg++;
    return {drive:d,h:st.h,a:st.a};
  };
  const lastCorner=()=>{ if(!st.lc){ const C=sclStart(st,ctx&&ctx.seed,lead); if(!C){ st.lcX=true; return null } st.lc=C; sclLook(C,lead(C.sd),!!humans[C.sd],!!humans[other(C.sd)]) }
    const C=st.lc, a=C.sd, o=other(a), hA=!!humans[a], hD=!!humans[o], on=(X,q,u)=>(X.on[u]||[]).map(j=>{ const m=q.u[u].m.find(x=>x.j===j); return m?{u,j,n:m.n,L:sc43L(q,u,j)||{}}:null }).filter(Boolean);
    const XA=st.S[a], XO=st.S[o], big=[1,5,3].flatMap(u=>on(XA,XI[a],u)).sort((x,y)=>(y.L.hed||0)-(x.L.hed||0));
    if((hA||hD)&&!C.asked){ C.asked=1; const w=hA?a:o; queueCall(w,sclCard({k:hA?"corner":"cornerd",n:C.n,sh:C.sh,i:C.i,lead:lead(w),add:st.addT,kp:hA?0:C.kp},big[0]&&String(big[0].n).split(" ").slice(-1)[0])); return st.next() }
    const R=sclPlay(C,hA,hD,lead(a)), r=C.r, m=90+Math.max(5,Math.min(8,st.addT)), ev=[], ch=[], G=(X,q)=>on(X,q,0)[0], gkA=G(XA,XI[a]), gkO=G(XO,XI[o]), pk=L=>L[Math.floor(r()*L.length)];
    const men=C.go==="far"?big.slice(0,1):C.gk&&gkA&&r()<SCL.own?[gkA]:big.concat(on(XA,XI[a],4)), sh=pk(men.length?men:[gkA]), as=pk([3,4,2].flatMap(u=>on(XA,XI[a],u)).filter(x=>x.j!==sh.j).concat([])), go=R[0]==="a"?"g":R[1]?"v":"x";
    const T=[]; if(as)T.push([as.u,as.j,"a",as.n]); T.push([sh.u,sh.j,"s",sh.n]); if(go==="v"&&gkO)T.push([0,gkO.j,"v",gkO.n]); ch.push({sd:a,m,st:"corner",a:T,o:go});
    ev.push({m,side:a,k:go==="g"?"goal":go==="v"?"save":"miss",u:Math.floor(r()*50),nm:sh.n,un:POS[sh.u].p,as:go==="g"&&as?as.n:undefined,gk:go==="v"&&gkO?gkO.n:undefined,lc:"a",kp:C.gk?1:0});
    if(R[0]==="d"){ const f=pk([5,4].flatMap(u=>on(XO,XI[o],u))); if(f){ ch.push({sd:o,m,st:"won",a:[[f.u,f.j,"s",f.n]],o:"g"}); ev.push({m,side:o,k:"goal",u:50+Math.floor(r()*50),nm:f.n,un:POS[f.u].p,lc:"d",eg:C.gk?1:0}) } }
    const g={home:0,away:0}; ch.forEach(c=>{ const X=st.S[c.sd]; X.sh++; if(c.o!=="x"){ X.sot++; st.lines[c.sd==="home"?"h":"a"].sog++ } if(c.o==="g")g[c.sd]++ }); st.h+=g.home; st.a+=g.away;
    const pv=st.drives[st.drives.length-1], d=Object.assign({},pv,{seg:SEGS,h:g.home,a:g.away,sh:st.h,sa:st.a,mom:a==="home"?0.8:0.2,ev,add:st.addT,st:{home:[st.S.home.sh,st.S.home.sot],away:[st.S.away.sh,st.S.away.sot]},lc:[a==="home"?0:1,C.gk?1:0,C.go]}); delete d.sub; delete d.sb; delete d._ev; delete d._sp;
    ["home","away"].forEach(sd=>{ const L=st.S[sd].slog.filter(x=>x[0]>SEGS&&!x.lc); if(L.length){ d.sb=d.sb||{home:[],away:[]}; d.sb[sd]=L.map(x=>{ x.lc=1; return x.slice(1) }) } });   /* a change made as it was about to be taken */
    Object.defineProperty(d,"ch",{value:ch,enumerable:false,writable:true}); d.cz=sc42Pack(ch); st.drives.push(d);
    if(R[2]&&!R[0]){ C.n++; sclLook(C,lead(a),hA,hD) } else st.lcX=true;
    return {drive:d,h:st.h,a:st.a} };
  st.reply=function(v){ st.answer=v; st.waiting=null };
  /* round 108 (engine 22): a change of your own, any time, from the next five minutes: fresh legs in one unit (0 the back,
     1 midfield, 2 up front). Two a match, as your assistant makes; once you make one the bench is yours, and he makes none. */
  st.subsLeft=side=>Math.max(0,(XI?SC26.subs:SC_SUBS)-st.S[side].subs);
  /* engine 26: the live game's own buttons (core setLivePlan "act:<id>", made as the next stretch starts): a change by
     name ("s<unit>": the man behind on for the man on, or the first choice back on for the man who started for him),
     and how you play from here ("app:<approach>": press higher, sit deeper, work it wide, go direct; the computer reads
     you again only at its 25' and 55' reads, as before) */
  st.XI=XI;
  st.subPick=side=>XI?subPicks(side,1)[0]:undefined;
  st.windowsLeft=side=>XI?Math.max(0,SC26.windows-Object.keys(st.S[side].win).length):0;
  st.actsFor=function(side){ if(!XI||!humans[side]||st.done)return [];
    const X=st.S[side], Q=XI[side], left=st.subsLeft(side), wl=st.windowsLeft(side), wOk=winAv(side), sn=n=>String(n||"").split(" ").slice(-1)[0];
    const pk=st.subPick(side), q0=pk!=null?Q.u[pk]:null, c0=D30&&q0?scSub30(q0,X.on[pk],X.off[pk]):null;
    const hint=benchMine(side)?"":c0?` Your assistant: ${sn(c0.nin)} on for ${sn(c0.nout)} (${SC_UNITW[pk]}).`:q0&&!D30?` Your assistant: ${sn(X.on[pk]?q0.ns:q0.nb)} on for ${sn(X.on[pk]?q0.nb:q0.ns)} (${SC_UNITW[pk]}).`:"";
    const grp=`Changes: ${left} of ${SC26.subs} left, ${wl} window${wl===1?"":"s"} (half-time is free).${hint}`;
    const can=left>0&&wOk, subs=!can?[]:[1,2,3,4,5].filter(u=>D30?subAv(side,u):Q.u[u].av==="both"&&!X.chg[u]).map(u=>{ const q=Q.u[u], c=D30?scSub30(q,X.on[u],X.off[u]):null, inN=c?c.nin:X.on[u]?q.ns:q.nb, outN=c?c.nout:X.on[u]?q.nb:q.ns, lg=Math.round(X.E[SC26.grp[u]]*100);
      return {id:"s"+u, l:`${sn(inN)} for ${sn(outN)} (${SC_UNITW[u]}, legs ${lg})`, grp:grp, pend:"On at the next break"} });
    const ag=(subs.length?"":left>0?`No more changes until half-time or a window (${left} left). `:"No changes left. ")+"How we play from here";
    const apps=APPROACH_KEYS.map(k=>({id:"app:"+k, l:SC_APPL[k], on:X.app===k, grp:ag, pend:"From the next five minutes"}));
    return subs.concat(apps) };
  st.act=function(side,id){ if(!XI||!humans[side]||st.done)return false; const X=st.S[side];
    if(id.indexOf("cm:")===0){ if(!(ENGINE_V>=35)||!SC_CM[id.slice(3)])return false; st.cm=st.cm||{}; st.cm[side]=id.slice(3); return true }   // engine 35: who makes the changes
    if(id.indexOf("app:")===0){ const k=id.slice(4); if(!APPROACH[k]||X.app===k)return false; X.app=k; (st.subEv=st.subEv||[]).push({side:side,k:"shift",app:k}); return true }
    if(id[0]==="s"&&id.indexOf(":")>0&&D30){ const [u,jin,jout]=id.slice(1).split(":").map(Number); if(!st.actOk(side,id))return false; st.bench=st.bench||{}; st.bench[side]=true; doSub30x(side,u,jin,jout); return true }   // round 121: a change by name, the man off chosen
    if(id[0]==="s"){ const u=+id.slice(1); if(!subAv(side,u)||!winAv(side))return false; st.bench=st.bench||{}; st.bench[side]=true; doSub(side,u); return true }
    return false };
  if(!XI)st.subNow=function(side,u){ if(ENGINE_V<22||!humans[side]||!(u>=0&&u<=2)||st.done)return false; const X=st.S[side];
    if(X.subs>=SC_SUBS)return false;   // his changes already made count (assistantSub counts them)
    st.bench=st.bench||{}; st.bench[side]=true; X.E[u]=1; X.subs++; if(u===0)X.booked=0; subMark(side,u); return true };
  return st;
}
/* each club's usual approach this season, and the seed for its scouting report */
function clubStyle(t,year){ return rosterStyle(t,year)||APPROACH_KEYS[strHash(t+"|"+year)%APPROACH_KEYS.length] }
/* round 92: the press from Stamina and Tackling, the low block from Positioning, the flanks from Pace, going direct from Heading */
const sportStyleAttrs={press:"Stamina and Tackling",block:"Positioning",wing:"Pace",direct:"Heading"};
function sportStyleScores(R){ const T=scShapeOf(R,null); return {press:T.sta+T.tck, block:T.pos, wing:T.pac, direct:T.hed} }
/* Round 153, engine 53: the weather. One multiplier on the scoring rate, the same for both sides, because a heavy
   pitch is heavy for everyone. Rain and wind take the most off, which is what a wet English afternoon looks like;
   nothing here tells the player what to do about it. */
let SC_WX=null;
const SC_WX_M={ rain:[0.96,0.91], snow:[0.93,0.87], wind:[0.95,0.90], heat:[0.97,0.94], cold:[0.98,0.96] };
function scWxMul(){
  if(!SC_WX||typeof ENGINE_V==="undefined"||ENGINE_V<53)return 1;
  const row=SC_WX_M[SC_WX.kind]; if(!row)return 1;
  return row[Math.max(0,Math.min(row.length-1,(SC_WX.sev||1)-1))] }

function gameCtx(h,a,year,step,sea){ const _S=(typeof sea!=="undefined"&&sea)||(typeof SEA!=="undefined"?SEA:null), _gp={home:gamesPlayedBy(_S,h),away:gamesPlayedBy(_S,a)};  /* round 154: the opponent's real games, for the scouting prior */
   const _lg=_S&&typeof etroV==="function"&&etroV()&&LEAGUE.cup&&LEAGUE.cup.knockFor&&(_S.sched||[]).some(g=>g.week===step&&g.cup&&g.home===h&&g.away===a&&LEAGUE.cup.knockFor(g)===false);   /* 60.95: simmed too, a leg or a league night may end level, as it does when you watch it */
   const _np=_S&&typeof straightPens==="function"&&(_S.sched||[]).some(g=>g.week===step&&g.cup&&g.home===h&&g.away===a&&straightPens(g));   /* 60.96: no extra time in this tie */
   return {...(_lg?{leg:1}:{}),...(_np?{np:1}:{}),tm:{home:h,away:a}, gp:_gp,   /* round 154: makeLiveGame never knew which clubs were playing, which is why the XI could only ever hold roster slots */
    fav:{home:clubStyle(h,year),away:clubStyle(a,year)}, seed:strHash(h+"|"+a+"|"+year+"|"+step),
  sh:scV12()?{home:scShapeT(h),away:scShapeT(a)}:undefined, xi:typeof scXiCtx==="function"?scXiCtx(h,a,sea,step):undefined} }   // engine 26: the team sheets (55_squad)
function playGame(rng, eloH, eloA, planH, planA, opts){
  SC_WX=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=53&&opts&&opts.wx&&!opts.wx.dome)?opts.wx:null;   /* round 153 */
  opts=opts||{};
  const humans=opts.decide?{home:!!opts.userIsHome,away:!opts.userIsHome}:(opts.userSide?{home:opts.userSide==="home",away:opts.userSide==="away"}:{home:false,away:false});   /* round 172: at 63 your club is your club whether you watch or sim */
  const e=makeLiveGame(rng,eloH,eloA,planH,planA,humans,opts.playoff,opts.ctx);
  let guard=0;
  while(guard++<120){
    const r=e.next();
    if(r.done)return {h:r.h,a:r.a,drives:r.drives,ot:e.ot,so:e.so,pens:e.pens||null,draw:e.draw,lines:e.lines};
    if(r.ask){ const v=opts.decide?opts.decide(r.ask,{mine:r.mine,theirs:r.theirs,q:r.q}):null;   /* round 172: at 63 your club is your club when you sim too, and then nobody is there to answer: the game's own fallback (its last option, the assistant) takes it */ e.reply(v||r.ask.opts[r.ask.opts.length-1][0]) }
  }
  return {h:e.h,a:e.a,drives:e.drives,ot:0,draw:e.h===e.a,lines:e.lines};
}
