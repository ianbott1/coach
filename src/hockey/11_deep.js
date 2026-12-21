/* ============ engine 28 (round 115): hockey's full squad ============
   Ian (Nov 28): real-size squads that play. Until engine 28 a club carried its first line and pair and its starting
   goalie (slots 0-5) and one man behind each (6-11: the "depth"), and goals the roster didn't carry went to "the fourth
   line". From engine 28 a club carries four men at each forward spot (four lines), four each side of the pairs (three
   pairs and a spare), and two goalies: slot i + k x 6 is the (k+1)th man at spot i, so slots 0-11 mean what they always
   meant (a saved game's slots read the same) and 12-23 are the third and fourth lines, the third pair, the spares.
   Twenty-four men: twelve forwards, eight defencemen, two goalies and two more who are call-ups (they play only when
   both ahead of them are hurt). NHL clubs carry 23, usually two goalies and a spare forward.

   Who plays how much: a line's share of its group's ice time, as NHL lines run (first line about 18-20 minutes at even
   strength and on the power play, the fourth 8-10; first pair 22-24, third 15-17; the starting goalie about 60 of 82
   starts). The user's Lines and ice time choice moves the shares (ride the top line, roll the lines). A hurt man's place
   goes to the next man in, a spare defenceman moves up, and a unit short of men plays them more. */
const HK28_V=28, HK28_DEPTH=4;
const HK28_CAP=[4,4,4,4,4,4];   // every spot four deep: no empty slot for a loop to trip on (the third and fourth goalies are call-ups who don't play)
const HK28_SH={f:{ride:[0.40,0.31,0.19,0.10], bal:[0.35,0.30,0.22,0.13], roll:[0.30,0.28,0.24,0.18]},
               d:{ride:[0.45,0.33,0.22,0],    bal:[0.40,0.33,0.27,0],    roll:[0.36,0.33,0.31,0]},
               g:{ride:[0.85,0.15,0,0],       bal:[0.78,0.22,0,0],       roll:[0.70,0.30,0,0]}};
/* a new squad's depth: how far below the club's level its third and fourth men sit, and their ages (young men
   coming through, veterans hanging on) */
const HK28_LO={2:[7,13],3:[9,16]}, HK28_GLO={2:[12,18],3:[14,20]}, HK28_AGES=[22,24,25,26,27,28,29,30,31,33];
/* goals and assists (75_screens hkDressed): a man's level counts this much (as engine 26's star factor), and a
   defenceman's share of the goals this much more or less (measured against the NHL's leaders: see ARCHITECTURE) */
const HK28_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
const HK28_PS=+(HK28_ENV("HK28_PS")||0.7), HK28_DW=+(HK28_ENV("HK28_DW")||1), HK28_PSA=+(HK28_ENV("HK28_PSA")||1.6);   // round 116: four seasons, points leader 128 and assists leader 83 (0.7: 102 and 59; NHL 121-153)
/* the season plays engine 28 and the roster is the full squad (an old save's roster fills at its summer) */
function hkDeep(R){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=HK28_V&&!!R&&R.length>=HK28_DEPTH*POS.length }
/* a new roster, or a summer's: build the full squad (engine 28 on the season it makes) */
function hkDeepNext(){ return ENGINE_NOW>=HK28_V }
const hkGrp=i=>{ const s=i%POS.length; return s<3?"f":s<5?"d":"g" };
let HK28_SL=null;   // each spot's slots, made once (read on every goal and every strength sum: never changed by a caller)
function hkSlots(i){ if(!HK28_SL){ const P=POS.length; HK28_SL=POS.map((_,s)=>Object.freeze(Array.from({length:HK28_CAP[s]},(_,k)=>s+k*P))) } return HK28_SL[i%POS.length] }
function hkSh(i,dep){ const g=hkGrp(i), k=(dep&&dep[g])||"bal"; return HK28_SH[g][k]||HK28_SH[g].bal }
/* the men who play unit i tonight, in order, with their share of its ice: hurt men out, the next man in */
function hkMen(R,i,H,dep){ const sh=hkSh(i,dep), av=hkSlots(i).filter(j=>R&&R[j]&&!(H&&H.has(j))), out=[]; let tot=0;
  sh.forEach((s,k)=>{ if(s>0&&av[k]!=null){ out.push({p:R[av[k]],j:av[k],s:s,k:k}); tot+=s } });
  if(out.length&&tot<0.999)out.forEach(o=>o.s/=tot);
  return out }
/* round 172 (engine 63): at his EFFECTIVE rating for this spot (core/19_slots.js oopR), so a man seated where he does not belong is counted for what he is worth there. 0 below 63 and 0 for a man in his own spot. */
function hkUnitR(R,i,H,dep){ const M=hkMen(R,i,H,dep); return M.length?M.reduce((t,o)=>t+o.s*oopR(o.p,i),0):40 }
/* the depth sits below the men it joins, so a full squad's rating reads lower (a fresh league 38.9 Elo lower than on
   twelve men, six seeds): put back, so the league's level, its programs (which follow it) and everything read against
   them (orgEdge, the board's targets) stay where they were */
const HK28_OFF=+(HK28_ENV("HK28_OFF")||1.60);
function teamRating28(R,H,dep){ let s=0; POS.forEach((P,i)=>{ s+=P.w*hkUnitR(R,i,H,dep) }); return s+HK28_OFF }
/* which line a slot is on (0 the first) */
const hkLineOf=j=>Math.floor(j/POS.length);
/* a line for a moment of play, by the lines' shares of the ice (x in 0..1) */
function hkLineAt(team,grp,x){ const dep=typeof deployOf==="function"?deployOf(SEA,team):{}, sh=HK28_SH[grp][(dep&&dep[grp])||"bal"]||HK28_SH[grp].bal;
  let a=0; for(let k=0;k<sh.length;k++){ a+=sh[k]; if(x<a)return k } return 0 }
/* the man at spot i on line l, or the next man in (hurt or missing): a slot */
function hkAt(R,H,i,l){ const S=hkSlots(i), av=S.filter(j=>R[j]&&!H.has(j)); if(!av.length)return S[0];
  const j=S[Math.min(l,S.length-1)]; if(R[j]&&!H.has(j))return j; return av[Math.min(l,av.length-1)] }
/* the order at one spot, best first (a summer's end; a hurt man's place) */
function hkSortSpot(R,i){ const S=hkSlots(i), o=S.map(j=>R[j]).filter(Boolean).sort((a,b)=>b.r-a.r); S.forEach((j,k)=>R[j]=o[k]||null) }
/* the offseason works on the full squad once it has one (the summer that starts engine 28 pads it: 26_offseason) */
function hkDeepRoster(R){ return !!R&&R.length>=HK28_DEPTH*POS.length }
/* a man gone from a spot: those behind him move up a place */
function hkUpSpot(R,i){ const S=hkSlots(i), L=S.map(j=>R[j]).filter(Boolean); S.forEach((j,k)=>R[j]=L[k]||null) }
/* who the staff keep on the third and fourth lines (a man on a backup's bar, 54, was let go nearly every summer: 38%
   of the depth still there a year later) */
const HK28_RD=+(HK28_ENV("HK28_RD")||47), HK28_RDASK=+(HK28_ENV("HK28_RDASK")||3);
/* engine 28: the aging curve's shape. With the level put back (HK28_OFF) the regulars still aged a little faster
   through their peak than on twelve men (summer change at 26-28 -0.63 on eight careers, band from -0.6; twelve men
   -0.56): each spot's best is picked from four men, so the summer's luck lifts the starters more and the re-centring
   (core recentre26) takes more back from everyone. A shift the same at every age is taken back by the re-centring, so
   it is a shape: a little more at the peak, a little less either side. */
const HK28_PK=+(HK28_ENV("HK28_PK")||0.15), HK28_SIDE=+(HK28_ENV("HK28_SIDE")||-0.04);
function hk28Age(a){ return a>=25&&a<=29?HK28_PK:HK28_SIDE }
/* a summer's filler for a depth place sits near the minimum */
const HK28_FILL=+(HK28_ENV("HK28_FILL")||46);
/* the squad's empty places to fill (a spot's capacity; goalies two) */
function hkOpen(R){ const out=[]; for(let j=0;j<HK28_DEPTH*POS.length;j++){ const s=j%POS.length; if(hkLineOf(j)<HK28_CAP[s]&&!R[j])out.push(j) } return out }
/* round 120 (Instinct: the hurt Pair 1 defenceman stayed on Pair 1 all spring and nobody was named in his place): beside
   OUT, who plays his place tonight, from the same rule the game uses (hkAt: the men behind him move up a place) */
function sportFillInNote(team,j,hurt){ const R=SEA&&SEA.roster&&SEA.roster[team]; if(!R||!hkDeepRoster(R)||!hurt||!hurt[j])return "";
  const H=new Set(Object.keys(hurt).map(Number)), H0=new Set(H); H0.delete(j); const i=j%POS.length, dep=typeof deployOf==="function"?deployOf(SEA,team):{};
  const was=hkMen(R,i,H0,dep), now=hkMen(R,i,H,dep), seen=new Set(was.map(o=>o.j)), inn=now.filter(o=>!seen.has(o.j)), up=now.filter(o=>{ const w=was.find(x=>x.j===o.j); return w&&w.k>o.k });
  const nm=o=>esc(o.p.n);
  if(!up.length&&!inn.length)return ` <span class="planwhy">his line plays a man short at ${esc(POS[i].p)}: the others take its ice</span>`;
  return ` <span class="planwhy">${up.length?up.map(nm).join(", ")+" move"+(up.length===1?"s":"")+" up a place":""}${up.length&&inn.length?"; ":""}${inn.length?inn.map(nm).join(", ")+" comes in":""}</span>` }
