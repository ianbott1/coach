
/* ============ players ============ */
/* A star core of ten rated starters per program. Team strength is DERIVED from
   these ratings rather than floating free, so injuries, graduation and recruiting
   all move the needle through actual people. */

const PNAMES_F=["Marcus","Jalen","Trevor","DeAndre","Caleb","Xavier","Bryce","Amari",
"Cooper","Isaiah","Rashaun","Tanner","Malik","Grayson","Devonte","Hunter","Elijah",
"Braxton","Josiah","Keenan","Dontae","Landon","Zaire","Kyler","Rocco","Jaxon","Omari",
"Tre","Bo","Nico","Quinn","Deshaun","Cade","Ronan","Tyreek","Micah","Damari","Jett",
"Kobe","Silas","Emory","Roman","Kade","Anwar","Diego","Kamari","Beau","Jamir","Tomas",
"Ezra","Khalil","Brock","Nnamdi","Sione","Tua","Keanu","Makai","Dax","Colt","Rhett"];
const PNAMES_L=["Whitfield","Okonkwo","Barrera","Sanders","Colquitt","Adeyemi","Reyes",
"Traylor","Mbeki","Vandenberg","Hollis","Guillory","Achebe","Kirkpatrick","Solano",
"Nwosu","Bettencourt","Ratliff","Fuamatu","Delacroix","Ivory","Sinclair","Ogunleye",
"Castillo","Thibodeaux","Marchetti","Ude","Bramlett","Espinoza","Kealoha","Vann",
"Duckworth","Asante","Rios","Pettigrew","Oyelaran","Steadman","Cifuentes","Igwe",
"Balogun","Tremblay","Norwood","Sarkisian","Faletau","Mensah","Quintero","Ashworth",
"Diallo","Buchanan","Lefevre","Odom","Tagovailoa","Kponeh","Vasquez","Randle"];

/* position, share of team strength, backup dropoff */
/* hz = share of injuries that land on this spot */
/* round 172 (engine 63): fam and side are what an out-of-position cost is read from (core/19_slots.js). Same spot
   is free, same family is cheap (a corner at safety, an edge inside), the same side is dear, and anything further
   is dearest. A sport whose POS carries no fam is left alone, so this rolls out sport by sport.

   `side` is NOT the side of the ball. It is the set of spots a man could credibly cover, which is what the cost
   has to read, and the two are not the same: a tackle and a quarterback are both on offence and could not be
   further apart. Measured the other way round first, with side "o" and "d": a 70-rated backup tackle seated at
   Arizona's quarterback (rated 53) RAISED the club's strength by 1.62 rating points, because OT to QB was charged
   the moderate same-side rate instead of the full one. So the quarterback and the line each stand alone, the backs
   and receivers share "skill", the front seven share "front7", and the secondary shares "back". */
const POS=[
  {p:"QB",  w:0.27, drop:21, hz:0.14, fam:"qb",    side:"qb"},
  {p:"RB",  w:0.07, drop:10, hz:0.13, fam:"back",  side:"skill"},
  {p:"WR",  w:0.09, drop:11, hz:0.11, fam:"rec",   side:"skill"},
  {p:"WR2", w:0.06, drop:9,  hz:0.09, fam:"rec",   side:"skill", job:"WR"},
  {p:"OT",  w:0.12, drop:12, hz:0.13, fam:"line",  side:"line"},
  {p:"EDGE",w:0.11, drop:13, hz:0.10, fam:"front", side:"front7"},
  {p:"DT",  w:0.08, drop:10, hz:0.09, fam:"front", side:"front7"},
  {p:"LB",  w:0.08, drop:10, hz:0.08, fam:"box",   side:"front7"},
  {p:"CB",  w:0.07, drop:11, hz:0.08, fam:"cover", side:"back"},
  {p:"S",   w:0.05, drop:9,  hz:0.05, fam:"cover", side:"back"},
];
/* ============ the line and the tight end (Muse M4, 28 December 2026; engine 60.7) ============
   Ten kinds of man a club made nine starters on offence: no tight end, and one lineman's spot for five linemen. Thirteen now: the tight end, the guards and the
   centre stand after the ten, so a saved position (p.i, a game log's) means what it always did. How many a career has goes by its ROSTERS, not by its engine
   number: a club is thirteen wide once fbAdopt has made it so, and the table is set to match wherever a season is built (fbWide), so the two can never disagree.
   Weights: the receivers' second spot and the tight end share what the second receiver had, the three line spots what the tackle had (the sums do not move, and
   nor do the injuries'). "OG", because a bare G is hockey's goalie in the tables every sport shares. */
const FB_LN_V=60.7, FB_ROWS=[
  {p:"TE",  w:0.025,drop:9,  hz:0.04, fam:"rec",   side:"skill"},
  {p:"OG",  w:0.040,drop:11, hz:0.05, fam:"line",  side:"line"},
  {p:"C",   w:0.025,drop:11, hz:0.03, fam:"line",  side:"line"}];
const FB_W10={WR2:[0.06,0.09],OT:[0.12,0.13]}, FB_W13={WR2:[0.035,0.05],OT:[0.055,0.05]};
function fbWide(n){ const on=n>=13; if(on===(POS.length>10))return; if(on)FB_ROWS.forEach(r=>POS.push(r)); else POS.length=10;
  POS.forEach(P=>{ const w=(on?FB_W13:FB_W10)[P.p]; if(w){ P.w=w[0]; P.hz=w[1] } }); if(typeof fbSlotsReset==="function")fbSlotsReset() }
/* the core's two calls: a season about to be built from these rosters, and a career taking up an engine */
function sportPosSet(u){ const R=u&&u.roster&&Object.values(u.roster)[0]; fbWide(R&&R.length>=52?13:10) }
function sportOffence(i){ i%=POS.length; return i<5||i>9 }
const fbTeI=()=>POS.length>10?10:BK(3);   /* the tight end's place: his own, or (before) the second receiver's backup */
const FB_SHOW=[0,1,2,3,10,4,11,12,5,6,7,8,9]; function sportPosOrder(){ return POS.length>10?FB_SHOW:null }
const fbLineP=p=>p==="OT"||p==="OG"||p==="C";
function pickInjuredPos(rng){
  let x=rng.r(), acc=0;
  for(let i=0;i<POS.length;i++){acc+=POS[i].hz; if(x<acc)return i}
  return POS.length-1;
}

/* rating <-> Elo: teamRating 45 -> 1150, 82 -> 2050 */
const R_SLOPE=24.3, R_INT=56;
const ratingToElo=r=>R_INT+R_SLOPE*r;
const eloToRating=e=>(e-R_INT)/R_SLOPE;

function playerName(rng){ const f=rng.pick(PNAMES_F), l=rng.pick(PNAMES_L); return f+" "+wideLast(f,l,PNAMES_L) }   // the same two draws; the surname read through a wider list (core 21_names)

/* Twenty players: indices 0-9 start, 10-19 are the backup at the same spot. */
const BK=i=>i+POS.length;

function teamRating(roster){
  /* round 172 (engine 63): a man seated away from his own position is worth less to the club, so a makeshift
     lineup reads honestly in the strength the rest of the engine runs on. 0 below 63 and 0 for any man who is
     where he belongs, so nothing else moves. */
  let s=0; POS.forEach((P,i)=>{s+=P.w*(roster[i].r-(typeof oopCostAt==="function"?oopCostAt(roster[i],i):0))});
  if(typeof fbDeep==="function"&&fbDeep(roster))s+=FB32_OFF;   // round 119 (engine 32): three times the injuries cost a league 28 Elo a week; put back (11_deep)
  return s;                                 // starters only
}
function rosterElo(roster){return ratingToElo(teamRating(roster))}

/* Elo cost of losing a starter: the actual drop-off to his backup. */
function injuryCost(roster,idx,H){
  if(typeof fbDeep==="function"&&fbDeep(roster))return injuryCost32(roster,idx,H);   // round 119 (engine 32): four deep, the next fit man (11_deep)
  const P=POS[idx];
  if(!roster||!roster[BK(idx)])return -P.w*P.drop*R_SLOPE;
  const gap=Math.max(3,roster[idx].r-roster[BK(idx)].r);
  return -P.w*gap*R_SLOPE;
}

/* ============ box scores ============ */
/* Stat lines are derived from rating, game flow and scoring, so the numbers a
   player puts up are consistent with how good he is and how the game went. */

const FB_RB0=["car","ryd","rtd"], FB_RB44=["car","ryd","rtd","rec","cyd"];
function fbMT51(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=51 }   /* round 151: missed tackles are an engine-51 stat */
/* round 163: a sack is a stat a LINEBACKER and the secondary can hold, from engine 56. Appended, the way mt was at
   51, so a log written before 56 reads at the same offsets. Measured before adding it: glStride is 14, set by the
   quarterback's 8 keys, and LB goes 5 to 6 with CB and S 4 to 5, so the stride does NOT move and no saved log's
   layout changes. Without it the position-weighted sacker draw loses every credit it gives a linebacker. */
function fbSck56(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=56 }
const STAT_KEYS={
  QB  :["cmp","att","pyd","ptd","int","car","ryd","rtd"],   // engine 26: and his runs (a season begun before keeps the passing five: blankStats)
  get RB(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=44?FB_RB44:FB_RB0 },   // round 136 (engine 44): and his catches (the plays throw to him: one ledger)
  WR  :["rec","cyd","ctd"],
  WR2 :["rec","cyd","ctd"],
  OT  :["pan","ska"],
  TE  :["rec","cyd","ctd"], OG  :["pan","ska"], C   :["pan","ska"],
  /* round 151: missed tackles (mt) join the defensive lines, APPENDED so a log written before 51 still reads at the
     same offsets (the log packs STAT_KEYS in order and reads gl[j+6+q] by index). Gated the way the running back's
     catches were in round 136, with a getter per position, so a season begun on 50 or below keeps its own layout. */
  get EDGE(){ return fbMT51()?["tkl","sck","tfl","mt"]:["tkl","sck","tfl"] },
  get DT  (){ return fbMT51()?["tkl","sck","tfl","mt"]:["tkl","sck","tfl"] },
  get LB  (){ return fbSck56()?["tkl","tfl","pd","ints","mt","sck"]:fbMT51()?["tkl","tfl","pd","ints","mt"]:["tkl","tfl","pd","ints"] },
  get CB  (){ return fbSck56()?["tkl","pd","ints","mt","sck"]:fbMT51()?["tkl","pd","ints","mt"]:["tkl","pd","ints"] },
  get S   (){ return fbSck56()?["tkl","pd","ints","mt","sck"]:fbMT51()?["tkl","pd","ints","mt"]:["tkl","pd","ints"] }
};

/* engine 26 (stats): the keys a season begun before didn't keep (a quarterback's runs, a linebacker's picks), so its
   lines replay as they were */
const FB_KEYS26={QB:["car","ryd","rtd"],LB:["ints"]};
/* what a game's log keeps of a man past his position's own keys: a receiver's runs (the jet sweep, the end-around). The panel of a live game counted them and the box score had no place for them (31 December 2026). In the row's spare
   places, so no other reader of the log sees a change; not in STAT_KEYS, which season lines, player pages and what position a line belongs to all read */
const FB_RUNK=["car","ryd","rtd"], fbCatcher=pos=>pos==="WR"||pos==="WR2"||pos==="TE";
function logMore(pos){ return fbCatcher(pos)?FB_RUNK:[] }
/* any game's sheet: the receivers' columns grow those three only where one of them ran it */
function logMoreCols(pos,side){ return fbCatcher(pos)&&side.some(x=>fbCatcher(x.pos)&&FB_RUNK.some(k=>x.s[k]))?FB_RUNK.map(k=>[(typeof STAT_ABBR!=="undefined"&&STAT_ABBR[k])||k.toUpperCase(),s=>String(s[k]||0)]):[] }
function blankStats(pos){
  const o={g:0}, old=typeof ENGINE_V!=="undefined"&&ENGINE_V<26?FB_KEYS26[pos]||[]:[];
  (STAT_KEYS[pos]||[]).forEach(k=>{ if(old.indexOf(k)<0)o[k]=0 });
  return o;
}
/* engine 26 (stats): stat lines like the league's. Completion 65.3% in the NFL's 2024 season (AP), about 62% in FBS;
   7.0 yards an attempt (NFL) and 7.5 (FBS); a quarterback's runs and scrambles; carries shared by two backs about 65/35;
   tackles spread like a real defence's (a linebacker leads, about 10 a game at the top). */
const FB26={nfl:{pct:0.615,ypc:10.3,qcar:[1.5,5.5],ycar:4.6},cfb:{pct:0.625,ypc:11.7,qcar:[3,9],ycar:4.4}};
const fb26=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=26?(FB26[LEAGUE.id]||FB26.cfb):null;

/* round 91 (engine 14): a man's line leans with his attributes, as basketball's and hockey's do: a share times
   exp(FB_LK x his lean in spreads), held to FB_LMIN..FB_LMAX. Credit only (its own dice), so no result moves; gated,
   because an older season replays its lines. k: one attribute or several (their leans averaged). */
const FB_LK=0.22, FB_LMIN=0.6, FB_LMAX=1.6;
function fbLean(p,k){ if(typeof ENGINE_V==="undefined"||ENGINE_V<14||!p||typeof attrOf!=="function")return 1; const A=attrOf(p); if(!A)return 1;
  const K=[].concat(k).filter(x=>A[x]!=null); if(!K.length)return 1; const l=K.reduce((t,x)=>t+(A[x]-p.r),0)/K.length;
  return Math.max(FB_LMIN,Math.min(FB_LMAX,Math.exp(FB_LK*l/(attrScale().s*ATTR_SPREAD)))) }
/* One game's production for one starter. */
/* Round 151: the tactical axes for the side whose line is being built. gameStats takes a man and not a club, so
   the axes are set beside it, the way the drive engine sets FBT: fbTacSimSet before a side's men, cleared after.
   Null, and every line below is exactly what it was, which is what engine 50 and a balanced side both get.
   Measured first without this: the box score was identical under all nine axis settings (355 attempts, 265 rushes,
   29% to the top receiver), because the axes reached only the watched clip and never a simmed game. */
let FBTS=null;
function fbTacSimSet(sea,tm){ try{ FBTS=(typeof fbTacOn==="function"&&fbTacOn()&&sea&&tm)?
  {pp:fbTacPass(sea,tm),tw:fbTacTw(sea,tm),prs:fbTacPrs(sea,tm)}:null }catch(e){ FBTS=null } }
function fbTacSimClear(){ FBTS=null }
/* what each axis is worth to a stat line, set so the shift is visible in a box score without leaving the
   calibration targets: a full lean moves about a sixth of the attempts */
const FBTS_ATT=1.6, FBTS_CAR=1.5, FBTS_SK=1.0;
function gameStats(rng,pl,posIdx,forPts,oppPts,won){
  const pos=POS[posIdx].p;
  const q=(pl.r-58)/22;                 // roughly -1.3 (poor) .. +1.8 (elite)
  const s={};
  const R=(a,b)=>a+rng.r()*(b-a), Lr=k=>fbLean(pl,k);
  const pass=forPts*0.60, run=forPts*0.40;

  const V=fb26();
  if(pos==="QB"){
    const P43=fbV43()&&LEAGUE.id==="nfl";   // round 135 (engine 43): the NFL's volume (33.6 attempts a game, 10.7 yards a completion in 2024); the leader read 4,150 against 4,624-5,250
    s.att=Math.max(8,Math.round((R(24,38)+(won?-2:4)+(P43?2:0))*(1+(FBTS?FBTS.pp*FBTS_ATT:0))));   /* round 151: the attack axis */
    const pct=Math.max(0.38,Math.min(0.78,(V?V.pct+0.012*(Lr(fbK("acc",["acc","rel"],["sac","mac","ant","rel"]))-1)*4:0.545)+q*0.055+rng.gauss(0,0.05)));
    s.cmp=Math.round(s.att*pct);
    s.pyd=Math.max(0,Math.round(s.cmp*((V?V.ypc:10.4)+(P43?0.4:0)+q*1.5+rng.gauss(0,1.4))*Lr(fbK(null,null,["dac","arm","tou"]))));
    s.ptd=Math.max(0,Math.round(pass/7*R(0.55,1.0)+ (q>1?rng.r():0)));
    s.int=Math.max(0,Math.round(R(0,1.9)-q*0.55+(won?-0.2:0.35)));
    if(V){ const sp=fbLean(pl,fbK("spd",["spd","agl"],["spd","agl","elu"])); s.car=Math.max(0,Math.round(R(V.qcar[0],V.qcar[1])*sp*sp)); s.ryd=Math.round(s.car*(V.ycar+rng.gauss(0,1.6))*sp); s.rtd=0 }
  } else if(pos==="RB"){
    // engine 26: the backs' carries (the lead back's share is drawn in teamLines)
    s.car=Math.max(4,Math.round((V?R(19,29)+(won?3:-3):R(13,23)+(won?4:-3))*(1-(FBTS?FBTS.pp*FBTS_CAR:0))));   /* round 151: and the other side of it */
    s.ryd=Math.max(-5,Math.round(s.car*(3.9+q*0.85+rng.gauss(0,0.9))*Lr(fbK(["spd","str"],["elu","vis","str"],["elu","vis","pat","brk","jkm"]))));
    s.rtd=Math.max(0,Math.round(run/7*R(0.45,0.95)));
  } else if(pos==="WR"||pos==="WR2"){
    const share=pos==="WR"?R(0.26,0.38):R(0.15,0.24);
    /* round 151: who the ball goes to. The first receiver gains what the second loses and the side's catches stay
       where they were, so this is a share and not a buff. */
    const tw=FBTS&&FBTS.tw!==1?FBTS.tw:1, tgt=tw===1?1:(pos==="WR"?1+(tw-1)*0.30:1-(tw-1)*0.42);
    s.rec=Math.max(0,Math.round(R(3,9)*(0.8+q*0.22)*Math.max(0.35,tgt)));
    s.cyd=Math.max(0,Math.round(s.rec*(12.8+q*2.4+rng.gauss(0,2))));
    s.ctd=Math.max(0,Math.round(pass/7*share*R(0.8,1.6)));
  } else if(pos==="TE"){
    s.rec=Math.max(0,Math.round(R(2,6)*(0.8+q*0.22))); s.cyd=Math.max(0,Math.round(s.rec*(10.6+q*1.8+rng.gauss(0,1.6)))); s.ctd=0;   /* the game's own catches replace it (teamLines44) */
  } else if(fbLineP(pos)){
    s.pan=Math.max(0,Math.round((R(2,7)+q*2)*Lr(fbK(null,null,["rbk","dri","fns"]))));   // engine 44: pancakes and sacks allowed lean too
    const ps=(R(0,2.2)-q*0.6)/Lr(fbK(null,null,["pbk","anc","pst"]));
    s.ska=POS.length>10?(ps>1.5?1:0)+(ps>2.05?1:0):Math.max(0,Math.round(ps));   /* five men share a club's sacks now (about 0.4 each a game: a club allows two and a half) */
  } else if(pos==="EDGE"){
    s.tkl=Math.max(0,Math.round((R(2,5.5)+q*0.7)*Lr(fbK("tkl",["tkl","rdf"],["tkl","shd","rdf"]))));
    const ER=fbK("rsh","rsh",["rsh","bul","fin","fst","bnd"]), PR=1+(FBTS?FBTS.prs*FBTS_SK:0);   /* round 151: the pressure axis */
      s.sck=(rng.r()<(0.34+q*0.15)*Lr(ER)*PR?1:0)+(rng.r()<(0.09+q*0.06)*Lr(ER)*PR?1:0);
    s.tfl=s.sck+(rng.r()<(0.30+q*0.12)*Lr(fbK(null,null,["fst","gap","rdf"]))?1:0);
  } else if(pos==="DT"){
    s.tkl=Math.max(0,Math.round((R(2,5)+q*0.6)*Lr(fbK("tkl",["tkl","rdf"],["tkl","shd","rdf"]))));
    s.sck=(rng.r()<(0.20+q*0.09)*Lr(fbK("rsh","rsh",["rsh","bul","hus","fst"]))*(1+(FBTS?FBTS.prs*FBTS_SK:0))?1:0);   /* round 151 */
    s.tfl=s.sck+(rng.r()<(0.24+q*0.10)*Lr(fbK(null,null,["fst","gap","rdf"]))?1:0);
  } else if(pos==="LB"){
    s.tkl=Math.max(1,Math.round(V?(R(4,9.5)+q*1.0)*Math.min(1.3,Lr(fbK("tkl",["tkl","pur"],["tkl","pur","fil","shd"]))):(R(5,11)+q*1.3)*Lr("tkl")));
    if(V)s.ints=0;
    s.tfl=(rng.r()<(0.42+q*0.15)*Lr(fbK(null,null,["fil","blz"]))?1:0)+(rng.r()<0.10+q*0.05?1:0);
    s.pd=(rng.r()<(0.28+q*0.09)*Lr(fbK("cov",["zcv","cov"],["zcv","mcv","cls","prc"]))?1:0);
  } else {                                   // CB, S
    s.tkl=Math.max(0,Math.round(V&&pos==="S"?(R(3,7.5)+q*0.6)*Math.min(1.3,Lr(fbK("tkl","tkl",["tkl","fil","pur"]))):(R(2,6)+q*0.6)*Lr(fbK("tkl","tkl",["tkl","fil","pur"]))));
    s.pd=(rng.r()<(0.42+q*0.14)*Lr(fbK("cov",["cov","bsk"],["mcv","prs","cls","bsk"]))?1:0)+(rng.r()<(0.14+q*0.07)*Lr(fbK("cov",["cov","bsk"],["mcv","prs","cls","bsk"]))?1:0);
    s.ints=(rng.r()<0.155+q*0.055?1:0);
  }
  return s;
}

/* round 74 (engV 4): a team's lines from the game's own record. The touchdowns and interceptions are the play-by-play's
   (driveScript): the passer and the receiver it names for a touchdown pass, the runner for a run, the defender for a
   pick, and the game's own turnovers for the quarterback's interceptions. The receivers' catches and yards are a split
   of the quarterback's completions and yards (the rest to receivers the roster doesn't carry), so they never come to
   more. The rest of a line (attempts, carries, tackles) is drawn as before, from the player's rating. */
function teamLines(rng,c){
  if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=44&&typeof fbDeep==="function"&&fbDeep(c.R))return teamLines44(rng,c);   // round 136: one ledger
  // round 119 (engine 32): four deep, the lines read a twenty-man view of tonight's roles: the first fit man at each spot
  // in the starter's place, the next in the backup's (football 11_deep); nobody in it is hurt
  if(typeof fbDeep==="function"&&fbDeep(c.R))c=Object.assign({},c,fbView(c.R,c.sea&&c.sea.talent?new Set(c.sea.talent.active(c.tm).map(x=>x.idx)):new Set()));
  const home=c.side==="home", g={home:c.home,away:c.away,hp:home?c.pf:c.pa,ap:home?c.pa:c.pf};
  const slot={}; c.act.forEach(x=>slot[x.i]=x);
  // the names the log will use: whoever played (an injured starter's backup)
  // engine 26 (stats): the second back too (he shares the carries and some of the touchdown runs), and a hurt backup
  // isn't named (he caught touchdowns while out)
  const v26=ENGINE_V>=26, hurt26=v26&&c.sea&&c.sea.talent?(c.hurtV||new Set(c.sea.talent.active(c.tm).map(x=>x.idx))):new Set();
  const bkOk=i=>{ const p=c.R[i]; return p&&!c.act.some(x=>x.pl===p)&&!hurt26.has(i) };
  c.drives.forEach(d=>{ d.by=d.by||{}; if(d.home===home){ [0,1,2,3].forEach(i=>{ if(slot[i])d.by[i]=slot[i].pl.n }); (v26?[BK(1),BK(2),BK(3)]:[BK(2),BK(3)]).forEach(i=>{ const p=c.R[i]; if(bkOk(i))d.by[i]=p.n }) } else { [7,8,9].forEach(i=>{ if(slot[i])d.by["d"+i]=slot[i].pl.n }); [BK(8),BK(9)].forEach(i=>{ const p=c.R[i]; if(bkOk(i))d.by["d"+i]=p.n }) } });
  const rows=typeof driveScript==="function"?driveScript(g,c.drives,[c.sea.roster[c.home],c.sea.roster[c.away]]):[];
  try{ if(typeof fbTacSimSet==="function")fbTacSimSet(typeof SEA!=="undefined"?SEA:null,c.tm) }catch(e){}   /* round 151 */
  const L={}; c.act.forEach(x=>{ L[x.i]=gameStats(rng,x.pl,x.i,c.pf,c.pa,c.pf>c.pa) });
  const X={};   // backups the log named (a nickel back's pick)
  const has=i=>!!L[i];
  // engine 26: the carries split between the backs, about 65/35 (by their ratings and the lead back's Speed and
  // Strength), each at his own yards a carry
  if(v26&&has(1)&&slot[1].i===1&&bkOk(BK(1))&&c.R[1]&&slot[1].pl===c.R[1]){ const b=c.R[BK(1)], a=slot[1].pl, T=L[1].car;
    const st=p=>Math.max(0.5,1+(p.r-58)/22*0.3)*fbLean(p,fbK(["spd","str"],["acl","elu","str"],["acl","elu","stm"])), n=splitDraw(rng,T,[0.65*st(a),0.35*st(b)]);
    const qb=(b.r-58)/22, yb=Math.max(-3,Math.round(n[1]*(3.9+qb*0.85+rng.gauss(0,0.9))*fbLean(b,fbK(["spd","str"],["elu","vis","str"],["elu","vis","pat","brk","jkm"]))));
    L[1].ryd=T>0?Math.round(L[1].ryd*n[0]/T):0; L[1].car=n[0];
    X[BK(1)]={pl:b,pos:POS[1].p,line:{car:n[1],ryd:yb,rtd:0}} }
  if(has(0)){ L[0].ptd=0; L[0].int=0 } if(has(1))L[1].rtd=0; [2,3].forEach(i=>{ if(has(i))L[i].ctd=0 }); [8,9].forEach(i=>{ if(has(i))L[i].ints=0 });
  c.drives.forEach((d,k)=>{ const w=rows[k]&&rows[k].who; if(!w)return;
    const slotOf=i=>{ if(has(i))return i; const p=c.R[i], x=p&&c.act.find(a=>a.pl===p); return x?x.i:-1 };   // a backup playing for an injured starter
    if(d.home===home){ if(w.k==="pass"){ if(has(0))L[0].ptd++; const si=slotOf(w.i); if(si>=0)L[si].ctd++;
        else if(w.i>=POS.length&&c.R[w.i]){ const p=c.R[w.i], e=X[w.i]=X[w.i]||{pl:p,pos:POS[w.i%POS.length].p,line:{rec:0,cyd:0,ctd:0}}; e.line.ctd++; e.line.rec++; e.line.cyd+=w.y||0 } }
      else if(w.k==="run"&&w.i===1&&has(1))L[1].rtd++;
      else if(v26&&w.k==="run"&&w.i===0&&has(0)){ L[0].rtd++; L[0].car=Math.max(L[0].car||0,L[0].rtd) }
      else if(v26&&w.k==="run"&&w.i===BK(1)){ const e=X[BK(1)]; if(e){ e.line.rtd++; e.line.car=Math.max(e.line.car,e.line.rtd) } else if(has(1))L[1].rtd++ } }
    else if(w.k==="int"){ const si=slotOf(w.i); if(si>=0){ if("ints" in L[si])L[si].ints++; else L[si].pd=(L[si].pd||0)+1 } else if(w.i>=POS.length&&c.R[w.i]){ const p=c.R[w.i]; (X[w.i]=X[w.i]||{pl:p,pos:POS[w.i%POS.length].p,line:{tkl:0,pd:0,ints:0}}).line.ints++ } } });
  c.drives.forEach(d=>{ if(d.home===home&&d.kind==="INT"&&has(0))L[0].int++ });
  // the catches and yards: a split of the passer's
  const bkRec=Object.values(X).reduce((t,e)=>t+(e.line.rec||0),0), bkYd=Object.values(X).reduce((t,e)=>t+(e.line.cyd||0),0);
  if(has(0)){ const Q=L[0]; Q.cmp=Math.max(Q.cmp,Q.ptd); Q.att=Math.max(Q.att,Q.cmp); Q.pyd=Math.max(Q.pyd,bkYd);
    const rc=[2,3].filter(has), q=i=>(slot[i].pl.r-58)/22, star=i=>Math.max(0.5,1+q(i)*0.25)*fbLean(slot[i].pl,fbK("hnd",["rte","hnd"],["rte","hnd","cth","rls"]));
    const ws=i=>i===2?(v26?0.27:0.30):(v26?0.18:0.20);   // engine 26: the completions are more, the top two's share a little less
    const tw26=(typeof FBTS!=="undefined"&&FBTS&&FBTS.tw!==1)?FBTS.tw:1;   /* round 151: the ball axis, older path */
      const w26=rc.map(i=>ws(i)*star(i)).concat([1-rc.reduce((t,i)=>t+ws(i),0)]);
      const w=tw26===1?w26:w26.map(v=>v?Math.pow(v,tw26):0);
    const n=splitDraw(rng,Math.max(0,Q.cmp-bkRec),w);
    rc.forEach((i,j)=>{ L[i].rec=Math.max(n[j],L[i].ctd) });
    let over=rc.reduce((t,i)=>t+L[i].rec,0)+bkRec-Q.cmp; if(over>0)Q.cmp+=over, Q.att=Math.max(Q.att,Q.cmp);
    const ypc=rc.map(i=>((i===2?12.8:11.6)+q(i)*2.2+rng.gauss(0,1.5))*fbLean(slot[i].pl,fbK("spd",["sep","spd"],["sep","spd","drt","elu"]))), rest=Q.cmp-bkRec-rc.reduce((t,i)=>t+L[i].rec,0);
    const wy=rc.map((i,j)=>L[i].rec*Math.max(6,ypc[j])), T=wy.reduce((t,x)=>t+x,0)+rest*9.5;
    rc.forEach((i,j)=>{ L[i].cyd=T>0?Math.floor((Q.pyd-bkYd)*wy[j]/T):0 }) }
  else [2,3].forEach(i=>{ if(has(i)){ L[i].rec=L[i].ctd; L[i].cyd=0 } });
  /* round 101: the drives the full match showed snap by snap (d.pn: [kind, roster index, yards]) credit the plays the
     screen showed: the passer's completions, attempts and yards, the back's carries and yards, each receiver's catches
     and yards. The drives it didn't show keep their share of the draw above (all of it in a game not watched that way,
     so nothing drawn moves). */
  const own=c.drives.filter(d=>d.home===home&&d.start!=null), seen=own.filter(d=>Array.isArray(d.pn));
  if(seen.length){ const sh=(own.length-seen.length)/own.length, sc=v=>Math.round((v||0)*sh);
    const actOf=ri=>{ if(ri==null||ri<0)return -1; const p=c.R[ri], x=p&&c.act.find(a=>a.pl===p); return x?x.i:-1 };
    const T={cmp:0,att:0,pyd:0,car:0,ryd:0}, rec={}, cyd={};
    seen.forEach(d=>{ const k=c.drives.indexOf(d), w=rows[k]&&rows[k].who; d.pn.forEach(q=>{ const t=q[0], td=t===5||t===6, g=td&&w&&w.y!=null?w.y:(q[2]||0), ri=td?(w?w.i:-1):q[1];
      if(t===1||t===5){ T.cmp++; T.att++; T.pyd+=g; const si=actOf(ri); if(si===2||si===3){ rec[si]=(rec[si]||0)+1; cyd[si]=(cyd[si]||0)+g } }
      else if(t===2||t===7)T.att++;
      else if(t===0||t===6){ if(actOf(ri)===1){ T.car++; T.ryd+=g } } }) });
    if(has(1)){ L[1].car=sc(L[1].car)+T.car; L[1].ryd=sc(L[1].ryd)+T.ryd }
    [2,3].forEach(i=>{ if(has(i)){ L[i].rec=Math.max(sc(L[i].rec)+(rec[i]||0),L[i].ctd); L[i].cyd=sc(L[i].cyd)+(cyd[i]||0) } });
    if(has(0)){ const Q=L[0]; Q.cmp=sc(Q.cmp)+T.cmp; Q.pyd=sc(Q.pyd)+T.pyd; Q.att=sc(Q.att)+T.att;
      const got=[2,3].reduce((t,i)=>t+(has(i)?L[i].rec:0),0)+bkRec; if(got>Q.cmp)Q.cmp=got; Q.att=Math.max(Q.att,Q.cmp) } }
  /* round 107 (engine 21): a man's touchdowns are inside his own yards. The catches and yards were a split of the
     passer's, drawn apart from the touchdowns the scoring names, so a receiver's four touchdown catches came to 203 yards
     against a line of 169 (Muse, Nov 23). Each receiver gets at least his touchdown yards and 2 a catch for the rest,
     taken first from the catches the roster doesn't carry, then added to the passer; the back the same for his runs.
     No draws: the season plays as it did. */
  if(ENGINE_V>=21){ const tdY={};
    c.drives.forEach((d,k)=>{ const w=rows[k]&&rows[k].who; if(!w||d.home!==home||w.y==null)return;
      const si=has(w.i)?w.i:(()=>{ const p=c.R[w.i], x=p&&c.act.find(a=>a.pl===p); return x?x.i:-1 })();
      if(si>=0&&((w.k==="pass"&&(si===2||si===3))||(w.k==="run"&&si===1)))tdY[si]=(tdY[si]||0)+w.y });
    if(has(1)&&tdY[1]&&L[1].ryd<tdY[1]){ L[1].ryd=tdY[1]; L[1].car=Math.max(L[1].car||0,L[1].rtd||0) }
    if(v26){ const ty=k=>c.drives.reduce((t,d,j)=>{ const w=rows[j]&&rows[j].who; return t+(w&&d.home===home&&w.k==="run"&&w.i===k&&w.y!=null?w.y:0) },0);
      if(has(0)&&L[0].car!=null){ const y=ty(0); if(L[0].ryd<y)L[0].ryd=y }
      const e=X[BK(1)]; if(e){ const y=ty(BK(1)); if(e.line.ryd<y)e.line.ryd=y } }
    const rc=[2,3].filter(has);
    rc.forEach(i=>{ const need=(tdY[i]||0)+2*Math.max(0,(L[i].rec||0)-(L[i].ctd||0)); if(L[i].cyd<need)L[i].cyd=need });
    if(has(0)){ const Q=L[0], got=rc.reduce((t,i)=>t+L[i].cyd,0)+bkYd; if(got>Q.pyd)Q.pyd=got } }
  if(ENGINE_V>=25)fbBenchLines(rng,c,L,X);   /* merge fix: an older season replays as played (these draws moved its lines and, in the pro game, its results) */
  return c.act.map(x=>({pl:x.pl,pos:x.P,line:L[x.i]})).concat(Object.values(X));
}
/* review round (playtest: a backup's season line was only the plays the log named him for: a corner with 2 games, 2
   interceptions and no tackle, a receiver whose every catch was a touchdown; and every box score carried 4-14 catches for
   "Other receivers"). The backup receivers are the third and fourth wideouts: they take a share of the catches the roster's
   two starters don't (a third receiver about a tenth of the team's, a fourth half that; the rest are the tight ends' and
   backs', which the roster doesn't carry). The backup corner and safety are the nickel and dime backs: a few tackles a
   game, a pass broken up now and then. Each line is for a game he was healthy and dressed, so his games are the team's.
   Lines only: these draws come after every other on the game's own line generator, so no result moves. */
function fbBenchLines(rng,c,L,X){
  const hurt=c.hurtV||new Set(c.sea&&c.sea.talent?c.sea.talent.active(c.tm).map(x=>x.idx):[]), onF=new Set(c.act.map(x=>x.pl));
  const bk=i=>{ const p=c.R[BK(i)]; return p&&p.n&&!hurt.has(BK(i))&&!onF.has(p)&&c.R[i]&&onF.has(c.R[i])?p:null };
  const ent=(i,keys)=>{ const j=BK(i), p=c.R[j]; const e=X[j]=X[j]||{pl:p,pos:POS[i].p,line:{}}; keys.forEach(k=>{ if(e.line[k]==null)e.line[k]=0 }); return e.line };
  const Q=L[0];
  if(Q&&Q.cmp!=null){ const B=[[2,0.10],[3,0.05]].filter(([i])=>bk(i));
    if(B.length){ const own=[2,3].reduce((t,i)=>t+(L[i]&&L[i].rec||0),0)+Object.values(X).reduce((t,e)=>t+(e.line.rec||0),0);
      const ownY=[2,3].reduce((t,i)=>t+(L[i]&&L[i].cyd||0),0)+Object.values(X).reduce((t,e)=>t+(e.line.cyd||0),0);
      const rest=Math.max(0,Q.cmp-own), restY=Math.max(0,Q.pyd-ownY), d=splitDraw(rng,rest,B.map(b=>b[1]).concat([0.35]));
      B.forEach(([i],j)=>{ const l=ent(i,["rec","cyd","ctd"]); l.rec+=d[j]; l.cyd+=rest>0?Math.floor(restY*d[j]/rest):0 }) } }
  [8,9].forEach(i=>{ if(!bk(i))return; const l=ent(i,["tkl","pd","ints"]); l.tkl+=Math.round(rng.r()*3.4); if(rng.r()<0.18)l.pd++; if(l.ints&&l.tkl<1)l.tkl=1 });
}
/* round 136 (engine 44): one ledger (Muse, Dec 3: the live panel read a quarterback 7-121 and the box 1-59; a backup who
   played was folded into the starter's line; "Tight ends and backs" in the box; receivers on no roster). The men who play
   are the club's own: the passer, the back and the second back, the two receivers, the third and fourth receivers (the
   full match's slot and tight-end spots: the first and second receivers' backups) and the back, who catches too.
   - A game played live: every drive's plays (the full match's, d.pn: [kind, roster place, yards, passer's place]) are
     its passing, rushing and receiving, man by man; the live panel counts the same plays, so the panel, the box score
     and the season line are one. The drives the screen didn't show are drawn the same way at the final whistle.
   - A game nobody watched (yours simmed, the computer's): drawn as before, but every catch goes to a named man, each by
     his share of the targets (the full match's: first receiver 0.27, second 0.22, the tight-end spot 0.20, the slot
     0.15, the back 0.16; each by his Route running and Hands, as before) and his own yards a catch; the catches and yards
     add up to the passer's.
   - Starters rested (d.rs: the side that rested them, from the drive after) are the backups in the record (d.by), the
     clips and the run of play.
   - The scorers and the man who picked it off are credited by name (d.by), not by spot.
   The defence's and the line's lines are drawn as before (the panel doesn't show them). */
const FB44_TGT=[0.27,0.22,0.20,0.15,0.16];   // first receiver, second, the tight-end spot (second receiver's backup), the slot (first's backup), the back
function fbTgtLean(p){ return p?Math.max(0.5,1+(p.r-58)/22*0.25)*fbLean(p,fbK("hnd",["rte","hnd"],["rte","hnd","cth","rls"])):0 }
function fbTgtMen(V){ return [V[2],V[3],V[fbTeI()],V[BK(2)],V[1]] }
function teamLines44(rng,c){
  const R0=c.R, tm=c.tm, sea=c.sea, H0=sea&&sea.talent?new Set(sea.talent.active(tm).map(x=>x.idx)):new Set(), V=fbView(R0,H0).R;
  const home=c.side==="home", g={home:c.home,away:c.away,hp:home?c.pf:c.pa,ap:home?c.pa:c.pf}, me=home?"h":"a";
  const slot={}; c.act.forEach(x=>slot[x.i]=x); const onF=new Set(c.act.map(x=>x.pl));
  const kth=(i,k)=>{ const j=fbOn(R0,i,H0,k); return j!=null?R0[j]:null }, bkOf=i=>{ const p=V[BK(i)]; return p&&!onF.has(p)?p:null };
  // who played: the starters (tonight's first fit men), the second back and the third and fourth receivers; once rested,
  // each spot's next men
  c.drives.forEach(d=>{ d.by=d.by||{}; const rs=d.rs===me;
    if(d.home===home){ [0,1,2,3].forEach(i=>{ const p=rs?(kth(i,1)||slot[i]&&slot[i].pl):slot[i]&&slot[i].pl; if(p)d.by[i]=p.n }); [1,2,3].forEach(i=>{ const p=rs?kth(i,2):bkOf(i); if(p)d.by[BK(i)]=p.n }); if(POS.length>10){ const p=kth(10,rs?1:0)||kth(10,0); if(p)d.by[10]=p.n } if(d.rt)d.by.ret=fbrMan(R0,tm) }
    else { [7,8,9].forEach(i=>{ const p=rs?(kth(i,1)||slot[i]&&slot[i].pl):slot[i]&&slot[i].pl; if(p)d.by["d"+i]=p.n }); [8,9].forEach(i=>{ const p=rs?kth(i,2):bkOf(i); if(p)d.by["d"+BK(i)]=p.n }) }
    /* 60.993: a man off hurt for it (59_playhurt): the next men at his spot have his place and his backup's */
    if(d.phx&&d.phx[0]===tm&&R0[d.phx[1]]){ const n=R0[d.phx[1]].n, i=d.phx[1]%POS.length, H=new Set([...H0,d.phx[1]]), at=k=>{ const j=fbOn(R0,i,H,k); return j!=null?R0[j].n:null }; if(d.by[i]===n){ const a=at(d.rs===me?1:0)||at(0), b=at(d.rs===me?2:1); if(a)d.by[i]=a; if(d.by[BK(i)]){ if(b&&b!==a)d.by[BK(i)]=b; else delete d.by[BK(i)] } } } });
  const rows=typeof driveScript==="function"?driveScript(g,c.drives,[sea.roster[c.home],sea.roster[c.away]]):[];
  try{ if(typeof fbTacSimSet==="function")fbTacSimSet(typeof SEA!=="undefined"?SEA:null,c.tm) }catch(e){}   /* round 151 */
  const L={}; c.act.forEach(x=>{ L[x.i]=gameStats(rng,x.pl,x.i,c.pf,c.pa,c.pf>c.pa) });
  const X=new Map(), posOf=p=>POS[Math.max(0,R0.indexOf(p))%POS.length].p;
  const ln=p=>{ if(!p)return null; const a=c.act.find(x=>x.pl===p); if(a)return L[a.i]; let e=X.get(p); if(!e){ const pos=posOf(p), o={}; (STAT_KEYS[pos]||[]).forEach(k=>o[k]=0); e={pl:p,pos:pos,line:o}; X.set(p,e) } return e.line };
  const byN=n=>n?R0.find(p=>p&&p.n===n)||null:null, inc=(o,k,v)=>{ if(o)o[k]=(o[k]||0)+(v==null?1:v) };
  const Q0=slot[0]&&L[0];
  if(Q0){ Q0.ptd=0; Q0.int=0 } if(L[1])L[1].rtd=0; [2,3,10].forEach(i=>{ if(L[i])L[i].ctd=0 }); [7,8,9].forEach(i=>{ if(L[i]&&"ints" in L[i])L[i].ints=0 });
  const own=c.drives.filter(d=>d.home===home&&d.start!=null), played=own.length&&own.every(d=>Array.isArray(d.pn));
  if(played){
    // the plays, man by man: 0 run, 1 catch, 2 incomplete, 3 sack, 4 scramble, 5 touchdown pass, 6 touchdown run, 7 pick
    const OFK=["cmp","att","pyd","car","ryd","rtd","rec","cyd"]; [0,1,2,3,10].forEach(i=>{ if(L[i])OFK.forEach(k=>{ if(k in L[i])L[i][k]=0 }) });
    own.forEach(d=>d.pn.forEach(q=>{ const t=q[0], y=q[2]||0, Q=ln(q[3]!=null&&q[3]>=0?R0[q[3]]:null), M=ln(q[1]!=null&&q[1]>=0?R0[q[1]]:null);
      if(t===1||t===5){ inc(Q,"cmp"); inc(Q,"att"); inc(Q,"pyd",y); inc(M,"rec"); inc(M,"cyd",y); if(t===5){ inc(Q,"ptd"); inc(M,"ctd") } }
      else if(t===2)inc(Q,"att"); else if(t===7){ inc(Q,"att"); inc(Q,"int") }
      else if(t===0||t===6||t===4){ inc(M,"car"); inc(M,"ryd",y); if(t===6)inc(M,"rtd") } })) }
  else {
    // a game nobody watched: the carries between the two backs (engine 26's split), the scorers by name, the catches
    // to named men
    const b=bkOf(1);
    if(L[1]&&b){ const a=slot[1].pl, T=L[1].car, st=p=>Math.max(0.5,1+(p.r-58)/22*0.3)*fbLean(p,fbK(["spd","str"],["acl","elu","str"],["acl","elu","stm"])), n=splitDraw(rng,T,[0.65*st(a),0.35*st(b)]);
      const qb=(b.r-58)/22, yb=Math.max(-3,Math.round(n[1]*(3.9+qb*0.85+rng.gauss(0,0.9))*fbLean(b,fbK(["spd","str"],["elu","vis","str"],["elu","vis","pat","brk","jkm"]))));
      L[1].ryd=T>0?Math.round(L[1].ryd*n[0]/T):0; L[1].car=n[0]; const o=ln(b); o.car=n[1]; o.ryd=yb }
    const tdY=new Map(), tdR=new Map(), add=(m,k,v)=>m.set(k,(m.get(k)||0)+v);
    c.drives.forEach((d,k)=>{ const w=rows[k]&&rows[k].who; if(!w||d.home!==home)return; const p=byN(d.by&&d.by[w.i]); if(!p)return;
      if(w.k==="pass"){ inc(Q0,"ptd"); inc(ln(p),"ctd"); add(tdY,p,w.y||0) } else if(w.k==="run"){ const o=ln(p); inc(o,"rtd"); o.car=Math.max(o.car||0,o.rtd); if(w.y!=null)add(tdR,p,w.y) } });
    if(Q0){ c.drives.forEach(d=>{ if(d.home===home&&d.kind==="INT")Q0.int++ }); Q0.cmp=Math.max(Q0.cmp,Q0.ptd); Q0.att=Math.max(Q0.att,Q0.cmp);
      const M=fbTgtMen(V), w0=M.map((p,j)=>p?FB44_TGT[j]*fbTgtLean(p):0);
        /* round 151: the ball axis. Raising every weight to a power sharpens the share onto the best hands (feed
           your best) or flattens it across the side (spread it around); the completions are unchanged, so this is
           a share and not a buff. This is where a SIMMED game decides who catches: gameStats's own s.rec is
           overwritten here, which is why setting it there alone moved nothing (measured: 45 and 38 both ways). */
        const tw44=(typeof FBTS!=="undefined"&&FBTS&&FBTS.tw!==1)?FBTS.tw:1;
        const w=tw44===1?w0:w0.map(v=>v?Math.pow(v,tw44):0);
        const n=splitDraw(rng,Q0.cmp,w);
      const rec=M.map((p,j)=>p?Math.max(n[j],(ln(p).ctd)||0):0), got=rec.reduce((t,x)=>t+x,0); if(got>Q0.cmp){ Q0.cmp=got; Q0.att=Math.max(Q0.att,Q0.cmp) }
      const base=[12.8,11.6,10.8,11.0,7.8], wy=M.map((p,j)=>p&&rec[j]?rec[j]*Math.max(4,(base[j]+(p.r-58)/22*2.2+rng.gauss(0,1.5))*fbLean(p,fbK("spd",["sep","spd"],["sep","spd","drt","elu"]))):0), T=wy.reduce((t,x)=>t+x,0);
      const yd=wy.map(v=>T>0?Math.floor(Q0.pyd*v/T):0); let top=wy.indexOf(Math.max(...wy)); if(top>=0&&T>0)yd[top]+=Q0.pyd-yd.reduce((t,x)=>t+x,0);
      // a man's touchdowns are inside his yards (round 107), and 2 a catch for the rest; the passer's then come to theirs
      M.forEach((p,j)=>{ if(!p)return; const o=ln(p); if(!rec[j]){ if(o.rec!=null){ o.rec=0; o.cyd=0 } return } const need=(tdY.get(p)||0)+2*Math.max(0,rec[j]-(o.ctd||0)); o.rec=rec[j]; o.cyd=Math.max(yd[j],need) });   // (a starter's drawn catches are the split's)
      const all=M.reduce((t,p,j)=>t+(p&&rec[j]?ln(p).cyd:0),0); if(all>Q0.pyd)Q0.pyd=all }
    else fbTgtMen(V).forEach(p=>{ if(p&&ln(p).ctd){ const o=ln(p); o.rec=o.ctd; o.cyd=tdY.get(p)||0 } });
    [V[1],bkOf(1),slot[0]&&slot[0].pl].forEach(p=>{ if(!p||!tdR.has(p))return; const o=ln(p); if(o.ryd<tdR.get(p))o.ryd=tdR.get(p) }) }
  // the picks: the man the run of play names
  c.drives.forEach((d,k)=>{ const w=rows[k]&&rows[k].who; if(!w||d.home===home||w.k!=="int")return; const o=ln(byN(d.by&&d.by["d"+w.i])); if(o){ if("ints" in o)o.ints++; else o.pd=(o.pd||0)+1 } });
  // the nickel and dime backs (review round): a few tackles a game, a pass broken up now and then
  [8,9].forEach(i=>{ const p=bkOf(i); if(!p||!slot[i])return; const o=ln(p); o.tkl+=Math.round(rng.r()*3.4); if(rng.r()<0.18)o.pd++; if(o.ints&&o.tkl<1)o.tkl=1 });
  /* round 151 (engine 51). Ian, 12 December: "Only six players are making tackles in a game
     which seems wrong" and "There are no defensive players in the in game stats".
     MEASURED on the published build, all 40 slots unfiltered, three pro games: SEVEN
     defenders carry a tackle -- the five starters plus the CB and S backups the line above
     has always credited (EDGE@5:12 DT@6:12 LB@7:18 CB@8:16 S@9:19 CB@18:6 S@19:4). A
     defence fields ELEVEN, so the four it never named are the second edge rusher, the
     second interior lineman and the second and third linebacker: half the front seven's
     rotation was invisible, and a pass rusher's understudy could record nothing at all.
     This is `teamLines44`, which is the path that RUNS: teamLines dispatches here whenever
     ENGINE_V>=44 and the roster is four deep, so the same four lines added to fbBenchLines
     would have been dead code.
     Men are chosen with kth(i,k) (fbOn underneath) so injuries flow, and skipped when
     already on the field. ADDITIVE and on its OWN rng stream, so every line the old code
     writes stays byte-identical and the season leaders the calibration bands watch
     (boxscores' tackles leader, statsum's sacks leader among EDGE and DT) do not move.
     Gated because 80_season.js:120 keeps a season on the credits it began with. */
  if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=51){
    const r2=new RNG(strHash("fb-d11|"+((c.sea&&c.sea.year)||0)+"|"+((c.sea&&c.sea.step)||0)+"|"+c.tm+"|"+(c.side||"")));
    const give=(i,k,tk,sk)=>{ const p=kth(i,k); if(!p||onF.has(p))return;
      const o=ln(p); if(!o)return;
      o.tkl=(o.tkl||0)+Math.round(r2.r()*tk);
      if(sk&&r2.r()<sk)o.sck=(o.sck||0)+1;
      if(o.sck&&!(o.tkl>0))o.tkl=1;                 /* a sack is a tackle */
    };
    give(5,1,3.0,0.20);   /* the second edge rusher: he rushes, so he gets sacks */
    give(6,1,2.8,0.12);   /* the second interior lineman */
    give(7,1,2.6,0.05);   /* the second linebacker */
    give(7,2,1.8,0);      /* the third linebacker, on the field in a base front */
  }
  /* thirteen wide: the second tackle and the second guard play every down, so they have a line of their own (own stream, as the defenders above) */
  if(POS.length>10){ const r5=new RNG(strHash("fb-ol5|"+((c.sea&&c.sea.year)||0)+"|"+((c.sea&&c.sea.step)||0)+"|"+c.tm+"|"+(c.side||"")));
    [4,11].forEach(i=>{ const p=kth(i,1); if(!p||onF.has(p))return; const o=ln(p); if(!o)return; const l=gameStats(r5,p,i,c.pf,c.pa,c.pf>c.pa); o.pan=l.pan; o.ska=l.ska }) }
   /* round 151 (Ian: "There is 'Missed' for missed tackle" and "Missed for Missed Tackle"). Round 114 made the broken
      tackle real on the pitch and said so in its own note: "drawing only: the gain is the engine's". The label the
      carrier runs past (72_highlights.js, now "MISSED TACKLE") therefore stood for nothing a defender carried. Now he
      carries it: a missed tackle is a per-defender stat, drawn against the tackles he actually made, so a man with
      eight tackles misses about one and a man with none misses none. Its OWN stream (fb-mt2), so build 10's tackle
      and sack draws above are untouched, and gated with them on 51 because 80_season.js:120 keeps a season on the
      credits it began with. */
   if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=51){
     /* round 151, second pass: where the game was WATCHED the missed tackle is the real one. Every drive carries
        its plays (d.pn) and each play now carries a fifth element, the roster place of the man who missed the
        tackle on it (72_highlights.js), so the pitch's MISSED TACKLE, the play feed's line and this column are
        one fact about one play. The drives nobody watched keep their share of the draw below, which is round
        101's own pattern for the offence, so a game simmed start to finish counts exactly what it counted
        before this change and nothing already recorded moves. */
     const opp=c.drives.filter(d=>d.home!==home&&d.start!=null), seenD=opp.filter(d=>Array.isArray(d.pn));
     if(seenD.length){ const real={};
       seenD.forEach(d=>d.pn.forEach(q=>{ const ri=q[4]; if(ri!=null&&ri>=0)real[ri]=(real[ri]||0)+1 }));
       /* round 151: ln() builds a line for a man who has none, so the only way a recorded missed tackle was lost is
          c.R[k] being empty: a place this club's roster does not hold. Measured after the tactical axes moved the
          play mix: 121 of 123 credited, the two lost both in one game (pro seed 11 game 6, Detroit). The place is
          read against the roster's own stride, the way the backup path above reads it. */
       Object.keys(real).forEach(k=>{ const i=+k, pl=c.R[i]||c.R[i%POS.length]||null, o=pl&&ln(pl);
         if(o)o.mt=(o.mt||0)+real[k] }); }
     const sh=opp.length?(opp.length-seenD.length)/opp.length:1;
     if(sh>0){
       const r4=new RNG(strHash("fb-mt2|"+((c.sea&&c.sea.year)||0)+"|"+((c.sea&&c.sea.step)||0)+"|"+c.tm+"|"+(c.side||"")));
       /* the starters at the five defensive positions, then the backups build 10 put on the field */
       [[5,0],[6,0],[7,0],[8,0],[9,0],[5,1],[6,1],[7,1],[7,2]].forEach(function(s){
         const pl=kth(s[0],s[1]); if(!pl)return; const o=ln(pl); if(!o)return;
         const t=o.tkl||0; if(!(t>0))return;
         let m=0; for(let q=0;q<t;q++)if(r4.r()<0.11)m++;   /* about one in nine, which is roughly the real rate */
         if(m){ const v=sh===1?m:Math.round(m*sh); if(v)o.mt=(o.mt||0)+v }
       });
     }
   }
       /* round 163 (engine 56): the sacker in the box is the sacker on the pitch. Every play of every drive carries the
          roster place of the man who brought the quarterback down (72_highlights.js record() element 5, engine 51), so
          where the record covers EVERY opposing drive it REPLACES the per-game draw above rather than adding to it:
          the draw is zeroed first, tfl with it, since tfl is built from sck. Measured before this change: the box gave
          one club 18 sacks in a 17-game season against a real 40 or so, while the ledger behind the same games held
          102, which is exactly why the ticker and the box never agreed. Where the record does not cover every drive
          the draw stands, which is round 101's own pattern for the offence. */
       if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=56){
         const oppS=c.drives.filter(d=>d.home!==home&&d.start!=null), seenS=oppS.filter(d=>Array.isArray(d.pn));
         if(oppS.length&&seenS.length===oppS.length){
           const zero=o=>{ if(!o)return; const had=o.sck||0; if(had){ o.sck=0; if(o.tfl!=null)o.tfl=Math.max(0,(o.tfl||0)-had) } };
           /* X holds {pl,pos,line} wrappers, not bare lines (see ln above), so the line is what gets zeroed.
              Measured with the wrapper passed by mistake: three of 17 games came out at ledger+1, every one a
              BACKUP carrying sck 1 with tfl 0, which is the draw surviving after the zeroing had taken its tfl. */
           c.act.forEach(x=>zero(L[x.i])); X.forEach(e=>zero(e&&e.line));
           const realS={};
           /* ONLY a sack. Slot 5 does not mean one thing: on a sack (kind 3) it is the man who made it, but on a
              PICK (kind 7) it is the interceptor, and 29 plays in a measured season carry one. Reading it on every
              play credited interceptions as sacks. It stayed hidden because a pick is caught by a corner and the
              box gives CB no "sck" key to land in, so the bad credits were silently dropped; the moment that key
              was added they appeared as phantom cornerback sacks, box 59 against a ledger of 47. */
           seenS.forEach(d=>d.pn.forEach(q=>{ if(q[0]!==3)return; const ri=q[5]; if(ri!=null&&ri>=0)realS[ri]=(realS[ri]||0)+1 }));
           Object.keys(realS).forEach(k=>{ const i=+k, pl=c.R[i]||c.R[i%POS.length]||null, o=pl&&ln(pl);
             if(o){ o.sck=(o.sck||0)+realS[k]; o.tfl=(o.tfl||0)+realS[k]; if(!(o.tkl>0))o.tkl=1 } });
           /* engine 59.5: the tackles too, where every play says who made it and who helped (72_highlights.js record(), elements 6 and 7): the box, the live list and the picture are one count. The figure
              drawn above goes first; a loss is a run stopped behind the line or a sack */
           if(ENGINE_V>=59.5&&seenS.every(d=>d.pn.every(q=>q[0]>4||q.length>6||q.length<6))){ const zt=o=>{ if(!o)return; if(o.tkl!=null)o.tkl=0; if(o.tfl!=null)o.tfl=0 }, rT={}, rL={}, add=(M,k)=>{ if(k!=null&&k>=0)M[k]=(M[k]||0)+1 };
             c.act.forEach(x=>zt(L[x.i])); X.forEach(e=>zt(e&&e.line)); seenS.forEach(d=>d.pn.forEach(q=>{ if(q.length<7)return; add(rT,q[6]); add(rT,q[7]); if(q[0]===3||(q[0]===0&&q[2]<0))add(rL,q[6]) }));
             Object.keys(rT).forEach(k=>{ const pl=c.R[+k]||c.R[+k%POS.length]||null, o=pl&&ln(pl); if(o){ o.tkl=(o.tkl||0)+rT[k]; if(o.tfl!=null)o.tfl+=rL[k]||0 } }) }
         }
       }
  return c.act.map(x=>({pl:x.pl,pos:x.P,line:L[x.i]})).concat([...X.values()]);
}
function addStats(dst,src){
  dst.g=(dst.g||0)+1;
  Object.keys(src).forEach(k=>dst[k]=(dst[k]||0)+src[k]);
}

/* Human-readable season line. */
function statLine(pos,s){
  if(!s||!s.g)return "";
  const n=x=>(x==null?0:x).toLocaleString();   /* round 172: a man seated in another spot carries his OWN stats, so a column this line asks for may not be there. It threw on undefined and took the roster screen down with it. */
  if(pos==="QB")return `${n(s.pyd)} yds, ${s.ptd} TD, ${s.int} INT (${s.cmp}/${s.att})`+(s.rtd?`, ${s.rtd} rush TD`:"");
  if(pos==="RB")return `${n(s.ryd)} yds, ${s.rtd} TD (${s.car} car)`+(s.rec?`, ${s.rec} rec for ${n(s.cyd||0)}`:"");   // engine 44: his catches
  if(pos==="WR"||pos==="WR2"||pos==="TE")return `${s.rec} rec, ${n(s.cyd)} yds, ${s.ctd} TD`;
  /* round 183 (Ian: "undefined pancakes, undefined sacks allowed"): a real man's past season has only what was written down for it (nobody counts a lineman's pancakes), so a figure
     that isn't there is left out, and a line with none says how often he played. Measured: 3,954 of college football's 9,414 past seasons and 544 of the pros' said "undefined" */
  const L=(...q)=>q.filter(x=>x[0]!=null).map(x=>`${x[0]} ${x[0]===1?x[1]:x[2]||x[1]}`).join(", ")||`${s.g} game${s.g===1?"":"s"}`;
  if(fbLineP(pos))return L([s.pan,"pancake","pancakes"],[s.ska,"sack allowed","sacks allowed"]);   // "1 SACKS ALLOWED" (Instinct)
  if(pos==="EDGE"||pos==="DT")return L([s.tkl,"tkl"],[s.sck,"sack","sacks"],[s.tfl,"TFL"]);
  if(pos==="LB")return L([s.tkl,"tkl"],[s.tfl,"TFL"],[s.pd,"PD"],[s.ints||null,"INT"]);
  return L([s.tkl,"tkl"],[s.ints,"INT"],[s.pd,"PD"]);
}

/* Award production, built from what a player actually did. */
function statProd(pos,s){
  if(!s||!s.g)return 0;
  if(pos==="QB")  return s.pyd*0.042 + s.ptd*4.4 - s.int*3.0 + (s.ryd||0)*0.05 + (s.rtd||0)*4.4;   // engine 26: and his runs
  if(pos==="RB")  return s.ryd*0.062 + s.rtd*4.6 + (s.cyd||0)*0.05;   // engine 44: his catches (none before)
  if(pos==="WR")  return s.cyd*0.060 + s.ctd*4.6 + s.rec*0.32;
  if(pos==="WR2") return s.cyd*0.046 + s.ctd*3.4;
  if(pos==="TE")  return s.cyd*0.056 + s.ctd*4.4 + s.rec*0.30;
  if(fbLineP(pos))return s.pan*0.55 - s.ska*0.9;
  /* 60.998: the front and the safeties make fewer tackles, and a lineman who rests now and then fewer sacks (11_deep.js), so each is worth more: who is hot or cold, the draft and the awards judge him as before */
  if(fbRot8()){ if(pos==="EDGE")return s.sck*6.4+s.tfl*2.3+s.tkl*0.32; if(pos==="DT")return s.sck*6.2+s.tfl*2.3+s.tkl*0.40; if(pos==="LB")return s.tkl*0.66+s.tfl*2.2+s.pd*1.1+(s.ints||0)*6; if(pos==="S")return s.ints*7.2+s.pd*1.7+s.tkl*0.49 }
  if(pos==="EDGE")return s.sck*5.2 + s.tfl*1.9 + s.tkl*0.30;
  if(pos==="DT")  return s.sck*4.6 + s.tfl*1.7 + s.tkl*0.28;
  if(pos==="LB")  return s.tkl*0.55 + s.tfl*2.1 + s.pd*1.1 + (s.ints||0)*6;
  /* 60.99: a corner has half the tackles he had (11_deep.js), so each is worth twice as much: the draft, the award race and who is hot or cold read this, and he is as good as he was */
  return s.ints*7.2 + s.pd*1.7 + s.tkl*(pos==="CB"&&fbRotOn()?0.72:0.38);
}


/* ---- stats pages (round 69): column labels and the league's leader boards ---- */
/* round 137 (Grokbot, "wrong or misleading labels"): a quarterback's table had two columns headed "Yds" and two
   headed "TD" (passing beside rushing), and a back's had two of each as well (rushing beside receiving), with no
   column group to tell them apart. Each one now says which. */
const STAT_ABBR={cmp:"Cmp",att:"Att",pyd:"Pass Yds",ptd:"Pass TD",int:"Int",car:"Car",ryd:"Rush Yds",rtd:"Rush TD",rec:"Rec",cyd:"Rec Yds",ctd:"Rec TD",pan:"Pancakes",ska:"Sacks allowed",tkl:"Tkl",sck:"Sacks",tfl:"TFL",pd:"PD",ints:"Int",mt:"Missed tackles"};
const LEADERS=[
  {l:"Passing yards",pos:["QB"],v:s=>s.pyd||0},{l:"Passing touchdowns",pos:["QB"],v:s=>s.ptd||0},
  {l:"Rushing yards",pos:["RB","QB"],v:s=>s.ryd||0},{l:"Rushing touchdowns",pos:["RB","QB"],v:s=>s.rtd||0},
  {l:"Receiving yards",pos:["WR","WR2","TE"],v:s=>s.cyd||0},{l:"Receptions",pos:["WR","WR2","TE"],v:s=>s.rec||0},{l:"Receiving touchdowns",pos:["WR","WR2","TE"],v:s=>s.ctd||0},
  {l:"Sacks",pos:["EDGE","DT","LB"],v:s=>s.sck||0,f:v=>v.toFixed(1).replace(/\.0$/,"")},{l:"Tackles",pos:["EDGE","DT","LB","CB","S"],v:s=>s.tkl||0},
  {l:"Interceptions",pos:["CB","S","LB"],v:s=>s.ints||0},
  {l:"Kick return yards",vp:(t,p)=>(fbRetOf(t,p.n)||[])[1]},{l:"Punt return yards",vp:(t,p)=>(fbRetOf(t,p.n)||[])[5]}];

/* round 87: attributes (core 93_attrs), by position group: they make up the rating and grow with age. Round 91
   (engine 14): they play in the drive engine (50_drives fbShapeOf, FB14), and training focus comes to football. */
const ATTRS={
  name:{arm:"Arm",acc:"Accuracy",spd:"Speed",hnd:"Hands",blk:"Blocking",str:"Strength",rsh:"Pass rush",cov:"Coverage",tkl:"Tackling",vis:"Vision",
    dac:"Deep accuracy",rel:"Release",dcs:"Decisions",acl:"Acceleration",agl:"Agility",elu:"Elusiveness",sep:"Separation",rte:"Route running",bsc:"Ball security",
    rbk:"Run blocking",rdf:"Run defence",pur:"Pursuit",zcv:"Zone coverage",bsk:"Ball skills"},
  desc:{arm:"the deep ball: touchdowns",acc:"fewer picks, drives that keep going",spd:"breakaways",hnd:"fewer drops and fumbles, drives that keep going",blk:"protection: drives that stall get further",str:"short yardage: drives that keep going",
    rsh:"sacks: their drives stall sooner",cov:"fewer touchdowns allowed, more picks",tkl:"stops breakaways, forces fumbles",vis:"reading the field (with each position's main job)",
    dac:"the deep ball on target: long touchdowns",rel:"gets it out quickly: completions under pressure",dcs:"fewer interceptions",acl:"the first steps: to the edge, off the line",
    agl:"changes of direction",elu:"broken tackles: breakaways",sep:"open deep: breakaways",rte:"open on time: drives that keep going",bsc:"fewer fumbles",
    rbk:"short yardage: drives that keep going",rdf:"stops short yardage",pur:"gets to the ball carrier: stops breakaways",zcv:"reads the throw: fewer touchdowns allowed",bsk:"picks and break-ups"},
  band:{arm:"p",acc:"t",spd:"p",hnd:"t",blk:"t",str:"p",rsh:"t",cov:"m",tkl:"t",vis:"m",dac:"t",rel:"t",dcs:"m",acl:"p",agl:"p",elu:"t",sep:"t",rte:"t",bsc:"t",rbk:"t",rdf:"t",pur:"p",zcv:"m",bsk:"t"},
  group:p=>p==="QB"?"QB":p==="RB"?"RB":/^WR/.test(p)?"WR":p==="TE"?"TE":p==="OT"||p==="OG"||p==="C"?"OL":/^(EDGE|DT)$/.test(p)?"DL":p==="LB"?"LB":"DB",
  w8:{QB:{arm:.3,acc:.4,vis:.2,spd:.1}, RB:{spd:.4,vis:.25,hnd:.15,blk:.1,str:.1}, WR:{spd:.4,hnd:.45,vis:.15},
     OL:{blk:.55,str:.35,vis:.1}, DL:{rsh:.5,str:.3,tkl:.15,spd:.05}, LB:{tkl:.4,cov:.2,vis:.2,rsh:.1,spd:.1}, DB:{cov:.5,spd:.3,tkl:.1,vis:.1}},
  lean:{},
  role:{dac:"Deep passer",rel:"Quick release",dcs:"Game manager",acl:"Explosive",agl:"Shifty",elu:"Elusive",sep:"Separator",rte:"Route technician",bsc:"Sure-handed",
    rbk:"Road grader",rdf:"Run stuffer",pur:"Sideline to sideline",zcv:"Zone defender",bsk:"Ball hawk",arm:"Gunslinger",acc:"Field general",spd:"Burner",hnd:"Possession receiver",blk:"Road grader",str:"Mauler",rsh:"Pass rusher",cov:"Cover man",tkl:"Thumper",vis:"Instinctive"},
  roleBy:{QB:{spd:"Dual threat",vis:"Field general"}, RB:{spd:"Home-run hitter",vis:"Patient runner",str:"Power back",hnd:"Third-down back",blk:"Third-down back"},
    WR:{spd:"Deep threat",hnd:"Possession receiver",vis:"Route runner"}, OL:{blk:"Pass protector",str:"Mauler",vis:"Technician"},
    DL:{rsh:"Pass rusher",str:"Run stuffer",tkl:"Run stuffer"}, LB:{cov:"Coverage backer",rsh:"Blitzer",tkl:"Thumper"}, DB:{cov:"Lockdown corner",spd:"Ball hawk",tkl:"Enforcer"}},
  plays:()=>ENGINE_V>=14,   // round 91: the attributes play (engine 14)
  train8:{"Passing game":{groups:["QB","WR"],keys:["arm","acc","hnd","spd","vis"]}, "Run game":{groups:["RB","OL"],keys:["blk","str","spd","vis","hnd"]},
         "Front seven":{groups:["DL","LB"],keys:["rsh","str","tkl","cov","spd"]}, "Secondary":{groups:["DB"],keys:["cov","spd","tkl","vis"]}},
  /* engine 43 (round 134): 24, each tied to an action. Each family sums to the weight its old attribute had (FB43_FAM),
     so the drive engine's terms (50_drives fbShapeOf) read a team as before and the plan tables stay true; the box
     score's named actions lean on their own (fbK). */
  w43:{QB:{arm:.2,dac:.1,acc:.2,rel:.1,dcs:.1,vis:.2,spd:.06,agl:.04}, RB:{spd:.2,acl:.1,elu:.1,vis:.25,hnd:.08,bsc:.07,blk:.1,str:.1},
     WR:{spd:.2,sep:.12,acl:.08,hnd:.25,rte:.2,vis:.15}, OL:{blk:.55,str:.15,rbk:.2,vis:.1}, DL:{rsh:.5,str:.15,rdf:.15,tkl:.15,spd:.05},
     LB:{tkl:.25,pur:.15,cov:.1,zcv:.1,vis:.2,rsh:.1,spd:.1}, DB:{cov:.25,zcv:.15,bsk:.1,spd:.2,acl:.1,tkl:.1,vis:.1}},
  train43:{"Passing game":{groups:["QB","WR"],keys:["arm","dac","acc","rel","dcs","hnd","rte","sep","spd","vis"]}, "Run game":{groups:["RB","OL"],keys:["blk","rbk","str","spd","acl","elu","vis","hnd","bsc"]},
         "Front seven":{groups:["DL","LB"],keys:["rsh","rdf","str","tkl","pur","cov","zcv","spd"]}, "Secondary":{groups:["DB"],keys:["cov","zcv","bsk","spd","acl","tkl","vis"]}},
  /* engine 44 (round 136; Ian, Dec 3: about 20 for every position group): each group carries 19-20, the ones a fan would
     name for the position. Each still folds into one of the drive engine's families (FB44_FAM) with the family's engine-43
     weight, so fbShapeOf reads a team as before; the box score's named actions lean on their own (fbK's third list). */
  w44:{QB:{arm:.10,dac:.09,otr:.04,pac:.04,tou:.03, sac:.08,mac:.08,rel:.05,dcs:.07,poc:.05,cps:.03,ant:.04, vis:.08,awr:.05,ftw:.04,ldr:.03, spd:.03,agl:.03,acl:.02,elu:.02},
     RB:{spd:.09,acl:.07,agl:.07,elu:.09,jkm:.03,spn:.02,stm:.03, vis:.12,pat:.06,awr:.04,ctb:.03, hnd:.06,bsc:.05,rte:.04, pbk:.06,pkp:.04, str:.03,brk:.03,stf:.02,bal:.02},
     WR:{spd:.10,acl:.07,agl:.05,sep:.08,rls:.04,elu:.03,jkm:.02,stm:.01, hnd:.10,rte:.09,drt:.05,cth:.06,cct:.05,jmp:.03,bsc:.03,bdy:.04, vis:.06,awr:.05,ftw:.04},
     TE:{spd:.05,acl:.04,agl:.03,sep:.05,rls:.03,stm:.01, hnd:.10,rte:.08,cth:.09,cct:.05,jmp:.03,bsc:.03,bdy:.03, pbk:.07,rbk:.10,dri:.04,str:.07, vis:.04,awr:.04,ftw:.02},   /* he catches and he blocks */
     OL:{pbk:.15,hnt:.09,anc:.09,pst:.07,pkp:.05,lat:.05,rcv:.05, rbk:.09,str:.07,dri:.05,pul:.04,rch:.03,lbk:.03,cmb:.02,bal:.01,fns:.01, awr:.04,ftw:.04,vis:.02},
     DL:{rsh:.11,bul:.08,fin:.08,hus:.06,fst:.07,bnd:.05,pmv:.03,mtr:.02, str:.08,rdf:.08,hpt:.05,gap:.04, awr:.05, tkl:.06,shd:.05,pur:.02,hit:.02, spd:.02,acl:.02,agl:.01},
     LB:{tkl:.13,pur:.09,hit:.05,shd:.08,fil:.05, zcv:.08,mcv:.05,bsk:.04,cls:.03, prc:.08,awr:.06,ldr:.03,ins:.03, blz:.05,rsh:.03,mtr:.02, spd:.04,acl:.03,agl:.02,stm:.01},
     DB:{mcv:.13,zcv:.10,prs:.06,bsk:.07,cls:.05,rrc:.04,trn:.03,rge:.02, spd:.13,acl:.07,agl:.07,stm:.03, tkl:.04,pur:.02,hit:.02,fil:.02, awr:.03,ftw:.03,prc:.02,ins:.02}},
  train44:{"Passing game":{groups:["QB","WR","TE"],keys:["sac","mac","dac","arm","poc","dcs","rte","hnd","sep","cth","spd"]}, "Run game":{groups:["RB","OL"],keys:["vis","elu","spd","brk","bsc","pbk","rbk","anc","dri","str"]},
         "Front seven":{groups:["DL","LB"],keys:["rsh","bul","fin","shd","rdf","tkl","pur","zcv","prc","spd"]}, "Secondary":{groups:["DB"],keys:["mcv","zcv","prs","bsk","cls","spd","tkl","awr"]}}
};// engine 44 careers carry about 20 a group (w44), engine 43 the 24 (w43), older ones their ten exactly
/* round 136 (engine 44): the new attributes' names, what each does, band and role (older engines never carry them) */
Object.assign(ATTRS.name,{sac:"Short accuracy",mac:"Medium accuracy",otr:"Throwing on the run",pac:"Play action",tou:"Touch",poc:"Pocket presence",cps:"Composure",ant:"Anticipation",
  awr:"Awareness",ftw:"Footwork",ldr:"Leadership",pat:"Patience",ctb:"Cutbacks",jkm:"Juke move",spn:"Spin move",stm:"Stamina",pkp:"Blitz pickup",pbk:"Pass blocking",brk:"Breaking tackles",
  stf:"Stiff arm",bal:"Balance",rls:"Release off the line",drt:"Deep routes",cth:"Catching in traffic",cct:"Contested catches",jmp:"Jumping",bdy:"Body control",hnt:"Hand technique",
  anc:"Anchor",pst:"Pass set",lat:"Lateral quickness",rcv:"Recovery",pul:"Pulling",rch:"Reach blocks",dri:"Drive blocking",lbk:"Second level",cmb:"Combo blocks",fns:"Finishing blocks",
  bul:"Bull rush",fin:"Finesse moves",hus:"Hand use",fst:"First step",bnd:"Bend",pmv:"Counter moves",mtr:"Motor",hpt:"Holding the point",gap:"Gap discipline",shd:"Block shedding",
  hit:"Hit power",fil:"Run fits",mcv:"Man coverage",cls:"Closing speed",prc:"Play recognition",ins:"Instincts",blz:"Blitzing",prs:"Press",rrc:"Route recognition",trn:"Hip fluidity",rge:"Range"});
Object.assign(ATTRS.desc,{sac:"short throws on target: completions, drives that keep going",mac:"throws over the middle on target: completions, drives that keep going",
  otr:"on target on the move: deep shots off a scramble",pac:"sells the fake: deep shots open up",tou:"drops it over coverage: long touchdowns",poc:"feels the rush and steps up: drives that keep going",
  cps:"calm under pressure: fewer picks, drives that keep going",ant:"throws before the break: completions",awr:"knows where everyone is (with each position's main job)",
  ftw:"sound feet (with each position's main job)",ldr:"sets the others right (with each position's main job)",pat:"lets the blocks form: longer runs",ctb:"finds the cutback lane: longer runs",
  jkm:"makes men miss in space: breakaways",spn:"spins out of tackles: breakaways",stm:"as quick late in the game: more carries, breakaways",pkp:"picks up the blitz: drives that stall get further",
  pbk:"keeps the rusher off the passer: drives that stall get further",brk:"runs through arm tackles: short yardage",stf:"keeps tacklers off: short yardage",bal:"stays up through contact: short yardage",
  rls:"beats the jam at the line: open deep",drt:"wins downfield: catches, drives that keep going",cth:"holds on through contact: fewer drops",cct:"wins the jump ball: catches and touchdowns",
  jmp:"high-points the ball: catches",bdy:"adjusts to the throw, feet in: catches",hnt:"hands inside first: protection",anc:"holds against power: fewer sacks",pst:"quick to his spot: protection",
  lat:"mirrors the rusher: protection",rcv:"saves a lost rep: fewer sacks",pul:"pulls and leads the run: short yardage",rch:"seals the edge on the move: short yardage",
  dri:"moves men off the ball: short yardage, pancakes",lbk:"climbs to the linebackers: short yardage",cmb:"double teams that move the line: short yardage",fns:"finishes his blocks: pancakes",
  bul:"power through the blocker: sacks",fin:"swim, rip and spin: sacks",hus:"wins the hand fight: sacks",fst:"off the ball first: sacks, tackles for a loss",bnd:"turns the corner: sacks",
  pmv:"a plan and a counter: sacks",mtr:"never stops: sacks late in the play",hpt:"holds the point of attack: stops short yardage",gap:"fills his gap: stops short yardage, tackles for a loss",
  shd:"gets off blocks: tackles",hit:"hits that jar the ball loose: forces fumbles",fil:"fits the run: tackles, stops breakaways",mcv:"sticks to his man: fewer touchdowns allowed, more picks",
  cls:"closes on the throw: break-ups",prc:"diagnoses the play (with each position's main job)",ins:"a step early (with each position's main job)",blz:"times the blitz: sacks",
  prs:"jams at the line: fewer touchdowns allowed",rrc:"reads the route: break-ups and picks",trn:"turns and runs with the deep ball: fewer touchdowns allowed",rge:"covers ground deep: fewer touchdowns allowed"});
Object.assign(ATTRS.band,{sac:"t",mac:"t",otr:"t",pac:"t",tou:"t",poc:"m",cps:"m",ant:"m",awr:"m",ftw:"t",ldr:"m",pat:"m",ctb:"m",jkm:"t",spn:"t",stm:"p",pkp:"m",pbk:"t",brk:"p",stf:"t",bal:"p",
  rls:"t",drt:"t",cth:"t",cct:"t",jmp:"p",bdy:"p",hnt:"t",anc:"p",pst:"t",lat:"p",rcv:"t",pul:"t",rch:"t",dri:"p",lbk:"t",cmb:"t",fns:"m",bul:"p",fin:"t",hus:"t",fst:"p",bnd:"p",pmv:"m",mtr:"m",
  hpt:"p",gap:"m",shd:"t",hit:"p",fil:"m",mcv:"t",cls:"p",prc:"m",ins:"m",blz:"t",prs:"t",rrc:"m",trn:"p",rge:"p"});
Object.assign(ATTRS.role,{sac:"Rhythm passer",mac:"Precision passer",otr:"Playmaker",pac:"Play-action passer",tou:"Touch passer",poc:"Pocket passer",cps:"Cool head",ant:"Timing passer",
  awr:"Heady",ftw:"Technician",ldr:"Leader",pat:"Patient runner",ctb:"Cutback runner",jkm:"Juke artist",spn:"Spin artist",stm:"Workhorse",pkp:"Pass protector",pbk:"Pass protector",
  brk:"Tackle breaker",stf:"Bruiser",bal:"Balanced runner",rls:"Press beater",drt:"Deep threat",cth:"Possession receiver",cct:"Jump-ball receiver",jmp:"Jump-ball receiver",bdy:"Sideline specialist",
  hnt:"Technician",anc:"Anchor",pst:"Pass protector",lat:"Mirror blocker",rcv:"Technician",pul:"Puller",rch:"Zone blocker",dri:"Road grader",lbk:"Zone blocker",cmb:"Road grader",fns:"Mauler",
  bul:"Bull rusher",fin:"Finesse rusher",hus:"Technician",fst:"Speed rusher",bnd:"Edge bender",pmv:"Pass rush artist",mtr:"High motor",hpt:"Run stuffer",gap:"Gap plugger",shd:"Block shedder",
  hit:"Big hitter",fil:"Downhill defender",mcv:"Lockdown corner",cls:"Closer",prc:"Instinctive",ins:"Instinctive",blz:"Blitzer",prs:"Press corner",rrc:"Route reader",trn:"Smooth cover man",rge:"Deep safety"});
["QB","RB","WR","TE","OL","DL","LB","DB"].forEach(g=>Object.assign(ATTRS.roleBy[g]=ATTRS.roleBy[g]||{},{QB:{ldr:"Field general",awr:"Field general",elu:"Scrambler",otr:"Scrambler"},RB:{awr:"Third-down back",rte:"Third-down back"},
  TE:{hnd:"Safety valve",cth:"Safety valve",rbk:"Blocking tight end",pbk:"Blocking tight end",dri:"Blocking tight end",str:"Blocking tight end",spd:"Seam threat",acl:"Seam threat",sep:"Seam threat",rte:"Route runner",awr:"Complete tight end",vis:"Complete tight end",ftw:"Complete tight end"},
  WR:{awr:"Route runner",ftw:"Route runner",elu:"Run-after-catch threat",jkm:"Run-after-catch threat"},OL:{awr:"Technician",ftw:"Technician",str:"Mauler"},DL:{awr:"Run stuffer",shd:"Run stuffer",tkl:"Run stuffer",acl:"Speed rusher"},
  LB:{prc:"Field general",ldr:"Field general",mcv:"Coverage backer",cls:"Coverage backer",fil:"Downhill backer",shd:"Thumper",hit:"Thumper"},DB:{fil:"Box safety",hit:"Enforcer",tkl:"Enforcer",pur:"Enforcer",zcv:"Zone defender",rge:"Deep safety",awr:"Instinctive"}}[g]));
function fbV43(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=43 }
function fbV44(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=44 }
Object.defineProperty(ATTRS,"w",{get(){ return fbV44()?ATTRS.w44:fbV43()?ATTRS.w43:ATTRS.w8 }});
Object.defineProperty(ATTRS,"train",{get(){ return fbV44()?ATTRS.train44:fbV43()?ATTRS.train43:ATTRS.train8 }});
Object.defineProperty(ATTRS,"fam",{get(){ return fbV44()?FB44_FAM:fbV43()?FB43_FAM:null }});   // core attrGen: each family's members drawn together
Object.defineProperty(ATTRS,"famR",{get(){ return fbV44()?+((typeof process!=="undefined"&&process.env&&process.env.FB44_FAMR)||0.8):undefined }});   // engine 44: more members a family, a little more shared
const FB43_FAM={arm:"arm",dac:"arm",acc:"acc",rel:"acc",dcs:"acc",spd:"spd",acl:"spd",agl:"spd",elu:"spd",sep:"spd",hnd:"hnd",rte:"hnd",bsc:"hnd",
  blk:"blk",str:"str",rbk:"str",rdf:"str",rsh:"rsh",tkl:"tkl",pur:"tkl",cov:"cov",zcv:"cov",bsk:"cov",vis:"vis"};
/* engine 44 (round 136): every new attribute in the family whose term it plays in (the vis family is each position's main
   job, FB_VIS: a defensive lineman's Awareness reads the run, his Strength's term) */
const FB44_FAM=Object.assign({},FB43_FAM,{otr:"arm",pac:"arm",tou:"arm", sac:"acc",mac:"acc",poc:"acc",cps:"acc",ant:"acc",
  jkm:"spd",spn:"spd",stm:"spd",rls:"spd", drt:"hnd",cth:"hnd",cct:"hnd",jmp:"hnd",bdy:"hnd", pbk:"blk",pkp:"blk",hnt:"blk",anc:"blk",pst:"blk",lat:"blk",rcv:"blk",
  pul:"str",rch:"str",dri:"str",lbk:"str",cmb:"str",bal:"str",fns:"str",brk:"str",stf:"str",hpt:"str",gap:"str",
  bul:"rsh",fin:"rsh",hus:"rsh",fst:"rsh",bnd:"rsh",pmv:"rsh",mtr:"rsh",blz:"rsh", shd:"tkl",hit:"tkl",fil:"tkl",
  mcv:"cov",prs:"cov",cls:"cov",rrc:"cov",trn:"cov",rge:"cov", awr:"vis",ftw:"vis",ldr:"vis",pat:"vis",ctb:"vis",prc:"vis",ins:"vis"});
// the attributes a named action leans on: engine 44's own (k44, else 43's), engine 43's, older engines' as they were
function fbK(old,k43,k44){ return fbV44()&&k44?k44:fbV43()?k43:old }
/* round 134 (engine 43): real men's shapes from their own seasons (REAL_DATA's, in the stat keys: pro and college).
   Over his last three seasons (the latest heaviest), against the real men at his position, shrunk by playing time
   (full at 30 weighted games), held to 2.5 either way, at 0.6 of their size: a quarterback's completion rate (Accuracy),
   yards an attempt (Deep accuracy, part Arm), interceptions an attempt (Decisions, the other way), rushing yards a game
   (Speed, part Agility); a back's yards a carry (Elusiveness, part Vision) and touchdowns a carry (Strength); a
   receiver's yards a catch (Separation, part Speed) and catches a game (Route running, part Hands); a lineman's sacks
   allowed (Blocking, the other way) and pancakes (Run blocking); a pass rusher's sacks (Pass rush), tackles for a loss
   (Run defence) and tackles (Tackling); a linebacker's tackles (Tackling, part Pursuit), passes defended (Zone coverage,
   part Coverage) and picks (Ball skills); a defensive back's passes defended (Coverage), picks (Ball skills) and
   tackles (Tackling). Columns the data lacks (college has no tackles or line numbers) are drawn, as is the rest; the
   whole centred so his rating holds. Engine 44 (round 136): drawn so, then carried onto the twenty (fbReal44). Older
   engines: nothing. */
function REAL_SHAPES(u){ if(!fbV43()||typeof attrGrp!=="function")return; const men=[], PL=POS.length;
  Object.keys(u.roster).forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.rid||!Array.isArray(p.hist)||!p.hist.length)return;
    const H=p.hist.slice().sort((a,b)=>b.y-a.y).slice(0,3), Wy=[1,0.6,0.3], A={}, nn={}; H.forEach((h,k)=>{ const s=h.s||{}; for(const q in s){ if(s[q]==null)continue; A[q]=(A[q]||0)+Wy[k]*s[q]; nn[q]=1 } });
    const pos=POS[i%PL].p, G=pos==="WR2"?"WR":pos, g=A.g||0, per=k=>nn[k]&&g>0?A[k]/g:null, rat=(k,d,min)=>nn[k]&&nn[d]&&(A[d]||0)>=min?A[k]/A[d]:null; let v=null;
    if(G==="QB"){ if((A.att||0)<60)return; v={pct:rat("cmp","att",60),ypa:rat("pyd","att",60),intr:rat("int","att",60),rpg:per("ryd")} }
    else if(G==="RB"){ if((A.car||0)<30)return; v={ypc:rat("ryd","car",30),tdc:rat("rtd","car",30)} }
    else if(G==="WR"){ if((A.rec||0)<12)return; v={ypr:rat("cyd","rec",12),rpg:per("rec")} }
    else if(G==="OT"){ if(g<4)return; v={ska:per("ska"),pan:per("pan")} }
    else if(G==="EDGE"||G==="DT"){ if(g<4)return; v={sck:per("sck"),tfl:per("tfl"),tkl:per("tkl")} }
    else if(G==="LB"){ if(g<4)return; v={tkl:per("tkl"),pd:per("pd"),ints:per("ints")} }
    else { if(g<4)return; v={pd:per("pd"),ints:per("ints"),tkl:per("tkl")} }
    men.push({p:p,grp:G,amt:g/30,v:v}) }));
  const Z={}; men.forEach(m=>{ Z[m.grp]=Z[m.grp]||null }); Object.keys(Z).forEach(G=>{ const L=men.filter(m=>m.grp===G); Z[G]={}; Object.keys(L[0].v).forEach(k=>{ const a=L.map(m=>m.v[k]).filter(x=>x!=null&&isFinite(x));
      if(a.length<8){ Z[G][k]=()=>null; return } const mu=a.reduce((t,x)=>t+x,0)/a.length, sd=Math.sqrt(a.reduce((t,x)=>t+(x-mu)*(x-mu),0)/a.length)||1; Z[G][k]=x=>x==null||!isFinite(x)?null:(x-mu)/sd }) });
  const sdA=attrScale().s*ATTR_SPREAD, KS=+((typeof process!=="undefined"&&process.env&&process.env.REAL_SHAPE_K)||0.6), half=x=>x==null?null:0.5*x, neg=x=>x==null?null:-x;
  men.forEach(m=>{ const z=k=>Z[m.grp][k]?Z[m.grp][k](m.v[k]):null, G=m.grp;
    const sh=G==="QB"?{acc:z("pct"),dac:z("ypa"),arm:half(z("ypa")),dcs:neg(z("intr")),spd:z("rpg"),agl:half(z("rpg"))}
      :G==="RB"?{elu:z("ypc"),vis:half(z("ypc")),str:z("tdc")}
      :G==="WR"?{sep:z("ypr"),spd:half(z("ypr")),rte:z("rpg"),hnd:half(z("rpg"))}
      :G==="OT"?{blk:neg(z("ska")),rbk:z("pan")}
      :G==="EDGE"||G==="DT"?{rsh:z("sck"),rdf:z("tfl"),tkl:z("tkl")}
      :G==="LB"?{tkl:z("tkl"),pur:half(z("tkl")),zcv:z("pd"),cov:half(z("pd")),bsk:z("ints")}
      :{cov:z("pd"),bsk:z("ints"),tkl:z("tkl")};
    const p=m.p, g=attrGrp(p), K=fbV44()?Object.keys(ATTRS.w43[g]):attrKeys(g), Wt=fbV44()?ATTRS.w43[g]:ATTRS.w[g], R=attrRng(u,p,g), kk=Math.min(1,m.amt);
    let d=K.map(k=>{ const x=R.gauss(0,sdA), v=sh[k]; return v!=null&&isFinite(v)?Math.max(-2.5,Math.min(2.5,v*kk))*sdA*KS:x });
    const mean=K.reduce((t,k,j)=>t+(Wt[k]||0)*d[j],0); d=d.map(x=>x-mean);
    if(fbV44()){ p.at=fbReal44(p,g,K,d,R,sdA); p.ar=p.r; return }
    p.at=attrFix(K.map((k,j)=>Math.max(1,Math.round(p.r+d[j]))),Wt,K,p.r); p.ar=p.r }) }
/* round 136 (engine 44): a real man's shape drawn as engine 43 draws it (d on w43's keys, centred), carried onto the
   twenty: a key engine 43 had keeps its number (Short accuracy takes Accuracy's, Pass blocking Blocking's, Man coverage
   Coverage's), and each term's new members share what keeps the term's weighted sum his engine-43 one (a spread of half
   a lean about it, summing to nothing), so his team's terms in the drive engine (fbShapeOf) are engine 43's and the
   plan tables and scoring hold (FB43G). */
const FB44_OLD={sac:"acc",pbk:"blk",mcv:"cov"};
function fbReal44(p,g,K3,d3,R,sdA){ const W3=ATTRS.w43[g], W4=ATTRS.w44[g], K4=Object.keys(W4), F3=FB43_FAM, F4=FB44_FAM;
  const tm=(F,k)=>{ const f=F[k]||k; return f==="vis"&&typeof FB_VIS!=="undefined"&&FB_VIS[g]?FB_VIS[g]:f }, D3={}; K3.forEach((k,j)=>D3[k]=d3[j]);
  const need={}, have={}, nw={}, d4={}; K3.forEach(k=>{ const t=tm(F3,k); need[t]=(need[t]||0)+W3[k]*D3[k] });
  K4.forEach(k=>{ const t=tm(F4,k), o=FB44_OLD[k]||k; if(o in W3){ d4[k]=D3[o]; have[t]=(have[t]||0)+W4[k]*d4[k] } else nw[t]=(nw[t]||0)+W4[k] });
  const e={}, eb={}; K4.forEach(k=>{ if(k in d4)return; const t=tm(F4,k); e[k]=R.gauss(0,sdA*0.5); eb[t]=(eb[t]||0)+W4[k]*e[k] });
  K4.forEach(k=>{ if(k in d4)return; const t=tm(F4,k); d4[k]=((need[t]||0)-(have[t]||0))/nw[t]+e[k]-eb[t]/nw[t] });
  return attrFix(K4.map(k=>Math.max(1,Math.round(p.r+d4[k]))),W4,K4,p.r) }
