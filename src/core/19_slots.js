/* ============ engine 63 (round 172): any man in any slot ============

   Ian, in Tier 1 of the 17 December triage, where the triage itself calls it the single biggest roster-shaped ask
   in his list with nothing else covering it: "In all sports you should not have one substitute available for the
   starter. You should be able to substitute anyone for anyone like in real life", with an out-of-position penalty.

   What was already there, read rather than assumed: depth has been FOUR deep since engine 32 (11_deep), but only
   WITHIN A SPOT. Slot i + k*POS.length is the (k+1)th man at spot i, and "the next fit man" only ever means the
   next man down that same column, so no man could cross positions. And the swap that seats men is ALREADY general:
   swapRoles(a,b) -> swapDepth(sea,{i:a,j:b}) exchanges any two slots, moves each man's injury with him and
   re-reads the club's strength (round 82 uses it for baseball's staff roles). So the engine could always seat
   anyone anywhere; what was missing is the cost that makes it a decision instead of a free lunch.

   A man's natural position was never stored: the whole codebase reads `p.p||POS[i%POS.length].p`, deriving it from
   the SLOT. That is sound right up until a man moves. So `np` is stamped at the moment of a cross-position move,
   which is correct because every seating before this engine kept a man in his own column (a promotion swaps i with
   i+POS.length, which leaves i%POS.length alone), so at that moment his slot still names his natural position.

   The cost is in RATING POINTS, taken off what the club's strength counts him for. Never shown as a number
   (Ian's rule): oopWords puts it in words.

   A sport whose POS entries carry no `fam` is untouched, so this rolls out sport by sport without moving any
   other game. */

function oopOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=63 }
/* A sport is only IN this feature once its POS carries families: without them every cost is 0, so a screen gated on
   oopOn alone would offer free cross-position swaps, every one of them labelled "His own spot." The screens gate on
   this, not on the engine alone. */
function oopHas(){ return oopOn()&&typeof POS!=="undefined"&&!!POS.length&&!!POS[0].fam }
function oopNext(){ return typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=63 }

/* HOW MUCH OF A MAN COMES WITH HIM. Not a flat fine: how much of his ability transfers to a spot he does not play.

   The first law here WAS a flat fine, 0.90 of the seat's own `drop`, and it was measurable nonsense. Because a
   subtractive fine is capped at the seat's drop, any man whose rating beat the incumbent by more than that cap paid
   it and still came out ahead, however absurd the move. Brute-forcing all 12,480 swaps over 32 clubs found 23 of
   them: Houston could seat a 74-rated CORNERBACK AT OFFENSIVE TACKLE, pay the full 11, and gain 0.72 rating points.
   No number fixes that; the shape of the law was wrong.

   A corner does not play tackle badly in proportion to how good a corner he is. He plays like a body out there, and
   almost none of what makes him good comes with him. So his effective rating regresses toward a replacement level
   by how far the spot is from his own:

       effective = FLOOR + transfer * (r - FLOOR)

   FLOOR is 20: the lowest rating any of the seven games generates, measured across every man in all of them
   (soccer's fifth tier bottoms out at 20, college football and college basketball at 30, the four pro leagues at
   40). So a man playing a spot he cannot play is worth what the worst professional in the game is worth, which is
   the meaning the law needs. A great player therefore loses more in absolute terms than a poor one, which is the
   point: his edge is what fails to travel.

   It was R_INT-20 (36) first, read off football's scale alone, and soccer measured the fault: with 195 clubs its
   ratings run 20 to 97, so the floor sat well INSIDE the range and 72% of its 333 cross-position gains involved a
   man at or below it, who by construction has nothing left to lose. */
const OOP={fam:0.90, side:0.70, cross:0.40};     /* how much of him travels */
function oopFloor(){ return 20 }

function oopPosAt(slot){ return (typeof POS!=="undefined"&&POS.length)?POS[slot%POS.length]:null }

/* His natural position INDEX: his stamp if he was moved, else his own column. NOTHING ELSE.

   It used to fall back to `p.p`, and the summer measured that as a bug. After one offseason at 63, audited through
   golden's own loader (a probe cannot reach commitOffseason, which needs the draft state the UI builds), two men
   were being CHARGED with nothing stamped: Denver slot 2 by 5 points and Washington slot 3 by 4. The draft and the
   signings place men whose `p.p` disagrees with the column they land in, so computer clubs that had chosen nothing
   were paying for it, and the league moved at 63. The earlier "0 of 18,713 men disagree" was a fresh league at
   kickoff, which never exercised a summer.

   So a `p.p` that disagrees with a man's column is the engine's own roster churn, not a seating, and it costs
   nothing. Only a move someone actually made is charged, and `np` is written solely by the swap. */
function oopNat(p,slot){
  if(!p)return null;
  if(p.np!=null&&p.np>=0)return p.np;
  if(typeof POS==="undefined"||!POS.length)return null;
  return slot%POS.length }

/* Does this slot actually START? Round 151 added `sportXISlots`, because the engine fields eleven in soccer and
   POS.length is six. The control needs it for its WORDS: slot 7 is soccer's second centre back, a starting place,
   so calling it "behind the starter" is simply false, while hockey's line two genuinely is behind line one. */
function oopStarts(t,slot){
  try{ if(typeof sportXISlots==="function"){ const X=sportXISlots(t);
    if(X&&X.men&&X.men.length)return X.men.some(m=>m.j===slot) } }catch(e){}
  return typeof POS!=="undefined"&&POS.length?slot<POS.length:false }

/* A man AS IF he were stamped where he currently sits, for asking what a move WOULD cost.

   The charging functions take one slot and answer "what does it cost that he is sitting here", which is right for
   the engine: an unstamped man is in his own column by definition, so he costs nothing. But the seat list asks a
   different question, "what would it cost to bring the man at slot j to seat i", and passing seat i alone made
   `oopNat` read HIS natural position off the SEAT, so every unstamped candidate looked native to it and the list
   offered a goalkeeper for centre back labelled "His own spot." Drawing the screen is what found it; the words had
   been right until the summer fix removed the `p.p` fallback they had been leaning on. */
function oopAsFrom(p,fromSlot){
  if(!p||p.np!=null||typeof POS==="undefined"||!POS.length)return p;
  const q=Object.assign({},p); q.np=fromSlot%POS.length; return q }

/* stamp every man who is about to move, so his own position survives the move */
function oopStamp(R,slot){
  if(!oopOn()||!R||!R[slot]||typeof POS==="undefined"||!POS.length)return;
  if(R[slot].np==null)R[slot].np=oopNat(R[slot],slot) }

/* what the club loses by seating him here, in rating points (0 when he is where he belongs) */
function oopCostAt(p,slot){
  if(!oopOn()||!p)return 0;
  const seat=oopPosAt(slot), nat0=oopNat(p,slot); if(!seat||nat0==null)return 0;
  const nat=POS[nat0]; if(!nat||!nat.fam||!seat.fam)return 0;        /* a sport without families is untouched */
  if(oopJob(nat)===oopJob(seat))return 0;        /* the same job under a depth label: WR2, D2, SP2, SP3 */
  const t=oopTransfer(nat,seat), F=oopFloor();
  if(p.r==null||p.r<=F)return 0;                                   /* nothing to lose */
  return Math.round(p.r-(F+t*(p.r-F))) }
/* A spot's JOB, which is not always its label. WR2, D2, SP2 and SP3 are DEPTH labels for the same job as WR, D and
   SP: a club's second starting pitcher moving into the first rotation slot is a promotion, not a man out of
   position, and round 82's baseball staff swap runs straight through this code. So those cost nothing, as his own
   spot does. `job` on a POS entry overrides, and anything without one is its own job. */
function oopJob(P){ return (P&&(P.job||P.p))||"" }

/* how far this seat is from his own spot: 0 his own, 1 his family, 2 his group, 3 beyond it. The screens sort on
   this and NOT on the cost, because the cost scales with a man's rating, so ranking by it puts a poor man who loses
   little above a good one who loses more: a 50-rated tackle sorted above a 70-rated one for the same seat. */
function oopTier(p,slot){
  if(!p||typeof POS==="undefined"||!POS.length)return 0;
  const seat=POS[slot%POS.length], n=oopNat(p,slot); const nat=(n!=null)?POS[n]:null;
  if(!seat||!nat||!nat.fam||!seat.fam)return 0;
  if(oopJob(nat)===oopJob(seat))return 0;
  if(nat.fam===seat.fam)return 1;
  if(nat.side&&seat.side&&nat.side===seat.side)return 2;
  return 3 }

/* how much of him travels from his spot to this one */
function oopTransfer(nat,seat){
  return (nat.fam===seat.fam)?OOP.fam
       :(nat.side&&seat.side&&nat.side===seat.side)?OOP.side
       :OOP.cross }

/* HIS EFFECTIVE RATING AT A SPOT: what the club should count him for there. Every rating read that decides how good
   a lineup is must go through this, not through p.r, or the engine contradicts itself: teamRating charged the cost
   while injuryCost still compared raw ratings, so the drop to a displaced man read as if he were in his own spot. */
function oopR(p,slot){ return p?((p.r||0)-oopCostAt(p,slot)):0 }

/* the same, in words, because the game never shows the engine's numbers */
function oopWords(p,slot){
  const c=oopCostAt(p,slot); if(!c)return "";
  const seat=oopPosAt(slot), nat0=oopNat(p,slot), nat=(nat0!=null&&typeof POS!=="undefined")?POS[nat0]:null;
  const where=seat?seat.p:"here", his=nat?nat.p:"his own spot";
  const t=(nat&&seat)?oopTransfer(nat,seat):OOP.cross;
  return t<=OOP.cross?`A ${his} at ${where}: he is lost out there.`
       : t<=OOP.side ?`A ${his} at ${where}: he will struggle.`
       :               `A ${his} at ${where}: close enough to cope.`; }

/* WHICH POSITION A MAN'S STAT LINE SHOULD BE DRAWN FOR. Neither his slot nor his own spot answers it, and both
   break, which two measurements showed in opposite directions:
   - Drawn from the SLOT, a man seated before he has played there is asked for columns his record does not carry.
     Seating a receiver at quarterback took the whole roster screen down with "Cannot read properties of undefined
     (reading 'toLocaleString')", because his stats were a receiver's.
   - Drawn from his OWN spot, a man who HAS played the new position reads nonsense, because his stats are the new
     position's: a back seated at corner for a season read "0 yds, undefined TD (undefined car)" where the slot
     gave the true "69 tkl, 5 INT, 12 PD".
   A stat object does not record which position it is for (`blankStats` writes `{g:0}` plus that position's keys and
   no marker), so the only honest answer is to ask the STATS which columns they carry. The slot wins every tie,
   which is why engine 59 is untouched: a man nobody moved always carries his slot's keys.
   `slot` is OPTIONAL, because one row has no slot to pass: the dynasty page's squad row takes a man and no index,
   and it was handing `statLine` his own `p.p`, the direction measured giving "0 yds, undefined TD (undefined car)".
   With no slot, an unmoved man still resolves to his own position, which is what keeps that row identical at 59. */
function oopStatPos(p,slot){
  if(typeof POS==="undefined"||!POS.length)return "";
  const slotP=(slot==null)?null:POS[slot%POS.length].p, st=p&&p.st2;
  if(!st||typeof STAT_KEYS==="undefined")return slotP||(p&&p.p)||"";
  const has=pos=>{ const ks=STAT_KEYS[pos]||[]; return ks.length&&ks.every(k=>st[k]!==undefined) };
  if(slotP&&has(slotP))return slotP;
  if(oopOn()&&p.np!=null&&POS[p.np%POS.length]){ const own=POS[p.np%POS.length].p; if(has(own))return own }
  /* GATED, both of them. At 59 these are reached exactly when a man's stats do not carry his slot's columns, which
     a summer can cause on its own (it places men whose `p.p` disagrees with where they land), so leaving them open
     would have moved an old career's screen. Engine 59 keeps the slot and draws zeros, which is what the other four
     sports have always done and what the tolerant formatter now lets football do instead of throwing. */
  if(oopOn()&&p.p&&has(p.p))return p.p;
  if(oopOn())for(let z=0;z<POS.length;z++)if(has(POS[z].p))return POS[z].p;   /* whose columns ARE these? */
  return slotP||(p&&p.p)||"" }

/* every man who is not where he belongs, for the screens */
function oopOutOfPlace(R){
  const out=[]; if(!oopOn()||!R||typeof POS==="undefined")return out;
  for(let i=0;i<POS.length&&i<R.length;i++){ const c=oopCostAt(R[i],i); if(c)out.push({i:i,cost:c,words:oopWords(R[i],i)}) }
  return out }
