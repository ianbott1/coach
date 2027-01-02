/* ============ engine 32 (round 119): pro football four deep ============
   Ian (Nov 28, Nov 29: "we should really have all games done"): real squads that play. Football has carried twenty
   since its first round: ten spots (QB, RB, two receivers, the line, the edge, the interior, linebacker, corner,
   safety) and a man behind each (slot i + 10). The starter is the spot in the engine (teamRating counts starters only,
   and the drive engine reads their shape); the man behind him plays his share in the box and the plays (the second back's
   carries, the third and fourth receivers, the second corner and safety) and starts when the starter is hurt. Injuries
   fell only on the starters.

   From engine 32, pro football only (college is a round of its own), each spot is four deep: slot i + k x 10 is the
   (k+1)th man at spot i, so slots 0-19 keep their meaning and saved logs read as they did. Forty men, plus the kicker
   and punter (28_specialists); NFL clubs carry 53. The strength of a spot is still its first fit man (no level moves:
   a fresh league's rosterElo is the same on forty as on twenty), and depth plays where football's does: the backups
   get hurt too (their own dice, so no starter's injury moves), and when a man is out the next fit man takes his place,
   in the engine's strength, the drive's shape, the box, the plays and the clips. A spot with its starter and backup both
   out starts its third man; a backup hurt gives his share to the third.

   Not built: wear within a game (a new engine effect: its own calibration), more spots (tight end, guards and centre),
   college football. */
const FB32_V=32, FB32_DEPTH=4;
const FB32_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k]);
/* engine 33 (round 119): college football four deep too (forty: about half an FBS program's 85 scholarships, the men
   who play; classes sized to fill it: leagues/cfb 26_offseason) */
const FB33_V=33;
const fbVOf=()=>typeof LEAGUE!=="undefined"?(LEAGUE.id==="nfl"?FB32_V:LEAGUE.id==="cfb"?FB33_V:99):99;
function fbDeepOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=fbVOf() }
function fbDeepRoster(R){ return !!R&&R.length>=FB32_DEPTH*POS.length }
function fbDeep(R){ return fbDeepOn()&&fbDeepRoster(R) }
/* a new roster, or a summer's: build four deep (the engine the next season plays) */
function fbDeepNext(){ return ENGINE_NOW>=fbVOf() }
let FB32_SL=null; function fbSlotsReset(){ FB32_SL=null }
function fbSlots(i){ if(!FB32_SL){ const P=POS.length; FB32_SL=POS.map((_,s)=>Object.freeze(Array.from({length:FB32_DEPTH},(_,k)=>s+k*P))) } return FB32_SL[i%POS.length] }
/* the fit men at spot i, in the roster's order (slots); two deep, the starter and his backup */
function fbFit(R,i,H){ const S=fbDeep(R)?fbSlots(i):[i%POS.length,BK(i%POS.length)]; return S.filter(j=>R&&R[j]&&!(H&&H.has(j))) }
/* the slot that plays spot i's starting role tonight (k 0) or the backup's (k 1): the (k+1)th fit man. Two deep it
   reads as it always did: the backup starts for a hurt starter, and plays his own share only while the starter does */
function fbOn(R,i,H,k){ k=k||0; i=i%POS.length;
  if(!fbDeep(R)){ const s=!(H&&H.has(i))&&R&&R[i]?i:null, b=!(H&&H.has(BK(i)))&&R&&R[BK(i)]?BK(i):null;
    return k===0?(s!=null?s:b):(s!=null?b:null) }
  const F=fbFit(R,i,H); return F[k]!=null?F[k]:null }
/* a spot's strength as a rating counts it: its first fit man (none fit: the replacement level, as two deep) */
function fbSpotR(R,i,H){ const j=fbOn(R,i,H,0); return j!=null?R[j].r:null }
/* a man hurt: what his spot loses. The man playing the starter's role costs the gap to the next fit man (at least 3, as
   two deep); a man behind him costs nothing in the engine (his share goes to the next man). H: who's hurt already */
function injuryCost32(R,idx,H){ const i=idx%POS.length, P=POS[i], h=new Set((H||[]).filter(e=>e&&e.w>0).map(e=>e.idx));
  if(fbOn(R,i,h,0)!==idx)return 0;
  const h2=new Set(h); h2.add(idx); const nx=fbOn(R,i,h2,0);
  if(nx==null)return -P.w*P.drop*R_SLOPE;
  /* round 172 (engine 63): at their EFFECTIVE ratings for this spot. A displaced man standing next in a column he
     does not play is worth less there, and comparing raw ratings understated the drop behind every starter. */
  const eR=(x)=>(typeof oopR==="function")?oopR(R[x],i):R[x].r;
  return -P.w*Math.max(3,eR(idx)-eR(nx))*R_SLOPE }
/* the backups' knocks: a club's men behind the starters get hurt about a third as often as its starters, by the snaps
   they play (an estimate: a backup's share of a spot's snaps; the starters' rate is the engine's own). Their own dice (a
   hash of the club, the season and the week), so every draw the season made before still falls where it did. */
const FB32_BKHZ=+(FB32_ENV("FB32_BKHZ")||0.35);
/* engine 32: injuries as often as the NFL's. The engine's rate gave a club about two a season (a starter missed about 3.5%
   of his games); NFL clubs put 15 to 20 men a season on injured reserve and a starter misses about 12% (an estimate).
   Three times as often, each costing what it always did (the next fit man's gap), so depth plays where it does in the
   real game; the league's spread checked against the NFL's (test/longrun.js: wins sd 2.4-3.9) */
const FB32_INJ=+(FB32_ENV("FB32_INJ")||3);
/* the injuries' cost put back: a club's men out cost it 42.8 Elo a week on average against 14.5 on the engine's rate
   (four seeds, a season each: scratch r119 inj.js), so a league's strength and scoring would fall; a rating counts it
   back (28.3 Elo, 1.17 rating points), and the injuries still move each club's week as they happen */
const FB32_OFF=+(FB32_ENV("FB32_OFF")||((typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb")?1.30:1.17));   // college: 48.1 against 16.5 a week, 31.5 Elo
function sportInjMul(t,w){ return typeof SEA!=="undefined"&&SEA&&SEA.roster&&fbDeep(SEA.roster[t])?FB32_INJ:1 }
function sportInjExtra(T,t,w,haz){ const R=T.roster&&T.roster[t]; if(!fbDeep(R))return; haz*=FB32_INJ;
  const y=(typeof SEA!=="undefined"&&SEA&&SEA.talent===T)?SEA.year:(T._y||0), r=new RNG(strHash("fb32|"+t+"|"+y+"|"+w+injSeed())>>>0);
  if(r.r()>=haz*FB32_BKHZ)return;
  const i=pickInjuredPos(r), idx=BK(i), pl=R[idx]; if(!pl||T.inj[t].some(e=>e.idx===idx))return;
  const wk=Math.max(1,r.pick([1,2,2,3,4,5,6])), m=injuryCost32(R,idx,T.inj[t]);
  T.inj[t].push({m:m,w:wk,k:pl.p,idx:idx,who:pl.n,rating:pl.r});
  T.log[t].push({wk:w,kind:"injury",what:pl.p,who:pl.n,mag:Math.round(m),weeks:wk}) }
/* tonight's men in the season's credit (core _creditV4): each spot's first fit man in the starter's place */
function sportActOf(R,H){ if(!fbDeep(R))return null; return POS.map((P,i)=>{ const j=fbOn(R,i,H,0); return {pl:j!=null?R[j]:null,i:i,P:P.p} }).filter(x=>x.pl) }
/* a twenty-man view of tonight's roles for the lines (teamLines): slot i the starter's place, BK(i) the backup's */
function fbView(R,H){ const V=new Array(2*POS.length).fill(null); POS.forEach((_,i)=>{ const a=fbOn(R,i,H,0), b=fbOn(R,i,H,1); V[i]=a!=null?R[a]:null; V[BK(i)]=b!=null?R[b]:null }); return {R:V,hurtV:new Set()} }
/* a clip's man for a role (core hlFit): slot i the starter's place, BK(i) the backup's, each the fit man in it now */
function sportHlFit(R,i,H){ if(!fbDeep(R)||i>=2*POS.length)return undefined; const k=i<POS.length?0:1, j=fbOn(R,i%POS.length,H,k); return j!=null?j:(k?fbOn(R,i%POS.length,H,0)!=null?fbOn(R,i%POS.length,H,0):i:i) }
/* college: a clear upgrade (more than 2 better) climbs past the men ahead of him, as far as he's better (the summer's
   newcomers, your board's signings and the portal's arrive at the end of a spot) */
function fbClimb(R,i){ const S=fbSlots(i); for(let k=1;k<S.length;k++){ let j=k; while(j>0&&R[S[j]]&&R[S[j-1]]&&R[S[j]].r>R[S[j-1]].r+2){ const t=R[S[j]]; R[S[j]]=R[S[j-1]]; R[S[j-1]]=t; j-- } } }
/* the order at a spot, best first (a summer's end) */
function fbSortUnit(R,i){ const S=fbSlots(i), o=S.map(j=>R[j]).filter(Boolean).sort((a,b)=>b.r-a.r); S.forEach((j,k)=>R[j]=o[k]||null) }
/* a man gone from a spot: those behind him move up a place */
function fbUpUnit(R,i){ const S=fbSlots(i), L=S.map(j=>R[j]).filter(Boolean); S.forEach((j,k)=>R[j]=L[k]||null) }
/* in by rating; the last man at the spot drops off (returned; the newcomer himself if he's last). A man signed this
   summer (keep) isn't pushed out by a later arrival who wasn't: the newcomer goes instead */
function fbPlace32(R,p){ const S=fbSlots(p.i), L=S.map(j=>R[j]).filter(Boolean).concat([p]).sort((a,b)=>b.r-a.r);
  let out=null; if(L.length>S.length){ let k=L.length-1; if(L[k].keep&&!p.keep&&L[k]!==p)k=L.indexOf(p);
    else if(L[k]===p&&p.keep&&typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=34){ for(let x=L.length-1;x>=0;x--)if(!L[x].keep){ k=x; break } }   // round 120: a man you sign never pushes himself out (soccer's twin did)
    out=L.splice(k,1)[0] }
  S.forEach((j,k)=>R[j]=L[k]||null); return out===p?p:out }
/* the man a newcomer at spot i would push off the end (four deep: the last, when the spot is full; two deep: the backup) */
function fbEndOf(R,i){ if(!fbDeepRoster(R))return R[BK(i)]; const S=fbSlots(i), L=S.filter(j=>R[j]); return L.length>=S.length?R[L[L.length-1]]:null }
/* a draft pick makes the forty (core 91_draftnight): four deep, a place at the end of his spot, empty or a worse man */
function fbRoomFor(R,p){ if(!fbDeep(R)&&!(fbDeepNext()&&fbDeepRoster(R)))return false; const e=fbEndOf(R,p.i); return !e||p.r>e.r }
/* a new roster's third and fourth men: this far below the club's level, and their ages */
const FB32_LO=JSON.parse(FB32_ENV("FB32_LO")||"[[10,17],[14,22]]"), FB32_AGES=[22,22,23,23,24,25,26,28,30];
/* a summer's filler for a depth place: near the bottom of the league (the old filler, 53-58) */
/* college on forty brings in about twice as many newcomers a year (one a spot where twenty brought one every other year),
   so each arrives this much lower and a program's class (and its stars) is worth what it was (measured: scratch r119c) */
const FB33_NC=+(FB32_ENV("FB33_NC")||0);
/* the offseason's word for a slot */
function fbRole(R,j){ const k=Math.floor(j/POS.length); return k===0?"Starter":k===1?"Backup":"Depth" }
/* a summer's strength read on the engine the next season plays (an old career's summer runs on its old engine) */
function rE32(R){ return atEngine(fbDeepNext()?ENGINE_NOW:ENGINE_V,()=>rosterElo(R)) }

/* round 120: every surname on a roster in the league this season (the clips' unrostered men take none of them) */
let FB_SUR=null;
function fbLeagueSurnames(){ const k=(typeof SEA!=="undefined"&&SEA)?SEA.year+"|"+SEA.step:"";
  if(FB_SUR&&FB_SUR.k===k)return FB_SUR.s; const s=new Set(); if(typeof SEA!=="undefined"&&SEA&&SEA.roster)NAMES.forEach(t=>(SEA.roster[t]||[]).forEach(p=>{ if(p&&p.n)s.add(String(p.n).split(" ").slice(-1)[0]) }));
  FB_SUR={k:k,s:s}; return s }

/* THE STARTING ELEVENS. Round 151, Ian's tier 0.1:
   college: "There should be 11 starters on offense and 11 on defense no? Only six players are making tackles"
   pro:     "I only count 10 total players starting but shouldn't it be 11 starters on offense and 11 on defense?"
   MEASURED before building, both of his counts exactly:
     - the roster screen's starters group was `R.slice(0,POS.length)`, one man per position TYPE, which is the
       ten he counted (and the six soccer showed, fixed in build 8 by the same contract);
     - a live pro game's own record named SEVEN distinct men on offence and spread its missed tackles over
       three to four defenders, because FB44_DF maps only six clip slots to real roster spots. Six tacklers.
   The roster carries ten types four deep, so the DEFENCE reaches a true eleven out of its twenty men with
   nobody invented: two EDGE, two DT, three LB, two CB, two S, which is the 4-2-5 nickel the clip already
   draws. The OFFENCE cannot: there is no TE anywhere in POS and ONE line label where a line needs five men,
   so it fields nine real men and the last two are the roster-shape change (a new engine), not a display one.
   Saying nine honestly beats padding it with men who do not exist.
   Display only: it reads the roster through fbFit, which is what the game itself uses to pick who plays, so
   no weight moves, nothing is gated, and a career on any engine shows the men it was already fielding. */
const FB_XI_OFF=[[0,1,"QB"],[1,1,"RB"],[2,2,"WR"],[3,1,"WR"],[4,4,"OL"]];
/* round 151: the second man at the receiver's own spot is the tight end, the man the clip already stands at
   slot 4. He is a roster man, so he carries a rating and the starters' average counts him. */
const FB_XI_TE=[3,1,"TE",1];   /* the SECOND man at the receiver's spot: the one FB44_OF seats at clip slot 4 */
const FB_XI_OFF13=[[0,1,"QB"],[1,1,"RB"],[2,2,"WR"],[3,1,"WR"],[10,1,"TE"],[4,2,"OT"],[11,2,"OG"],[12,1,"C"]];
const FB_XI_DEF=[[5,2,"EDGE"],[6,2,"DT"],[7,3,"LB"],[8,2,"CB"],[9,2,"S"]];
function fbXIFlat(t){
  try{
    const R=(typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[t])||null; if(!R||!R.length)return null;
    let H=new Set(); try{ H=new Set(SEA.talent.active(t).map(x=>x.idx)) }catch(e){ H=new Set() }
    const seen=new Set();
    const men=[], take=(T)=>T.forEach(([i,n,lab,from])=>{
      const F=fbFit(R,i,H);                       /* the fit men at that spot, the game's own order */
      /* from: start past the men this spot has already given the eleven, so the tight end is the receiver's
         SECOND man and not the starter over again (measured: both read slot 3, so one man stood in it twice) */
      let k=from||0, put=0;
      while(put<n&&k<F.length){ const x=F[k++]; if(x==null||!R[x]||seen.has(x))continue; seen.add(x); men.push({j:x,u:i,lab:lab}); put++ } });
    if(POS.length>10)take(FB_XI_OFF13); else { take(FB_XI_OFF);
    if(fbOff51On())take([FB_XI_TE]); }
    /* round 151: the tight end and the centre, who are not on the roster grid (see FB_OFF51 above). They carry
       no slot, so they ride as `spec` and the roster screen draws them beside the nine. */
    const X=fbOff51(t);
    if(X)FB_OFF51.forEach(([k,lab])=>{ if(X[k])men.push({j:null,spec:X[k],u:4,lab:lab==="Tight end"?"TE":"C"}) });
    const nOff=men.length; take(FB_XI_DEF);
    if(!men.length)return null;
    const nDef=men.length-nOff;
    return {fm:`${nOff} on offence, ${nDef} on defence`, men:men, off:nOff, def:nDef};
  }catch(e){ return null } }
/* what the core asks every sport: which slots start, or nothing if the sport cannot say */
/* ============ thirteen wide: the summer a club gets its line and its tight end (28 December 2026) ============
   One way in for everyone: a new career is made ten wide and comes through here as an old one does at its summer (core 99_app), so its choices, kept by the old places, are done with
   before a place moves. Everybody he had is still there. The tight end is the man who has stood at tight end since engine 51, the second receiver's backup; the men behind him move
   up. The centre is the one the screens have named since then. The rest of the new men are drawn about the club's own line, from their own dice (a hash), so no draw of the summer moves. */
const FB_LN_PAY={TE:0.6,OG:0.66,C:0.6};
function fbAdopt(u){ const T=Object.keys(u.roster); if(!(u.engV>=FB_LN_V)||POS.length>10||!T.length)return false; const old={}, nfl=LEAGUE.id==="nfl", ALL=new Set(); T.forEach(t=>(u.roster[t]||[]).forEach(p=>{ if(p)ALL.add(p.n) }));   /* nobody new carries a name the league has: a load renames the second of two (measured: twenty clubs came back from a save with a man renamed) */
 
  T.forEach(t=>{ const R=u.roster[t]; if(!R||R.length!==40)return; const N=new Array(52).fill(null), rg=new RNG(strHash("line13|"+u.seed+"|"+u.year+"|"+t)>>>0), cen=fbOff51Named(u,t); if(!nfl){ ALL.clear(); R.forEach(p=>{ if(p)ALL.add(p.n) }) }   /* college: its own names only, as distinctLeague (three thousand names for seven thousand men) */
   
    for(let j=0;j<40;j++)N[j%10+13*Math.floor(j/10)]=R[j];
    const wr2=[0,1,2,3].map(k=>R[3+10*k]), te=wr2[1], ot=[0,1,2,3].map(k=>R[4+10*k]&&R[4+10*k].r||55), have=new Set(R.filter(Boolean).map(p=>String(p.n).split(" ").slice(-1)[0]));
    const mk=(i,r,k,nm)=>{ const P=FB_ROWS[i-10].p, a=nfl?(k===0?25+rg.int(6):k===1?23+rg.int(8):22+rg.int(4)):(k===0?2+rg.int(2):k===1?1+rg.int(2):rg.int(2)); r=Math.round(Math.max(nfl?42:32,Math.min(nfl?90:94,r)));
      const room=nfl?(a<=23?rg.gauss(8,3):a<=25?rg.gauss(4,2.5):a<=27?rg.gauss(1.5,1):0):rg.gauss(10-a*2.5,4); let n=nm&&!ALL.has(nm)?nm:playerName(rg), q=0; while(n!==nm&&(ALL.has(n)||q<30&&have.has(n.split(" ").slice(-1)[0]))&&q++<400)n=playerName(rg); have.add(n.split(" ").slice(-1)[0]); ALL.add(n);
      const o={n:n,p:P,i:i,c:a,r:r,pot:Math.round(Math.max(r,Math.min(99,r+Math.max(0,room)))),hz:0,prod:0,st:0}; if(nfl){ o.age=a; o.k=fbLnDeal(u,o) } return o };
    /* measured: rated off the second receiver's backup and a second tackle, tight ends averaged 57 and guards and centres 61 where every other spot's starters average 66, and the league had no good tight end.
       So each stands about the CLUB's level (its ten starters, and its first tackle for the line), and the tight end is rated for the job he now has */
    const st10=R.slice(0,10).filter(Boolean), club=st10.reduce((s,p)=>s+p.r,0)/Math.max(1,st10.length), lift=[0,-7,-13,-18], put=(i,L)=>L.sort((a,b)=>b.r-a.r).forEach((p,k)=>{ N[i+13*k]=p });
    const mean=club*0.6+ot[0]*0.4, sd=nfl?4.5:4;
    put(11,[0,1,2,3].map(k=>mk(11,mean+lift[k]+rg.gauss(0,k?3:sd),k)));
    put(12,[0,1,2,3].map(k=>mk(12,mean+lift[k]-(k?2:0)+rg.gauss(0,k?3:sd),k,k===0?cen:null)));
    const L=[]; if(te){ te.p="TE"; te.i=10; delete te.at; delete te.ar; te.r=Math.round(Math.max(te.r,Math.min(nfl?90:94,club*0.6+(te.r+(nfl?10:14))*0.4+rg.gauss(0,nfl?5:4)))); te.pot=Math.max(te.pot||0,te.r); if(te.peak!=null)te.peak=Math.max(te.peak,te.r); L.push(te) } const top=te?te.r:club; while(L.length<4){ const k=L.length; L.push(mk(10,top-[0,9,15,20][k]+rg.gauss(0,3),k)) } N[10]=L[0]; L.slice(1).sort((a,b)=>b.r-a.r).forEach((p,k)=>{ p.r=Math.min(p.r,L[0].r); N[10+13*(k+1)]=p });
    N[3]=wr2[0]; N[16]=wr2[2]; N[29]=wr2[3]; const lo=wr2[3]||wr2[2]||wr2[0], w=mk(10,(lo?lo.r:50)-2+rg.gauss(0,2),3); w.p="WR2"; w.i=3; if(nfl)w.k=fbLnDeal(u,w); N[42]=w;
    old[t]=N });
  if(Object.keys(old).length!==T.length)return false;   /* every club, or none: half a league thirteen wide is the fault this guards against */
  T.forEach(t=>{ u.roster[t]=old[t] }); fbWide(13); return true }
const sportAdopt=fbAdopt;
/* pay: what the league gives his spot, most of the way there (an extra dozen men came out of the money the club kept for the men the screen didn't track: FO_DEPTH52) */
function fbLnDeal(u,p){ if(!foNew(u)){ return {sal:Math.max(0.9,Math.round(nflAsk(p.r,p.p,p.age)*FB_LN_PAY.OG*10)/10),yrs:1+(strHash(p.n)%3)} }
  const a=nflAsk(p.r,p.p,p.age), k=p.r>=58?foContract(Math.max(FO_MIN,Math.round(a*(FB_LN_PAY[p.p]||0.5)*10)/10),1+(strHash(p.n)%3),p.r,"ask",u.year):foMinDeal(u.year); return k }
/* the centre the screens have named since engine 51, whatever the width (fbOff51 is only for ten) */
function fbOff51Named(u,t){ try{ const yr=u.year||0, o=Math.abs(strHash("fboff51gen|"+t+"|C"))%FB_OFF51_GEN; return fbOff51Make(t,"C",Math.floor((yr+o)/FB_OFF51_GEN)).n }catch(e){ return null } }
/* does the man in this slot start? Both tackles, guards, edge rushers, tackles inside, corners and safeties do, and three linebackers (thirteen wide only: the roster called the second of each a backup) */
const FB_STARTN={4:2,11:2,5:2,6:2,7:3,8:2,9:2};
function sportStarts(i){ return POS.length>10&&i>=POS.length&&Math.floor(i/POS.length)<(FB_STARTN[i%POS.length]||1) }
function sportXISlots(t){ return fbXIFlat(t) }

/* ============ round 151 (engine 51): the tight end and the centre ============
   Ian, tier 0.1: "There should be 11 starters on offense and 11 on defense no?"
   The offence could field only NINE real men. POS carries no tight end at all and ONE line label (OT) where a
   line needs five, and adding POS entries is the expensive route: fbSlots is s+k*POS.length and BK(i) is
   i+POS.length, so a new entry renumbers every stored index (S.featured, injury idx, the stat slots, the draft).
   So these two arrive the way round 136's kicker and punter did: named men who exist in the universe, from their
   own hash stream, carrying NO rating and NO weight, with POS.length untouched and nothing the games play out
   moved. The defect round 136 exists to have fixed was men on no roster, so they are put in the universe and
   drawn, not named at render time.
   They are NOT in u.spec, and not in the universe at all: pro football's spec belongs to its front office (it
   exists only once contracts convert) and its ratings feed fbKickCtx, so adding to it would change kicking. They
   are computed from the club, the role and the year, and cached in this module (see fbOff51 for why storing them
   on the universe was a defect).
   No summer hook, and none needed: the man is a function of the club, the role and a four-year generation, so
   he ages with the calendar and his successor is already decided. Nothing is stored that a save must carry, and
   a career that adopts 51 at its summer finds the same two men a new career would.
   The honest limit is the kicker's: NAMED, not simulated. Giving the line real weight is a separate build. */
/* MEASURED, and it changed this design: the roster already carries extra receivers at the tight end's clip
   slot who are NEVER targeted (108 catches over four pro games went to slots 2, 3, 1 and 5 and none to slot 4).
   Those men have ratings, player pages, season stats and development. So the tight end is one of THEM, not an
   invented man, and only the fifth lineman is invented, which costs nothing: no football game here records a
   stat for a lineman. */
const FB_OFF51=[["C","Centre"]];
const FB_OFF51_GEN=4;                                   /* a four-year generation, as a college career runs */
const FB_OFF51_CACHE={};                                /* computed, never stored on the universe: see fbOff51 */
function fbOff51On(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }
/* round 167 (Ian, 17 December: "Label him TE"): the roster grid groups by POSITION and prints ONE label per row,
   P.p, covering the starter and the man behind him. At the receiver's second spot that label is "WR2", so the
   tight end, who is the SECOND man there (FB_XI_TE) and whom the drawn eleven already seats and labels TE, was
   called a "Possession receiver" on his own row and the words "tight end" appeared nowhere on the screen.
   Measured before the change (tools/measure/fb-te-label.js): "TE", "Tight end" and "tight end" 0 times each on a
   roster screen of 89,550 chars naming all 40 men.
   Gated on fbOff51On, the SAME gate as the eleven's TE, so the roster agrees with the eleven for every career that
   has one, and a career below 51, which has a TE in neither place, is unchanged. Returns null for every other man,
   and the core caller emits nothing for a null, so the six other sports' markup does not move. */
function fbDepthPos(i,k){
  if(POS.length>10)return null;
  if(!fbOff51On()||typeof FB_XI_TE==="undefined")return null;
  return (i===FB_XI_TE[0]&&k===FB_XI_TE[1])?FB_XI_TE[2]:null }
const sportDepthPos=fbDepthPos;
function fbOff51Make(t,role,gen){
  const R=new RNG(strHash("fboff51|"+t+"|"+role+"|"+gen));
  return {n:(typeof playerName==="function"?playerName(R):role+" "+gen),p:role,gen:gen} }
/* the club's two, for the universe's current year. PURE: it computes and caches in this module, and writes
   NOTHING to the universe. It used to keep them on u.off51, and that was a real defect, not a tidiness point:
   99_app.js:1749 re-snapshots S.uStart from the live universe at the summer commit, so a man created the first
   time a roster screen was drawn ended up in the SAVED universe, and two saves of the same career differed by
   whether the player had ever opened that screen. Measured: `universe` moved in all four football goldens across
   the commit that added them. The determinism is what makes the man real and consistent on every screen, which
   is what round 136's defect (men on no roster) was about; storing him is not. */
function fbOff51(t){
  try{
    if(POS.length>10)return null;   /* thirteen wide the centre is on the roster */
    if(!fbOff51On())return null;
    const u=(typeof U!=="undefined")?U:null; if(!u||!t)return null;
    const yr=u.year||0;
    /* each club's two run on their own clock, so a league does not replace every tight end in one summer and
       they are not all the same age: the offset is a hash of the club and the role */
    const off=k=>Math.abs(strHash("fboff51gen|"+t+"|"+k))%FB_OFF51_GEN;
    const key=t+"|"+yr;
    if(FB_OFF51_CACHE[key])return FB_OFF51_CACHE[key];
    const S={};
    FB_OFF51.forEach(([k])=>{
      const o=off(k), gen=Math.floor((yr+o)/FB_OFF51_GEN), inGen=(yr+o)-gen*FB_OFF51_GEN;
      const m=fbOff51Make(t,k,gen);
      m.c=inGen; m.age=(typeof LEAGUE!=="undefined"&&LEAGUE&&LEAGUE.id==="nfl"?24+inGen*2+(Math.abs(strHash("fboff51age|"+t+"|"+k+"|"+gen))%5):21+inGen);
      S[k]=m });
    FB_OFF51_CACHE[key]=S;
    return S;
  }catch(e){ return null } }

/* ============ engine 60.99 (31 December 2026): the secondary rotates, and a corner tackles the men he covers ============
   Ian: "We should fix the issue with cornerbacks getting too many tackles". A pro corner made about 115 a season against 57 to 63 for a real one who plays 14 games or more (the real seasons in 15_real.js). Two causes,
   measured with tools/measure/fb-tkl-place.js: every catch was given first to the corner on that side of the field, whoever caught it (six catches in ten, and two short ones in three), and the same two corners played every down.
   Who is out there is settled a drive at a time, off the club, the game and the drive's number, so the shirts, the words, the box and the picture all read one eleven and no draw is taken: the third corner is on for the third
   linebacker in most drives, and now and then a starter behind the line sits one out. Nobody sits late in a close game, or on a drive that ends in an interception (the man named for it was named from the starters and their backups). */
const FB99_V=60.99, FB99={nick:0.64, sit:{7:0.09,8:0.13,9:0.09,10:0.18,5:0.1,4:0.2}, wide:0, in:7, man:3, out:60, out61:5 /* 60.99998: a fifth fewer catches, so fewer of them end in nobody's tackle and the corners keep the tackles real ones have */};
function fbRotOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FB99_V }
/* [place on the field, roster place] for each man who is not the usual one. vs: the other club (never the week: a game looked at again in another week has to have the same men in it). fit: a spot's fit men in the club's order */
function fbRotMen(team,vs,d,fit){ const u=k=>((strHash("rot|"+team+"|"+vs+"|"+((SEA&&SEA.year)||0)+"|"+(d.n||0)+"|"+(d.start||0)+"|"+k)>>>0)%9973)/9973, C=fit(8), B=fit(7), F=fit(9), out=[];
  if(d.kind==="INT"||d.kind==="FUM")return out; const late=d.q>=4&&Math.abs((d.h||0)-(d.a||0))<=8, bk=fbBookOf(SEA,team).dbook, nk=bk==="nick"?0.88:bk==="own"||bk==="two"?FB99.nick:0.35;
  const X8=fbRot8(), E8=X8?fit(5):[], T8=X8?fit(6):[], sit=X8?Object.assign({},FB99.sit,FB998.sit):FB99.sit, on={7:C[0],8:C[1],5:B[0],4:B[1],6:B[2],9:F[0],10:F[1]}; if(X8)Object.assign(on,{0:E8[0],3:E8[1],1:T8[0],2:T8[1]}); const was=Object.assign({},on); if(C[2]!=null&&u("n")<nk)on[6]=C[2];
  if(!late)[[7,C],[8,C],[5,B],[4,B],[9,F],[10,F]].concat(X8?[[0,E8],[3,E8],[1,T8],[2,T8]].concat(on[6]===B[2]?[[6,B]]:[]):[]).forEach(([k,L])=>{ if(!(u("s"+k)<sit[k]))return; const W=L.slice(2); if(!(X8&&u("t"+k)*100<(L===B?FB998.thirdB:FB998.third)))W.reverse(); const j=W.find(x=>!Object.values(on).includes(x)); if(j!=null)on[k]=j });
  Object.keys(on).forEach(k=>{ if(on[k]!=null&&on[k]!==was[k])out.push([+k,on[k]]) }); return out }
/* ============ engine 60.998 (31 December 2026, waits for Ian; off until the number moves): the front rotates too, and fewer tackles are shared ============
   After the corners, a club's busiest linebacker, safety and lineman still made a fifth to a half more tackles than real ones (15_real.js, 2025), and a third lineman made three or six a season. Two causes: the four linemen
   played every down, and one longer catch in three was given to a safety as well as to the man who made the tackle. sit: how often each place sits a drive out. as: how many in a hundred have a second man in on them, by the kind of play. */
const FB998_V=60.998, FB998={sit:{0:0.2,3:0.38,1:0.32,2:0.44,5:0.18,4:0.46,6:0.4,9:0.09,10:0.42}, as:{run:38,far:12,other:9}, as61:{run:52,far:22,other:16} /* 60.99998: fewer plays, so a few more of them have two men in */, third:62, thirdB:25};
function fbRot8(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FB998_V }
