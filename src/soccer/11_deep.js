/* ============ engine 30 (round 117): soccer's full squad ============
   Ian (Nov 28): real-size squads that play. Until engine 30 a club carried six units (keeper, centre-backs, full-backs,
   midfield, wide, striker) two deep: a first choice and the man behind him, the engine counting a unit as the first
   choice for most of the game and the man behind him for the bench share (rotation), and the pitch's eleven filled
   with "partners" the roster didn't carry. From engine 30 each unit is four deep (slot u + k x 6 is the (k+1)th man in
   unit u: slots 0-11 keep their meaning, 12-23 are the third and fourth men) and the units are places: a formation
   starts so many men in each (4-2-3-1: one keeper, two centre-backs, two full-backs, three in midfield, two wide, one
   striker), the team sheet names all eleven, the men behind them are the bench, and a change brings one of them on for
   one man. Twenty-four men, two of them call-up keepers (they play only when both ahead of them are hurt); Premier
   League squads are 25.

   Strength: the unit weights (posW, and the formation's fmW) are as they were; a unit's rating is now the mean of the
   men it starts, with the bench share (rotation, changes, knocks) on the men behind them. A shape with nobody in a
   unit (3-5-2's wide men) has its wing-backs there. */
const SC30_V=30, SC30_DEPTH=4;
const SC30_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
/* how many each formation starts in each unit (GK, CB, FB, CM, W, ST); the usual (what a rating counts) is 4-2-3-1's,
   the shape clubs play most (54% of Premier League teams' games in 2024-25: 50_game FORMATIONS) */
const SC30_N={"4-2-3-1":[1,2,2,3,2,1], "4-3-3":[1,2,2,3,2,1], "4-4-2":[1,2,2,2,2,2], "3-5-2":[1,3,2,3,0,2], "4-1-4-1":[1,2,2,3,2,1]};
const SC30_NREF=SC30_N["4-2-3-1"];
const scN=(fm,u)=>((fm&&SC30_N[fm])||SC30_NREF)[u];
/* the depth reads a league's level a little differently (the second centre-back starts now); put back so the clubs'
   programs, the board's targets and everything read against them stay where they were (measured: see ARCHITECTURE) */
const SC30_OFF=+(SC30_ENV("SC30_OFF")||1.73);   /* measured (scratch r117 level.js, steady.js): a fresh league reads 18.0 Elo lower than on twelve
   men (four seeds), and the summers' fills (a bench place a step below the club's level, where two deep a backup was filled
   at a starter's) leave it 24 lower again six summers on (twelve men: 1187 fresh, 1209 steady). Put back to the steady
   state: a fresh league reads about 24 above twelve men's fresh, about where twelve men's first summer takes it. */
function scDeep(R){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=SC30_V&&!!R&&R.length>=SC30_DEPTH*POS.length }
/* a new roster, or a summer's: build four deep */
function scDeepNext(){ return ENGINE_NOW>=SC30_V }
function scDeepRoster(R){ return !!R&&R.length>=SC30_DEPTH*POS.length }
let SC30_SL=null;
function scSlots(u){ if(!SC30_SL){ const P=POS.length; SC30_SL=POS.map((_,s)=>Object.freeze(Array.from({length:SC30_DEPTH},(_,k)=>s+k*P))) } return SC30_SL[u%POS.length] }
/* the fit men in unit u, in the roster's order (slots) */
function scFitIn(R,u,H){ return scSlots(u).filter(j=>R&&R[j]&&!(H&&H.has(j))) }
/* round 172 (engine 63): at his EFFECTIVE rating for this spot (core/19_slots.js oopR), so a man seated where he does not belong is counted for what he is worth there. 0 below 63 and 0 for a man in his own spot. */
const scMean=(R,J)=>J.length?J.reduce((t,j)=>t+oopR(R[j],j),0)/J.length:null;
/* a unit's rating as a rating counts it: its first n fit men for most of the game, the next n for the bench share */
/* ROUND 172: A CLUB COULD RAISE ITS OWN RATING BY BENCHING ITS BEST MIDFIELDER, and it had nothing to do with
   positions. `st` is the mean of the first n men and `bn` the mean of the next n, blended by P.bench, so a starter
   contributes (1-bench)/n of himself and a bench man bench/m, where m is how many are actually behind. Those are
   only comparable while n===m. Central midfield is the ONE unit where they differ: 4-2-3-1 fields three (n=3) and
   the column is four deep, so m=1, and a bench man is worth more than a starter as soon as bench > m/(n+m) = 0.25.
   CM's bench is 0.28. Measured on Arsenal: slot 3 held a 94 and slot 21 a 61, and swapping them, which leaves the
   same four men with the same mean of 80.75, RAISED the club 0.29 rating points and 7.06 Elo. It was every one of
   soccer's 386 free same-position swaps, and every example the sweep printed was a CM.
   Capping the bench weight at m/(n+m) makes a bench man worth at most exactly what a starter is worth, so the swap
   pays nothing. Only CM moves: every other unit has m===n, where the cap is 0.5 and no bench weight reaches it.
   GATED ON 63, because any fix here moves soccer's ratings, and engine 59 must stay identical. */
function scUnitR(R,u,H){ const J=scFitIn(R,u,H), n=SC30_NREF[u], P=POS[u]; if(!J.length)return 40;
  const B=J.slice(n,2*n), st=scMean(R,J.slice(0,n)), bn=B.length?scMean(R,B):st;
  const m=B.length||n;
  /* WHAT THE CAP COSTS, measured, and why nothing here compensates it. The cap moves weight off the one weaker
     bench midfielder onto the stronger starting three, lifting every club: mean +0.0645 club rating points across
     all 195, 62 against 63. That cost real scoring, 2.736 goals/game down to 2.649 over 11,600 league games a side
     against soccer's target of 2.75, about five standard errors the wrong way. TWO level corrections were tried
     and BOTH failed: taking the measured mean off SC30_OFF (the club total) left scoring at 2.649, and taking it
     off this unit, where the match engine actually reads it, gave 2.634. So the drop is the SHAPE of the
     reweighting, not any level, and no constant can undo it. Both corrections were reverted rather than kept as
     complexity that measures nothing. The cap stays, because the exploit is a wrong strength model that the
     computer clubs and injuryCost30 both inherit; whether 0.09 goals a game is too high a price for that is Ian's
     call, and it is in RESUME under WAITING ON IAN. */
  const bw=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=63)?Math.min(P.bench,m/(n+m)):P.bench;
  return (1-bw)*st+bw*bn }
function teamRating30(R,H){ let s=0; POS.forEach((P,u)=>{ s+=posW(P)*scUnitR(R,u,H) }); return s+SC30_OFF }
/* a man hurt: what his unit loses (the next man in, the bench behind him); a man on the bench who'd not get a game
   costs nothing */
function injuryCost30(R,idx){ const u=idx%POS.length, k=Math.floor(idx/POS.length), d=scUnitR(R,u)-scUnitR(R,u,new Set([idx]));
  return -posW(POS[u])*(k<SC30_NREF[u]?Math.max(1,d):Math.max(0,d))*R_SLOPE }
/* the order in a unit, best first (a summer's end) */
function scSortUnit(R,u){ const S=scSlots(u), o=S.map(j=>R[j]).filter(Boolean).sort((a,b)=>b.r-a.r); S.forEach((j,k)=>R[j]=o[k]||null) }
/* a man gone from a unit: those behind him move up a place */
function scUpUnit(R,u){ const S=scSlots(u), L=S.map(j=>R[j]).filter(Boolean); S.forEach((j,k)=>R[j]=L[k]||null) }
/* a new squad's depth: how far below the club's level the men who start (k < the usual n) and the bench sit, and
   their ages */
const SC30_LOST=[0,5], SC30_LOBN=[[6,12],[9,16],[12,19]], SC30_GLO=[[0,0],[8,14],[14,20],[16,22]], SC30_AGES=[19,20,21,22,24,26,28,30,32,33];
function scLoOf(u,k){ return POS[u].p==="GK"?SC30_GLO[k]:k<SC30_NREF[u]?SC30_LOST:SC30_LOBN[Math.min(2,k-SC30_NREF[u])] }
/* a summer's filler for a depth place sits near the bottom of the club's level */
const SC30_FILL=JSON.parse(SC30_ENV("SC30_FILL")||"[6,12]"), SC30_FILL1=JSON.parse(SC30_ENV("SC30_FILL1")||"[3,8]");   // the first man on the bench, then the rest
/* a summer's strength read on the engine the next season plays (an old career's summer runs on its old engine) */
function rE30(R){ return atEngine(scDeepNext()?ENGINE_NOW:ENGINE_V,()=>rosterElo(R)) }
/* the offseason's words for a slot: a starter (in the usual shape) or the bench */
function scIsStarter(R,j){ return scDeepRoster(R)?Math.floor(j/POS.length)<SC30_NREF[j%POS.length]:j<POS.length }
/* the man a newcomer at unit u would push off the end (the last of the unit, four deep; the backup, two deep) */
function scEndOf(R,u){ if(!scDeepRoster(R))return R[BK(u)]; const S=scSlots(u); for(let k=S.length-1;k>=0;k--)if(R[S[k]])return S.filter(j=>R[j]).length>=S.length?R[S[k]]:null; return null }
/* what a man adds to his unit, by the places he'd take: the starters (the usual shape) for most of the game, the next
   men for the bench share */
function scGain30(R,p){ const u=p.i%POS.length, n=SC30_NREF[u], P=POS[u], val=x=>x.r+(x.pot-x.r)*0.25;
  const lv=L=>{ const v=L.map(val).sort((a,b)=>b-a), st=v.slice(0,n), bn=v.slice(n,2*n), m=a=>a.length?a.reduce((t,x)=>t+x,0)/a.length:0;
    return (1-P.bench)*m(st)+P.bench*(bn.length?m(bn):m(st)) };
  const L=scSlots(u).map(j=>R[j]).filter(Boolean), before=L.length?lv(L):0, after=lv(L.concat([p]));
  // times the unit's starters: a unit's rating is their mean, so a man 10 better than the second centre-back lifts it 5;
  // counted at his own gap, as two deep counted a new first choice, or clubs valued a star half as much in a unit of two
  // and let him go unsigned (the league's top 1% fell 4.7 over twenty seasons: test/longrun.js)
  return Math.max(0,after-before)*POS[u].w*3*n }
/* in by rating; the last man in the unit drops off (returned; the newcomer himself if he's last) */
function scPlace30(R,p){ const S=scSlots(p.i), L=S.map(j=>R[j]).filter(Boolean).concat([p]).sort((a,b)=>b.r-a.r);
  // a man signed or bought this window (keep) isn't pushed out by a later arrival who wasn't: the newcomer goes instead
  let out=null; if(L.length>S.length){ let k=L.length-1; if(L[k].keep&&!p.keep&&L[k]!==p){ k=L.indexOf(p) }
    // round 120 (Instinct: a target "signed" went straight back out, the lowest-rated in his unit, and joined Chesham): from
    // engine 34 a man you sign (keep) pushes out the last man who isn't one, never himself while there is one
    else if(L[k]===p&&p.keep&&typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=34){ for(let x=L.length-1;x>=0;x--)if(!L[x].keep){ k=x; break } }
    out=L.splice(k,1)[0] }
  S.forEach((j,k)=>R[j]=L[k]||null); return out===p?p:out }
/* a knock in unit u (core Talent.advance picks the unit as before): four deep, one of the men the usual shape starts
   there, by hash (no die moves) */
function sportInjSlot(R,t,u,w){ if(!scDeep(R))return u; const n=SC30_NREF[u%POS.length]; return u+(strHash(t+"|"+w+"|inj")%n)*POS.length }
