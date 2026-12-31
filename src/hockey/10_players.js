/* ============ players: hockey ============ */
/* Twelve players: a first unit (centre, two wings, two defensemen and the
   starting goalie) and a player behind each (the depth lines, the third
   pair, the backup goalie). Team strength comes from them, the goalie most
   of all. */

const PNAMES_F=["Marcus","Jalen","Trevor","DeAndre","Caleb","Xavier","Bryce","Amari","Cooper",
"Isaiah","Rashaun","Tanner","Malik","Grayson","Devonte","Hunter","Elijah","Josiah","Keenan","Dontae",
"Landon","Zaire","Kyler","Omari","Tre","Nico","Quinn","Deshaun","Cade","Tyrese","Micah","Damari",
"Kobe","Silas","Emory","Kade","Anwar","Diego","Kamari","Jamir","Ezra","Khalil","Nnamdi","Makai",
"Jaylen","Tariq","Darius","Moussa","Luka","Bogdan","Ousmane","Kel'el","Terrence","Armando","Otis"];
const PNAMES_L=["Whitfield","Okonkwo","Barrera","Sanders","Colquitt","Adeyemi","Reyes","Traylor",
"Mbeki","Vandenberg","Hollis","Guillory","Achebe","Kirkpatrick","Solano","Nwosu","Bettencourt",
"Ratliff","Delacroix","Ivory","Sinclair","Ogunleye","Castillo","Thibodeaux","Marchetti","Ude",
"Espinoza","Vann","Duckworth","Asante","Rios","Pettigrew","Oyelaran","Steadman","Cifuentes","Igwe",
"Balogun","Tremblay","Lindqvist","Kovalenko","Bergeron","Makinen","Duchene","Karlsson","Norwood","Mensah","Quintero","Ashworth","Diallo","Buchanan","Lefevre","Odom",
"Kponeh","Vasquez","Randle","Diabate","Petrovic","Kuminga","Sissoko","Harlan","Ellsworth"];

/* position, share of team strength, backup dropoff, share of injuries, and
   how much the player behind him plays (depth lines about 30%; a backup
   goalie starts about a fifth of games) */
/* round 172 (engine 63): fam and side feed the out-of-position cost (core/19_slots.js). `side` is the set of spots
   a man could credibly cover, NOT a half of the field: same spot free, same family cheap, same group dear, further
   dearest. */
const POS=[
  {p:"C",  w:0.17, drop:10, hz:0.20, bench:0.30, fam:"cen",  side:"skate"},
  {p:"LW", w:0.13, drop:9,  hz:0.19, bench:0.30, fam:"wing", side:"skate"},
  {p:"RW", w:0.13, drop:9,  hz:0.19, bench:0.30, fam:"wing", side:"skate"},
  {p:"D",  w:0.14, drop:9,  hz:0.19, bench:0.30, fam:"d",    side:"skate"},
  {p:"D2", w:0.13, drop:9,  hz:0.18, bench:0.30, fam:"d",    side:"skate", job:"D"},
  {p:"G",  w:0.30, drop:12, hz:0.05, bench:0.22, fam:"g",    side:"goal"},
];
const BENCH=0.28;                        // an average, for anything that needs one number
function pickInjuredPos(rng){
  let x=rng.r(), acc=0;
  for(let i=0;i<POS.length;i++){acc+=POS[i].hz; if(x<acc)return i}
  return POS.length-1;
}
const R_SLOPE=24.3, R_INT=56;
const ratingToElo=r=>R_INT+R_SLOPE*r;
const eloToRating=e=>(e-R_INT)/R_SLOPE;
function playerName(rng){ const f=rng.pick(PNAMES_F), l=rng.pick(PNAMES_L); return natOn()?natName(f,l,PNAMES_L):f+" "+wideLast(f,l,PNAMES_L) }   // round 115: on engine 28 his country's name (core 21_nat), from the same two draws   // the same two draws; the surname read through a wider list (core 21_names)
const BK=i=>i+POS.length;
function teamRating(roster){
  if(hkDeep(roster))return teamRating28(roster);   // round 115 (engine 28): every line and pair by its share of the ice (11_deep)
  let s=0;
  POS.forEach((P,i)=>{const st=roster[i], bk=roster[BK(i)]||st;   /* round 172: effective ratings (19_slots) */
    s+=P.w*((1-P.bench)*oopR(st,i)+P.bench*oopR(bk,i))});
  return s;
}
function rosterElo(roster){return ratingToElo(teamRating(roster))}
function injuryCost(roster,idx){
  if(hkDeep(roster)){ const s=idx%POS.length, H=new Set([idx]); return -POS[s].w*Math.max(1,hkUnitR(roster,s)-hkUnitR(roster,s,H))*R_SLOPE }   // engine 28: the next man in, and the lines behind him
  const P=POS[idx];
  if(!roster||!roster[BK(idx)])return -P.w*P.drop*R_SLOPE;
  const gap=Math.max(3,roster[idx].r-roster[BK(idx)].r);
  return -P.w*((1-P.bench)*gap+P.bench*6)*R_SLOPE;
}
/* engine 59.5 (24 December 2026, Muse: "time on ice remains a fixed template by line and pair"): the minutes as this game went. The power play goes
   to the top of the order, the penalty kill to the middle and below, overtime mostly to the best; a side chasing the game leans on its first line and a
   side well ahead rests it; and no two nights are quite alike. Told from what was played, with no draws */
function hkIce(c,tm,H,dep,L){ const me=c.side==="home"?0:1, D=c.drives, last=D[D.length-1]||{}, n=D.length, late=D.filter(d=>!d.ot&&d.seg>=n*0.6), lead=d=>((d.h||0)-(d.a||0))*(me?-1:1), chase=late.reduce((t,d)=>t+(lead(d)<0&&lead(d)>-3?1:lead(d)>=3||lead(d)<=-3?-1:0),0)/Math.max(1,late.length);
  const pp=D.filter(d=>d.pp&&d.pp[me]).length*1.7, pk=D.filter(d=>d.pp&&d.pp[1-me]).length*1.7, ot=D.some(d=>d.ot)?3.5:0, key=D.map(d=>(d.sh||0)+"."+(d.sa||0)).join("");
  ["C","LW","RW","D","D2"].forEach(u=>{ const M=hkMen(c.R,HK_UNIT[u],H,dep), fw=u[0]!=="D", ev=Math.max(20,60-pp-pk), kl=fw?pk*2/3:pk, W=(f,pool)=>{ const w=M.map(f), t=w.reduce((a,b)=>a+b,0)||1; return w.map(x=>x/t*pool) };
    const E=W(o=>o.s*(1+chase*([0.1,0.03,-0.06,-0.16][o.k]||0))*(0.93+0.14*((strHash(o.p.n+"|"+key)>>>0)%1000)/1000),ev), P=W(o=>[0.62,0.36,0.02,0][o.k]||0,pp), Q=W(o=>(fw?[0.16,0.38,0.36,0.1]:[0.52,0.36,0.12])[o.k]||0,kl), O=W(o=>[0.7,0.28,0.02,0][o.k]||0,fw?ot*0.67:ot*0.5);
    const off=D.filter(d=>d.phx&&d.phx[0]===tm&&!d.ot).length/Math.max(1,D.filter(d=>!d.ot).length), px=off?(D.find(d=>d.phx&&d.phx[0]===tm)||{}).phx[1]:-1, j0=M.findIndex(o=>o.j===px), T=M.map((o,i)=>E[i]+P[i]+Q[i]+O[i]); if(j0>=0&&M.length>1){ const c0=T[j0]*off, r=T.reduce((a,b)=>a+b,0)-T[j0]; T[j0]-=c0; T.forEach((v,i)=>{ if(i!==j0)T[i]+=c0*v/(r||1) }) }   /* 60.993: off hurt for part of it, and the others have his shifts */
    M.forEach((o,i)=>{ if(L[o.p.n])L[o.p.n].toi=Math.round(T[i]*10)/10 }) }) }
/* round 74 (engV 4): a team's lines from the game's own record. Every goal and assist to the men the log names
   (hkGoalNames), the shots on goal the game had (its goals from shots and the other goalie's saves) shared among the
   ten skaters dressed, the goalie's saves and goals against as the game played them (an empty-net goal isn't his).
   Everyone dressed gets a line, the depth men too. */
function teamLines(rng,c){
  const o=c.side==="home"?"away":"home", tm=c.tm, at={}; c.R.forEach((p,i)=>{ if(p&&p.n&&!at[p.n])at[p.n]={pl:p,i:i} });
  const dressed=hkDressed(tm,HK_SW,"sht"); if(!dressed.length)return statLinesOld(rng,c);
  const L={}; dressed.forEach(d=>L[d.n]={goals:0,ast:0,pts:0,sog:0});
  const ev=[]; c.drives.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==="goal")ev.push(e) }));
  let mine=0;
  ev.filter(e=>e.side===c.side).forEach(e=>{ const N=hkGoalNames(tm,e); e.nm=N.n; if(N.a)e.an=N.a; if(N.a2)e.an2=N.a2; if(N.depth)e.dp=1;
    if(L[N.n]){ L[N.n].goals++; if(!e.en&&!e.extra)mine++ } else if(!e.en&&!e.extra)mine++;
    if(N.a&&L[N.a])L[N.a].ast++; if(N.a2&&L[N.a2])L[N.a2].ast++ });
  // round 136 (engine 44): overtime's chances (drawn for the screen since round 113) are its saves, stamped on the stretch
  if(hkV44())c.drives.forEach(d=>{ if(d.seg>=SEGS&&!Array.isArray(d.sv))d.sv=hkOTSv({home:c.home,away:c.away},d) });
  const sv=k=>c.drives.reduce((t,d)=>t+(d.sv||[]).filter(x=>x.side===k).length,0);
  // engine 43: every saved shot named (hkShotName) and stamped on the save; the shots are the goals and the named saves
  if(typeof hkV43==="function"&&hkV43()){ c.drives.forEach(d=>(d.sv||[]).forEach(x=>{ if(x.side!==o)return; const n=hkShotName(tm,x); x.nm=n; if(L[n])L[n].sog++ }));
    ev.filter(e=>e.side===c.side).forEach(e=>{ if(L[e.nm])L[e.nm].sog++ }); dressed.forEach(d=>{ L[d.n].pts=L[d.n].goals+L[d.n].ast }) }
  else {
  // round 107 (engine 21): a goal into an empty net or with an extra man is a shot on goal (it was left out, and its
  // scorer had a shot more than his team's: Chicago's shooters 36, the team 35, test/ev-full.js)
  const sog=ev.filter(e=>e.side===c.side&&(ENGINE_V>=21||!e.en&&!e.extra)).length+sv(o);
  // round 101: a shot the full match showed is its shooter's (d.pn, roster slots); the rest shared as before
  const sd=c.side==="home"?0:1, shown={}; let nShown=0;
  c.drives.forEach(d=>(Array.isArray(d.pn)?d.pn:[]).forEach(q=>{ if(q[0]!==sd||q[1]!=="s")return; const p=c.R[q[2]]; if(p&&L[p.n]){ shown[p.n]=(shown[p.n]||0)+1; nShown++ } }));
  const credited=dressed.reduce((t,d)=>t+L[d.n].goals,0), rest=Math.max(0,sog-credited-nShown);
  const n=splitDraw(rng,rest,dressed.map(d=>d.w).concat([0.08]));
  dressed.forEach((d,j)=>{ const l=L[d.n]; l.sog=l.goals+n[j]+(shown[d.n]||0); l.pts=l.goals+l.ast });
  /* round 107 (engine 21): the shooters' shots never come to more than the team's (Muse: 31 against 30 in a full match
     watched: the shots the screen showed went on top of the goals and the share). Over: taken back from the share,
     the man with most share first; never below his goals and the saved shots the screen showed him take (the first cut of
     this took them from the shown shots, and a man shown taking 8 had 5 in the box: test/ev-full.js). No draws. */
  if(ENGINE_V>=21){ let over=dressed.reduce((t,d)=>t+L[d.n].sog,0)-sog; const floor=d=>L[d.n].goals+(shown[d.n]||0);
    while(over>0){ const x=dressed.filter(d=>L[d.n].sog>floor(d)).sort((a,b)=>(L[b.n].sog-floor(b))-(L[a.n].sog-floor(a)))[0]; if(!x)break; L[x.n].sog--; over-- } } }
  // round 120 (Instinct: "no ice time anywhere"; the brief asks whether four lines play): from engine 34 each skater's
  // minutes, his line's share of his spot's ice (hkMen, what the game plays from) of a 60-minute game (overtime not counted)
  if(ENGINE_V>=34&&typeof hkMen==="function"&&hkDeep(c.R)){ const H=new Set(SEA.talent?SEA.talent.active(tm).map(x=>x.idx):[]), dep=typeof deployOf==="function"?deployOf(SEA,tm):{}, mins=60;
    if(ENGINE_V>=59.5)hkIce(c,tm,H,dep,L); else ["C","LW","RW","D","D2"].forEach(u=>hkMen(c.R,HK_UNIT[u],H,dep).forEach(o=>{ if(L[o.p.n])L[o.p.n].toi=Math.round(o.s*mins*10)/10 }));
    // the box score reads it from the game's own record (a played game keeps its drives; the logs keep STAT_KEYS only)
    const d0=c.drives[0]; if(d0){ d0.toi=d0.toi||{}; Object.keys(L).forEach(n=>{ if(L[n].toi)d0.toi[n]=L[n].toi }) } }
  const out=dressed.map(d=>({pl:d.p,pos:POS[d.i%POS.length].p,line:L[d.n]}));
  // the goalies: the man in net for each spell (the backup once he's in, or when he started) gets its saves and goals
  // against; an empty-net goal is nobody's
  const d0=c.drives[0]||{}, gi=POS.findIndex(P=>P.p==="G"), gAct=c.act.find(x=>x.i===gi), bkG=c.R[BK(gi)];
  const start=d0.bk&&d0.bk[c.side]&&bkG?bkG:gAct?gAct.pl:null, other=start===bkG?(gAct?gAct.pl:null):bkG, G=new Map();
  let swp=false;   // engine 44: once the backup is in he stays in (overtime's stretch carries no gIn: its goal went to the starter)
  c.drives.forEach(d=>{ if(d.gIn&&d.gIn[c.side])swp=true; const inNet=((hkV44()?swp:d.gIn&&d.gIn[c.side])&&other&&start!==bkG)?other:start; if(!inNet)return;
    const l=G.get(inNet)||{sv:0,ga:0,so:0}; l.sv+=(d.sv||[]).filter(x=>x.side===c.side).length; l.ga+=(d.ev||[]).filter(e=>e.k==="goal"&&e.side===o&&!e.en).length; G.set(inNet,l) });
  if(hkV44()&&c.drives[0]){ const d0=c.drives[0]; d0.gks=d0.gks||{}; d0.gks[c.side]={s:start?start.n:null,o:other&&other!==start&&start!==bkG?other.n:null} }   // engine 44: who the box credits, for the live panel and the rink (hkNetIdx)
  G.forEach((l,p)=>{ if(p!==start&&!l.sv&&!l.ga)return; l.so=p===start&&G.size===1&&l.ga===0&&c.pa===0?1:0; out.push({pl:p,pos:"G",line:l}) });
  return out;
}
function blankTeamLine(){return {sog:0,pp:0,ppg:0,pim:0}}
/* round 136 (engine 44): a season banked (core 80_season) is the regular season: his line less the playoff games in his log
   (a step past the schedule's), his ice time in proportion. Engine 43 and before bank the season with its playoffs */
function sportBankStats(p){ if(!hkV44()||!p||!p.st2||!Array.isArray(p.gl))return null; const w=glStride(), gl=p.gl, po={g:0};
  for(let j=0;j+w<=gl.length;j+=w){ if(gl[j]<LEAGUE.weeks&&!(gl[j+2]&2))continue; const Q=POS[gl[j+5]]; if(!Q)continue; po.g++; (STAT_KEYS[Q.p]||[]).forEach((k,q)=>po[k]=(po[k]||0)+(gl[j+6+q]||0)) }
  const o=Object.assign({},p.st2); if(!po.g)return o; Object.keys(po).forEach(k=>{ if(typeof o[k]==="number")o[k]=Math.max(0,o[k]-po[k]) });
  if(o.toi&&p.st2.g)o.toi=Math.round(p.st2.toi*o.g/p.st2.g*10)/10; return o }

/* ============ box scores ============ */
const SK=["goals","ast","pts","sog"];
const STAT_KEYS={C:SK,LW:SK,RW:SK,D:SK,D2:SK,G:["sv","ga","so"]};
function blankStats(pos){const o={g:0}; (STAT_KEYS[pos]||[]).forEach(k=>o[k]=0); return o}
/* each unit's share of the first unit's goals, assists and shots (depth
   players account for the rest) */
/* scaled (x0.72) so a first-line centre scores like one: ~65 points in an
   84-game season, the best near 100; a first-pair defenceman ~35 (it was 92
   and 48: a dozen players can't carry all of a team's scoring) */
/* goals x0.78, forwards' assists x1.12, and rating counts half again as much (Grokbot, Nov 2026: a 57-rated centre with
   35 goals; a 62 winger led the league with 60; five players over 54, where the NHL has one or two near 50) */
const HK_GSH=0.78, HK_ASH=1.12, HK_STAR=0.7;
const ROLE={C:{goals:0.195*HK_GSH,ast:0.19*HK_ASH,sog:0.24},LW:{goals:0.18*HK_GSH,ast:0.15*HK_ASH,sog:0.22},RW:{goals:0.18*HK_GSH,ast:0.15*HK_ASH,sog:0.22},
            D:{goals:0.085*HK_GSH,ast:0.12,sog:0.17},D2:{goals:0.055*HK_GSH,ast:0.075,sog:0.12}};   // defencemen's assists as they were   // a second pair: ~22 points, not the first pair's ~35
/* one game's line for one first-unit player, consistent with his rating and the score */
function gameStats(rng,pl,posIdx,forPts,oppPts,won){
  const P=POS[posIdx].p;
  if(P==="G"){ const sa=Math.max(oppPts,Math.round(rng.gauss(29,4.5)));
    return {sv:sa-oppPts, ga:oppPts, so:oppPts===0?1:0} }
  const R=ROLE[P], q=(pl.r-60)/20, star=Math.max(0.4,1+q*HK_STAR+rng.gauss(0,0.2)), first=1-(HK_STAT_BENCH?HK_STAT_BENCH[posIdx]:POS[posIdx].bench);
  const pick=(n,p)=>{let k=0;for(let i=0;i<n;i++)if(rng.r()<p)k++;return k};
  const goals=pick(forPts,Math.min(0.9,R.goals*first*star));
  const ast=pick(Math.round(forPts*1.7),Math.min(0.9,R.ast*first*star*0.55));
  const sog=Math.max(goals,Math.round(rng.gauss(29*R.sog*first*star,1.2)));
  return {goals:goals, ast:ast, pts:goals+ast, sog:sog};
}
function addStats(dst,src){dst.g=(dst.g||0)+1; Object.keys(src).forEach(k=>dst[k]=(dst[k]||0)+src[k])}
/* a season line: hockey counts totals */
function statLine(pos,s){
  if(!s||!s.g)return "";
  if(pos==="G"){ const sa=(s.sv||0)+(s.ga||0), sv=sa?(s.sv/sa):0;
    return `${sv.toFixed(3).replace(/^0/,"")} save %, ${((s.ga||0)/s.g).toFixed(2)} GAA${s.so?", "+s.so+" shutout"+(s.so===1?"":"s"):""}` }
  return `${nOf(s.goals||0,"goal")}, ${nOf(s.ast||0,"assist")}, ${nOf(s.pts||0,"point")}`;
}
/* award production, from what a player actually did */
function statProd(pos,s){
  if(!s||!s.g)return 0;
  if(pos==="G"){ const sa=(s.sv||0)+(s.ga||0); return sa?Math.max(0,((s.sv/sa)-0.880)*1400)*Math.min(1,s.g/40):0 }
  return (s.pts||0)+(s.goals||0)*0.4;
}

/* ---- stats pages (round 69): column labels and the league's leader boards ---- */
const STAT_ABBR={goals:"G",ast:"A",pts:"Pts",sog:"SOG",sv:"Saves",ga:"GA",so:"SO"};
const LEADERS=[
  {l:"Points",pos:["C","LW","RW","D","D2"],v:s=>s.pts||0},{l:"Goals",pos:["C","LW","RW","D","D2"],v:s=>s.goals||0},{l:"Assists",pos:["C","LW","RW","D","D2"],v:s=>s.ast||0},
  {l:"Points by a defenceman",pos:["D","D2"],v:s=>s.pts||0},
  {l:"Save percentage",pos:["G"],v:s=>(s.sv+s.ga)?s.sv/(s.sv+s.ga):0,f:v=>v.toFixed(3).replace(/^0/,""),min:(s,G)=>s.g>=Math.max(1,G/3)},
  {l:"Goals against average",pos:["G"],v:s=>s.g?s.ga/s.g:0,f:v=>v.toFixed(2),low:true,min:(s,G)=>s.g>=Math.max(1,G/3)},{l:"Shutouts",pos:["G"],v:s=>s.so||0}];
const hkTOI=m=>{ const t=Math.round(m*60); return Math.floor(t/60)+":"+String(t%60).padStart(2,"0") };   // minutes as m:ss
function STAT_EXTRA(pos){ return pos==="G"?[["SV%",s=>(s.sv+s.ga)?(s.sv/(s.sv+s.ga)).toFixed(3).replace(/^0/,""):"-"]]
  :[["TOI",s=>s.toi&&s.g?hkTOI(s.toi/(s.toiG||s.g)):"-"]] }   // round 120: ice time a game (engine 34 seasons)
/* a career's ice time a game is over the seasons that kept it: a man's real seasons before the game carry none, and 14 minutes a night read 2:31 (Muse, 30 December 2026) */
function sportCareerTot(tot,S){ if(!tot.toi)return; const T=S.filter(s=>s&&s.toi), g=T.reduce((t,s)=>t+(s.g||0),0), m=T.reduce((t,s)=>t+s.toi,0); if(g&&Math.abs(m-tot.toi)<1)tot.toiG=g }

/* round 87: attributes (core 93_attrs): forwards, defencemen, goalies. They make up the
   rating and grow with age; round 89 (engine 12) plays them: 50_game HK12. */
const ATTRS={
  name:{sht:"Shooting",pas:"Passing",skt:"Skating",chk:"Checking",def:"Defence",rfx:"Reflexes",gpo:"Positioning",
    one:"One-timer",pnt:"Point shot",dfl:"Deflections",hnd:"Puck handling",vis:"Vision",off:"Offensive awareness",fac:"Faceoffs",agi:"Agility",stm:"Stamina",
    str:"Strength",hit:"Hitting",blk:"Shot blocking",stk:"Stick checking",dsc:"Discipline",glv:"Glove",rbc:"Rebound control",gph:"Puck handling (goalie)",
    blo:"Blocker",lat:"Lateral movement",bfy:"Butterfly",scr:"Tracking through screens",brk:"Breakaways",sho:"Shootouts",gag:"Agility",ang:"Angles",ant:"Anticipation",
    pst:"Post play",rcv:"Recovery",cmp:"Composure",con:"Consistency",com:"Communication",gst:"Stamina"},
  desc:{sht:"scoring",pas:"setting up goals",skt:"speed and edges",chk:"winning the boards",def:"reading the play in his own end",
    rfx:"the quick save",gpo:"square to the shooter",
    one:"the shot off the pass",pnt:"the shot from the blue line",dfl:"the tip in front",hnd:"keeping the puck in traffic",vis:"the pass nobody else sees",
    off:"finding the open ice",fac:"winning the draw",agi:"turning on a dime",stm:"the long shift",str:"winning the puck along the wall",hit:"finishing his checks",
    blk:"getting in front of the shot",stk:"taking the puck off a stick",dsc:"staying out of the box",glv:"the catch high",rbc:"leaving nothing to put back",gph:"stopping it behind the net",
    blo:"the save on his stick side",lat:"post to post",bfy:"taking away the bottom of the net",scr:"finding the puck through bodies",brk:"one on one with a shooter",
    sho:"the shootout",gag:"getting there in time",ang:"cutting down the shooter's angle",ant:"reading the pass before it's made",pst:"sealing the post on a wraparound",
    rcv:"back across for the second save",cmp:"the next save after a bad goal",con:"a good night most nights",com:"directing his defence",gst:"playing night after night"},
  band:{sht:"t",pas:"t",skt:"p",chk:"p",def:"m",rfx:"p",gpo:"m",one:"t",pnt:"t",dfl:"t",hnd:"t",vis:"m",off:"m",fac:"t",agi:"p",stm:"p",str:"p",hit:"p",blk:"m",stk:"t",dsc:"m",glv:"t",rbc:"t",gph:"t",
    blo:"t",lat:"p",bfy:"t",scr:"m",brk:"t",sho:"t",gag:"p",ang:"m",ant:"m",pst:"t",rcv:"p",cmp:"m",con:"m",com:"m",gst:"p"},
  group:p=>p==="G"?"G":/^D/.test(p)?"D":"F",
  w8:{F:{sht:.3,pas:.25,skt:.25,chk:.1,def:.1}, D:{def:.32,chk:.2,skt:.2,pas:.18,sht:.1}, G:{rfx:.55,gpo:.45}},
  lean:{},
  role:{one:"One-timer threat",pnt:"Point shooter",dfl:"Net-front presence",hnd:"Dangler",vis:"Set-up man",off:"Goal hanger",fac:"Faceoff man",agi:"Shifty",stm:"Workhorse",
    str:"Grinder",hit:"Enforcer",blk:"Shot blocker",stk:"Pickpocket",dsc:"Clean player",glv:"Quick glove",rbc:"Calm in the crease",gph:"Puck-moving goalie",sht:"Sniper",pas:"Playmaker",skt:"Speedster",chk:"Power forward",def:"Two-way forward",rfx:"Athletic goalie",gpo:"Positional goalie",
    blo:"Big blocker",lat:"Post-to-post",bfy:"Butterfly goalie",scr:"Sees through traffic",brk:"Breakaway stopper",sho:"Shootout specialist",gag:"Acrobat",ang:"Angle player",
    ant:"Reads the play",pst:"Seals the post",rcv:"Scrambler",cmp:"Unflappable",con:"Mr. Steady",com:"Talker",gst:"Workhorse"},
  roleBy:{D:{sht:"Offensive defenceman",pas:"Puck mover",chk:"Shutdown defenceman",def:"Shutdown defenceman",skt:"Puck mover"}},
  plays:()=>ENGINE_V>=12,   // round 89: the attributes play (engine 12)
  w43:{   // engine 43 (round 132): about 24, each tied to an action; a rating is their weighted sum (Discipline weighs nothing: it decides who sits)
    F:{sht:.14,one:.05,pnt:.02,dfl:.04,pas:.11,hnd:.08,vis:.07,off:.07,fac:.04,skt:.1,agi:.05,stm:.04,str:.03,chk:.03,hit:.02,def:.05,blk:.02,stk:.04,dsc:0},
    D:{sht:.04,one:.02,pnt:.05,dfl:.01,pas:.08,hnd:.05,vis:.04,off:.03,fac:.01,skt:.1,agi:.04,stm:.05,str:.06,chk:.1,hit:.05,def:.14,blk:.08,stk:.05,dsc:0},
    G:{rfx:.3,gpo:.25,glv:.2,rbc:.15,gph:.1}},
  /* engine 44 (round 136; Ian, Dec 3: about 20 for every position group): a goalie's 20, each in his Reflexes family (the
     quick save, at even strength) or his Positioning one (more on the penalty kill), each family weighing what it did on 43
     (0.5 and 0.5), so the team terms and the league's save percentage hold; skaters as on 43 */
  w44:{G:{rfx:.09,glv:.07,blo:.05,lat:.06,bfy:.06,scr:.06,gag:.05,brk:.04,sho:.02, gpo:.09,ang:.06,ant:.05,rbc:.07,pst:.04,gph:.03,rcv:.05,cmp:.05,con:.03,com:.02,gst:.01}},
  train44:{Goalies:{groups:["G"],keys:["rfx","glv","blo","lat","gpo","ang","rbc","cmp"]}},
  train43:{Forwards:{groups:["F"],keys:["sht","one","pas","vis","hnd","skt","fac","stk"]}, Defence:{groups:["D"],keys:["def","blk","chk","pnt","pas","skt","str","stm"]}, Goalies:{groups:["G"],keys:["rfx","glv","gpo","rbc"]}},
  train8:{Forwards:{groups:["F"],keys:["sht","pas","skt","chk","def"]}, Defence:{groups:["D"],keys:["def","chk","skt","pas","sht"]}, Goalies:{groups:["G"],keys:["rfx","gpo"]}}
};// engine 43 careers carry the 24 (w43), older ones their seven exactly
ATTRS.w44.F=ATTRS.w43.F; ATTRS.w44.D=ATTRS.w43.D; ATTRS.train44=Object.assign({},ATTRS.train43,ATTRS.train44);
Object.defineProperty(ATTRS,"w",{get(){ return typeof hkV44==="function"&&hkV44()?ATTRS.w44:typeof hkV43==="function"&&hkV43()?ATTRS.w43:ATTRS.w8 }});
Object.defineProperty(ATTRS,"train",{get(){ return typeof hkV44==="function"&&hkV44()?ATTRS.train44:typeof hkV43==="function"&&hkV43()?ATTRS.train43:ATTRS.train8 }});
/* engine 44: a goalie's 20 drawn by family (core attrGen, ATTRS.famBy): each member shares part of his family's lean, so a
   family leans about as far as on 43's two or three (drawn alone, nine or eleven members weighed to a third of it) */
const HK44_FAM={rfx:"r",glv:"r",blo:"r",lat:"r",bfy:"r",scr:"r",gag:"r",brk:"r",sho:"r",gpo:"p",ang:"p",ant:"p",rbc:"p",pst:"p",gph:"p",rcv:"p",cmp:"p",con:"p",com:"p",gst:"p"};
Object.defineProperty(ATTRS,"famBy",{get(){ return typeof hkV44==="function"&&hkV44()?{G:{m:HK44_FAM,r:+((typeof process!=="undefined"&&process.env&&process.env.HK44_FR)||0.4)}}:null }});
/* round 132 (engine 43): real men's shapes from their own seasons (REAL_DATA's: games, goals, assists, points, shots;
   goalies' saves, goals against, shutouts). Over his last three seasons (the latest heaviest), each against the league's
   real men at his spot, shrunk by games (full at 160), held to 2.5 either way, at 0.6 of their size: shooting
   percentage (Shooting), shots a game (Offensive awareness, part One-timer), assists a game (Passing, Vision); a
   goalie's save percentage (Reflexes, Glove) and shutouts a start (Positioning). The rest drawn; the whole centred so
   his rating holds. Older engines: nothing. */
function REAL_SHAPES(u){ if(!hkV43()||typeof attrGrp!=="function")return; const men=[];
  Object.keys(u.roster).forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.rid||!Array.isArray(p.hist)||!p.hist.length)return;
    const H=p.hist.slice().sort((a,b)=>b.y-a.y).slice(0,3), W=[1,0.6,0.3], A={}; H.forEach((h,k)=>{ const s=h.s||{}; for(const q in s)A[q]=(A[q]||0)+W[k]*(s[q]||0) });
    const g=A.g||0; if(g<10)return; const G=attrGrp(p)==="G", wy=H.reduce((t,h,k)=>t+W[k],0);
    men.push({p:p,spot:i%POS.length,g:g,v:G?Object.assign({svp:(A.sv+A.ga)>50?A.sv/(A.sv+A.ga):null,so:A.so/g},hkV44()?{gp:g/wy}:{}):{shp:(A.sog||0)>=30?(A.goals||0)/A.sog:null,sog:(A.sog||0)/g,ast:(A.ast||0)/g}}) }));
  const Z={}; POS.forEach((Q,s)=>{ const L=men.filter(m=>m.spot===s); Z[s]={}; Object.keys((L[0]||{v:{}}).v).forEach(k=>{ const a=L.map(m=>m.v[k]).filter(x=>x!=null&&isFinite(x));
      const mu=a.reduce((t,x)=>t+x,0)/Math.max(1,a.length), sd=Math.sqrt(a.reduce((t,x)=>t+(x-mu)*(x-mu),0)/Math.max(1,a.length))||1; Z[s][k]=x=>x==null||!isFinite(x)?null:(x-mu)/sd }) });
  const sdA=attrScale().s*ATTR_SPREAD, KS=+((typeof process!=="undefined"&&process.env&&process.env.REAL_SHAPE_K)||0.6);
  men.forEach(m=>{ const z=k=>Z[m.spot][k]?Z[m.spot][k](m.v[k]):null, G=attrGrp(m.p)==="G";
    // engine 44 (round 136): a goalie's 20 from the same seasons: save percentage through the quick save's family (the
    // family about as far as on 43), shutouts a start through Positioning's, games a season (the starter's load) Stamina and
    // Consistency; the rest drawn
    const zk=(k,f)=>z(k)!=null?f*z(k):null;
    const sh=G&&hkV44()?{rfx:zk("svp",1),glv:zk("svp",1),lat:zk("svp",0.9),bfy:zk("svp",0.9),blo:zk("svp",0.8),scr:zk("svp",0.8),gag:zk("svp",0.7),brk:zk("svp",0.6),sho:zk("svp",0.5),
      cmp:zk("svp",0.5),rcv:zk("svp",0.5),gpo:zk("so",1),ang:zk("so",0.8),pst:zk("so",0.5),ant:zk("so",0.5),con:zk("gp",0.7),gst:zk("gp",1)}
      :G?{rfx:z("svp"),glv:z("svp")!=null?0.7*z("svp"):null,gpo:z("so")}:{sht:z("shp"),off:z("sog"),one:z("sog")!=null?0.5*z("sog"):null,pas:z("ast"),vis:z("ast")!=null?0.7*z("ast"):null};
    const p=m.p, g=attrGrp(p), K=attrKeys(g), Wt=ATTRS.w[g], R=attrRng(u,p,g), kk=Math.min(1,m.g/160);
    let d=K.map(k=>{ const x=R.gauss(0,sdA), v=sh[k]; return v!=null&&isFinite(v)?Math.max(-2.5,Math.min(2.5,v*kk))*sdA*KS:x });
    const mean=K.reduce((t,k,j)=>t+(Wt[k]||0)*d[j],0); d=d.map(x=>x-mean);
    p.at=attrFix(K.map((k,j)=>Math.max(1,Math.round(p.r+d[j]))),Wt,K,p.r); p.ar=p.r }) }

