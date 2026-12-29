/* ============ players: soccer ============ */
/* A squad as six units, each a first-choice player and one behind him:
   goalkeeper, centre-backs, full-backs, midfield, wingers, striker. The bench
   plays about a quarter of the time (rotation, substitutes, injuries). */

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

/* unit, share of team strength, backup dropoff, share of injuries, bench share */
/* round 172 (engine 63): fam and side feed the out-of-position cost (core/19_slots.js). `side` is the set of spots
   a man could credibly cover, NOT a half of the field: same spot free, same family cheap, same group dear, further
   dearest. */
const POS=[
  {p:"GK", w:0.14, drop:12, hz:0.05, bench:0.10, fam:"gk", side:"goal"},
  {p:"CB", w:0.18, drop:9,  hz:0.19, bench:0.25, fam:"cb", side:"out"},
  {p:"FB", w:0.14, drop:8,  hz:0.19, bench:0.28, fam:"fb", side:"out"},
  {p:"CM", w:0.22, drop:9,  hz:0.21, bench:0.28, fam:"cm", side:"out"},
  {p:"W",  w:0.15, drop:9,  hz:0.18, bench:0.32, fam:"w",  side:"out"},
  {p:"ST", w:0.17, drop:10, hz:0.18, bench:0.28, fam:"st", side:"out"},
];
/* round 109 (engine 23; Ian chose "in between": goalies, starting pitchers and key players matter more, skaters and
   hitters move moderately): the keeper is one man, and a 20-point worse one moved the chance 3.6 points (r109 probe.js);
   his share goes to 0.20, taken from the back line and the wings, so the shares still sum to 1 */
const SC23_W={GK:0.20, CB:0.155, FB:0.12, W:0.135};
function posW(P){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=23&&SC23_W[P.p]!=null?SC23_W[P.p]:P.w }
const BENCH=0.25;                        // an average, for anything that needs one number
function pickInjuredPos(rng){
  let x=rng.r(), acc=0;
  for(let i=0;i<POS.length;i++){acc+=POS[i].hz; if(x<acc)return i}
  return POS.length-1;
}
const R_SLOPE=24.3, R_INT=56;
const ratingToElo=r=>R_INT+R_SLOPE*r;
const eloToRating=e=>(e-R_INT)/R_SLOPE;
function playerName(rng){ const f=rng.pick(PNAMES_F), l=rng.pick(PNAMES_L); return natOn()?natName(f,l,PNAMES_L):f+" "+wideLast(f,l,PNAMES_L) }   // round 117: names by origin (core 21_nat) once the league has its mix   // the same two draws; the surname read through a wider list (core 21_names)
const BK=i=>i+POS.length;
function teamRating(roster){
  if(scDeep(roster))return teamRating30(roster);   // engine 30: four deep (11_deep)
  let s=0;
  POS.forEach((P,i)=>{const st=roster[i], bk=roster[BK(i)]||st;   /* round 172: effective ratings (19_slots) */
    s+=posW(P)*((1-P.bench)*oopR(st,i)+P.bench*oopR(bk,i))});
  return s;
}
function rosterElo(roster){return ratingToElo(teamRating(roster))}
function injuryCost(roster,idx){
  if(scDeep(roster))return injuryCost30(roster,idx);   // engine 30 (11_deep)
  const P=POS[idx];
  if(!roster||!roster[BK(idx)])return -posW(P)*P.drop*R_SLOPE;
  const gap=Math.max(3,roster[idx].r-roster[BK(idx)].r);
  return -posW(P)*((1-P.bench)*gap+P.bench*6)*R_SLOPE;
}
function blankTeamLine(){return {sog:0,pp:0,ppg:0,pim:0}}

/* ============ box scores ============ */
const OUT=["goals","ast","shots","min"];
const STAT_KEYS={GK:["sv","ga","cs","min"],CB:OUT.concat(["cs"]),FB:OUT.concat(["cs"]),CM:OUT,W:OUT,ST:OUT};
// minutes from engine 26 (the team sheet): a season begun before it keeps its old keys (test/engine-replay.js)
function blankStats(pos){const o={g:0}; (STAT_KEYS[pos]||[]).forEach(k=>{ if(k!=="min"||typeof ENGINE_V==="undefined"||ENGINE_V>=26)o[k]=0 }); return o}
/* each first-choice player's share of the team's goals, assists and shots */
const ROLE={CB:{goals:0.06,ast:0.04,shots:0.07},FB:{goals:0.05,ast:0.14,shots:0.08},CM:{goals:0.16,ast:0.24,shots:0.20},
            W:{goals:0.22,ast:0.24,shots:0.24},ST:{goals:0.36,ast:0.12,shots:0.28}};
function gameStats(rng,pl,posIdx,forPts,oppPts,won){
  const P=POS[posIdx].p;
  if(P==="GK"){ const sa=Math.max(oppPts,Math.round(rng.gauss(4.4,1.8)+oppPts)); return {sv:sa-oppPts, ga:oppPts, cs:oppPts===0?1:0} }
  const R=ROLE[P], q=(pl.r-60)/20, star=Math.max(0.5,1+q*0.45+rng.gauss(0,0.2)), first=1-POS[posIdx].bench;
  const pick=(n,p)=>{let k=0;for(let i=0;i<n;i++)if(rng.r()<p)k++;return k};
  const goals=pick(forPts,Math.min(0.9,R.goals*first*star));
  const ast=pick(forPts,Math.min(0.9,R.ast*first*star*0.9));
  const shots=Math.max(goals,Math.round(rng.gauss(12*R.shots*first*star,0.8)));
  const o={goals:goals, ast:ast, shots:shots}; if(P==="CB"||P==="FB")o.cs=oppPts===0?1:0; return o;
}
/* round 74 (engV 4): a team's lines from the game's own record. Every goal to the man the log names (scScorer), an
   assist on about seven in ten to a team-mate (by position and rating), the shots the game had shared among the men on
   the pitch (each scorer at least his goals), the keeper's saves (their shots on target less their goals) and goals
   against as the game played them. Everyone who played gets a line, the bench too. */
const SC_ASSISTED=0.72;
/* engine 26 (stats, follow-up): with the team sheet (the first stretch's xi0, each stretch's sb), only the men on the
   pitch get a line: one man a unit at a time, his minutes from the sheet and the changes. Each goal goes to the man the
   sheet had on in the scorer's unit at that minute, its assist to a team-mate on the pitch then, the shots by minutes;
   the keeper who started gets the saves (a rested starter scored and the keeper was never rotated because the names
   didn't follow the sheet). */
/* Round 154, engine 54: resolve a stored XI slot through the man's stable rid, because a roster re-packs when a
   man leaves and the raw index then points at whoever took the slot. Squad first, which is almost always the same
   slot, then the league, so a man sold in January still owns the goals he scored in October. A man who has left
   the league entirely resolves to nothing, exactly as before, so this cannot credit a stranger. */
function scManOf(c,d0,i){
  const rec=d0&&d0.xi0&&d0.xi0.men&&d0.xi0.men[c.side]&&d0.xi0.men[c.side][i];
  if(!rec||!rec.rid)return c.R[i];
  if(c.R[i]&&c.R[i].rid===rec.rid)return c.R[i];
  const j=c.R.findIndex(m=>m&&m.rid===rec.rid); if(j>=0)return c.R[j];
  if(typeof SEA!=="undefined"&&SEA&&SEA.roster){ const ks=Object.keys(SEA.roster);
    for(let q=0;q<ks.length;q++){ const R=SEA.roster[ks[q]]||[], z=R.findIndex(m=>m&&m.rid===rec.rid); if(z>=0)return R[z] } }
  return null }
function scLines26(rng,c,d0){
  const o=c.side==="home"?"away":"home", tm=c.tm, xs=d0.xi0[c.side], star=p=>Math.max(0.5,1+(p.r-60)/20*0.45);
  const len=90+(c.drives.some(scPastFT)?30:0), sg={};
  c.drives.forEach(d=>{ const L=d&&d.sb&&d.sb[c.side]; if(L)L.forEach(u=>{ if(!Array.isArray(u)&&sg[u]==null)sg[u]=d.seg }) });
  const men=[];
  if(d0.xi0.v===30){ const M=scMinutes30(d0,c.drives,c.side,len);   // engine 30 (round 117): every man on, by his minutes
    Object.keys(M).map(Number).sort((x,y)=>x-y).forEach(i=>{ const x=M[i], p=scManOf(c,d0,i), m=x.to-x.from; if(p&&m>0)men.push({p:p,i:i,u:x.u,P:POS[x.u].p,min:m,from:x.from,to:x.to}) }) }
  else POS.forEach((P,u)=>{ const a=xs[u]?BK(u):u, b=xs[u]?u:BK(u), m1=sg[u]!=null?Math.min(len,sg[u]*5):len;
    [[a,m1,0],[b,len-m1,m1]].forEach(([i,m,from])=>{ const p=scManOf(c,d0,i); if(p&&m>0)men.push({p:p,i:i,u:u,P:P.p,min:m,from:from,to:from+m}) }) });
  const on=men.filter(x=>x.P!=="GK"), L=new Map(); on.forEach(x=>L.set(x.p.n,{goals:0,ast:0,shots:0,min:x.min}));
  const onAt=(x,m)=>x.from<m&&m<=x.to+(x.to>=len?60:0);   // stoppage and a long extra time stay with the man on at the end
  const ev=[]; c.drives.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==="goal")ev.push(e) }));
  // engine 42: the chains (d.ch, there when the game was just played or replayed): every shot is its shooter's, every
  // assist the chain's; without them (a saved game read back) the lines are drawn as before
  // (a game read back has them packed: d.cz; the same lines then, so a reload credits as the first play did)
  const chOf=d=>d&&(d.ch||(d.cz&&typeof sc42Unpack==="function"?sc42Unpack(d.cz):null));
  const CH42=c.drives.some(d=>d&&d.seg<SEGS&&chOf(d))&&c.drives.filter(d=>d&&d.seg<SEGS).every(d=>chOf(d));
  const sdA=c.side==="home"?0:1, shownA=[]; c.drives.forEach(d=>(Array.isArray(d.pn)?d.pn:[]).forEach(q=>{ if(q[0]===sdA&&q[1]==="a")shownA.push({i:q[2],m:q[3]}) }));
  ev.filter(e=>e.side===c.side).forEach(e=>{ const S=scGoalBy(tm,e,scOnAt(c.drives,c.side,e.m)), l=L.get(S.n); e.nm=S.n; e.un=S.unit; if(!l||e.og)return; l.goals++;
    // engine 42: the chain names the last ball (e.as, or none: a goal with no assist)
    if(e.nm&&("as" in e||CH42)){ const x=e.as?on.find(y=>y.p.n===e.as):null; if(x&&e.as!==S.n&&onAt(x,e.m))L.get(e.as).ast++; return }
    let k=-1; if(rng.r()<SC_ASSISTED){ const w=on.map(x=>x.p.n===S.n||!onAt(x,e.m)?0:ROLE[x.P].ast*star(x.p)*scLean(x.p,"pas")); k=splitDraw(rng,1,w).indexOf(1) }
    const j=shownA.findIndex(q=>q.m===e.m);
    if(j>=0){ const q=shownA.splice(j,1)[0], p=q.i>=0?c.R[q.i]:null, x=p?on.find(y=>y.p.n===p.n):null; if(x&&p.n!==S.n&&onAt(x,e.m))L.get(p.n).ast++ }
    else if(k>=0)L.get(on[k].p.n).ast++ });
  const sts=c.drives.filter(d=>d.st), st=sts.length?sts[sts.length-1].st:null;
  const sd=c.side==="home"?0:1, shown={}; let nShown=0;
  c.drives.forEach(d=>(Array.isArray(d.pn)?d.pn:[]).forEach(q=>{ if(q[0]!==sd||q[1]!=="s")return; const p=c.R[q[2]]; if(p&&L.has(p.n)){ shown[p.n]=(shown[p.n]||0)+1; nShown++ } }));
  const shots=st?st[c.side][0]:0, given=on.reduce((t,x)=>t+L.get(x.p.n).goals,0);
  if(CH42){ const S={}; c.drives.forEach(d=>(chOf(d)||[]).forEach(ch=>{ if(ch.sd!==c.side||ch.o==="g"&&!ch.og)return; const z=ch.a.find(q=>q[2]==="s"), p=z?(ENGINE_V>=60.95&&scManOf(c,d0,z[1])||c.R[z[1]]):null; if(p&&p.n)S[p.n]=(S[p.n]||0)+1 }));
    on.forEach(x=>{ const l=L.get(x.p.n); l.shots=l.goals+(S[x.p.n]||0) }) }   // (a goal in extra time is a shot too; extra time has no chains yet)
  else{ const n=splitDraw(rng,Math.max(0,shots-given-nShown),on.map(x=>ROLE[x.P].shots*x.min/len*star(x.p)));
  on.forEach((x,j)=>{ const l=L.get(x.p.n); l.shots=l.goals+n[j]+(shown[x.p.n]||0) }) }
  const ga=ev.filter(e=>e.side===o).length, reg=ev.filter(e=>e.side===o&&e.m<=90).length, cs=ga===0?1:0;
  // a clean sheet to a defender who played an hour of it (the fantasy games' rule); the keeper's whole
  const out=on.map(x=>{ const l=L.get(x.p.n); if(x.P==="CB"||x.P==="FB")l.cs=cs&&x.min>=60?1:0; return {pl:x.p,pos:POS[x.i%POS.length].p,line:l} });
  // engine 44: his saves the shots on target he faced less the goals he let in, extra time's too (its stretch keeps them now)
  const gk=men.find(x=>x.P==="GK"); if(gk)out.push({pl:gk.p,pos:"GK",line:{sv:st?Math.max(0,st[o][1]-(typeof scV44==="function"&&scV44()?ga:reg)):0,ga:ga,cs:cs,min:gk.min}});
  return out;
}
function teamLines(rng,c){
  const d26=typeof ENGINE_V!=="undefined"&&ENGINE_V>=26&&Array.isArray(c.drives)?c.drives.find(d=>d&&d.xi0&&d.xi0[c.side]):null;
  if(d26)return scLines26(rng,c,d26);
  const o=c.side==="home"?"away":"home", tm=c.tm, at={}; c.R.forEach((p,i)=>{ if(p&&p.n&&!at[p.n])at[p.n]={pl:p,i:i} });
  const hurt=new Set(c.sea.talent?c.sea.talent.active(tm).map(x=>x.idx):[]), star=p=>Math.max(0.5,1+(p.r-60)/20*0.45);
  const on=[]; POS.forEach((P,i)=>{ if(P.p==="GK")return; const st=hurt.has(i)?null:c.R[i], bk=hurt.has(BK(i))?null:c.R[BK(i)], b=P.bench;
    if(st)on.push({p:st,i:i,P:P.p,m:bk?1-b:1}); if(bk)on.push({p:bk,i:BK(i),P:P.p,m:st?b:1}) });
  const L=new Map(); on.forEach(x=>L.set(x.p.n,{goals:0,ast:0,shots:0}));
  const ev=[]; c.drives.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==="goal")ev.push(e) }));
  // round 103: a goal the full match showed: the assist is the man the screen showed passing to the scorer (none if it
  // was a partner without a name, or a penalty); the draws are made as before either way
  const sdA=c.side==="home"?0:1, shownA=[]; c.drives.forEach(d=>(Array.isArray(d.pn)?d.pn:[]).forEach(q=>{ if(q[0]===sdA&&q[1]==="a")shownA.push({i:q[2],m:q[3]}) }));
  ev.filter(e=>e.side===c.side).forEach(e=>{ const S=scGoalBy(tm,e), l=L.get(S.n); e.nm=S.n; e.un=S.unit; if(!l||e.og)return; l.goals++;
    let k=-1; if(rng.r()<SC_ASSISTED){ const w=on.map(x=>x.p.n===S.n?0:ROLE[x.P].ast*x.m*star(x.p)*scLean(x.p,"pas")); k=splitDraw(rng,1,w).indexOf(1) }
    const j=shownA.findIndex(q=>q.m===e.m);
    if(j>=0){ const q=shownA.splice(j,1)[0], p=q.i>=0?c.R[q.i]:null; if(p&&p.n!==S.n&&L.has(p.n))L.get(p.n).ast++ }
    else if(k>=0)L.get(on[k].p.n).ast++ });
  const sts=c.drives.filter(d=>d.st), st=sts.length?sts[sts.length-1].st:null;
  // round 101: a shot the full match showed is its shooter's (d.pn, roster slots); the rest shared as before
  const sd=c.side==="home"?0:1, shown={}; let nShown=0;
  c.drives.forEach(d=>(Array.isArray(d.pn)?d.pn:[]).forEach(q=>{ if(q[0]!==sd||q[1]!=="s")return; const p=c.R[q[2]]; if(p&&L.has(p.n)){ shown[p.n]=(shown[p.n]||0)+1; nShown++ } }));
  const shots=st?st[c.side][0]:0, given=on.reduce((t,x)=>t+L.get(x.p.n).goals,0);
  const n=splitDraw(rng,Math.max(0,shots-given-nShown),on.map(x=>ROLE[x.P].shots*x.m*star(x.p)));
  on.forEach((x,j)=>{ const l=L.get(x.p.n); l.shots=l.goals+n[j]+(shown[x.p.n]||0) });
  const ga=ev.filter(e=>e.side===o).length, reg=ev.filter(e=>e.side===o&&e.m<=90).length, cs=ga===0?1:0;
  const out=on.map(x=>{ const l=L.get(x.p.n); if(x.P==="CB"||x.P==="FB")l.cs=cs; return {pl:x.p,pos:POS[x.i%POS.length].p,line:l} });
  const gk=c.act.find(x=>x.P==="GK"); if(gk)out.push({pl:gk.pl,pos:"GK",line:{sv:st?Math.max(0,st[o][1]-reg):0,ga:ga,cs:cs}});
  return out;
}
function addStats(dst,src){dst.g=(dst.g||0)+1; Object.keys(src).forEach(k=>dst[k]=(dst[k]||0)+src[k])}
function statLine(pos,s){
  if(!s||!s.g)return "";
  if(pos==="GK")return `${s.cs||0} clean sheet${s.cs===1?"":"s"}, ${s.sv||0} save${s.sv===1?"":"s"} in ${s.g} game${s.g===1?"":"s"}`;
  return `${s.goals||0} goal${s.goals===1?"":"s"}, ${s.ast||0} assist${s.ast===1?"":"s"} in ${s.g} game${s.g===1?"":"s"}`;   // "IN 1 GAMES" (Instinct)
}
function statProd(pos,s){
  if(!s||!s.g)return 0;
  if(pos==="GK")return (s.cs||0)*3+(s.sv||0)*0.25;
  return (s.goals||0)*3+(s.ast||0)*2+(s.cs||0)*(pos==="CB"?1.5:1);
}

/* ---- stats pages (round 69): column labels and the league's leader boards ---- */
const STAT_ABBR={goals:"Goals",ast:"Assists",shots:"Shots",cs:"Clean sheets",sv:"Saves",ga:"Conceded"};
const LEADERS=[{l:"Goals",v:s=>s.goals||0},{l:"Assists",v:s=>s.ast||0},{l:"Goals and assists",v:s=>(s.goals||0)+(s.ast||0)},
  {l:"Clean sheets",pos:["GK"],v:s=>s.cs||0},{l:"Saves",pos:["GK"],v:s=>s.sv||0}];

/* round 87: attributes (core 93_attrs), by role: keepers, centre backs, full backs, midfielders, wingers, strikers. They
   make up the rating and grow with age; round 89 (engine 12) plays them: 50_game SC12. */
const ATTRS={
  name:{fin:"Finishing",pas:"Passing",pac:"Pace",tck:"Tackling",hed:"Heading",sta:"Stamina",pos:"Positioning",han:"Handling",
    lsh:"Long shots",fto:"First touch",dri:"Dribbling",vis:"Vision",crs:"Crossing",set:"Set pieces",mrk:"Marking",ant:"Anticipation",
    cmp:"Composure",wrk:"Work rate",agg:"Aggression",str:"Strength",ref:"Reflexes",ooo:"One-on-ones",cmd:"Command of area",dis:"Distribution",
    div:"Diving",air:"Aerial reach",pun:"Punching",kck:"Kicking",thr:"Throwing",fwk:"Footwork",rsh:"Rushing out",com:"Communication",
    cnc:"Concentration",dec:"Decisions",bra:"Bravery",agi:"Agility"},
  desc:{fin:"turning chances into goals",pas:"creating chances",pac:"getting in behind",tck:"winning the ball",hed:"in the air, both boxes",
    sta:"running for ninety minutes",pos:"being in the right place",han:"catching, not parrying (keepers)",
    lsh:"scoring from outside the box",fto:"controlling the ball under pressure",dri:"beating a man with the ball",vis:"seeing the pass that opens them up",
    crs:"putting the ball into the box from wide",set:"corners, free kicks and penalties",mrk:"staying with a runner",ant:"reading the pass before it's played",
    cmp:"keeping a cool head in front of goal and under pressure",wrk:"pressing and getting back",agg:"going in hard (more fouls and cards)",str:"winning a shoulder-to-shoulder duel",
    ref:"the save from close range",ooo:"winning the one-on-one",cmd:"claiming crosses and corners",dis:"starting moves with his feet and throws",
    div:"getting across to a shot from distance",air:"how high he takes a cross",pun:"punching clear when he can't hold it",kck:"the length and aim of his goal kicks",
    thr:"starting a move quickly with his hands",fwk:"playing it out with his feet under pressure",rsh:"coming off his line to sweep up a ball in behind",
    com:"organising the men in front of him at a cross",cnc:"staying switched on through a quiet ninety minutes",dec:"choosing to come or stay, catch or punch",
    bra:"going in at a man's feet and into a crowd",agi:"getting down and up again quickly"},
  band:{fin:"t",pas:"t",pac:"p",tck:"t",hed:"t",sta:"p",pos:"m",han:"t",lsh:"t",fto:"t",dri:"t",vis:"m",crs:"t",set:"t",mrk:"t",ant:"m",cmp:"m",wrk:"m",agg:"m",str:"p",
    ref:"t",ooo:"t",cmd:"m",dis:"t",div:"t",air:"t",pun:"t",kck:"t",thr:"t",fwk:"t",rsh:"t",com:"m",cnc:"m",dec:"m",bra:"m",agi:"p"},
  group:p=>p,
  w8:{GK:{han:.45,pos:.35,pas:.1,sta:.1}, CB:{tck:.3,hed:.22,pos:.22,pac:.1,pas:.08,sta:.08}, FB:{pac:.2,tck:.24,sta:.16,pas:.16,pos:.16,hed:.08},
     CM:{pas:.3,sta:.16,pos:.14,tck:.12,fin:.12,pac:.16}, W:{pac:.26,fin:.18,pas:.2,sta:.14,pos:.1,tck:.06,hed:.06},
     ST:{fin:.34,hed:.18,pac:.2,pos:.16,pas:.08,sta:.04}},   // (engine 12-42; ATTRS.w below picks)
  lean:{},
  role:{fin:"Finisher",pas:"Playmaker",pac:"Speedster",tck:"Ball winner",hed:"Aerial threat",sta:"Engine",pos:"Reader of the game",han:"Safe hands",
    lsh:"Long-range shooter",fto:"Technician",dri:"Dribbler",vis:"Creator",crs:"Crosser",set:"Set-piece specialist",mrk:"Man-marker",ant:"Interceptor",
    cmp:"Ice in his veins",wrk:"Workhorse",agg:"Enforcer",str:"Powerhouse",ref:"Shot-stopper",ooo:"Sweeper keeper",cmd:"Commanding keeper",dis:"Distributor"},
  roleBy:{ST:{fin:"Poacher",hed:"Target man",pac:"Runner in behind"}, CB:{hed:"Stopper",pas:"Ball-playing defender"}, GK:{pos:"Sweeper keeper",pas:"Sweeper keeper",
    // engine 44's keepers (keys a keeper of 43 doesn't carry, so its roles read as before)
    div:"Shot-stopper",agi:"Shot-stopper",air:"Commanding keeper",pun:"Commanding keeper",com:"Organiser",dec:"Organiser",rsh:"Sweeper keeper",ant:"Sweeper keeper",
    fwk:"Ball-playing keeper",kck:"Distributor",thr:"Distributor",cnc:"Steady hand",bra:"Brave keeper",str:"Commanding keeper"}},
  w43:{   // engine 43 (round 130): about 24, each tied to an action in the chains; a rating is still their weighted sum (Aggression weighs nothing: it costs fouls and cards)
    GK:{ref:.26,han:.2,ooo:.14,cmd:.14,pos:.14,dis:.08,cmp:.04},
    CB:{tck:.15,mrk:.14,hed:.13,pos:.12,ant:.09,str:.09,pac:.07,pas:.05,cmp:.04,fto:.03,wrk:.02,sta:.02,vis:.01,dri:.01,crs:.01,set:.01,fin:.005,lsh:.005,agg:0},
    FB:{pac:.13,tck:.12,crs:.1,sta:.085,mrk:.085,pos:.08,wrk:.07,pas:.07,ant:.05,dri:.05,fto:.04,hed:.03,str:.03,vis:.02,cmp:.02,set:.01,fin:.005,lsh:.005,agg:0},
    CM:{pas:.15,vis:.12,fto:.09,tck:.08,sta:.08,wrk:.07,pos:.06,ant:.06,cmp:.06,dri:.05,lsh:.04,pac:.04,str:.03,fin:.03,set:.02,mrk:.01,crs:.005,hed:.005,agg:0},
    W:{pac:.145,dri:.14,crs:.11,fin:.09,pas:.08,fto:.08,vis:.07,sta:.06,wrk:.05,lsh:.04,cmp:.04,ant:.03,set:.02,pos:.02,str:.01,tck:.005,mrk:.005,hed:.005,agg:0},
    ST:{fin:.195,hed:.1,pac:.1,fto:.09,cmp:.08,pos:.08,dri:.07,str:.07,lsh:.05,ant:.04,pas:.03,vis:.03,wrk:.02,sta:.02,set:.01,crs:.005,tck:.005,mrk:.005,agg:0}},
  // engine 44 (round 136, Ian's decision 1: about 20 for every group): a keeper's seven become twenty, as Football Manager
  // has them (Eccentricity left out: it would be noise). Each folds into the keeper's engine-43 terms (50_game SC44_GK:
  // shot-stopping .78, positioning .14, distribution .08, the same totals, so the team terms and goals hold) and leans
  // the shot he faces by kind (box, distance, a header off a cross) or his restarts (goal kicks, throws). Outfield as 43.
  w44:{get CB(){ return ATTRS.w43.CB }, get FB(){ return ATTRS.w43.FB }, get CM(){ return ATTRS.w43.CM }, get W(){ return ATTRS.w43.W }, get ST(){ return ATTRS.w43.ST },
    GK:{ref:.12,han:.1,pos:.1,div:.08,ooo:.08,cmd:.07,air:.06,agi:.06,ant:.04,cnc:.04,kck:.04,pun:.03,rsh:.03,bra:.03,cmp:.03,com:.02,dec:.02,thr:.02,fwk:.02,str:.01}},
  train44:{Defenders:{groups:["CB","FB"],keys:["tck","mrk","pos","ant","hed","str","pac"]}, Midfield:{groups:["CM","W"],keys:["pas","vis","fto","dri","crs","sta","wrk"]}, Attack:{groups:["ST"],keys:["fin","lsh","hed","cmp","dri","pac"]}, Keepers:{groups:["GK"],keys:["ref","han","div","ooo","air","cmd","pos","kck","fwk"]}},
  train43:{Defenders:{groups:["CB","FB"],keys:["tck","mrk","pos","ant","hed","str","pac"]}, Midfield:{groups:["CM","W"],keys:["pas","vis","fto","dri","crs","sta","wrk"]}, Attack:{groups:["ST"],keys:["fin","lsh","hed","cmp","dri","pac"]}, Keepers:{groups:["GK"],keys:["ref","han","ooo","cmd","dis","pos"]}},
  plays:()=>ENGINE_V>=12,   // round 89: the attributes play (engine 12)
  train8:{Defenders:{groups:["CB","FB"],keys:["tck","pos","hed","pac","pas","sta"]}, Midfield:{groups:["CM","W"],keys:["pas","pac","sta","fin","tck","pos"]}, Attack:{groups:["ST"],keys:["fin","hed","pac","pos","pas"]}, Keepers:{groups:["GK"],keys:["han","pos","pas","sta"]}}
};// engine 43 careers carry the 24 (w43), older ones their eight exactly (an old save keeps every man's attributes)
Object.defineProperty(ATTRS,"w",{get(){ return typeof scV44==="function"&&scV44()?ATTRS.w44:typeof scV43==="function"&&scV43()?ATTRS.w43:ATTRS.w8 }});
Object.defineProperty(ATTRS,"train",{get(){ return typeof scV44==="function"&&scV44()?ATTRS.train44:typeof scV43==="function"&&scV43()?ATTRS.train43:ATTRS.train8 }});

