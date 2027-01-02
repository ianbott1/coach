/* ============ players: baseball ============ */
/* Thirteen places and a player behind each: the nine in the lineup (the
   designated hitter among them), three starting pitchers and the closer. The
   player behind a starting pitcher is the fourth or fifth starter (they take
   about two starts in five); behind a hitter, the bench; behind the closer,
   the setup man. Team strength comes from them, the rotation most of all. */

const PNAMES_F=["Marcus","Jalen","Trevor","DeAndre","Caleb","Xavier","Bryce","Amari","Cooper",
"Isaiah","Rashaun","Tanner","Malik","Grayson","Devonte","Hunter","Elijah","Josiah","Keenan","Dontae",
"Landon","Zaire","Kyler","Omari","Tre","Nico","Quinn","Deshaun","Cade","Tyrese","Micah","Damari",
"Kobe","Silas","Emory","Kade","Anwar","Diego","Kamari","Jamir","Ezra","Khalil","Yandel","Makai",
"Jaylen","Tariq","Darius","Rafael","Luis","Yoshi","Andres","Wilmer","Terrence","Armando","Otis"];
const PNAMES_L=["Whitfield","Okonkwo","Barrera","Sanders","Colquitt","Adeyemi","Reyes","Traylor",
"Mbeki","Vandenberg","Hollis","Guillory","Achebe","Kirkpatrick","Solano","Nwosu","Bettencourt",
"Ratliff","Delacroix","Ivory","Sinclair","Ogunleye","Castillo","Thibodeaux","Marchetti","Ude",
"Espinoza","Vann","Duckworth","Asante","Rios","Pettigrew","Oyelaran","Steadman","Cifuentes","Igwe",
"Balogun","Tremblay","Lindqvist","Kovalenko","Bergeron","Pujols","Duchene","Karlsson","Norwood","Mensah","Quintero","Ashworth","Diallo","Buchanan","Lefevre","Odom",
"Kponeh","Vasquez","Randle","Diabate","Petrovic","Arroyo","Sissoko","Harlan","Ellsworth"];

/* position, share of team strength, backup dropoff, share of injuries, and how much the man behind plays */
/* round 172 (engine 63): fam and side feed the out-of-position cost (core/19_slots.js). `side` is the set of spots
   a man could credibly cover, NOT a half of the field: same spot free, same family cheap, same group dear, further
   dearest. */
const POS=[
  {p:"C",  w:0.055, drop:8,  hz:0.08, bench:0.2,  fam:"c",      side:"bat"},
  {p:"1B", w:0.055, drop:8,  hz:0.06, bench:0.12, fam:"corner", side:"bat"},
  {p:"2B", w:0.055, drop:8,  hz:0.07, bench:0.12, fam:"mid",    side:"bat"},
  {p:"3B", w:0.055, drop:8,  hz:0.07, bench:0.12, fam:"corner", side:"bat"},
  {p:"SS", w:0.06,  drop:8,  hz:0.07, bench:0.12, fam:"mid",    side:"bat"},
  {p:"LF", w:0.05,  drop:8,  hz:0.06, bench:0.12, fam:"of",     side:"bat"},
  {p:"CF", w:0.06,  drop:8,  hz:0.07, bench:0.12, fam:"of",     side:"bat"},
  {p:"RF", w:0.055, drop:8,  hz:0.06, bench:0.12, fam:"of",     side:"bat"},
  {p:"DH", w:0.05,  drop:7,  hz:0.04, bench:0.15, fam:"dh",     side:"bat"},
  {p:"SP", w:0.15,  drop:12, hz:0.12, bench:0.4,  fam:"sp",     side:"arm"},
  {p:"SP2",w:0.13,  drop:10, hz:0.11, bench:0.4,  fam:"sp",     side:"arm", job:"SP"},
  {p:"SP3",w:0.12,  drop:9,  hz:0.11, bench:0.4,  fam:"sp",     side:"arm", job:"SP"},
  {p:"CL", w:0.07,  drop:8,  hz:0.08, bench:0.45, fam:"rp",     side:"arm"},
];
const BS_HIT=[0,1,2,3,4,5,6,7,8], BS_SP=[9,10,11], BS_CL=12;
const BENCH=0.2;
function pickInjuredPos(rng){
  let x=rng.r(), acc=0;
  for(let i=0;i<POS.length;i++){acc+=POS[i].hz; if(x<acc)return i}
  return POS.length-1;
}
const R_SLOPE=24.3, R_INT=56;
const ratingToElo=r=>R_INT+R_SLOPE*r;
const eloToRating=e=>(e-R_INT)/R_SLOPE;
function playerName(rng){ const f=rng.pick(PNAMES_F), l=rng.pick(PNAMES_L); return natOn()?natName(f,l,PNAMES_L):f+" "+wideLast(f,l,PNAMES_L) }   // round 118: on engine 31 his country's name (core 21_nat), from the same two draws   // the same two draws; the surname read through a wider list (core 21_names)
const BK=i=>i+POS.length;
function teamRating(roster){
  let s=0;
/* round 172 (engine 63): at his EFFECTIVE rating for this spot (core/19_slots.js oopR), so a man seated where he does not belong is counted for what he is worth there. 0 below 63 and 0 for a man in his own spot. */
  POS.forEach((P,i)=>{const st=roster[i], bk=roster[BK(i)]||st;
    s+=P.w*((1-P.bench)*oopR(st,i)+P.bench*oopR(bk,i))});
  return s;
}
function rosterElo(roster){return ratingToElo(teamRating(roster))}
function injuryCost(roster,idx){
  const P=POS[idx];
  if(!roster||!roster[BK(idx)])return -P.w*P.drop*R_SLOPE;
  const gap=Math.max(3,roster[idx].r-roster[BK(idx)].r);
  return -P.w*((1-P.bench)*gap+P.bench*6)*R_SLOPE;
}
function blankTeamLine(){return {h:0,hr:0,bb:0,k:0,lob:0,e:0}}

/* ============ box scores ============ */
const HIT_KEYS=["ab","h","hr","rbi","r","bb","sb"], PIT_KEYS=["gs","ip","er","k","bb","w","l","sv"];
const STAT_KEYS={C:HIT_KEYS,"1B":HIT_KEYS,"2B":HIT_KEYS,"3B":HIT_KEYS,SS:HIT_KEYS,LF:HIT_KEYS,CF:HIT_KEYS,RF:HIT_KEYS,DH:HIT_KEYS,
  SP:PIT_KEYS,SP2:PIT_KEYS,SP3:PIT_KEYS,CL:PIT_KEYS,RP:PIT_KEYS};   // RP: the bullpen's six (round 120)
function blankStats(pos){const o={g:0}; (STAT_KEYS[pos]||[]).forEach(k=>o[k]=0); return o}
const isPitcher=p=>p==="SP"||p==="SP2"||p==="SP3"||p==="CL";
/* one game's line, consistent with his rating and the score: a hitter's at-bats and hits; a starter's line on the days
   he starts (about one in five), the closer's on the days he closes. Innings are kept in thirds (ip: outs). */
function gameStats(rng,pl,posIdx,forPts,oppPts,won){
  const P=POS[posIdx].p, q=(pl.r-60)/20;
  if(P==="CL"){ if(won&&forPts-oppPts<=3&&rng.r()<0.55)return {sv:1,ip:3,er:0,k:rng.r()<0.6?1+rng.int(2):0,bb:rng.r()<0.3?1:0};
    if(rng.r()<0.25)return {ip:3,er:rng.r()<0.25?1:0,k:rng.int(3),bb:rng.r()<0.3?1:0}; return {} }
  if(isPitcher(P)){ if(rng.r()>0.2)return {};
    const outs=Math.max(6,Math.min(24,Math.round(rng.gauss(16.5+q*3,3.5)))), er=Math.min(oppPts,Math.max(0,Math.round(oppPts*outs/27*(1-q*0.15)+rng.gauss(0,0.7))));
    return {gs:1,ip:outs,er:er,k:Math.max(0,Math.round(rng.gauss(outs*0.33*(1+q*0.25),1.6))),bb:Math.max(0,Math.round(rng.gauss(outs*0.1,1))),
      w:won&&outs>=15&&rng.r()<0.7?1:0,l:!won&&er>=2&&rng.r()<0.6?1:0} }
  const first=1-POS[posIdx].bench; if(rng.r()>first)return {};
  const ab=3+(rng.r()<0.55?1:0)+(forPts>=7&&rng.r()<0.5?1:0), p=Math.min(0.42,Math.max(0.15,0.245+q*0.035+(forPts-4.4)*0.012));
  let h=0; for(let i=0;i<ab;i++)if(rng.r()<p)h++;
  const hr=h&&rng.r()<0.14+q*0.05?1:0, rbi=Math.min(forPts,Math.max(0,Math.round(forPts/9+hr+(h?rng.gauss(0.2,0.5):0)))), r=Math.min(forPts,Math.max(hr,Math.round(forPts/9+rng.gauss(0,0.5))));
  /* round 151: the axes reach the box score of a SIMMED game, which is where a player sees them. The running axis
     cannot work through the live engine for a human side, because there each chance is offered to him as a call
     (st.asked), so a standing green light would be overruled by the ask every time; here it decides, as a standing
     instruction should. BSTS is null unless a club has set an axis, and then these are the engine's own numbers. */
  const go=(typeof BSTS!=="undefined"&&BSTS)?BSTS.go:1, bbm=(typeof BSTS!=="undefined"&&BSTS)?BSTS.bb:1;
  return {ab:ab,h:h,hr:hr,rbi:rbi,r:r,bb:rng.r()<0.32*bbm?1:0,sb:rng.r()<0.03*go?1:0};
}
function addStats(dst,src){dst.g=(dst.g||0)+1; Object.keys(src).forEach(k=>dst[k]=(dst[k]||0)+src[k])}
const ipStr=outs=>Math.floor(outs/3)+(outs%3?"."+(outs%3):"");
/* a season line */
function statLine(pos,s){
  if(!s||!s.g)return "";
  if(pos==="CL"||pos==="RP"||s.ip!=null&&s.ab==null&&!s.gs){ /* a man out of the bullpen had a batting line (2 January 2027) */ const era=s.ip?(s.er*27/s.ip):0; return `${nOf(s.sv||0,"save")}, ${era.toFixed(2)} ERA, ${s.k||0} K` }
  if(isPitcher(pos)||s.ip!=null&&s.ab==null){ if(!s.gs)return ""; const era=s.ip?(s.er*27/s.ip):0; return `${s.w||0}-${s.l||0}, ${era.toFixed(2)} ERA, ${s.k||0} K in ${ipStr(s.ip||0)} IP` }
  if(!s.ab&&!s.rbi&&!s.hr)return ""; const avg=s.ab?(s.h/s.ab):0; return `${avg.toFixed(3).replace(/^0/,"")}, ${nOf(s.hr||0,"home run")}, ${s.rbi||0} RBI`;
}
/* award production, from what a player actually did */
function statProd(pos,s){
  if(!s||!s.g)return 0;
  if(pos==="CL")return (s.sv||0)*1.2+Math.max(0,(4-(s.ip?s.er*27/s.ip:4)))*8;
  if(isPitcher(pos)){ if(!s.ip)return 0; const era=s.er*27/s.ip; return Math.max(0,(5-era))*s.ip/27*6+(s.w||0)*2+(s.k||0)*0.08 }
  const avg=s.ab?s.h/s.ab:0; return (s.hr||0)*2.2+(s.rbi||0)*0.5+(s.r||0)*0.4+Math.max(0,avg-0.22)*s.ab*0.9;
}

/* (round 77, engine 6: the named relievers have lines of their own, no start; B.sp names the starter) */
/* round 74 (engV 4): a team's lines are the game's own box score (50_game counts it at bat by bat): every hit, run, RBI
   and home run to the man who had it, the starter's innings and runs, the closer's. A man who didn't play gets no line. */
function teamLines(rng,c){
  const last=c.drives[c.drives.length-1], B=last&&last.box&&last.box[c.side];
  if(!B)return statLinesOld(rng,c);
  const at={}; c.R.forEach((p,i)=>{ if(p&&p.n&&!at[p.n])at[p.n]={pl:p,i:i} });
  const posOf=i=>POS[i%POS.length].p, out=[];
  Object.keys(B.bat).forEach(nm=>{ const x=at[nm], b=B.bat[nm]; if(!x)return; const pos=posOf(x.i); if(isPitcher(pos))return;
    out.push({pl:x.pl,pos:pos,line:{ab:b.ab,h:b.h,hr:b.hr,rbi:b.rbi,r:b.r,bb:b.bb,sb:b.sb}}) });
  const cl=POS.findIndex(P=>P.p==="CL"), clAct=c.act.find(x=>x.i===cl), dec=B.dec||{};
  Object.keys(B.pit).forEach(nm=>{ if(nm==="bullpen")return; const p=B.pit[nm], x=nm==="closer"?(clAct?{pl:clAct.pl,i:cl}:null):at[nm]; if(!x)return;
    const pos=nm==="closer"?"CL":posOf(x.i); if(!isPitcher(pos))return;
    const line={gs:nm==="closer"?0:B.sp?(nm===B.sp?1:0):1,ip:p.outs,er:p.er,k:p.k,bb:p.bb,w:dec.w===nm?1:0,l:dec.l===nm?1:0,sv:dec.sv===nm?1:0};
    if(dec.hld&&dec.hld.indexOf(nm)>=0)line.hld=1;   // engine 26: holds (the key only where there is one, so older lines are as they were)
    out.push({pl:x.pl,pos:pos,line:line}) });
  if(typeof bsNoteUse==="function"&&typeof bsV26==="function"&&bsV26()&&c.sea)bsNoteUse(c.sea,c.tm,B,c.sea.step);   // engine 26: who pitched today, for tomorrow's bullpen
  return out;
}
/* a watched game's log, by hitter (round 56): home runs, RBI and hits for the men it named (core 80_season credits them) */
function bsLogCredit(team,side,drives){
  const out={}; (drives||[]).forEach(d=>(d.ev||[]).forEach(e=>{ if(e.side!==side||!e.nm)return;
    if(e.k!=="hr"&&e.k!=="rbi")return; const c=out[e.nm]=out[e.nm]||{hr:0,rbi:0,h:0};
    if(e.k==="hr"){ c.hr++; c.h++; c.rbi+=e.n||1 } else { c.rbi+=e.n||1; if(e.hit>0)c.h++ } }));
  return out;
}

/* ---- stats pages (round 69): column labels and the league's leader boards (averages need 3.1 at-bats or an inning a game) ---- */
const STAT_ABBR={ab:"AB",h:"H",hr:"HR",rbi:"RBI",r:"R",bb:"BB",sb:"SB",gs:"GS",ip:"IP",er:"ER",k:"K",w:"W",l:"L",sv:"SV"};
const HITTERS=["C","1B","2B","3B","SS","LF","CF","RF","DH"], STARTERS=["SP","SP2","SP3"];
const LEADERS=[
  {l:"Batting average",pos:HITTERS,v:s=>s.ab?s.h/s.ab:0,f:v=>v.toFixed(3).replace(/^0/,""),min:(s,G)=>s.ab>=3.1*Math.max(1,G)},
  {l:"Home runs",pos:HITTERS,v:s=>s.hr||0},{l:"Runs batted in",pos:HITTERS,v:s=>s.rbi||0},{l:"Hits",pos:HITTERS,v:s=>s.h||0},{l:"Stolen bases",pos:HITTERS,v:s=>s.sb||0},
  {l:"Earned run average",pos:STARTERS.concat(["CL"]),v:s=>s.ip?s.er*27/s.ip:99,f:v=>v.toFixed(2),low:true,min:(s,G)=>s.ip>=3*Math.max(1,G)},
  {l:"Wins",pos:STARTERS,v:s=>s.w||0},{l:"Strikeouts",pos:STARTERS.concat(["CL"]),v:s=>s.k||0},{l:"Saves",pos:["CL"],v:s=>s.sv||0}];
const STAT_FMT={ip:ipStr};
function STAT_EXTRA(pos){ return isPitcher(pos)?[["ERA",s=>s.ip?(s.er*27/s.ip).toFixed(2):"-"]]:[["AVG",s=>s.ab?(s.h/s.ab).toFixed(3).replace(/^0/,""):"-"]] }

/* round 87: attributes (core 93_attrs). Hitters and pitchers have their own; every pitcher weighs alike, so a job
   traded on the staff (swapRoles) changes nothing about him. Engine 10 plays them (50_game: the hitter's line, the
   pitcher's strikeouts and walks, his stamina, the steal). */
const ATTRS={
  name:{con:"Contact",pow:"Power",eye:"Eye",spd:"Speed",fld:"Fielding",arm:"Arm",stf:"Stuff",ctl:"Control",sta:"Stamina",
    gap:"Gap power",avk:"Avoiding strikeouts",bnt:"Bunting",bsr:"Baserunning",stl:"Stealing",rng:"Range",err:"Sure hands",dp:"Turning two",frm:"Framing",blk:"Blocking",
    vel:"Velocity",mov:"Movement",gbr:"Ground balls",hld:"Holding runners",rec:"Recovery",
    ld:"Line drives",opp:"Opposite field",vsl:"Vs left-handers",vsr:"Vs right-handers",clu:"Clutch",pul:"Pull power",bsp:"Bat speed",dis:"Plate discipline",prc:"Pitch recognition",
    tha:"Throwing arm",rte:"Routes",cal:"Game calling",fbl:"Fastball",brk:"Breaking ball",chg:"Changeup",put:"Putaway pitch",dec:"Deception",mix:"Pitch mix",spn:"Spin",
    cmd:"Command",pko:"Pickoff move",cmp:"Composure",fdp:"Fielding his position",eff:"Efficiency"},
  desc:{con:"singles, and fewer strikeouts",pow:"home runs and doubles",eye:"walks, and fewer strikeouts",spd:"steals and taking the extra base",
    fld:"outs on balls in play",arm:"throwing out base stealers",stf:"strikeouts",ctl:"fewer walks",sta:"batters faced before he tires",
    gap:"doubles into the gaps",avk:"putting the ball in play with two strikes",bnt:"moving the runner over",bsr:"first to third on a single",stl:"the jump on the pitcher",
    rng:"getting to the ball",err:"no errors",dp:"the double play",frm:"stealing strikes",blk:"keeping it in front",vel:"the fastball's speed",mov:"keeping it off the barrel",
    gbr:"keeping it on the ground",hld:"keeping runners close",rec:"ready again the next day",
    ld:"hard contact: singles and doubles on a line",opp:"going the other way for singles",vsl:"hitting left-handed pitching",vsr:"hitting right-handed pitching",clu:"late and close, men in scoring position",
    pul:"home runs to his pull side",bsp:"catching up to the fastball: home runs",dis:"laying off balls out of the zone: walks",prc:"picking up the spin early: fewer strikeouts",
    tha:"the long throw: fewer infield and outfield singles",rte:"the path to a fly ball",cal:"calling the game for his pitchers",fbl:"life on the fastball: swings and misses",brk:"the curve and the slider: strikeouts",
    chg:"the changeup: getting out hitters from the other side",put:"finishing a hitter with two strikes",dec:"a hidden ball: weaker contact, fewer doubles",mix:"holding up the third time through the order",
    spn:"spin on the ball: missed bats, fewer home runs",cmd:"hitting his spots: fewer walks and fewer mistakes over the plate",pko:"a quick move to first: fewer steals",cmp:"pitching out of trouble late and close",
    fdp:"bunts and comebackers turned into outs",eff:"few pitches a batter: deeper into games"},
  band:{con:"t",pow:"t",eye:"m",spd:"p",fld:"t",arm:"p",stf:"p",ctl:"m",sta:"p",gap:"t",avk:"m",bnt:"t",bsr:"m",stl:"p",rng:"p",err:"t",dp:"t",frm:"t",blk:"t",vel:"p",mov:"t",gbr:"t",hld:"m",rec:"p",
    ld:"t",opp:"t",vsl:"t",vsr:"t",clu:"m",pul:"t",bsp:"p",dis:"m",prc:"m",tha:"p",rte:"m",cal:"m",fbl:"p",brk:"t",chg:"t",put:"t",dec:"t",mix:"m",spn:"p",cmd:"m",pko:"t",cmp:"m",fdp:"t",eff:"m"},
  group:p=>/^(SP|CL|RP)/.test(p)?"P":p==="C"?"C":p==="DH"?"DH":/^(LF|CF|RF)$/.test(p)?"OF":"IF",
  /* weights by run value (round 87), measured on the engine's own dice (one attribute up three points, nothing taken
     away, nine hitters or one starter, 10,000 games: scratch marg.js): a point of Power is worth 0.42 of a hitter's
     edge, Contact 0.28, Eye 0.25, Fielding 0.045, Speed next to nothing (a steal is a step: few points cross one); a
     point of Stuff 0.47 of a pitcher's, Control 0.42, Stamina 0.11 (the average of a point up and a point down:
     a walk too many costs more than one saved gains). So the rating, which the trade screens, free agency
     and the chance to win all read, is worth the same however a player leans (test/attrs-bs.js). A catcher's Arm, like
     Speed, is a step in the steal: priced as little. */
  w8:{C:{con:.27,pow:.40,eye:.24,spd:.01,fld:.04,arm:.04}, IF:{con:.277,pow:.416,eye:.252,spd:.01,fld:.045},
     OF:{con:.277,pow:.416,eye:.252,spd:.01,fld:.045}, DH:{con:.29,pow:.44,eye:.27}, P:{stf:.47,ctl:.42,sta:.11}},
  lean:{C:{spd:-6}, IF:{}, OF:{spd:3}, DH:{}, P:{}},
  role:{gap:"Gap hitter",avk:"Tough out",bnt:"Small-ball man",bsr:"Smart runner",stl:"Base stealer",rng:"Range",err:"Sure hands",dp:"Double-play man",frm:"Framer",blk:"Wall behind the plate",
    vel:"Flamethrower",mov:"Sinkerballer",gbr:"Groundballer",hld:"Quick to the plate",rec:"Rubber arm",con:"Contact hitter",pow:"Power bat",eye:"Patient hitter",spd:"Speedster",fld:"Glove first",arm:"Cannon arm",
    stf:"Power arm",ctl:"Control artist",sta:"Workhorse",
    ld:"Line-drive hitter",opp:"Spray hitter",vsl:"Lefty masher",vsr:"Hits righties",clu:"Clutch hitter",pul:"Pull hitter",bsp:"Quick bat",dis:"Disciplined hitter",prc:"Sees it early",
    tha:"Rifle arm",rte:"Ballhawk",cal:"Field general",fbl:"Fastball pitcher",brk:"Breaking-ball artist",chg:"Changeup artist",put:"Strikeout artist",dec:"Funky delivery",mix:"Craftsman",spn:"Spin artist",
    cmd:"Painter",pko:"Pickoff artist",cmp:"Ice in his veins",fdp:"Fifth infielder",eff:"Efficient"},
  roleBy:{C:{fld:"Defensive catcher",arm:"Defensive catcher"}, DH:{bsr:"Smart runner"}},
  allRound:{P:"Steady arm"},
  plays:()=>ENGINE_V>=10,
  /* engine 43 (round 133): about 24, each tied to an action. Each family sums to the weight its old attribute had (the
     rating is still the run-value weighted sum), and the engine reads each family as one (BS43_FAM: its members'
     leans by weight), so a point of any is worth what a point of its family was */
  w43:{C:{con:.20,avk:.05,bnt:.02,pow:.30,gap:.10,eye:.24,spd:.005,bsr:.005,stl:0,fld:.015,err:.01,frm:.01,blk:.005,arm:.04},
    IF:{con:.207,avk:.05,bnt:.02,pow:.311,gap:.105,eye:.252,spd:.004,bsr:.003,stl:.003,fld:.02,rng:.012,err:.008,dp:.005},
    OF:{con:.207,avk:.05,bnt:.02,pow:.311,gap:.105,eye:.252,spd:.004,bsr:.003,stl:.003,fld:.025,rng:.015,err:.005},
    DH:{con:.21,avk:.06,bnt:.02,pow:.33,gap:.11,eye:.27}, P:{stf:.32,vel:.09,mov:.06,ctl:.32,gbr:.07,hld:.03,sta:.08,rec:.03}},
  train43:{Hitters:{groups:["C","IF","OF","DH"],keys:["con","avk","pow","gap","eye","spd","stl","fld","rng"]}, Pitchers:{groups:["P"],keys:["stf","vel","mov","ctl","gbr","sta"]}},
  train8:{Hitters:{groups:["C","IF","OF","DH"],keys:["con","pow","eye","spd","fld"]}, Pitchers:{groups:["P"],keys:["stf","ctl","sta"]}},
  /* engine 44 (round 136, Ian, Dec 3: "about 20 for every position group"): 20 a fielder, 18 the DH (hitting and running
     only), 20 a pitcher. Each family sums to its engine-43 weight (the DH's 0.01 of running from his contact, so his speed
     is his own and no longer his name's), so the engine reads a man's families as on 43 (bsFam44), and each new one leans
     its own action (50_game BS44): a hitter's line drives his singles and doubles, gap power his doubles, pull power and
     bat speed his home runs, discipline his walks, pitch recognition and two-strike contact his strikeouts, his split by
     the pitcher's hand, his clutch late and close; a pitcher's velocity, fastball, breaking ball, putaway pitch and spin
     his strikeouts, movement, spin, deception and command the hard contact, command his walks, the changeup against the
     other side, composure late and close, the mix the third time through, efficiency his pitch limit, pickoff move and
     holding runners the steal; a catcher's framing the strikes; the infield's double plays and the pitcher's ground
     balls the double play; the throwing arms the singles; a runner's baserunning the extra base and stealing the steal */
  w44:{C:{con:.14,avk:.035,bnt:.01,ld:.035,opp:.01,vsl:.015,vsr:.01,clu:.015,pow:.23,gap:.095,pul:.075,eye:.15,dis:.09,spd:.01,fld:.012,frm:.012,blk:.006,cal:.005,err:.005,arm:.04},
    IF:{con:.15,avk:.035,ld:.035,opp:.015,vsl:.015,vsr:.017,clu:.01,pow:.24,gap:.10,pul:.076,eye:.16,dis:.092,spd:.004,bsr:.003,stl:.003,fld:.014,rng:.01,err:.007,dp:.007,tha:.007},
    OF:{con:.15,avk:.035,ld:.035,opp:.015,vsl:.015,vsr:.017,clu:.01,pow:.24,gap:.10,pul:.076,eye:.16,dis:.092,spd:.004,bsr:.003,stl:.003,fld:.013,rng:.012,err:.005,tha:.008,rte:.007},
    DH:{con:.14,avk:.035,bnt:.01,ld:.035,opp:.015,vsl:.015,vsr:.015,clu:.015,pow:.23,gap:.10,pul:.07,bsp:.04,eye:.15,dis:.07,prc:.05,spd:.004,bsr:.003,stl:.003},
    P:{stf:.16,vel:.065,fbl:.045,brk:.05,chg:.035,mov:.035,put:.025,dec:.02,mix:.015,spn:.02,ctl:.19,cmd:.09,gbr:.05,hld:.02,pko:.01,cmp:.04,fdp:.02,sta:.07,rec:.02,eff:.02}},
  /* drawn by family (core attrGen, ATTRS.fam): each family's shared part set so its spread is as on engine 43 (a family
     of several members drawn alone averages out: Stuff's read 0.58 of its spread); the rest each member's own */
  famR:{con:0.4,pow:0.35,eye:0.85,fld:0.2,spd:0,arm:0,stf:0.4,ctl:0.45,sta:0.25},
  train44:{Hitters:{groups:["C","IF","OF","DH"],keys:["con","ld","avk","pow","gap","pul","eye","dis","spd","stl","fld","rng"]}, Pitchers:{groups:["P"],keys:["stf","vel","brk","chg","ctl","cmd","gbr","sta"]}}
};// engine 43 careers carry the 24 (w43), older ones their nine exactly
function bsV43(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=43 }
function bsV44(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=44 }   // round 136
Object.defineProperty(ATTRS,"w",{get(){ return bsV44()?ATTRS.w44:bsV43()?ATTRS.w43:ATTRS.w8 }});
Object.defineProperty(ATTRS,"train",{get(){ return bsV44()?ATTRS.train44:bsV43()?ATTRS.train43:ATTRS.train8 }});
Object.defineProperty(ATTRS,"fam",{get(){ return bsV44()?BS43_FAM:null }});   // round 136: engine 44 draws each family's members together (core attrGen)
const BS43_FAM={con:"con",avk:"con",bnt:"con",pow:"pow",gap:"pow",eye:"eye",spd:"spd",bsr:"spd",stl:"spd",fld:"fld",rng:"fld",err:"fld",dp:"fld",frm:"fld",blk:"fld",arm:"arm",
  stf:"stf",vel:"stf",mov:"stf",ctl:"ctl",gbr:"ctl",hld:"ctl",sta:"sta",rec:"sta",
  /* engine 44's */ ld:"con",opp:"con",vsl:"con",vsr:"con",clu:"con",pul:"pow",bsp:"pow",dis:"eye",prc:"eye",tha:"fld",rte:"fld",cal:"fld",
  fbl:"stf",brk:"stf",chg:"stf",put:"stf",dec:"stf",mix:"stf",spn:"stf",cmd:"ctl",pko:"ctl",cmp:"ctl",fdp:"ctl",eff:"sta"};
// a man's families as the engine reads them (rating points): each his rating plus his members' leans, by weight
/* engine 44: the families as on 43 (from ATTRS.w44's members), and each member's lean against his family's read (d), for
   the actions the members lean (50_game BS44) */
function bsFam44(p,A,g){ const W=ATTRS.w44[g]||{}, t={}, w={}; for(const k in W){ const f=BS43_FAM[k]; if(!f||A[k]==null)continue; t[f]=(t[f]||0)+W[k]*(A[k]-p.r); w[f]=(w[f]||0)+W[k] }
  const o={}, d={}; Object.keys(t).forEach(f=>{ o[f]=w[f]>0?Math.round((p.r+t[f]/w[f])*10)/10:p.r }); for(const k in W){ const f=BS43_FAM[k]; if(f&&A[k]!=null&&o[f]!=null)d[k]=Math.round((A[k]-o[f])*10)/10 }
  o.d=d; return o }
function bsFam43(p,A,g){ const W=ATTRS.w43[g]||{}, t={}, w={}; for(const k in W){ const f=BS43_FAM[k]; if(!f||A[k]==null)continue; t[f]=(t[f]||0)+W[k]*(A[k]-p.r); w[f]=(w[f]||0)+W[k] }
  const o={}; Object.keys(t).forEach(f=>{ o[f]=w[f]>0?Math.round((p.r+t[f]/w[f])*10)/10:p.r }); return o }
/* round 133 (engine 43): real men's shapes from their own seasons (REAL_DATA's: at-bats, hits, home runs, walks,
   steals; a pitcher's starts, innings, strikeouts, walks). Over his last three seasons (the latest heaviest), against
   the league's real men at his spot, shrunk by playing time (full at 1,200 at-bats or 400 innings), held to 2.5 either
   way, at 0.6 of their size: batting average (Contact), home runs an at-bat (Power), walks a plate appearance (Eye),
   steals a game (Stealing, part Speed); strikeouts an inning (Stuff, part Velocity), walks an inning (Control), innings
   a start (Stamina). The rest drawn; the whole centred so his rating holds. Older engines: nothing. */
/* round 136 (engine 44): a real man's past season as the game keeps its own. REAL_DATA's games were an estimate (a hitter's
   plate appearances / 4.1: 116 of 1,609 seasons over 162, the most 184) and a pitcher's ip its innings where the game
   keeps outs (every past ERA read three times too high, the innings a third: a 3.23 season showed 9.70 in 60.1). From
   MLB's feed (16_realg REAL_G, tools/real/mlb_games.py): his games, and a pitcher's outs. Older careers as they were. */
function REAL_SEASON(u,e,j,s,pos){ if(!u||!(u.engV>=44))return; const G=typeof REAL_G!=="undefined"&&REAL_G&&REAL_G[e[3]], L=typeof REAL_27!=="undefined"&&REAL_27[e[3]], x=L&&L[1]&&e[4][j]&&e[4][j][0]===L[1][0]?L[2]:G&&G[j];
  if(isPitcher(pos)){ if(Array.isArray(x)){ s.g=x[0]; s.ip=x[1] } else if(s.ip!=null)s.ip=Math.round(s.ip*3) }
  else if(x!=null)s.g=Math.min(162,x) }
function REAL_SHAPES(u){ if(!bsV43()||typeof attrGrp!=="function")return; const men=[];
  Object.keys(u.roster).forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.rid||!Array.isArray(p.hist)||!p.hist.length)return;
    const H=p.hist.slice().sort((a,b)=>b.y-a.y).slice(0,3), W=[1,0.6,0.3], A={}; H.forEach((h,k)=>{ const s=h.s||{}; for(const q in s)A[q]=(A[q]||0)+W[k]*(s[q]||0) });
    const P=attrGrp(p)==="P";
    if(P){ const ip=(A.ip||0)/(bsV44()?3:1); if(ip<20)return; men.push({p:p,grp:"P",amt:ip/400,v:{k9:(A.k||0)/ip,bb9:(A.bb||0)/ip,ipgs:(A.gs||0)>=3?ip/A.gs:null}}) }
    else { const ab=A.ab||0; if(ab<60)return; men.push({p:p,grp:"H",amt:ab/1200,v:{avg:(A.h||0)/ab,hr:(A.hr||0)/ab,bb:(A.bb||0)/(ab+(A.bb||0)),sb:(A.g||0)>0?(A.sb||0)/A.g:null}}) } }));
  const Z={}; ["H","P"].forEach(G=>{ const L=men.filter(m=>m.grp===G); Z[G]={}; Object.keys((L[0]||{v:{}}).v).forEach(k=>{ const a=L.map(m=>m.v[k]).filter(x=>x!=null&&isFinite(x));
      const mu=a.reduce((t,x)=>t+x,0)/Math.max(1,a.length), sd=Math.sqrt(a.reduce((t,x)=>t+(x-mu)*(x-mu),0)/Math.max(1,a.length))||1; Z[G][k]=x=>x==null||!isFinite(x)?null:(x-mu)/sd }) });
  const sdA=attrScale().s*ATTR_SPREAD, KS=+((typeof process!=="undefined"&&process.env&&process.env.REAL_SHAPE_K)||0.6);
  men.forEach(m=>{ const z=k=>Z[m.grp][k]?Z[m.grp][k](m.v[k]):null;
    const zs=(k,f)=>z(k)!=null?f*z(k):null;
    // engine 44: the same numbers onto the 20 (a strikeout pitcher's velocity, putaway pitch, breaking ball and fastball too;
    // a walk-light one's command; a long starter's efficiency; a .300 hitter's line drives, a slugger's pull power and bat
    // speed, a walker's discipline, a base stealer's baserunning)
    const sh=bsV44()?(m.grp==="P"?{stf:z("k9"),vel:zs("k9",0.5),put:zs("k9",0.5),brk:zs("k9",0.4),fbl:zs("k9",0.3),ctl:zs("bb9",-1),cmd:zs("bb9",-0.7),sta:z("ipgs"),eff:zs("ipgs",0.5)}
        :{con:z("avg"),ld:zs("avg",0.6),pow:z("hr"),pul:zs("hr",0.7),bsp:zs("hr",0.5),eye:z("bb"),dis:zs("bb",0.7),stl:z("sb"),spd:zs("sb",0.5),bsr:zs("sb",0.3)})
      :m.grp==="P"?{stf:z("k9"),vel:z("k9")!=null?0.5*z("k9"):null,ctl:z("bb9")!=null?-z("bb9"):null,sta:z("ipgs")}:{con:z("avg"),pow:z("hr"),eye:z("bb"),stl:z("sb"),spd:z("sb")!=null?0.5*z("sb"):null};
    const p=m.p, g=attrGrp(p), K=attrKeys(g), Wt=ATTRS.w[g], R=attrRng(u,p,g), kk=Math.min(1,m.amt);
    let d=K.map(k=>{ const x=R.gauss(0,sdA), v=sh[k]; return v!=null&&isFinite(v)?Math.max(-2.5,Math.min(2.5,v*kk))*sdA*KS:x });
    const mean=K.reduce((t,k,j)=>t+(Wt[k]||0)*d[j],0); d=d.map(x=>x-mean);
    p.at=attrFix(K.map((k,j)=>Math.max(1,Math.round(p.r+d[j]))),Wt,K,p.r); p.ar=p.r }) }

