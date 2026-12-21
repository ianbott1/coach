/* ============ engine 29 (round 116): basketball's full squad ============
   Ian (Nov 28): real-size squads that play. The pro game has carried fifteen since its front office (slot i + 2 x 5 the
   third man at a spot: the end of the bench), and his minutes and box lines came in at engine 26 (bbLines26: a third
   of the bench's minutes in the bench stretches); but strength, injuries and the team's shape read only the first two
   at each spot. From engine 29 they read all three by their minutes, and college basketball carries fifteen too
   (thirteen scholarships and walk-ons; recruiting classes of about four).
   Minutes by place, a share of a spot's 48 (40): measured from engine 26's box lines on fifteen-man pro rosters (see
   ARCHITECTURE): the starters keep the engine's 80% (BENCH 0.20), and the third man takes his from the bench's, as his
   box minutes do (a third of the bench's minutes in the bench stretches: 6% of a spot's minutes over a season). */
const BB29_V=29, BB29_DEPTH=3;
const BB29_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
const BB29_SH=BB29_ENV("BB29_SH")?JSON.parse(BB29_ENV("BB29_SH")):[0.80,0.14,0.06];
/* the depth reads a league's level lower; put back so programs, the board's targets and the chance stay where they were
   (measured: a fresh league's rosterElo at two and three deep, see ARCHITECTURE) */
const BB29_OFF=+(BB29_ENV("BB29_OFF")||((typeof LEAGUE!=="undefined"&&LEAGUE.id==="ncaab")?0.15:0.32));   // pros 7.8 Elo, three seeds; college: a fresh league and eight summers on, 1491 and 1525 against ten-man 1491 and 1521
function bbDeep(R){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=BB29_V&&!!R&&R.length>=BB29_DEPTH*POS.length }
/* a new roster, or a summer's: build three deep (college; the pros already do) */
function bbDeepNext(){ return ENGINE_NOW>=BB29_V }
/* college: a new roster's end of the bench, this far below the program's level (the backups 6-17) */
const BB29_LO=JSON.parse(BB29_ENV("BB29_LO")||"[9,17]");
/* college on fifteen signs about half again as many newcomers a year (3.7 against 2.5): each a little lower and the
   five-star chance in proportion, so a program's class (and its stars) is worth what it was (measured: steady state) */
const BB29_NC=+(BB29_ENV("BB29_NC")||5), BB29_5S=+(BB29_ENV("BB29_5S")||0.45);   // five-stars 134 in eight seasons (136 on ten); three-deep newcomers otherwise lift the bench
let BB29_SL=null;
function bbSlots(i){ if(!BB29_SL){ const P=POS.length; BB29_SL=POS.map((_,s)=>Object.freeze([s,s+P,s+2*P])) } return BB29_SL[i%POS.length] }
/* the men who play spot i tonight with their share of its minutes: a hurt man out, the next man in; a spot short of
   men plays them more */
function bbMen(R,i,H){ const av=bbSlots(i).filter(j=>R&&R[j]&&!(H&&H.has(j))), out=[]; let tot=0;
  BB29_SH.forEach((s,k)=>{ if(av[k]!=null){ out.push({p:R[av[k]],j:av[k],s:s,k:k}); tot+=s } });
  if(out.length&&tot<0.999)out.forEach(o=>o.s/=tot);
  return out }
/* round 172 (engine 63): at his EFFECTIVE rating for this spot (core/19_slots.js oopR), so a man seated where he does not belong is counted for what he is worth there. 0 below 63 and 0 for a man in his own spot. */
function bbUnitR(R,i,H){ const M=bbMen(R,i,H); return M.length?M.reduce((t,o)=>t+o.s*oopR(o.p,i),0):35 }
function teamRating29(R,H){ let s=0; POS.forEach((P,i)=>{ s+=P.w*bbUnitR(R,i,H) }); return s+BB29_OFF }

/* a summer's strength read on the engine the next season plays (an old career's summer runs on its old engine) */
function rE29(R){ return atEngine(bbDeepNext()?ENGINE_NOW:ENGINE_V,()=>rosterElo(R)) }
