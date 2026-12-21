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
function oopNext(){ return typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=63 }

/* Rating points off, by how far the seat is from the man's own position.

   ANCHORED IN THE GAME'S OWN NUMBERS, not picked: injuryCost charges a club `P.w*P.drop*R_SLOPE` for having NOBODY
   at a spot, and football's quarterback carries drop 21. Across the ball costs 19, so playing a man completely out
   of position is worth a shade LESS than having no one there, which is the right order: he is a professional
   athlete, but barely a footballer at that spot. Same family is about a fifth of that.
   Measured on pro football, seating the quarterback at corner and the corner at quarterback: the club's strength
   falls 63 Elo from the weight mismatch alone (engine 59, which always did this) and 220 with the cost on, so the
   cost itself is 157 of it. */
const OOP={fam:4, side:11, cross:19};

function oopPosAt(slot){ return (typeof POS!=="undefined"&&POS.length)?POS[slot%POS.length]:null }

/* his natural position INDEX: stamped if he has moved, else his own column */
function oopNat(p,slot){
  if(!p)return null;
  if(p.np!=null&&p.np>=0)return p.np;
  if(typeof POS==="undefined"||!POS.length)return null;
  if(p.p){ const j=POS.findIndex(P=>P.p===p.p); if(j>=0)return j }
  return slot%POS.length }

/* stamp every man who is about to move, so his own position survives the move */
function oopStamp(R,slot){
  if(!oopOn()||!R||!R[slot]||typeof POS==="undefined"||!POS.length)return;
  if(R[slot].np==null)R[slot].np=oopNat(R[slot],slot) }

/* what the club loses by seating him here, in rating points (0 when he is where he belongs) */
function oopCostAt(p,slot){
  if(!oopOn()||!p)return 0;
  const seat=oopPosAt(slot), nat0=oopNat(p,slot); if(!seat||nat0==null)return 0;
  const nat=POS[nat0]; if(!nat||!nat.fam||!seat.fam)return 0;        /* a sport without families is untouched */
  if(nat.p===seat.p)return 0;
  if(nat.fam===seat.fam)return OOP.fam;
  if(nat.side&&seat.side&&nat.side===seat.side)return OOP.side;
  return OOP.cross }

/* the same, in words, because the game never shows the engine's numbers */
function oopWords(p,slot){
  const c=oopCostAt(p,slot); if(!c)return "";
  const seat=oopPosAt(slot), nat0=oopNat(p,slot), nat=(nat0!=null&&typeof POS!=="undefined")?POS[nat0]:null;
  const where=seat?seat.p:"here", his=nat?nat.p:"his own spot";
  return c>=OOP.cross?`A ${his} at ${where}: he is lost out there.`
       : c>=OOP.side ?`A ${his} at ${where}: he will struggle.`
       :               `A ${his} at ${where}: close enough to cope.`; }

/* every man who is not where he belongs, for the screens */
function oopOutOfPlace(R){
  const out=[]; if(!oopOn()||!R||typeof POS==="undefined")return out;
  for(let i=0;i<POS.length&&i<R.length;i++){ const c=oopCostAt(R[i],i); if(c)out.push({i:i,cost:c,words:oopWords(R[i],i)}) }
  return out }
