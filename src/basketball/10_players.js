/* ============ players: basketball ============ */
/* Ten players per program: five starters and a backup at each spot. Team
   strength comes from them, starters and bench together (the bench plays a
   fifth of the minutes), so injuries, graduation, recruiting and depth all
   move it through actual people. */

const PNAMES_F=["Marcus","Jalen","Trevor","DeAndre","Caleb","Xavier","Bryce","Amari","Cooper",
"Isaiah","Rashaun","Tanner","Malik","Grayson","Devonte","Hunter","Elijah","Josiah","Keenan","Dontae",
"Landon","Zaire","Kyler","Omari","Tre","Nico","Quinn","Deshaun","Cade","Tyrese","Micah","Damari",
"Kobe","Silas","Emory","Kade","Anwar","Diego","Kamari","Jamir","Ezra","Khalil","Nnamdi","Makai",
"Jaylen","Tariq","Darius","Moussa","Luka","Bogdan","Ousmane","Kel'el","Terrence","Armando","Otis"];
const PNAMES_L=["Whitfield","Okonkwo","Barrera","Sanders","Colquitt","Adeyemi","Reyes","Traylor",
"Mbeki","Vandenberg","Hollis","Guillory","Achebe","Kirkpatrick","Solano","Nwosu","Bettencourt",
"Ratliff","Delacroix","Ivory","Sinclair","Ogunleye","Castillo","Thibodeaux","Marchetti","Ude",
"Espinoza","Vann","Duckworth","Asante","Rios","Pettigrew","Oyelaran","Steadman","Cifuentes","Igwe",
"Balogun","Tremblay","Norwood","Mensah","Quintero","Ashworth","Diallo","Buchanan","Lefevre","Odom",
"Kponeh","Vasquez","Randle","Diabate","Petrovic","Kuminga","Sissoko","Harlan","Ellsworth"];

/* position, share of team strength, backup dropoff, share of injuries */
/* round 172 (engine 63): fam and side feed the out-of-position cost (core/19_slots.js). `side` is the set of spots
   a man could credibly cover, NOT a half of the field: same spot free, same family cheap, same group dear, further
   dearest. */
const POS=[
  {p:"PG", w:0.22, drop:12, hz:0.20, fam:"pg",   side:"per"},
  {p:"SG", w:0.20, drop:11, hz:0.20, fam:"wing", side:"per"},
  {p:"SF", w:0.20, drop:11, hz:0.20, fam:"wing", side:"per"},
  {p:"PF", w:0.19, drop:11, hz:0.20, fam:"big",  side:"post"},
  {p:"C",  w:0.19, drop:12, hz:0.20, fam:"big",  side:"post"},
];
const BENCH=0.20;                        // the bench's share of the minutes
function pickInjuredPos(rng){
  let x=rng.r(), acc=0;
  for(let i=0;i<POS.length;i++){acc+=POS[i].hz; if(x<acc)return i}
  return POS.length-1;
}
/* rating <-> Elo, as in football: teamRating 45 -> 1150, 82 -> 2050 */
const R_SLOPE=24.3, R_INT=56;
const ratingToElo=r=>R_INT+R_SLOPE*r;
const eloToRating=e=>(e-R_INT)/R_SLOPE;
function playerName(rng){ const f=rng.pick(PNAMES_F), l=rng.pick(PNAMES_L); return natOn()?natName(f,l,PNAMES_L):f+" "+wideLast(f,l,PNAMES_L) }   // round 116: on engine 29 his country's name (core 21_nat), from the same two draws   // the same two draws; the surname read through a wider list (core 21_names)
/* ten players: 0-4 start, 5-9 back up the same spot */
const BK=i=>i+POS.length;
function teamRating(roster){
  if(bbDeep(roster))return teamRating29(roster);   // round 116 (engine 29): all three at each spot by their minutes (11_deep)
  let s=0;
  POS.forEach((P,i)=>{const st=roster[i], bk=roster[BK(i)]||st;   /* round 172: effective ratings (19_slots) */
    s+=P.w*((1-BENCH)*oopR(st,i)+BENCH*oopR(bk,i))});
  return s;
}
function rosterElo(roster){return ratingToElo(teamRating(roster))}
/* Elo cost of losing a starter: his minutes go to the backup, and the
   backup's to whoever is next (a walk-on's worth of drop) */
function injuryCost(roster,idx){
  if(bbDeep(roster)){ const s=idx%POS.length, d=bbUnitR(roster,s)-bbUnitR(roster,s,new Set([idx]));   // engine 29: the next man in
    return -POS[s].w*(idx>=2*POS.length?Math.max(0,d):Math.max(1,d))*R_SLOPE }   // the end of the bench hurt: the backup takes his minutes (no floor)
  const P=POS[idx];
  if(!roster||!roster[BK(idx)])return -P.w*P.drop*R_SLOPE;
  const gap=Math.max(3,roster[idx].r-roster[BK(idx)].r);
  // pro basketball's fifteen (the front office, Nov 2026): the third man takes the backup's minutes, so a deep bench
  // softens an injury and a thin one deepens it; ten deep (college, older careers) a walk-on's worth, as before
  const th=roster[BK(BK(idx))], d2=th?Math.max(1,Math.min(14,roster[BK(idx)].r-th.r)):6;
  return -P.w*((1-BENCH)*gap+BENCH*d2)*R_SLOPE;
}

/* ============ box scores ============ */
/* engine 26 (stats): and the rest of a box score's line: minutes, field goals made and tried, threes tried, free throws,
   turnovers, fouls and plus-minus (a season begun before keeps the six: blankStats) */
const BB_K6=["pts","reb","ast","stl","blk","tpm"], BB_K26=BB_K6.concat(["min","fgm","fga","tpa","ftm","fta","to","pf","pm"]);
const STAT_KEYS={PG:BB_K26,SG:BB_K26,SF:BB_K26,PF:BB_K26,C:BB_K26};
function blankStats(pos){const o={g:0}; (typeof ENGINE_V!=="undefined"&&ENGINE_V<26?BB_K6:STAT_KEYS[pos]||[]).forEach(k=>o[k]=0); return o}
/* how a position's production splits: share of the starters' points,
   rebounds, assists, steals, blocks, and threes */
const ROLE={PG:{pts:0.22,reb:0.12,ast:0.40,stl:0.30,blk:0.05,tpm:0.28},
            SG:{pts:0.25,reb:0.14,ast:0.20,stl:0.25,blk:0.07,tpm:0.34},
            SF:{pts:0.22,reb:0.19,ast:0.16,stl:0.20,blk:0.13,tpm:0.24},
            PF:{pts:0.17,reb:0.25,ast:0.13,stl:0.14,blk:0.30,tpm:0.10},
            C: {pts:0.14,reb:0.30,ast:0.11,stl:0.11,blk:0.45,tpm:0.04}};
/* engine 26 (stats): the scoring shares flatter by position (a center leads the league in scoring as often as a guard
   does: Embiid, Jokic, Antetokounmpo), and a star's share leans more on his rating (BB_SLOPE26 a 20-point spread, was 0.35) */
const ROLE26={PG:{pts:0.21,reb:0.12,ast:0.40,stl:0.30,blk:0.05,tpm:0.30},
              SG:{pts:0.22,reb:0.14,ast:0.20,stl:0.25,blk:0.07,tpm:0.32},
              SF:{pts:0.21,reb:0.19,ast:0.16,stl:0.20,blk:0.13,tpm:0.24},
              PF:{pts:0.19,reb:0.25,ast:0.13,stl:0.14,blk:0.30,tpm:0.10},
              C: {pts:0.17,reb:0.30,ast:0.11,stl:0.11,blk:0.45,tpm:0.04}};
const BB_SLOPE26=0.6;
/* one game's line for one starter, consistent with his rating and the score */
function gameStats(rng,pl,posIdx,forPts,oppPts,won){
  const P=POS[posIdx].p, R=ROLE[P], q=(pl.r-60)/20;          // about -1 .. +1.5
  const star=Math.max(0.55,1+q*0.35+rng.gauss(0,0.22));
  const team={pts:forPts*(1-BENCH), reb:rng.gauss(36,4)*(1-BENCH), ast:forPts*0.19*(1-BENCH),
              stl:rng.gauss(6.5,1.8)*(1-BENCH), blk:rng.gauss(3.6,1.4)*(1-BENCH), tpm:forPts*0.105*(1-BENCH)};
  const s={};
  Object.keys(R).forEach(k=>{s[k]=Math.max(0,Math.round(team[k]*R[k]*star+rng.gauss(0,k==="pts"?2.5:0.8)))});
  if(s.tpm*3>s.pts)s.tpm=Math.floor(s.pts/3);
  return s;
}
/* round 74 (engV 4): a team's lines from the game's own record. Its made twos, threes and free throws (the engine counts
   them) go one by one to the players on the floor, by position and rating, with the bench's share to the bench; the man
   the play-by-play named for a three or an and-one has it. So the points come to the score, less the bench's. Rebounds
   are the misses the game had (their misses less their offensive boards, and ours), assists about three made shots in
   five, steals about half their turnovers, blocks about one of their missed twos in six; nine misses in ten end in a player's rebound, shared the same way. */
const BB_AST=0.60, BB_STL=0.52, BB_BLK=0.18, BB_REB=0.9, BB_STARP6C=+((typeof process!=="undefined"&&process.env&&process.env.BB_SPC)||2.8), BB_STARP4=1.6, BB_STARP5=+((typeof process!=="undefined"&&process.env&&process.env.BB_SP)||2.2);   // round 75 (engine 5): 2.2, college's scoring leader ran 22 (the real one ~25); pro 30 to 32   // a star's share of the scoring grows faster than his rating (1.6)
function teamLines(rng,c){
  const recs=c.drives.filter(d=>d.ln), last=recs[recs.length-1], o=c.side==="home"?"away":"home";
  if(!last)return statLinesOld(rng,c);
  const M=last.ln[c.side], O=last.ln[o], tm=c.tm;
  const sl=c.act.map(x=>({x:x,R:ROLE[x.P],star:Math.max(0.55,1+(x.pl.r-60)/20*0.35+rng.gauss(0,0.22))}));
  const at={}; c.R.forEach((p,i)=>{ if(p&&p.n&&!at[p.n])at[p.n]={pl:p,i:i} });
  const line=()=>({pts:0,reb:0,ast:0,stl:0,blk:0,tpm:0,f2:0,ft:0}), L=sl.map(line), extra={};
  // the play-by-play's men: a three, a bucket inside and its free throw
  const named=(nm,k)=>{ if(!nm)return; const j=sl.findIndex(s=>s.x.pl.n===nm); const t=j>=0?L[j]:(at[nm]?(extra[nm]=extra[nm]||line()):null); if(t)t[k]++ };
  let t3=M.tpm||0, t2=M.fgm2||0, t1=M.ftm||0;
  // round 101: a stretch played back in the full match names every man it showed scoring (d.pn, roster slots): he has it
  const sd=c.side==="home"?0:1;
  // engine 43: the possessions name every man (bbName43); the screen shows the same men, so nothing is credited first
  const all43=typeof bbV43==="function"&&bbV43()&&c.drives.some(d=>typeof d.seg==="number")&&c.drives.filter(d=>typeof d.seg==="number").every(d=>Array.isArray(d.nm));
  if(!all43)c.drives.forEach(d=>{ if(!Array.isArray(d.pn))return; d.pn.forEach(q=>{ if(q[0]!==sd)return; const p=c.R[q[2]]; if(!p)return;
    if(q[1]===3&&t3>0){ named(p.n,"tpm"); t3-- } else if(q[1]===2&&t2>0){ named(p.n,"f2"); t2-- } else if(q[1]===1&&t1>0){ named(p.n,"ft"); t1-- } }) });
  if(!all43)c.drives.forEach(d=>!Array.isArray(d.pn)&&(d.ev||[]).forEach(e=>{ if(e.side!==c.side)return; const u=e.u||0, bn=!!(d.bn&&d.bn[c.side]);
    const off=typeof bbOff==="function"?bbOff(d,c.side,tm):null;   // review round: not the star while he sits
    if(e.k==="three"&&t3>0&&typeof bbPlayer==="function"){ named(bbPlayer(tm,typeof bbSlot==="function"?bbSlot(tm,"three",u):[1,2,0,1,2][u%5],u,bn,off),"tpm"); t3-- }
    if(e.k==="inside"&&t2>0&&typeof bbPlayer==="function"){ const nm=bbPlayer(tm,typeof bbSlot==="function"?bbSlot(tm,"inside",u):[4,3,4,2][u%4],u,bn,off); named(nm,"f2"); t2--; if(t1>0){ named(nm,"ft"); t1-- } } }));
  if(ENGINE_V>=26)return bbLines26(rng,c,M,O,L,sl,extra,at,line,t3,t2,t1);
  const bD={};   // the bench's share of each count (review round: it went to no one, so a backup's season line had only the points the play-by-play named him for)
  const share=(k,n)=>{ const sc=k==='tpm'||k==='pts2'||k==='pts1'; const w=sl.map(s=>(1-BENCH)*s.R[k]*(sc?Math.pow(s.star,ENGINE_V>=6&&LEAGUE.id==="ncaab"?BB_STARP6C:ENGINE_V>=5?BB_STARP5:BB_STARP4):s.star)*bbLean(s.x.pl,k)).concat([BENCH]); const d=splitDraw(rng,Math.max(0,n),w); sl.forEach((s,j)=>{ L[j][k==="pts2"?"f2":k==="pts1"?"ft":k]+=d[j] }); bD[k]=d[sl.length] };
  ROLE_FT(sl); share("tpm",t3); share("pts2",t2); share("pts1",t1);
  const oMiss=(O.fga2-O.fgm2)+(O.tpa-O.tpm), reb=Math.round(BB_REB*((M.oreb||0)+Math.max(0,oMiss-(O.oreb||0))));
  share("reb",reb); share("ast",Math.round(BB_AST*(M.fgm2+M.tpm))); share("stl",Math.round(BB_STL*(O.to||0))); share("blk",Math.round(BB_BLK*(O.fga2-O.fgm2)));
  if(ENGINE_V>=25)benchLines(rng,c,bD,at,extra,line);   /* merge fix: an older season replays as played */
  const fin=l=>({pts:2*l.f2+3*l.tpm+l.ft,reb:l.reb,ast:l.ast,stl:l.stl,blk:l.blk,tpm:l.tpm});
  const out=sl.map((s,j)=>({pl:s.x.pl,pos:s.x.P,line:fin(L[j])}));
  Object.keys(extra).forEach(nm=>{ const x=at[nm]; out.push({pl:x.pl,pos:POS[x.i%POS.length].p,line:fin(extra[nm])}) });
  return out;
}
/* review round (playtest: a college center averaged 3.8 points and 0.0 rebounds over 30 games; a pro backup center the
   same): the bench's share of every count goes to the backups who played, by position and the same leans as the
   starters (a backup center takes the boards and blocks, a backup point guard the assists). A backup plays behind a
   healthy starter (a hurt starter's backup is on the floor, in the starters' lines); a hurt backup doesn't play. Every
   backup who played has a line, so his games are the games he played, not the ones he scored in. Lines only: these
   draws come after every other on the game's own line generator, so no result moves. */
function benchLines(rng,c,bD,at,extra,line){
  const onF=new Set(c.act.map(x=>x.pl)), hurt=new Set(c.sea&&c.sea.talent?c.sea.talent.active(c.tm).map(x=>x.idx):[]);
  const B=[]; POS.forEach((P,i)=>{ const p=c.R[BK(i)]; if(p&&p.n&&!hurt.has(BK(i))&&!onF.has(p)&&c.R[i]&&onF.has(c.R[i]))B.push({pl:p,R:ROLE[P.p]}) });
  if(!B.length)return;
  ["tpm","pts2","pts1","reb","ast","stl","blk"].forEach(k=>{ const n=bD[k]||0; if(!n)return; const rk=k==="pts2"||k==="pts1"?"pts":k;
    const d=splitDraw(rng,n,B.map(b=>b.R[rk]*bbLean(b.pl,k))); B.forEach((b,j)=>{ if(!d[j])return; const t=extra[b.pl.n]=extra[b.pl.n]||line(); t[k==="pts2"?"f2":k==="pts1"?"ft":k]+=d[j] }) });
  B.forEach(b=>{ if(at[b.pl.n])extra[b.pl.n]=extra[b.pl.n]||line() });
}
/* round 88 (engine 11): who takes the shares leans with his attributes: the shooters the threes, the finishers the
   buckets inside and the free throws, the rebounders the boards, the playmakers the assists, the perimeter stoppers the
   steals, the rim protectors the blocks. A lean of one league spread is BB_ATK more of the share (e^0.35, 1.4x). The
   team's totals are the engine's, so nothing here moves a result. */
const BB_ATK=0.35, BB_LEANK={tpm:"sht",pts2:"fin",pts1:"fin",reb:"reb",ast:"ply",stl:"pd",blk:"id"};
// engine 43: each action leans on its own attributes (a mix, by these weights)
const BB_LEANK43={tpm:{sht:1},pts2:{fin:0.5,mid:0.25,pst:0.25},pts1:{drw:1},ftm:{ft:1},reb:{reb:1},orb:{orb:1},ast:{ply:1},stl:{stl:1},blk:{blk:0.7,vrt:0.3},to:{hdl:0.6,dec:0.4},pf:{fou:1}};
function bbLean(p,k){ if(ENGINE_V<11||typeof attrOf!=="function"||!p)return 1;
  if(bbV43()){ const M=BB_LEANK43[k], A=M&&attrOf(p); if(!A)return 1; let d=0, w=0; for(const q in M){ if(A[q]!=null){ d+=M[q]*(A[q]-p.r); w+=M[q] } } if(!w)return 1;
    const x=Math.exp(BB_ATK*(d/w)/(attrScale().s*ATTR_SPREAD)); return Math.max(1/BB_LEANMAX,Math.min(BB_LEANMAX,x)) }
  const a=BB_LEANK[k], A=a&&attrOf(p); if(!A||A[a]==null)return 1;
  const x=Math.exp(BB_ATK*(A[a]-p.r)/(attrScale().s*ATTR_SPREAD));
  return ENGINE_V>=26?Math.max(1/BB_LEANMAX,Math.min(BB_LEANMAX,x)):x }   // engine 26: held to 1.4x either way (a 64-rated wing with Finishing 78 scored 45.9 a game)
/* engine 26: how well he shoots, from the same attribute (a tenth of the lean: a shooter makes more of his threes) */
function bbEff(p,k){ const l=bbLean(p,k); return Math.pow(l,0.3) }

/* ============ engine 26 (stats): a box score like the league's ============
   Every man who played has a line: minutes from the stretches (the starters about three quarters of each, the bench
   the rest; a decided game's last stretches to the bench and, fifteen deep, the end of the bench; a star sitting in
   foul trouble gives his minutes to his backup), and each count shared by minutes, position, rating and attributes,
   with no one taking more than BB_USE of a team's made shots of a kind. Misses go to the men who shot, by how well they
   shoot; turnovers to the ball handlers, fouls to the bigs (the star's own fouls as the game counted them), plus-minus
   from the score in the stretches he played. The team's totals are the engine's: nothing here moves a result. */
const _bbE=k=>typeof process!=="undefined"&&process.env&&process.env[k]?+process.env[k]:null;
const BB_LEANMAX=1.4, BB_USE=_bbE("BB_USE")||0.33, BB_START26=_bbE("BB_START")||0.67, BB_STAR26={nba:2.9,ncaab:2.3}, BB_EXP26={nba:0.8,ncaab:0.8};
/* a starter's share of his spot's minutes. Engine 60.99998 (2 January 2027): the better he is than the men he starts with, the more he plays: the busiest man in the pros had 33 minutes a game and in college 29, against 38 and 36 to 40, because every starter had
   about two thirds. [the middle starter, for each point better, the least, the most] */
const BB_FS61={nba:[0.68,0.026,0.54,0.9],ncaab:[0.79,0.018,0.62,0.97]};
/* the same engine: who plays more takes a little less of each minute's shots (with the longer minutes alone 22 men scored 25 a game in a career's first season; about 9 to 14 do) */
const BB_TIRE61=_bbE("BB_TIRE")||0.7;
const bbTire=(p,avg)=>ENGINE_V>=60.99998&&LEAGUE.id==="nba"?Math.pow(BB_FS61.nba[0]/bbFs(p,avg),BB_TIRE61):1;
const bbFs=(p,avg)=>{ const Q=typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.99998?BB_FS61[LEAGUE.id]:null; return Q?Math.max(Q[2],Math.min(Q[3],Q[0]+Q[1]*(p.r-avg))):Math.max(0.6,Math.min(0.82,BB_START26+0.012*(p.r-avg))) };
/* follow-up: blocks are the most bunched count in the game (the league's leader blocks 3.0 to 3.8 a game, more than half
   his team's): a rim protector's lean counts BB_BLKX times and a centre's role BB_BLKC more, and the team blocks BB_BLK26
   of the other side's missed twos (the league about 5 a game) */
/* follow-up: and no one takes more than BB_USE3 of his team's threes (the league's leaders made 24 to 29 per cent of
   their side's in 2022-25: Edwards 320 of Minnesota's 1,230, Curry 357 of Golden State's 1,214) */
const BB_USE3=_bbE("BB_USE3")||0.26;
const BB_BLKX=_bbE("BB_BLKX")||4, BB_BLKC=_bbE("BB_BLKC")||1.5, BB_BLK26=_bbE("BB_BLK26")||0.21;
const BB_PFW={PG:0.8,SG:0.9,SF:1.0,PF:1.25,C:1.45}, BB_FT26={PG:1.06,SG:1.05,SF:1.0,PF:0.94,C:0.88};
/* a man's appetite for shots, his own and kept all season (some good players are scorers, some aren't): his name's
   hash, a spread of BB_SCOR in the log of his share */
const BB_SCOR=_bbE("BB_SCOR")||0.35;
function bbScorer(p){ const h=strHash("sc|"+p.n), u1=((h>>>0)%10007+0.5)/10007, u2=(((h>>>0)/10007|0)%10009+0.5)/10009;
  return BB_SCOR*Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2) }
function bbLines26(rng,c,M,O,L,sl,extra,at,line,t3,t2,t1){
  const side=c.side, R=c.R, onF=new Set(c.act.map(x=>x.pl)), hurt=new Set(c.sea&&c.sea.talent?c.sea.talent.active(c.tm).map(x=>x.idx):[]);
  const pro=LEAGUE.id!=="ncaab", G0=pro?48:40, segs=c.drives.filter(d=>typeof d.seg==="number");
  const ot=segs.reduce((m,d)=>Math.max(m,d.ot||0),0), Gm=G0+5*ot;
  // the men: the five on the floor, a bench man at each spot, and (fifteen deep) the end of the bench
  const P=c.act.map((x,j)=>({pl:x.pl,pos:x.P,i:x.i,j:j,R:ROLE26[x.P],t:0}));
  POS.forEach((Q,i)=>{ const pool=[BK(i),BK(BK(i))].filter(k=>R[k]&&R[k].n&&!hurt.has(k)&&!onF.has(R[k]));
    pool.forEach((k,n)=>P.push({pl:R[k],pos:Q.p,i:i,j:-1,R:ROLE26[Q.p],t:n+1})) });
  // the better starters play more (a team's best about 36 minutes, its fifth starter about 30)
  const avgR=c.act.reduce((t,x)=>t+x.pl.r,0)/Math.max(1,c.act.length);
  const star=c.act.reduce((b,x)=>!b||x.pl.r>b.pl.r?x:b,null), starN=star?star.pl.n:null;
  // minutes and plus-minus, stretch by stretch: each spot's minutes come to the stretch's length
  const sgn=side==="home"?1:-1; let prev=null;
  P.forEach(x=>{ x.min=0; x.pm=0 });
  const play=(len,bench,starOff,delta,deep)=>{ POS.forEach((Q,i)=>{ const at=P.filter(x=>x.i===i), s=at.find(x=>x.t===0), b=at.find(x=>x.t===1), e=at.find(x=>x.t===2);
      let fs=bench?0.2:(s?bbFs(s.pl,avgR):BB_START26), fb=1-fs, fe=0; if(bench&&e){ fe=fb*0.35; fb-=fe } else if(deep&&e){ fe=fb*0.35; fb-=fe }   // round 120: Go deep plays the end of the bench in every stretch it's on (testers: no minutes in close games)
      if(s&&starOff&&s.pl.n===starN){ fb+=fs; fs=0 }
      if(!b){ if(e){ fe+=fb; fb=0 } else { fs+=fb; fb=0 } } if(!e&&fe){ fb+=fe; fe=0 }
      [[s,fs],[b,fb],[e,fe]].forEach(([x,f])=>{ if(x){ x.min+=len*f; x.pm+=delta*f; if(curSeg!=null)(x.on=x.on||{})[curSeg]=f } }) }) };
  let curSeg=null; segs.forEach(d=>{ curSeg=d.seg; const len=d.seg<SEGS?G0/SEGS:5, bn=!!(d.bn&&d.bn[side]), so=!!(d.star&&d.star[side]&&(d.star[side][1]===false||d.star[side][2]));
    play(len,bn,so,sgn*((d.h||0)-(d.a||0)),!!(d.rot&&d.rot[side]==="deep")); prev=d }); curSeg=null;
  c.drives.forEach((d,k)=>{ if(d.seg!=="last")return; const before=c.drives.slice(0,k).reverse().find(x=>x.sh!==undefined); if(!before)return;
    const del=sgn*((d.sh-before.sh)-(d.sa-before.sa)); if(del)play(0,false,false,del) });
  const pw=BB_STAR26[LEAGUE.id]||2.4, starOf=pl=>Math.max(0.55,1+(pl.r-60)/20*BB_SLOPE26+rng.gauss(0,0.22));
  // a scorer's share grows with his rating by a constant factor a point (the best in the league take about a third of
  // their team's shots, a good team's second option a fifth)
  const ex=_bbE("BB_EXP")||BB_EXP26[LEAGUE.id]||1.9;
  P.forEach(x=>{ x.st=starOf(x.pl); x.sc=Math.exp(ex*(x.pl.r-60)/20+bbScorer(x.pl)+rng.gauss(0,0.3))*(x.t?1:bbTire(x.pl,avgR)); x.L=x.j>=0?L[x.j]:(extra[x.pl.n]=extra[x.pl.n]||line()) });
  const tot=P.reduce((t,x)=>t+x.min,0)||1;
  // a count shared by minutes, role, rating and lean; the scorers held to BB_USE of the kind each
  const share=(k,n,rk,sc)=>{ if(!(n>0))return; let w=P.map(x=>x.min/tot*x.R[rk]*(sc?x.sc:x.st)*Math.pow(bbLean(x.pl,rk),rk==="blk"?BB_BLKX:rk==="ast"?2:1)*(rk==="blk"&&x.pos==="C"?BB_BLKC:1));   // a rim protector's blocks and a point guard's assists lean twice
    const U=rk==="tpm"?BB_USE3:BB_USE;
    if(sc){ for(let it=0;it<4;it++){ const T=w.reduce((a,b)=>a+b,0); if(!(T>0))break; const over=w.map(v=>v>U*T); if(!over.some(Boolean))break;
        const fixed=w.reduce((t,v,j)=>t+(over[j]?0:v),0), cap=U*fixed/(1-U*over.filter(Boolean).length); if(!(cap>0))break; w=w.map((v,j)=>over[j]?cap:v) } }
    // the men the run of play already named for some keep them: the whole count is shared, then made up to theirs
    const fl=P.map(x=>x.L[k]||0), N=n+fl.reduce((a,b)=>a+b,0), d=splitDraw(rng,N,w);
    let need=d.reduce((t,v,j)=>t+Math.max(0,fl[j]-v),0); const out=d.map((v,j)=>Math.max(v,fl[j]));
    while(need>0){ const ex=out.map((v,j)=>Math.max(0,v-fl[j])), T=ex.reduce((a,b)=>a+b,0); if(!(T>0))break; let u=rng.r()*T, j=0; while(j<ex.length-1&&u>=ex[j]){ u-=ex[j]; j++ } out[j]--; need-- }
    P.forEach((x,j)=>{ x.L[k]=out[j] }) };
  ROLE_FT(P);
  // engine 43: every possession named (bbName43): each basket, miss, free throw, board, assist, steal, block and turnover
  // to a man on the floor that stretch, by the same weights the shares below use; what's left (the last shot) shared
  const N43=bbV43()&&segs.length&&segs.every(d=>Array.isArray(d.nm))?bbName43(rng,c,P,segs):null;
  // the last shot (no possession log): to the man the feed names taking it (75_screens: bbPlayer(team,0,7))
  if(N43)c.drives.forEach(d=>{ if(d.seg!=="last"||d.side!==c.side||!d.made||typeof bbPlayer!=="function")return; const nm=bbPlayer(c.tm,0,7), x=P.find(z=>z.pl.n===nm); if(x){ if(d.choice==="three")x.L.tpm++; else x.L.f2++ } });
  const left=(k,n)=>Math.max(0,n-(N43?P.reduce((t,x)=>t+(x.L[k]||0),0):0));
  share("tpm",N43?left("tpm",M.tpm||0):t3,"tpm",1); share("f2",N43?left("f2",M.fgm2||0):t2,"pts2",1); share("ft",N43?left("ft",M.ftm||0):t1,"pts1",1);   // (before 43: what the play-by-play didn't name, as before)
  const oMiss=(O.fga2-O.fgm2)+(O.tpa-O.tpm);
  // engine 44 (round 136, one ledger): the named boards, assists, steals and blocks are the count; none shared on top (the
  // shares made a side's count up to an expected number, so a man's box line ran one or two past what the live panel and
  // the court had shown him do)
  if(!(N43&&bbV44())){ share("reb",left("reb",Math.round(BB_REB*((M.oreb||0)+Math.max(0,oMiss-(O.oreb||0))))),"reb"); share("ast",left("ast",Math.round(BB_AST*(M.fgm2+M.tpm))),"ast");
  share("stl",left("stl",Math.round(BB_STL*(O.to||0))),"stl"); share("blk",left("blk",Math.round(BB_BLK26*(O.fga2-O.fgm2))),"blk"); }
  // the misses: to the men who shot, by how well they shoot (a man with no make still takes a shot or two)
  const miss=(mk,n,pT,ek,f)=>{ if(N43){ const had=P.reduce((t,x)=>t+(x["m"+mk]||0),0); n=Math.max(0,n-had) } if(!(n>0))return; const w=P.map(x=>{ const p=Math.max(0.05,Math.min(0.97,pT*bbEff(x.pl,ek)*(f?f(x):1)));
      return (x.L[mk]+0.25*x.min/tot*5*(mk==="tpm"?x.R.tpm/0.25:1))*(1-p)/p });
    const d=splitDraw(rng,n,w); P.forEach((x,j)=>{ x["m"+mk]=(N43?(x["m"+mk]||0):0)+d[j] }) };
  const pr=(m,a)=>a>0?m/a:0.5;
  miss("tpm",(M.tpa||0)-(M.tpm||0),pr(M.tpm,M.tpa),"tpm"); miss("f2",(M.fga2||0)-(M.fgm2||0),pr(M.fgm2,M.fga2),"pts2"); miss("ft",(M.fta||0)-(M.ftm||0),pr(M.ftm,M.fta),bbV43()?"ftm":"pts1",x=>BB_FT26[x.pos]||1);   // engine 43: his Free throws
  // turnovers to the ball handlers; fouls to the bigs, the star's own as counted
  const tw=P.map(x=>x.min/tot*(0.55*x.R.ast+0.45*x.R.pts)*x.st/Math.sqrt(bbLean(x.pl,"ast")));
  const td=splitDraw(rng,Math.max(0,(M.to||0)-(N43?P.reduce((t,x)=>t+(x.to||0),0):0)),tw); P.forEach((x,j)=>{ x.to=(N43?(x.to||0):0)+td[j] });
  const fl=c.drives.filter(d=>d.fouls).slice(-1)[0], F=fl?fl.fouls[side]||0:0, ss=segs.slice(-1)[0], sF=ss&&ss.star&&ss.star[side]?ss.star[side][0]||0:0;
  const sx=P.find(x=>x.pl.n===starN), fw=P.map(x=>x===sx?0:x.min/tot*(BB_PFW[x.pos]||1)/(bbV43()?bbLean(x.pl,"pf"):1)), fd=splitDraw(rng,Math.max(0,F-(sx?sF:0)),fw);
  const out=BB.foulOut||6; P.forEach((x,j)=>{ x.pf=x===sx?Math.min(out,sF):Math.min(out,fd[j]) });
  // engine 44 (round 136; Muse, college: a box with the team's fouls 17 and its men's 20 apart): a man's fouls past the
  // limit go to the men still under it, so the men's fouls are the team's
  if(bbV44()){ let ex=F-P.reduce((t,x)=>t+x.pf,0); while(ex>0){ const w=fw.map((v,j)=>P[j]!==sx&&P[j].pf<out?v:0), T=w.reduce((a,b)=>a+b,0); if(!(T>0))break; let u=rng.r()*T, j=0; while(j<w.length-1&&u>=w[j]){ u-=w[j]; j++ } if(!(w[j]>0))j=w.findIndex(v=>v>0); P[j].pf++; ex-- } }
  // whole minutes that come to the game's 240 (a man rounded on his own left a side at 237 or 243): the largest remainders
  // take the spare minutes
  P.forEach(x=>{ x.mi=Math.floor(x.min) }); let spare=Math.round(tot)-P.reduce((t,x)=>t+x.mi,0);
  P.map((x,j)=>j).sort((a,b)=>(P[b].min-P[b].mi)-(P[a].min-P[a].mi)||a-b).forEach(j=>{ if(spare>0){ P[j].mi++; spare-- } });
  const fin=x=>{ const l=x.L, fgm=l.f2+l.tpm; return {pts:2*l.f2+3*l.tpm+l.ft,reb:l.reb,ast:l.ast,stl:l.stl,blk:l.blk,tpm:l.tpm,
    min:x.mi,fgm:fgm,fga:fgm+(x.mf2||0)+(x.mtpm||0),tpa:l.tpm+(x.mtpm||0),ftm:l.ft,fta:l.ft+(x.mft||0),to:x.to||0,pf:x.pf||0,pm:Math.round(x.pm)} };
  const res=P.filter(x=>x.j>=0||x.mi>0||Object.keys(x.L).some(k=>x.L[k])).map(x=>({pl:x.pl,pos:x.pos,line:fin(x)}));
  // anyone the play-by-play named who isn't in the rotation above (a hurt man's line stays as it was named)
  const inP=new Set(P.map(x=>x.pl.n));
  Object.keys(extra).forEach(nm=>{ if(inP.has(nm)||!at[nm])return; const l=extra[nm], x=at[nm], fgm=l.f2+l.tpm;
    res.push({pl:x.pl,pos:POS[x.i%POS.length].p,line:{pts:2*l.f2+3*l.tpm+l.ft,reb:l.reb,ast:l.ast,stl:l.stl,blk:l.blk,tpm:l.tpm,min:0,fgm:fgm,fga:fgm,tpa:l.tpm,ftm:l.ft,fta:l.ft,to:0,pf:0,pm:0}}) });
  return res;
}
/* engine 43 (round 131): names on every possession. The engine keeps each stretch's possessions (d.pl: what each did,
   read off the team lines, no draws), so the box names each one to a man on the floor in that stretch, by the weights
   bbLines26 shares by (role, rating, his shot appetite, his lean; the scorers held to BB_USE of the kind, BB_USE3 of
   the threes), each man's weight times his share of that stretch's minutes. The team lines are the engine's; nothing
   here moves a result. The men are drawn on their own dice (this side's box rng), so a replay names the same men. */
function bbV43(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=43 }
function bbV44(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=44 }   // round 136: one ledger (the box is the named possessions; the men's fouls are the team's)
// a basket assisted (the passer can't be the scorer, so the point guards' share comes up short at the shares' 0.60: the
// assists leader 10.3 a game against the real 10.7-11.6); a rim protector's lean in blocks counts two and a half times, not four
// (named on each miss, the leader ran to 4.5 a game against the real 3.0-3.8)
const BB_AST43=_bbE("BB_AST43")||0.65, BB_BLKX43=_bbE("BB_BLKX43")||2.5;
// engine 44 (round 136): the named blocks are the count (no share on top, which made a side's blocks up to 0.21 of its
// misses whenever the names fell short), so a missed two is blocked a little more often: the leader 2.9 a game at 0.21, 3.3 on 43
const BB_BLK44=_bbE("BB_BLK44")||0.235;
// the men a side can name in a game and their weights (the box's own: role, rating, shot appetite, lean, on dice of the
// game's), as the context is made (gameCtx)
function bbNameMen(t,sea,seed){ const R=(sea&&sea.roster&&sea.roster[t])||[], hurt=new Set(sea&&sea.talent?sea.talent.active(t).map(x=>x.idx):[]);
  const act=POS.map((Q,i)=>({pl:hurt.has(i)?R[BK(i)]:R[i],i:i,P:Q.p})).filter(x=>x.pl&&x.pl.n), onF=new Set(act.map(x=>x.pl));
  const P=act.map(x=>({pl:x.pl,pos:x.P,i:x.i,t:0}));
  POS.forEach((Q,i)=>{ [BK(i),BK(BK(i))].filter(k=>R[k]&&R[k].n&&!hurt.has(k)&&!onF.has(R[k])).forEach((k,n)=>P.push({pl:R[k],pos:Q.p,i:i,t:n+1})) });
  const rg=new RNG(seed>>>0), ex=_bbE("BB_EXP")||BB_EXP26[LEAGUE.id]||1.9, avgR=act.reduce((a,x)=>a+x.pl.r,0)/Math.max(1,act.length);
  const star=act.reduce((b,x)=>!b||x.pl.r>b.pl.r?x:b,null);
  P.forEach(x=>{ x.j=R.indexOf(x.pl); x.R=ROLE26[x.pos]; if(x.R.pts2===undefined)x.R=Object.assign({},x.R,{pts2:x.R.pts,pts1:x.R.pts});
    x.st=Math.max(0.55,1+(x.pl.r-60)/20*BB_SLOPE26+rg.gauss(0,0.22)); x.sc=Math.exp(ex*(x.pl.r-60)/20+bbScorer(x.pl)+rg.gauss(0,0.3))*(x.t?1:bbTire(x.pl,avgR));
    // his leans and shooting (attrOf is the cost): kept with the man while his attributes and rating stand
    let C=BB_NLC.get(x.pl); if(!C||C.at!==x.pl.at||C.r!==x.pl.r||C.pos!==x.pos){ const nl={}; ["tpm","pts2","pts1","reb","orb","ast","stl","blk"].forEach(rk=>{ nl[rk]=Math.pow(bbLean(x.pl,rk),rk==="blk"?BB_BLKX43:rk==="ast"?2:1)*(rk==="blk"&&x.pos==="C"?BB_BLKC:1) });
      C={at:x.pl.at,r:x.pl.r,pos:x.pos,nl:nl,ef:{tpm:bbEff(x.pl,"tpm"),pts2:bbEff(x.pl,"pts2"),ftm:bbEff(x.pl,"ftm")},la:bbV43()?bbLean(x.pl,"to"):Math.sqrt(bbLean(x.pl,"ast"))}; BB_NLC.set(x.pl,C) }
    x.nl=C.nl; x.ef=C.ef; x.la=C.la });
  const M={P:P,avgR:avgR,starN:star?star.pl.n:null};
  // the scorers' caps over a usual night's minutes (each man's factor; the shares cap the same way over the game)
  const fr=bbOnFr(M,false,false,false), tot=fr.reduce((a,b)=>a+b,0)||1, lean=(x,rk)=>bbNmLean(x,rk);
  const cap=(w,U)=>{ for(let it=0;it<4;it++){ const T=w.reduce((a,b)=>a+b,0); if(!(T>0))break; const over=w.map(v=>v>U*T); if(!over.some(Boolean))break;
      const fixed=w.reduce((t,v,j)=>t+(over[j]?0:v),0), cp=U*fixed/(1-U*over.filter(Boolean).length); if(!(cp>0))break; w=w.map((v,j)=>over[j]?cp:v) } return w };
  const cf=(rk,U)=>{ const w=P.map((x,j)=>fr[j]/tot*x.R[rk]*x.sc*lean(x,rk)), c2=cap(w.slice(),U); return w.map((v,j)=>v>0?c2[j]/v:1) };
  M.f3=cf("tpm",BB_USE3); M.f2=cf("pts2",BB_USE); M.f1=cf("pts1",BB_USE); return M }
const BB_NLC=new WeakMap();
function bbNmLean(x,rk){ if(x.nl&&x.nl[rk]!=null)return x.nl[rk]; return Math.pow(bbLean(x.pl,rk),rk==="blk"?BB_BLKX43:rk==="ast"?2:1)*(rk==="blk"&&x.pos==="C"?BB_BLKC:1) }
// each man's share of a stretch's minutes at his spot (as the box's minutes: the better starters more, the bench's
// stretches, the star sitting with fouls, Go deep)
function bbOnFr(M,bench,starOff,deep){ const P=M.P, out=P.map(()=>0);
  POS.forEach((Q,i)=>{ const at=P.map((x,j)=>[x,j]).filter(z=>z[0].i===i), s=at.find(z=>z[0].t===0), b=at.find(z=>z[0].t===1), e=at.find(z=>z[0].t===2);
    let fs=bench?0.2:(s?bbFs(s[0].pl,M.avgR):BB_START26), fb=1-fs, fe=0; if((bench||deep)&&e){ fe=fb*0.35; fb-=fe }
    if(s&&starOff&&s[0].pl.n===M.starN){ fb+=fs; fs=0 }
    if(!b){ if(e){ fe+=fb; fb=0 } else { fs+=fb; fb=0 } } if(!e&&fe){ fb+=fe; fe=0 }
    [[s,fs],[b,fb],[e,fe]].forEach(([z,f])=>{ if(z)out[z[1]]=f }) }); return out }
// a stretch's possessions named (engine 43): d.nm, one string a possession, "<side h/a><kind><roster index>" tokens:
// 3 a three made, 2 a two made, F a free throw made, f missed, x a three missed, y a two missed, r a board, a an
// assist, s a steal, b a block, t a turnover. Its own dice (the game's seed, the stretch, the side), so a replay names
// the same men
/* engine 60 (27 December 2026): how well each man shoots, from his rating against his side's usual shooter and from his attributes (his Shooting for
   threes, his Free throws at the line). w is his share of what goes IN, so his share of the tries is that over his own rate: a better shooter needs fewer
   for the same points. a: his weight in the tries; p: his chance, and the side's own rate is kept exactly. Before it every man, a star or the last man on the
   bench, shot about the same: 78 to 80% at the line whatever his rating; now 69 to 85 */
const BB_SHW60=0.010, BB_FTW60=0.035;
function bbMan60(M,w,kind){ const K={pts2:[BB.two,"pts2",BB_SHW60],tpm:[BB.three,"tpm",BB_SHW60],pts1:[BB.ft,"ftm",BB_FTW60]}[kind], b=K[0], L0=Math.log(b/(1-b)), T=w.reduce((x,v)=>x+v,0)||1;
  const mean=w.reduce((x,v,j)=>x+v*M.P[j].pl.r,0)/T, rel=M.P.map(x=>Math.max(0.3,Math.min(0.96/b,1/(1+Math.exp(-L0-(x.pl.r-mean)*K[2]))/b*(x.ef?x.ef[K[1]]:bbEff(x.pl,K[1]))*(kind==="pts1"?BB_FT26[x.pos]||1:1))));
  const a=w.map((v,j)=>v/rel[j]), c=a.reduce((x,v)=>x+v,0)/T; return {a:a,p:rel.map(v=>Math.min(0.97,b*v*c))} }
/* two men on the star, late and close. p: how often, gap: more for each point he is better than the next man, max: at most, hot: more again if he took his side's last shot; lone, w, m: his weight in the shots with one man on him, and in the makes and the misses with two; a: in the assists */
const BBDB={p:0.18,gap:0.025,max:0.45,hot:0.15,lone:2.4,w:0.65,m:1.1,a:2.5};
function bbNameStretch(d,NM,seed){ if(!NM||!Array.isArray(d.pl))return; const rng=new RNG(strHash(seed+"|nm|"+d.seg)>>>0), SD=["home","away"], ch=["h","a"];
  const pick=(w,ex)=>{ let T=0; for(let k=0;k<w.length;k++)if(k!==ex)T+=w[k]; if(!(T>0))return -1; let u=rng.r()*T, j=0; for(;j<w.length-1;j++){ if(j===ex)continue; if(u<w[j])break; u-=w[j] } if(j===ex)j=j>0?j-1:j+1; return j };
  const W=SD.map((sd,si)=>{ const M=NM[sd]; if(!M)return null; const so=!!(d.star&&d.star[sd]&&(d.star[sd][1]===false||d.star[sd][2])), on=bbOnFr(M,!!(d.bn&&d.bn[sd]),so,!!(d.rot&&d.rot[sd]==="deep"));
    const w=(rk,sc,F)=>M.P.map((x,j)=>on[j]*x.R[rk==="orb"?"reb":rk]*(sc?x.sc:x.st)*bbNmLean(x,rk)*(F?F[j]:1));
    const L=d.ln&&d.ln[sd]||{}, pr=(m,a)=>a>0?m/a:0.5, mw=(v,p,ek,f)=>v.map((q,j)=>{ const z=Math.max(0.05,Math.min(0.97,p*(M.P[j].ef?M.P[j].ef[ek]:bbEff(M.P[j].pl,ek))*(f?f(M.P[j]):1))); return q*(1-z)/z });
    const w3=w("tpm",1,M.f3), w2=w("pts2",1,M.f2), w1=w("pts1",1,M.f1);
    const V=ENGINE_V>=60?{t:bbMan60(M,w3,"tpm"),d:bbMan60(M,w2,"pts2"),f:bbMan60(M,w1,"pts1")}:null;
    return {M:M,w3:w3,w2:w2,w1:w1,m3:V?V.t.a.map((v,j)=>v*(1-V.t.p[j])):mw(w3,pr(L.tpm,L.tpa),"tpm"),m2:V?V.d.a.map((v,j)=>v*(1-V.d.p[j])):mw(w2,pr(L.fgm2,L.fga2),"pts2"),
      /* a trip to the line, n tried and m made: whose is it; and of a basket and the foul, whose with that free throw */
      fp:V?V.f.p:null,ftw:V?(m,n,one)=>V.f.a.map((v,j)=>(one?w2[j]:v)*Math.pow(V.f.p[j],m)*Math.pow(1-V.f.p[j],n-m)):null,wr:w("reb"),wo:bbV43()?w("orb"):w("reb"),wa:w("ast"),ws:w("stl"),wb:w("blk"),
      wt:M.P.map((x,j)=>on[j]*(0.55*x.R.ast+0.45*x.R.pts)*x.st/(x.la||Math.sqrt(bbLean(x.pl,"ast"))))} });
  const LT=typeof bblOn==="function"&&bblOn()&&d.seg>=SEGS-1&&typeof d.sh==="number"?(()=>{ const p=q=>q[3]+3*q[5]+2*q[7]; let m=d.sh-d.sa; d.pl.forEach(q=>{ m-=q[0]?-p(q):p(q) }); return d.pl.map((q,i)=>{ const a=Math.abs(m); m+=q[0]?-p(q):p(q); return a<=5&&(d.seg>=SEGS||!!d.tp&&i>=d.tp.k) }) })():null;
  const hot9=[-1,-1]; d.nm=d.pl.map((q,qi)=>{ const o=q[0], df=1-o, D=W[df], tk=[]; let A=W[o]; if(!A)return ""; const [, to, fta, ftm, tpa, tpm, fga2, fgm2, ob]=q;
    /* 60.95: the shot was drawn up for one man (54_lastshot.js) */ const wh=d.wh&&d.wh.find(z=>z[0]===qi&&z[1]===o), lean=wh?(v=>{ const b=A.M.P.findIndex(x=>x.pl.n===wh[2]), T=v.reduce((x,y)=>x+y,0); return b<0?v:v.map((x,j)=>j===b?x+T*9:x) }):v=>v; if(wh)A=Object.assign({},A,{w2:lean(A.w2),w3:lean(A.w3),m2:lean(A.m2),m3:lean(A.m3)});
    /* 60.95: and with the game in the balance the best man out there wants it, so he has more of his side's shots in the last two minutes within five (55_stars.js). The other side knows it too (Ian, 30 December 2026): the further
       he stands above his team-mates, and if he took the last one, the likelier a second man comes (BBDB). Then fewer of the shots are his and fewer of his go in, and a man left open has them, often off his pass. What the trip is worth stays the engine's. d.db: his place on the list plus one, or 0; the picture draws the two men (72_highlights) */
    const st9=wh&&wh[3]||!wh&&LT&&LT[qi]?A.M.P.reduce((z,x,j)=>x.j<POS.length&&A.w2[j]>0&&(z<0||x.pl.r>A.M.P[z].pl.r)?j:z,-1):-1, S9=st9>=0?A.M.P[st9]:null;
    if(LT||d.wh)(d.db=d.db||[])[qi]=0;
    if(S9&&wh)d.db[qi]=S9.j+1;
    else if(S9){ const nx=A.M.P.reduce((z,x,j)=>j!==st9&&x.j<POS.length&&A.w2[j]>0?Math.max(z,x.pl.r):z,0), two=(strHash(seed+"|db|"+d.seg+"|"+qi)>>>0)%1000/1000<Math.min(BBDB.max,BBDB.p+BBDB.gap*(S9.pl.r-nx))+(hot9[o]===S9.j?BBDB.hot:0), up=(v,k)=>v.map((x,j)=>j===st9?x*k:x);
      if(two)d.db[qi]=S9.j+1; A=Object.assign({},A,{w2:up(A.w2,two?BBDB.w:BBDB.lone),w3:up(A.w3,two?BBDB.w:BBDB.lone),m2:up(A.m2,two?BBDB.m:BBDB.lone),m3:up(A.m3,two?BBDB.m:BBDB.lone)},two?{wa:up(A.wa,BBDB.a)}:null) }
    const put=(si,k,X,j)=>{ if(j>=0)tk.push(ch[si]+k+X.M.P[j].j); return j };
    const ast=j=>{ if(rng.r()<BB_AST43)put(o,"a",A,pick(A.wa,j)) };
    for(let i=0;i<tpm;i++)ast(put(o,"3",A,pick(A.w3)));
    let j2=-1; for(let i=0;i<fgm2;i++){ j2=put(o,"2",A,pick(A.ftw&&fta===1&&i===fgm2-1?A.ftw(ftm,1,1):A.w2)); ast(j2) }
    if(fta){ const V9=A.ftw?A.ftw(ftm,fta):A.w1, late9=q[9]&&typeof rlV==="function"&&rlV()&&A.fp; /* fouled on purpose: the side that fouls goes for the men who miss */ const j=(fgm2&&fta===1&&j2>=0)?j2:pick(late9?V9.map((v,k)=>v*Math.exp(-5*(A.fp[k]-0.75))):V9);
      for(let i=0;i<ftm;i++)put(o,"F",A,j); for(let i=0;i<fta-ftm;i++)put(o,"f",A,j) }   // (an and-one's free throw is the scorer's)
    /* engine 60.5: the man who gets his own side's board is most often the man who goes back up with it (Ian, 27 December 2026: "Do we have players tipping the offensive rebound into the net"; 600 NBA games of 2024-25: three in four of the twos that follow one are his own, 9.6 a game). Whose shot it is stays as it was; the board goes to him as often as it can without anybody getting more boards than he had coming (pick2) */
    const pick2=(X,s,q)=>{ let P=0, Q=0; X.forEach(v=>P+=v); q.forEach(v=>Q+=v); if(!(P>0)||!(Q>0)||s<0)return pick(X); const p=j=>X[j]/P, z=j=>q[j]/Q; if(rng.r()<Math.min(1,p(s)/Math.max(1e-9,z(s))))return s; const R=X.map((v,j)=>Math.max(0,p(j)-z(j))); return R.some(v=>v>0)?pick(R):pick(X) };
    let j9=-1, q9=null; if(ob>0&&typeof bbFinV==="function"&&bbFinV()){ if(fgm2){ j9=j2; q9=A.ftw&&fta===1?A.ftw(ftm,1,1):A.w2 } }
    for(let i=0;i<tpa-tpm;i++){ put(o,"x",A,pick(A.m3)); if(D&&fga2-fgm2===0&&i>=ob&&rng.r()<BB_REB)put(df,"r",D,pick(D.wr)) }
    for(let i=0;i<fga2-fgm2;i++){ const y9=put(o,"y",A,pick(A.m2)); if(ob>0&&!fgm2&&!tpm&&!fta&&!(tpa-tpm)&&i===fga2-fgm2-1&&fga2-fgm2===ob+1&&typeof bbFinV==="function"&&bbFinV()){ j9=y9; q9=A.m2 } if(D&&rng.r()<(bbV44()?BB_BLK44:BB_BLK26))put(df,"b",D,pick(D.wb)) }
    for(let i=0;i<ob;i++)put(o,"r",A,i===ob-1&&j9>=0?pick2(A.wo,j9,q9):pick(A.wo));
    if(D&&fga2-fgm2>0){ const dr=Math.max(0,(tpa-tpm)+(fga2-fgm2)-ob); for(let i=0;i<dr;i++)if(rng.r()<BB_REB)put(df,"r",D,pick(D.wr)) }
    for(let i=0;i<to;i++){ put(o,"t",A,pick(A.wt)); if(D&&(q[10]==="ibs"?(rng.r(),true):rng.r()<BB_STL&&q[10]!=="ib5"))put(df,"s",D,pick(D.ws)) }
    if(LT&&LT[qi]){ const z=tk.filter(t=>t[0]===ch[o]&&/[23xyFf]/.test(t[1])); if(z.length)hot9[o]=+z[z.length-1].slice(2) } return tk.join(" ") }) }
// the box's tally of a side's named possessions (P: bbLines26's men, by roster index)
function bbName43(rng,c,P,segs){ const me=c.side==="home"?"h":"a", R=c.R, byJ={};
  P.forEach(x=>{ const j=R.indexOf(x.pl); if(j>=0)byJ[j]=x; ["tpm","f2","ft","reb","ast","stl","blk"].forEach(k=>{ x.L[k]=x.L[k]||0 }); x.mtpm=0; x.mf2=0; x.mft=0; x.to=0 });
  const K={"3":["L","tpm"],"2":["L","f2"],"F":["L","ft"],"f":["","mft"],"x":["","mtpm"],"y":["","mf2"],"r":["L","reb"],"a":["L","ast"],"s":["L","stl"],"b":["L","blk"],"t":["","to"]};
  segs.forEach(d=>(d.nm||[]).forEach(str=>{ if(!str)return; str.split(" ").forEach(tok=>{ if(tok[0]!==me)return; const k=K[tok[1]], x=byJ[+tok.slice(2)]; if(!k||!x)return; if(k[0])x.L[k[1]]++; else x[k[1]]++ }) }));
  return true }
/* the shares of made twos and free throws: the scorers' share of points (pts2, pts1 read ROLE.pts) */
function ROLE_FT(sl){ sl.forEach(s=>{ if(s.R.pts2===undefined){ s.R=Object.assign({},s.R,{pts2:s.R.pts,pts1:s.R.pts}) } }) }
function addStats(dst,src){dst.g=(dst.g||0)+1; Object.keys(src).forEach(k=>dst[k]=(dst[k]||0)+src[k])}
/* season line, per game */
function statLine(pos,s){
  if(!s||!s.g)return "";
  const pg=k=>((s[k]||0)/s.g).toFixed(1);
  /* round 137 (Grokbot: "PPG appears on single-game lines in both basketballs"): one game is a total, not an
     average, and a per-game label on it reads as a season */
  if(s.g===1){ const t=(k,w)=>{ const v=Math.round(s[k]||0); return `${v} ${v===1?w:w+"s"}` };
    if(pos==="PG")return `${t("pts","point")}, ${t("ast","assist")}, ${t("reb","rebound")}`;
    if(pos==="PF"||pos==="C")return `${t("pts","point")}, ${t("reb","rebound")}, ${t("blk","block")}`;
    return `${t("pts","point")}, ${t("reb","rebound")}, ${t("tpm","three")}` }
  if(pos==="PG")return `${pg("pts")} ppg, ${pg("ast")} apg, ${pg("reb")} rpg`;
  if(pos==="PF"||pos==="C")return `${pg("pts")} ppg, ${pg("reb")} rpg, ${pg("blk")} bpg`;
  return `${pg("pts")} ppg, ${pg("reb")} rpg, ${pg("tpm")} 3pm`;
}
/* award production, built from what a player actually did */
function statProd(pos,s){
  if(!s||!s.g)return 0;
  // a rebound or a block counts nearly as much as an assist: bigs win awards too
  return s.pts*0.9+s.reb*1.05+s.ast*0.95+s.stl*1.8+s.blk*2.0;
}

/* ---- stats pages (round 69): column labels and the league's leader boards (per game, at least a third of the games) ---- */
/* round 151 (Ian, 12 Dec: "In stats '1 3PM' is kind of confusing and didn't know what it meant at first even though I
   worked it out. I think that actual stats might show field goals made, field goals attempted, free throws made and
   attempted? Not sure though will let you decide"). The stats were all there already (BB_K26 carries fgm, fga, tpa,
   ftm and fta since engine 26); it was the abbreviations that had to be read twice, above all in the live panel,
   which draws them as a label beside one number, so "1 3PM" arrived with nothing next to it to explain it. Spelled
   out instead. The tables they sit in already scroll sideways, so the extra width costs nothing. */
const STAT_ABBR={pts:"Pts",reb:"Reb",ast:"Ast",stl:"Stl",blk:"Blk",tpm:"3P made",min:"Min",fgm:"FG made",fga:"FG att",tpa:"3P att",ftm:"FT made",fta:"FT att",to:"TO",pf:"PF",pm:"+/-"};
const STAT_FMT={pm:v=>(v>0?"+":"")+Math.round(v)};
const PERG=k=>({v:s=>s.g?(s[k]||0)/s.g:0,f:v=>v.toFixed(1),min:(s,G)=>s.g>=Math.max(1,G/3)});
const LEADERS=[Object.assign({l:"Points per game"},PERG("pts")),Object.assign({l:"Rebounds per game"},PERG("reb")),Object.assign({l:"Assists per game"},PERG("ast")),
  Object.assign({l:"Steals per game"},PERG("stl")),Object.assign({l:"Blocks per game"},PERG("blk")),{l:"Three-pointers made",v:s=>s.tpm||0},
  // engine 26: the shooting percentages, on the league's minimums a game (the NBA's 300 field goals, 82 threes and 125
  // free throws in 82 games) and the minutes
  Object.assign({l:"Minutes per game"},PERG("min"),{min:(s,G)=>s.g>=Math.max(1,G/3)&&s.min>0}),
  {l:"Field goal %",v:s=>s.fga?s.fgm/s.fga:0,f:v=>(100*v).toFixed(1),min:(s,G)=>s.fga>0&&s.fgm>=3.66*G},
  {l:"Three-point %",v:s=>s.tpa?s.tpm/s.tpa:0,f:v=>(100*v).toFixed(1),min:(s,G)=>s.tpa>0&&s.tpm>=1*G},
  {l:"Free throw %",v:s=>s.fta?s.ftm/s.fta:0,f:v=>(100*v).toFixed(1),min:(s,G)=>s.fta>0&&s.ftm>=1.52*G}];

/* round 87: attributes (core 93_attrs): guards, wings and bigs weigh them differently. Round 88 (engine 11) plays
   them: the team's shape on the floor in each possession (50_game BB11), and who takes the shares in the box. */
const ATTRS={
  name:{sht:"Shooting",fin:"Finishing",ply:"Playmaking",reb:"Rebounding",pd:"Perimeter D",id:"Interior D",ath:"Athleticism",sta:"Stamina",
    mid:"Mid-range",ft:"Free throws",hdl:"Ball handling",dec:"Decisions",obm:"Off-ball movement",drw:"Drawing fouls",pst:"Post scoring",orb:"Offensive boards",
    stl:"Steals",cnt:"Contesting",blk:"Blocks",hlp:"Help defence",spd:"Speed",str:"Strength",vrt:"Vertical",fou:"Foul discipline"},
  desc:{sht:"threes and mid-range",fin:"at the rim",ply:"assists, fewer turnovers",reb:"both glasses",pd:"guarding the ball",id:"protecting the rim",
    ath:"speed and lift",sta:"minutes before he tires",
    mid:"the pull-up and the elbow jumper",ft:"making them at the line",hdl:"keeping the ball under pressure",dec:"the right read, fewer turnovers",obm:"getting open without the ball",
    drw:"getting to the line",pst:"scoring with his back to the basket",orb:"second chances",stl:"taking it off them",cnt:"a hand in the shooter's face",blk:"sending it back",
    hlp:"rotating to the man who's beaten",spd:"end to end",str:"holding his ground",vrt:"getting off the floor",fou:"staying out of foul trouble"},
  band:{sht:"t",fin:"t",ply:"m",reb:"t",pd:"m",id:"m",ath:"p",sta:"p",mid:"t",ft:"t",hdl:"t",dec:"m",obm:"m",drw:"m",pst:"t",orb:"t",stl:"m",cnt:"m",blk:"t",hlp:"m",spd:"p",str:"p",vrt:"p",fou:"m"},
  group:p=>/^(PG|SG)$/.test(p)?"G":p==="SF"?"W":"B",
  w8:{G:{sht:.22,fin:.12,ply:.22,reb:.04,pd:.16,id:.02,ath:.14,sta:.08}, W:{sht:.18,fin:.15,ply:.12,reb:.1,pd:.14,id:.07,ath:.16,sta:.08},
     B:{sht:.08,fin:.2,ply:.06,reb:.22,pd:.05,id:.2,ath:.13,sta:.06}},
  lean:{},
  role:{sht:"Shooter",fin:"Slasher",ply:"Playmaker",reb:"Glass cleaner",pd:"Perimeter stopper",id:"Rim protector",ath:"Athlete",sta:"Motor",
    mid:"Mid-range artist",ft:"Sure thing at the line",hdl:"Ball handler",dec:"Steady hand",obm:"Cutter",drw:"Foul magnet",pst:"Post scorer",orb:"Putback man",
    stl:"Pickpocket",cnt:"Shot contester",blk:"Shot blocker",hlp:"Help defender",spd:"Jet",str:"Bruiser",vrt:"High flyer",fou:"Clean defender"},
  roleBy:{B:{sht:"Stretch big",ply:"Playmaking big"}, G:{ply:"Floor general"}},
  plays:()=>ENGINE_V>=11,
  w43:{   // engine 43 (round 131): about 24, each tied to an action; a rating is their weighted sum (Foul discipline weighs nothing: it decides who fouls)
    G:{sht:.12,mid:.06,fin:.07,ft:.03,ply:.11,hdl:.09,dec:.05,obm:.04,drw:.03,pst:.01,reb:.02,orb:.01,pd:.09,stl:.04,cnt:.02,id:.01,blk:.01,hlp:.02,ath:.05,spd:.05,str:.01,vrt:.02,sta:.04,fou:0},
    W:{sht:.10,mid:.06,fin:.08,ft:.03,ply:.07,hdl:.05,dec:.03,obm:.05,drw:.03,pst:.02,reb:.06,orb:.03,pd:.08,stl:.04,cnt:.03,id:.03,blk:.02,hlp:.03,ath:.04,spd:.03,str:.03,vrt:.03,sta:.03,fou:0},
    B:{sht:.03,mid:.04,fin:.12,ft:.02,ply:.03,hdl:.01,dec:.02,obm:.03,drw:.03,pst:.07,reb:.11,orb:.06,pd:.02,stl:.01,cnt:.03,id:.10,blk:.07,hlp:.04,ath:.03,spd:.01,str:.05,vrt:.04,sta:.03,fou:0}},
  train43:{Guards:{groups:["G"],keys:["sht","mid","ply","hdl","dec","pd","stl","spd"]}, Wings:{groups:["W"],keys:["sht","mid","fin","obm","pd","cnt","reb","ath"]}, Bigs:{groups:["B"],keys:["fin","pst","reb","orb","id","blk","str","vrt"]}},
  train8:{Guards:{groups:["G"],keys:["sht","fin","ply","pd","ath"]}, Wings:{groups:["W"],keys:["sht","fin","ply","reb","pd","ath"]}, Bigs:{groups:["B"],keys:["fin","reb","id","sht","ath"]}}
};// engine 43 careers carry the 24 (w43), older ones their eight exactly
Object.defineProperty(ATTRS,"w",{get(){ return typeof bbV43==="function"&&bbV43()?ATTRS.w43:ATTRS.w8 }});
Object.defineProperty(ATTRS,"train",{get(){ return typeof bbV43==="function"&&bbV43()?ATTRS.train43:ATTRS.train8 }});


/* round 131 (engine 43): real men's shapes from their own seasons (REAL_DATA's: points, boards, assists, steals,
   blocks, threes, minutes, shots, free throws, turnovers, fouls). Per 36 minutes over his last three seasons (the
   latest heaviest), each against the league's real men at his spot (standard deviations), shrunk by minutes (full at
   1,500), held to 2.5 either way, at REAL_SHAPE_K of their size: threes and their accuracy (Shooting), twos' accuracy
   (Mid-range, Finishing), free-throw accuracy, trips to the line (Drawing fouls), assists (Playmaking), assists for
   each turnover (Ball handling, Decisions), boards (Rebounding, part Offensive boards), steals (Steals, part Perimeter
   D), blocks (Blocks, part Interior D), fouls (Foul discipline), minutes a game (Stamina). The rest drawn, as any man's;
   the whole centred so his rating holds. Older engines: nothing. */
const BB_SHAPE_K=+((typeof process!=="undefined"&&process.env&&process.env.REAL_SHAPE_K)||0.6);
function REAL_SHAPES(u){ if(!bbV43()||typeof attrGrp!=="function")return; const men=[];
  Object.keys(u.roster).forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.rid||!Array.isArray(p.hist)||!p.hist.length)return;
    const H=p.hist.slice().sort((a,b)=>b.y-a.y).slice(0,3), W=[1,0.6,0.3], A={}; let mins=0;
    H.forEach((h,k)=>{ const s=h.s||{}; for(const q in s)A[q]=(A[q]||0)+W[k]*(s[q]||0); mins+=W[k]*(s.min||0) });
    if(mins<200)return; const per=q=>(A[q]||0)/mins*36, pr=(m,a)=>(A[a]||0)>=20?(A[m]||0)/A[a]:null;
    men.push({p:p,spot:i%POS.length,mins:mins,v:{t3:per("tpm"),p3:pr("tpm","tpa"),p2:(A.fga-A.tpa)>=30?(A.fgm-A.tpm)/(A.fga-A.tpa):null,pft:pr("ftm","fta"),fta:per("fta"),
      ast:per("ast"),ato:(A.to||0)>5?(A.ast||0)/A.to:null,to:per("to"),reb:per("reb"),stl:per("stl"),blk:per("blk"),pf:per("pf"),pts:per("pts"),mpg:(A.g||0)>0?mins/A.g:null}}) }));
  const Z={}; POS.forEach((Q,s)=>{ const L=men.filter(m=>m.spot===s); Z[s]={}; Object.keys((L[0]||{v:{}}).v).forEach(k=>{ const a=L.map(m=>m.v[k]).filter(x=>x!=null&&isFinite(x));
      const mu=a.reduce((t,x)=>t+x,0)/Math.max(1,a.length), sd=Math.sqrt(a.reduce((t,x)=>t+(x-mu)*(x-mu),0)/Math.max(1,a.length))||1; Z[s][k]=x=>x==null||!isFinite(x)?null:(x-mu)/sd }) });
  const sdA=attrScale().s*ATTR_SPREAD;
  men.forEach(m=>{ const z=k=>Z[m.spot][k](m.v[k]), mix=(...P)=>{ const v=P.map(([w,k])=>[w,z(k)]).filter(q=>q[1]!=null); return v.length?v.reduce((t,q)=>t+q[0]*q[1],0)/v.reduce((t,q)=>t+q[0],0):null };
    const sh={sht:mix([0.6,"t3"],[0.4,"p3"]),mid:mix([1,"p2"]),fin:mix([0.5,"p2"],[0.5,"pts"]),ft:mix([1,"pft"]),drw:mix([1,"fta"]),ply:mix([1,"ast"]),hdl:mix([1,"ato"]),
      dec:mix([0.5,"ato"],[0.5,"to"])!=null?((z("ato")||0)*0.5-(z("to")||0)*0.5):null,reb:mix([1,"reb"]),orb:mix([0.5,"reb"]),stl:mix([1,"stl"]),pd:mix([0.4,"stl"]),blk:mix([1,"blk"]),
      id:mix([0.6,"blk"],[0.4,"reb"]),fou:z("pf")!=null?-z("pf"):null,sta:mix([1,"mpg"])};
    const p=m.p, g=attrGrp(p), K=attrKeys(g), Wt=ATTRS.w[g], R=attrRng(u,p,g), kk=Math.min(1,m.mins/1500);
    let d=K.map(k=>{ const x=R.gauss(0,sdA), v=sh[k]; return v!=null&&isFinite(v)?Math.max(-2.5,Math.min(2.5,v*kk))*sdA*BB_SHAPE_K:x });
    const mean=K.reduce((t,k,j)=>t+(Wt[k]||0)*d[j],0); d=d.map(x=>x-mean);
    p.at=attrFix(K.map((k,j)=>Math.max(1,Math.round(p.r+d[j]))),Wt,K,p.r); p.ar=p.r }) }
