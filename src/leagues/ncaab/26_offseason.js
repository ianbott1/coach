/* ============ offseason: college basketball ============ */
/* Players arrive as freshmen, develop for up to four years, and leave by
   graduating or declaring for the NBA draft, the best of them after a single
   season (the one-and-done). Programs sign a class every year, spend a
   budget and drift in prestige. Conferences stay as they are. */

function makePlayer(rng,target,cls,posIdx){
  // upperclassmen are closer to their ceiling; freshmen start lower with room to grow
  const clsAdj=[-7,-2,2,4][cls];   // centred so a normal class mix averages the target
  const r=Math.round(Math.max(30,Math.min(99,rng.gauss(target+clsAdj,5.5))));
  const pot=Math.round(Math.max(r,Math.min(99,r+rng.gauss(10-cls*2.5,5))));
  return {n:playerName(rng),p:POS[posIdx].p,i:posIdx,c:cls,r:r,pot:pot,
          hz:0,prod:0,st:0};
}

function makeRoster(rng,programElo){
  const target=eloToRating(programElo);
  const bag=[]; [3,3,2,2].forEach((n,k)=>{for(let i=0;i<n;i++)bag.push(3-k)});
  rng.shuffle(bag);
  const r=POS.map((_,i)=>makePlayer(rng,target,bag[i],i));
  // backups are younger and a clear step down, but the gap varies a lot
  const bbag=[]; [1,2,3,4].forEach((n,k)=>{for(let i=0;i<n;i++)bbag.push(3-k)});
  rng.shuffle(bbag);
  POS.forEach((_,i)=>{
    const b=makePlayer(rng,target-rng.range(6,17),bbag[i],i);
    b.r=Math.min(b.r,r[i].r);            // never better than the starter on day one
    r.push(b);
  });
  // round 116 (engine 29): fifteen, the end of the bench a further step down and young (11_deep)
  if(bbDeepNext()){ const tbag=[]; [2,2,1,0].forEach((n,k)=>{for(let i=0;i<n;i++)tbag.push(k)}); rng.shuffle(tbag);
    POS.forEach((_,i)=>{ const e=makePlayer(rng,target-rng.range(BB29_LO[0],BB29_LO[1]),tbag[i],i); e.r=Math.min(e.r,r[BK(i)].r); r.push(e) }) }
  return natOn()?natDistinct(r):distinctSurnames(r);   // round 49: no surname twice on a new roster (core 21_names); round 116: from his country's names
}

const ANCHOR=0.10;
const ANCHOR_OF=Object.fromEntries(NCAAB_TEAMS.map(t=>[t.n,NCAAB_ELO(t)]));
/* engine 26: a program drifts back toward its level in the 64-team era (1985 on), not toward titles won in the 1960s and
   70s. The prior counts every title alike (7 points of pedigree each), so UCLA, ten of whose eleven came in 1964-75, sat
   at the top and won 14-18% of the titles in every career. Here a title before 1985 counts 2, not 7. Titles 1985-2025
   (40, with Louisville's 2013 as the data counts it): https://en.wikipedia.org/wiki/List_of_NCAA_Division_I_men%27s_basketball_champions */
const TITLES85={"Duke":5,"UConn":6,"North Carolina":4,"Kentucky":3,"Villanova":3,"Kansas":3,"Florida":3,"Louisville":2,
  "Indiana":1,"Michigan":1,"UNLV":1,"Arkansas":1,"UCLA":1,"Arizona":1,"Michigan State":1,"Maryland":1,"Syracuse":1,"Virginia":1,"Baylor":1};
const ANCHOR26_OF=Object.fromEntries(NCAAB_TEAMS.map(t=>[t.n,NCAAB_ELO(t)-Math.round(5*0.8*SPREAD*Math.max(0,t.titles-(TITLES85[t.n]||0)))]));

/* one newcomer at position i: the class's draw (developRoster), and the
   recruiting board's prospects, which come from exactly this */
function drawNewcomer(rng,C,i){
    const cls=rng.r()<0.62?0:1;
    // a focus concentrates the class: better where you aim, thinner elsewhere
    const bonus=(!C.focus.pos||C.focus.pos.indexOf(POS[i%POS.length].p)>=0)?C.focus.r:(C.focus.off||0);
    // ten-man rosters: a class has to replace what leaves, so recruits arrive
    // closer to the program's level than in football
    const np=makePlayer(rng,C.target-rng.range(1,8)-(C.deep?BB29_NC:0)+(C.coach.q*0.045)+bonus
      +(C.coach.rec||0)*0.5+(C.bud?C.bud.recruitBonus:0),cls,i%POS.length);
    if(C.focus.pot)np.pot=Math.min(99,np.pot+C.focus.pot);
    if(C.focus.dev)np.up=C.focus.dev;
    if(cls===0)np.rec=true;
    // a five-star: ready to play now, with a ceiling the NBA will come for.
    // The stronger the program, the likelier it lands one.
    if(cls===0&&rng.r()<Math.max(0.01,Math.min(0.45,(C.base-66)/40))*(C.deep?BB29_5S:1)){   // round 116: fifteen bring in about half again as many a year: the class's stars as before
      np.r=Math.round(Math.max(np.r,C.base+rng.gauss(0,3))); np.pot=Math.min(99,Math.round(np.r+16+rng.gauss(0,4)));
      if(typeof eng26==='function'&&eng26())np.r=Math.min(99,np.r);   // engine 26: a five-star at a top program could arrive at 100-101 (test/longrun.js)
      np.star5=true;
    }
    return np;
}
function developRoster(u,t,rng,focus,devMod,bud,featured,staff,board){
  focus=focus||{pos:null,r:0,pot:0}; devMod=devMod||0; bud=bud||null;
  const cls=(u.classAvg&&u.classAvg[t]!==undefined)?u.classAvg[t]:null;
  const coach=u.coach[t];
  const base=eloToRating(u.program[t]);
  const target=(u.classAvg&&u.classAvg[t]!==undefined)
    ? base*0.68+u.classAvg[t]*0.32     // recent classes feed the pipeline
    : base;
  const leaving=[], arriving=[];
  const roster=u.roster[t];
  if(roster.length<POS.length*2){          // older save: give it a two-deep
    POS.forEach((_,i)=>{
      if(!roster[BK(i)]){
        const b=makePlayer(rng,target-rng.range(6,17),rng.int(3),i);
        b.r=Math.min(b.r,roster[i].r); roster[BK(i)]=b;
      }
    });
  }
  // round 116: fifteen from the summer that starts an engine 29 season (an old career fills here: three walk-ons and
  // young men a further step down at each spot)
  if(bbDeepNext()&&roster.length<3*POS.length){ while(roster.length<2*POS.length)roster.push(null);
    POS.forEach((_,i)=>{ const b=roster[BK(i)]; const e=makePlayer(rng,target-rng.range(BB29_LO[0],BB29_LO[1]),rng.int(2),i); if(b)e.r=Math.min(e.r,b.r); roster[i+2*POS.length]=e }) }
  const deep=roster.length>=3*POS.length;
  // a man gone from slot j: the men behind him at his spot move up a place and a newcomer arrives at the end of it
  const upFrom=j=>{ const s=j%POS.length; let k=Math.floor(j/POS.length); for(;k<2;k++)roster[s+k*POS.length]=roster[s+(k+1)*POS.length]; const n=newcomer(s); roster[s+2*POS.length]=n; arriving.push(n) };
  const C={target:target,coach:coach,focus:focus,bud:bud,base:base,deep:deep};
  // the default newcomer is always drawn (the season's own dice); your board may replace him
  const newcomer=(i)=>rbSign(board,t,u.year,i,drawNewcomer(rng,C,i));
  /* the summer that starts a 60.999 season: everyone who was here ages one year, once. The loop changes the roster as it
     walks it, so a newcomer put further down was reached and aged before he had played (freshmen fell from 26% of
     basketball's rosters to 6%), and a man moved up into a place already passed was never aged (measured 31 December 2026) */
  const ageOnce=ENGINE_NOW>=60.999, aged=ageOnce?new Set():null;
  for(let i=0;i<roster.length;i++){
    const pl=roster[i];
    if(!pl)continue;
    if(ageOnce){ if(aged.has(pl)||arriving.indexOf(pl)>=0)continue; aged.add(pl) }
    if(pl.c>=3){                                   // senior graduates
      leaving.push({n:pl.n,p:pl.p,r:pl.r,c:pl.c,pot:pl.pot,starter:i<POS.length,
                    car:pl.car||null, from:pl.from||null, peak:pl.peak||pl.r,
                    idx:i%POS.length});
      if(deep)upFrom(i);   // engine 29: the men behind move up, the newcomer at the end of the bench
      else if(i<POS.length){
        // the backup steps up, and a new man arrives behind him
        roster[i]=roster[BK(i)];
        roster[BK(i)]=newcomer(i);
        arriving.push(roster[BK(i)]);
      }else{
        roster[i]=newcomer(i); arriving.push(roster[i]);
      }
    }else{
      // development: biggest jumps early, capped by potential, nudged by coaching
      const base=[6.2,4.0,2.2][pl.c];
      const feat=(featured!==undefined&&featured!==null&&featured===i)?3.8:0;
      // everyone plays both ends: both assistants shape a player's development
      const side=staff?((staff.oc||0)+(staff.dc||0))/2:0;
      let g=rng.gauss(base+coach.q*0.035+devMod+(pl.up||0)+feat+(side||0)+(typeof moraleDev==="function"?moraleDev(pl):0),3.0);   // round 111: a happy, professional player grows a touch faster
      pl.r=Math.round(Math.max(30,Math.min(pl.pot,pl.r+g)));
      pl.peak=Math.max(pl.peak||0,pl.r);
      pl.c++;
      // the best leave early for the NBA, the very best after one season
      let keepOdds=bud?Math.max(0,1-bud.retention):1;
      if(featured!==undefined&&featured!==null&&featured===i)keepOdds*=0.34;
      // NBA teams draft ceilings: what he is, and more what he could be
      const ready=0.45*pl.r+0.55*Math.max(pl.r,pl.pot);
      if(!pxOn() && ready>=77 && rng.r() < Math.min(0.95,((ready-75)/8)*(pl.c===1?1.4:1))*keepOdds){   // engine 26: decided at the window (pxPro)
        const wasFeatured=(featured!==undefined&&featured!==null&&featured===i);
        leaving.push({n:pl.n,p:pl.p,r:pl.r,c:pl.c-1,pot:pl.pot,early:true,featured:wasFeatured,
                      starter:i<POS.length, car:pl.car||null, from:pl.from||null,
                      peak:pl.peak||pl.r, idx:i%POS.length});
        if(wasFeatured)u.pipeline=(u.pipeline||0)+1;
        if(deep)upFrom(i);
        else if(i<POS.length){
          roster[i]=roster[BK(i)];
          roster[BK(i)]=newcomer(i);
          arriving.push(roster[BK(i)]);
        }else{ roster[i]=newcomer(i); arriving.push(roster[i]) }
      }
    }
    if(ageOnce&&roster[i]!==pl)i--;   /* the man who moved up into this place is still to be aged */
  }
  POS.forEach((_,i)=>{
    const s=roster[i], b=roster[BK(i)];
    if(s&&b&&b.r>s.r+2){roster[i]=b;roster[BK(i)]=s}   // clear upgrade wins the job
    // round 116 (fifteen): a newcomer arrives at the end of the bench, and a clear upgrade climbs as far as he's better
    // (a five-star sat behind two men and left for the pros from there: the starters' best fell 3 points over a career)
    if(deep){ const j3=i+2*POS.length; const b2=roster[BK(i)], e=roster[j3]; if(b2&&e&&e.r>b2.r+2){ roster[BK(i)]=e; roster[j3]=b2 }
      const s2=roster[i], b3=roster[BK(i)]; if(s2&&b3&&b3.r>s2.r+2){ roster[i]=b3; roster[BK(i)]=s2 } }
  });
  if(board)rbSettle(roster,arriving);
  return {leaving:leaving,arriving:arriving,board:board?rbReport(board):null};
}

function classLabel(rank,total){
  const pct=rank/total;
  if(rank<=10)return "Top-10 class";
  if(rank<=25)return "Top-25 class";               // the label is the rank: No. 52 of 365 is not top 25
  if(pct<=0.45)return "Above average";
  if(pct<=0.75)return "Middling";
  return "Thin class";
}

/* ---- realignment ---- */
/* Money moves programs. Every few years the strongest independents-in-waiting
   get poached upward and the weakest P4 members get left behind. */
function realign(u,rng,year){
  if(!u.conf)syncConf(u);
  const size=c=>NAMES.filter(t=>u.conf[t]===c).length;
  const moves=[];
  const P4L=LEAGUE.playoff.autoBids;
  const G6L=LEAGUE.conf.autoBidPool;
  const n=1+rng.int(3);
  for(let k=0;k<n;k++){
    // a strong Group of 6 program gets the call up
    const cands=NAMES.filter(t=>G6L.indexOf(u.conf[t])>=0 && u.program[t]>=1600)
      .sort((a,b)=>u.program[b]-u.program[a]).slice(0,8);
    if(!cands.length)break;
    const mover=rng.pick(cands);
    const dest=P4L.filter(c=>size(c)<20).sort((a,b)=>{
      const pa=NAMES.filter(t=>u.conf[t]===a).reduce((s,t)=>s+u.program[t],0)/Math.max(1,size(a));
      const pb=NAMES.filter(t=>u.conf[t]===b).reduce((s,t)=>s+u.program[t],0)/Math.max(1,size(b));
      return pa-pb;
    })[0];
    if(!dest||size(u.conf[mover])<=8)continue;
    moves.push({team:mover,from:u.conf[mover],to:dest});
    u.conf[mover]=dest;
  }
  syncConf(u);
  if(moves.length){u.realignLog=u.realignLog||[];u.realignLog.push({year:year,moves:moves})}
  return moves;
}

/* Each focus is a trade (measured over 8 careers: within noise of "Best
   available" at 3 and 5 years; "Chase upside" behind in year 1, ahead by
   year 5). r: recruits at the focus positions, off: everywhere else. */
const RECRUIT_FOCUS={
  balanced:{l:"Best available", d:"Take the best player on the board at every spot.",
            pos:null, r:0, pot:0},
  trenches:{l:"Bigs",            d:"Size and rebounding at forward and centre, at the cost of the guards.",
            pos:["PF","C"], r:8, off:-5, pot:0},
  skill:   {l:"Guards",          d:"Ball handlers and shooters, at the cost of size inside.",
            pos:["PG","SG","SF"], r:6, off:-5, pot:0},
  upside:  {l:"Chase upside",    d:"Raw prospects with ceilings. Weaker next year, dangerous in three or four.",
            pos:null, r:-7, pot:14, dev:3.4}
};

/* ============ program budget ============ */
/* A fixed pool each offseason. Everything you fund is something you didn't. */
const BUCKETS=[
 {k:"recruit",  l:"Recruiting",   d:"Better players sign. Pays off in two or three years."},
 {k:"develop",  l:"Development",  d:"Strength staff and position coaches. Your current roster grows faster."},
 {k:"facility", l:"Facilities",   d:"Permanent. Compounds quietly for as long as you're here."},
 {k:"retention",l:"Retention/NIL",d:"Keep your stars from leaving early for the draft."}
];

function budgetPool(u,t,wins){
  const base=6+Math.round((u.program[t]-1150)/150);
  const success=wins>=11?3:wins>=9?2:wins>=7?1:0;
  const fac=Math.floor((u.facility&&u.facility[t]?u.facility[t]:0)/22);
  return Math.max(6,Math.min(20,base+success+fac));
}

function applyBudgetRead(alloc){
  return {recruitBonus:(alloc.recruit||0)*0.30,
          devBonus:(alloc.develop||0)*0.46,
          retention:Math.min(0.62,(alloc.retention||0)*0.055)};
}

function applyBudget(u,t,alloc){
  u.facility=u.facility||{};
  u.facility[t]=(u.facility[t]||0)+(alloc.facility||0)*2.4;
  return {
    recruitBonus:(alloc.recruit||0)*0.30,
    devBonus:(alloc.develop||0)*0.46,
    retention:Math.min(0.62,(alloc.retention||0)*0.055),
    facility:Math.min(520,u.facility[t])
  };
}

/* ---- the transfer portal ----
   Who enters is known when the season ends (so the offseason screen can show
   them): backups stuck behind a clearly better starter, who want minutes, and
   about one in twelve of the stars at small programs, moving up (more drained
   the mid-majors and made first-round upsets rarer than history: bb-march). Seniors
   graduate instead. Keys identify a player across the offseason. */
const portalKey=(t,p)=>t+"|"+p.n+"|"+p.p;
const portalHash=x=>{let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return (Math.abs(h)%1000)/1000};
function portalEntrants(u){
  const out=[];
  NAMES.forEach(t=>{const R=u.roster[t];
    POS.forEach((P,i)=>{const st=R[i], bk=R[BK(i)];
      if(bk&&st&&bk.c<=2&&bk.r>=55&&st.r>=bk.r+4)
        out.push({key:portalKey(t,bk),from:t,n:bk.n,p:bk.p,r:bk.r,pot:bk.pot,c:bk.c,why:"wants more minutes"});
      if(st&&st.c<=2&&st.r>=72&&(u.program[t]||1500)<1600&&portalHash(t+st.n+u.year)<0.08)
        out.push({key:portalKey(t,st),from:t,n:st.n,p:st.p,r:st.r,pot:st.pot,c:st.c,why:"moving up"});
    })});
  return out.sort((a,b)=>b.r-a.r);
}
/* a transfer takes a spot at his position if he's better than who is there;
   whoever he pushes off the end leaves the program */
/* Will a transfer pick you? Like the recruiting board: the further he is
   above what your program usually gets, and the further down from his old
   program you are, the less likely. It was certain, so Rice took the top of
   the portal (an 87 from UCLA) and went 27-1 (Ian); the computer's programs
   can't sign a player from a program 60+ points above them at all. */
const PORTAL_MAX=3;                                  // a coach's own signings in one summer (the computer's take two)
function portalChance(u,t,e){
  const typ=eloToRating(u.program[t]||1500), up=Math.max(0,(u.program[e.from]||1500)-(u.program[t]||1500));
  return Math.max(0.05,Math.min(0.9,0.85-0.05*Math.max(0,e.r-typ)-0.0015*up));
}
function portalChanceWord(c){ return c>=0.7?"likely":c>=0.4?"a battle":"a long shot" }
function portalPlace(R,pl){
  const i=POS.findIndex(P=>P.p===pl.p); if(i<0)return {ok:false};
  if(R.length>=3*POS.length){ const S=[i,i+POS.length,i+2*POS.length], k=S.findIndex(j=>!R[j]||pl.r>R[j].r); if(k<0)return {ok:false};   // round 116 (fifteen): in by rating, the end of the bench out
    const out=R[S[2]]; for(let m=2;m>k;m--)R[S[m]]=R[S[m-1]]; R[S[k]]=pl; return {ok:true,out:out,start:k===0} }
  if(!R[i]||pl.r>R[i].r){const out=R[BK(i)]; R[BK(i)]=R[i]; R[i]=pl; return {ok:true,out:out,start:true}}
  if(!R[BK(i)]||pl.r>R[BK(i)].r){const out=R[BK(i)]; R[BK(i)]=pl; return {ok:true,out:out,start:false}}
  return {ok:false};
}
function runPortal(u,rng,entrants,U_CH,report){
  const moved=[], touched=new Set();
  const P={in:{},out:{},targets:{}}; const push=(o,t,x)=>{(o[t]=o[t]||[]).push(x)};
  // they leave: each program signs a freshman in the spot
  entrants.forEach(e=>{
    const R=u.roster[e.from], i=R.findIndex(p=>p&&portalKey(e.from,p)===e.key);
    if(i<0)return;                                   // graduated or gone to the NBA
    const pl=R[i]; R[i]=makePlayer(rng,eloToRating(u.program[e.from])-rng.range(4,10),0,i%POS.length);
    pl.yrsHere=0; moved.push({e:e,pl:pl}); touched.add(e.from);
    push(P.out,e.from,{n:pl.n,p:pl.p,r:pl.r,why:e.why});
  });
  const taken=new Set(), count={};
  const sign=(t,m)=>{const res=portalPlace(u.roster[t],m.pl); if(!res.ok)return res;
    taken.add(m.e.key); count[t]=(count[t]||0)+1; touched.add(t);
    push(P.in,t,{n:m.pl.n,p:m.pl.p,r:m.pl.r,from:m.e.from,start:res.start});
    if(res.out)push(P.out,t,{n:res.out.n,p:res.out.p,r:res.out.r,why:"lost his spot to a transfer"});
    return res};
  // people's targets first, in their order
  Object.keys(U_CH).forEach(t=>{const ch=U_CH[t]; if(!ch||!ch.portal||!ch.portal.length)return;
    P.targets[t]=ch.portal.map(k=>{
      const m=moved.find(x=>x.e.key===k&&!taken.has(k)), nm=k.split("|")[1];
      if(!m)return {n:nm,got:false,why:"didn't enter the portal after all (or went elsewhere first)"};
      if(m.e.from===t)return {n:nm,got:false,why:"he's leaving you"};
      if((count[t]||0)>=PORTAL_MAX)return {n:nm,got:false,why:`you'd already signed ${PORTAL_MAX}: that's the limit for one summer`};
      // his decision, on its own dice (a hash: no other program's draws change)
      if(portalHash(k+"|"+t+"|"+u.year)>=portalChance(u,t,m.e))return {n:nm,got:false,why:"chose another program"};
      const res=sign(t,m);
      return res.ok?{n:nm,got:true,start:res.start}:{n:nm,got:false,why:`no room at ${m.pl.p}: your players there are better`};
    })});
  // then the computer's programs, strongest first, two transfers at most each
  const people=new Set(Object.keys(U_CH));
  const order=NAMES.filter(t=>!people.has(t)).sort((a,b)=>u.program[b]-u.program[a]);
  moved.filter(m=>!taken.has(m.e.key)).forEach(m=>{
    const from=u.program[m.e.from]||1500;
    // many suitors: he picks among the programs that want him (not always
    // the strongest, which would hand the same programs the best every year)
    const suitors=[];
    for(const t of order){
      if(t===m.e.from||(count[t]||0)>=2||u.program[t]<from-60)continue;
      const R=u.roster[t], i=POS.findIndex(x=>x.p===m.pl.p);
      // a player leaving for minutes goes where he'll start; a star moving up
      // can also take a clear bench upgrade at a bigger program
      const starts=i>=0&&m.pl.r>(R[i]?R[i].r:0);
      const bench=i>=0&&m.e.why==="moving up"&&m.pl.r>(R[BK(i)]?R[BK(i)].r:0)+3;
      if(!starts&&!bench)continue;
      suitors.push(t); if(suitors.length>=12)break;
    }
    if(suitors.length)sign(suitors[rng.int(suitors.length)],m);
  });
  // nobody signed him: mark his entry (he's listed once, when he left; Instinct saw him twice)
  moved.filter(m=>!taken.has(m.e.key)).forEach(m=>{ const x=(P.out[m.e.from]||[]).find(o=>o.n===m.pl.n&&!o.unsigned);
    if(x)x.unsigned=true; else push(P.out,m.e.from,{n:m.pl.n,p:m.pl.p,r:m.pl.r,why:m.e.why,unsigned:true}) });
  report.portal=P;
  if(typeof S!=="undefined"&&S)S.lastPortalIn=P.in;          // for tests: every program's transfers in
  return touched;
}

function offseasonRosters(u,rng,healthy,elo,rec,choices){
  /* One human or several: each coached program gets its own choices. */
  const U_CH = choices.users || (choices.userTeam?{[choices.userTeam]:choices}:{});
  const chFor = t=>U_CH[t]||null;
  const leavers={};
  choices=choices||{};
  const market=pxOn()?pxMarket(u,rec,U_CH,false):null;   // engine 26: the spring window, every program's money (core 92_market)
  const entrants=market?[]:portalEntrants(u);       // decided as the season ended
  const risers=[],fallers=[],churn={};
  const ut=choices.userTeam;
  if(typeof eng26==="function"&&eng26())programRecentre26(u);   // engine 26: the programs' spread held to the opening one (core 20_engine)

  if(ut&&choices.coach){
    const c=choices.coach;
    u.coach[ut]={n:c.n,q:c.q,t:0,hired:true,arch:c.arch,rec:c.rec||0};
  }

  NAMES.forEach(t=>{
    const before=u.program[t];
    const c=u.coach[t];
    u.program[t]+=RECRUIT*(elo[t]-u.program[t])
                 +c.q*COACH_BUILD
                 +rng.gauss(0,PROG_NOISE*iscale(u.program[t]));
    // resources anchor a program: conference money, arena, recruiting reach.
    // A mid-major can rise, and a blue blood can fall, but both drift back
    // toward their structural level unless results keep them there.
    u.program[t]+=ANCHOR*((typeof eng26==="function"&&eng26()?ANCHOR26_OF:ANCHOR_OF)[t]-u.program[t]);
    u.program[t]=Math.max(P_FLOOR,Math.min(P_CEIL,u.program[t]));
    c.t++;
    const ch=chFor(t);
    const focus=(ch&&ch.recruit)?ch.recruit:"balanced";
    let devMod=(ch&&ch.phil&&PHILOSOPHY[ch.phil])?PHILOSOPHY[ch.phil].dev:0;
    let bud=null;
    if(ch&&ch.budget&&!market){
      bud=applyBudget(u,t,ch.budget);
      devMod+=bud.devBonus;
      u.program[t]+=bud.facility*0.20;      // facilities lift the program itself
    }
    const ocq=(u.oc&&u.oc[t])?stfQ(u.oc[t],"oc","teach"):0, dcq=(u.dc&&u.dc[t])?stfQ(u.dc[t],"dc","teach"):0;
    churn[t]=developRoster(u,t,rng,RECRUIT_FOCUS[focus],devMod,bud,
                           ch?ch.featured:null,
                           {oc:ocq*0.030, dc:dcq*0.030},
                           ch&&ch.board&&ch.board.length?ch.board.map(x=>Object.assign({},x)):null);
    leavers[t]=churn[t].leaving;
    // underclassmen who declared at the window, and seniors a transfer passed: the draft takes them with the rest
    if(market&&market.pro[t])market.pro[t].forEach(x=>leavers[t].push({n:x.pl.n,p:x.pl.p,r:x.r,c:x.pl.c||0,pot:x.pl.pot,early:true,
      featured:x.featured,starter:x.k<POS.length,car:x.pl.car||null,from:x.pl.from||null,peak:Math.max(x.pl.peak||0,x.r),idx:x.k%POS.length}));
    if(market&&market.grad[t])market.grad[t].forEach(pl=>leavers[t].push({n:pl.n,p:pl.p,r:pl.r,starter:false,
      car:pl.car||null,from:pl.from||null,peak:pl.peak||pl.r,idx:pl.i%POS.length}));
    u.trueBase[t]=rE29(u.roster[t])   // round 116: on the engine the season will play
                 +(c.t<=1?ROOKIE_DIP:0)
                 +rng.gauss(0,ROSTER_NOISE);
    u.perceived[t]=0.58*elo[t]+0.42*u.program[t]+rng.gauss(0,PERCEPT_N);
    const d=u.program[t]-before;
    if(d>35)risers.push([t,Math.round(d)]);
    if(d<-35)fallers.push([t,Math.round(d)]);
  });

  /* The transfer portal: players move between programs. */
  const portalReport={}, preElo={};
  NAMES.forEach(t=>preElo[t]=rE29(u.roster[t]));
  const touched=market?new Set():runPortal(u,rng,entrants,U_CH,portalReport);
  // strength moves by exactly what the portal changed (the rest, noise included, stays)
  touched.forEach(t=>{u.trueBase[t]+=rE29(u.roster[t])-preElo[t]});

  /* Draft night: everyone who left the college game gets sorted out. */
  const draftResult=runDraft(u,rng,u.year,leavers);
  recordAlumni(u,u.year,draftResult.pool);

  /* Every program signs a class each year, whether or not a freshman starts.
     Quality tracks program pull, the coach's recruiting, and your stated focus. */
  u.classAvg=u.classAvg||{};
  const incoming=[];
  NAMES.forEach(t=>{
    const c=u.coach[t];
    const ch2=chFor(t);
    const focus=(ch2&&ch2.recruit)?RECRUIT_FOCUS[ch2.recruit]:RECRUIT_FOCUS.balanced;
    const q=eloToRating(u.program[t])
           +c.q*0.055 +(c.rec||0)*0.55
           +(focus.r||0)*0.45 +(focus.pot||0)*0.12
           +((ch2&&ch2.budget&&!market)?applyBudgetRead(ch2.budget).recruitBonus*0.6:0)
           +((ch2&&u.pipeline)?Math.min(4.5,u.pipeline*1.5):0)
           +rng.gauss(0,2.6);
    const signed=6+Math.round(rng.range(0,3));
    incoming.push([t,q,signed]);
    // classes compound: what you sign now shapes who is available later
    const prev=u.classAvg[t]!==undefined?u.classAvg[t]:q;
    u.classAvg[t]=prev*0.62+q*0.38;
  });
  incoming.sort((a,b)=>b[1]-a[1]);
  const classes={};
  incoming.forEach(([t,av,n],i)=>{
    classes[t]={avg:Math.round(av),n:n,rank:i+1,of:incoming.length,
                l:classLabel(i+1,incoming.length)};
    if(churn[t]&&churn[t].board&&churn[t].board.length)classes[t].board=churn[t].board;
  });
  const early={};
  NAMES.forEach(t=>{const x=churn[t].leaving.filter(y=>y.early); if(x.length)early[t]=x});

  if(ut&&choices.phil)u.phil=choices.phil;
  u.year++;
  const realigned=[];                          // conferences stay as they are
  risers.sort((a,b)=>b[1]-a[1]); fallers.sort((a,b)=>a[1]-b[1]);
  // for tests: the whole window, kept off the save (it holds every program's window: a few hundred KB)
  if(market&&typeof S!=="undefined"&&S)Object.defineProperty(S,"lastMarket",{value:market,writable:true,configurable:true,enumerable:false});
  return {risers:risers.slice(0,5),fallers:fallers.slice(0,5),
          churn:churn,classes:classes,early:early,realigned:realigned,
          draft:draftResult, portal:portalReport.portal, market:market};
}

LEAGUE.offseason={
  newRoster:makeRoster,         // (rng, programElo) -> roster
  run:offseasonRosters,         // (u, rng, healthy, elo, rec, choices) -> report
  recruitFocus:RECRUIT_FOCUS,   // the choices offered on the offseason screen
  budget:{buckets:BUCKETS, pool:budgetPool},
  /* the league's offseason choices, as the offseason screen starts them */
  open(u,t,wins){
    if(pxOn())return {pool:0, picks:{recruit:"balanced", keep:{}, offers:[]}};   // engine 26: the market's choices
    const pool=budgetPool(u,t,wins);
    return {pool:pool, picks:{recruit:"balanced", portal:[],
      budget:{recruit:Math.ceil(pool/4),develop:Math.floor(pool/4),
              facility:Math.floor(pool/4),retention:pool-Math.ceil(pool/4)-2*Math.floor(pool/4)}}};
  },
  /* ...and as run() reads them */
  choices(P){ return {board:rbChoices(S.myTeam,P), recruit:P.recruit, budget:P.budget, portal:P.portal||[], keep:P.keep||{}, offers:P.offers||[]} },
  portalPreview:portalEntrants,                 // who is likely to enter, for the screen
  /* a new career on engine 26: the programs' standing starts at their 64-team-era level too (the rosters, coaches and
     this season's strength are as drawn; UCLA's program starts 58 Elo lower, Kentucky's 29). No dice. */
  init(u){ if((u.engV||0)>=26)NAMES.forEach(t=>{ const d=(ANCHOR26_OF[t]||0)-(ANCHOR_OF[t]||0); if(d){ u.program[t]+=d; u.perceived[t]+=d } }) }
};

/* the roster economy (core 92_market, engine 26): men's basketball's part of the House settlement's cap, and the window.
   Sources: the cap is $21.3M in 2026-27 (https://insidetheloudhouse.com/syracuse-will-pay-its-athletes-the-maximum-amount-allowed-21-3-million-next-season),
   about 15% of it to men's basketball at most schools (the common 75/15/5/5 split:
   https://africa.espn.com/college-sports/story/_/id/45469494/ncaa-settlement-done-divide-spoils); with the collectives,
   eleven programs are spending $20M or more on their 2026-27 rosters, where only Kentucky and Louisville did in 2025-26
   (CBS Sports via Bleacher Report, Oct 2026: https://bleacherreport.com/articles/25517245-duke-unc-kentucky-headline-tier-1-schools-spending-20m-cbb-rosters-new-cbs-report-says);
   2,033 men's players had entered the portal by April 10, 2025, about 35% of D-I rosters, after 2,088 in 2024
   (https://frontofficesports.com/article/more-than-2000-mens-basketball-players-have-entered-transfer-portal/); the 2026
   window ran 15 days, April 7-21, and 1,500 entered on its first day
   (https://bleacherreport.com/articles/25415606-college-basketball-transfer-portal-sees-1500-mens-player-entries-1st-day-window) */
LEAGUE.market={
  sport:"men's basketball", share:0.15,
  p4:["ACC","Big East","Big Ten","Big 12","SEC"],
  // a high-major: the cap's basketball share ($3.2M) and a collective that grows with the program, past $20M at the top;
  // a mid-major a few hundred thousand to a couple of million
  p4Base:3, p4Top:19, p4lo:1780, p4span:300, g6Base:0.2, g6Top:2.3, g6lo:1350, g6span:300,
  twoDeep:0.9,                       // the ten are most of a fifteen-man roster's money
  // what the open market pays a year: a star $3-5M, a high-major starter several hundred thousand, a mid-major starter
  // tens of thousands
  v0:1.5, r0:82, k:8, floor:0.01, pos:{},
  // the pull up a level: a mid-major star who'd start at a high-major, or a high-major star below the contenders
  upRef:1780, upTop:2000, upAbove:6,
  base:0.30, rosterLimit:15, window:"15 days in April", maxIn:4, depth:"top ten", when:"spring", draft:"NBA draft",
  // the early-entry rule developRoster used (NBA teams draft ceilings), on the rating he'd reach this summer: decided
  // with the window, so a player paid to stay isn't then lost to the draft
  pro(pl){ const c=pl.c||0, rE=Math.min(pl.pot||pl.r,pl.r+[6.2,4.0,2.2][c]), ready=0.45*rE+0.55*Math.max(rE,pl.pot||rE);
    return ready>=77?{p:Math.min(0.95,((ready-75)/8)*(c===0?1.4:1)),r:Math.round(rE)}:null }
};

/* What a season is judged against, and how it is graded. The grade reads the
   result line from seasonResult. */
LEAGUE.goals={
  /* what the job demands, by program strength: wins over a 30-game season,
     and par for March (how far into the NCAA tournament the job expects) */
  byWins:true,
  /* engine 25: from what the season's own chances say this roster should win (core expectedWins) */
  expectations(p,xw){
    if(xw!=null){ const w=Math.round(xw);
      if(xw>=24)return {w:w,par:1.2,l:"A deep March run. The Sweet 16 is the floor.",t:"SECOND WEEKEND"};
      if(xw>=21)return {w:w,par:0.6,l:"Make the NCAA tournament and win a game when you get there.",t:"WIN IN MARCH"};
      if(xw>=18)return {w:w,par:0.2,l:"Get into the field. Selection Sunday should be a good day.",t:"DANCE"};
      if(xw>=14.5)return {w:w,par:0,l:"A winning season and a real run at the conference title.",t:"CONTEND"};
      return {w:w,par:0,l:"Show progress. A winning conference record would be real movement.",t:"BUILD SOMETHING"} }
    if(p>=1950)return {w:24,par:1.2,l:"A deep March run. The Sweet 16 is the floor.",t:"SECOND WEEKEND"};
    if(p>=1800)return {w:21,par:0.6,l:"Make the NCAA tournament and win a game when you get there.",t:"WIN IN MARCH"};
    if(p>=1650)return {w:18,par:0.2,l:"Get into the field. Selection Sunday should be a good day.",t:"DANCE"};
    if(p>=1480)return {w:15,par:0,l:"A winning season and a real run at the conference title.",t:"CONTEND"};
    return {w:11,par:0,l:"Show progress. A winning conference record would be real movement.",t:"BUILD SOMETHING"};
  },
  /* where the March part stands, clause by clause, as it happens (Instinct: "Get into the field" still read "still
     to do" on Selection Sunday, after an Opening Round win and in the Sweet 16) */
  clauseLine(e,my){
    if(!e.par)return null;
    const sea=SEA, inF=sea.field&&sea.field.indexOf(my)>=0, picked=sea.field&&sea.field.length>0;
    const wins=NCAA_ROUNDS.filter(r=>r!=="open").reduce((n,r)=>n+((sea.rounds&&sea.rounds[r])||[]).filter(g=>g.winner===my).length,0);
    const want=e.par>=1.2?2:e.par>=0.6?1:0, what=want===2?"reach the Sweet 16":want===1?"win a game in the tournament":"";
    if(!picked)return typeof sea.marchHope==="function"&&!sea.marchHope(my)?`Missed the field: out of the conference tournament, and too far down for an at-large bid.`:`Still to do: get into the field. Selection Sunday decides.`;
    if(!inF)return `Missed the field.`;
    if(wins>=want)return want?`In the field, and ${want===2?"into the Sweet 16":"a tournament win"}: done.`:`In the field: done.`;
    const alive=!((sea.rounds&&NCAA_ROUNDS.some(r=>(sea.rounds[r]||[]).some(g=>g.loser===my))));
    return alive?`In the field: done. Still to do: ${what}.`:`In the field, but out before you could ${what}.`;
  },
  isTitle(result){ return /NATIONAL/i.test(result) },
  firstTitle:"First national title of your tenure.",
  grade(wins,losses,result,exp){
    // no result yet (a season in progress, as the seat badge asks): March at par
    const march=!result?(exp.par||0):/NATIONAL/i.test(result)?5:/national championship/i.test(result)?3.6:/Final Four/.test(result)?3:
      /Elite Eight/.test(result)?2.3:/Sweet 16/.test(result)?1.6:/Second Round/.test(result)?0.9:
      /First Round/.test(result)?0.4:/Opening Round/.test(result)?0.2:/Made the NCAA/.test(result)?Math.max(0.3,exp.par||0):
      /^Won the/.test(result)?0.8:-(exp.par>=0.2?1.0:0);
    let s=(wins-exp.w)*0.32+march-(exp.par||0);
    if(wins<losses)s-=(exp.w>=15?1.0:0.2);
    const g=s>=4?"A+":s>=2.6?"A":s>=1.6?"A-":s>=0.9?"B+":s>=0.2?"B":s>=-0.6?"B-":
            s>=-1.4?"C+":s>=-2.2?"C":s>=-3.2?"C-":s>=-4.4?"D":"F";
    const l=s>=2.6?"Far beyond what anyone expected.":
            s>=0.9?"Ahead of schedule.":
            s>=-0.6?"About what was expected.":
            s>=-2.2?"Short of the mark.":
            "A bad year, and everyone knows it.";
    return {g:g,l:l,miss:s<-0.6};                 // "Short of the mark" or worse
  }
};

/* ---- the history book: what only college football records ---- */
LEAGUE.historyExtras=function(sea,off,my){
  const x=historyExtras0(sea,off,my); if(off.market)x.market=pxHistory(off.market,my); return x };   // engine 26's window, when it ran
function historyExtras0(sea,off,my){
  const bowlOf={}; sea.bowls.forEach(g=>{
    bowlOf[g.winner]=["W",g.title]; bowlOf[g.loser]=["L",g.title]});
  return {id:"ncaab", bowls:bowlOf,
    draft:(off.draft&&off.draft.picks)?off.draft.picks
      .filter(d=>d.team===my||d.draft.round<=1)
      .slice(0,40).map(d=>({n:d.n,p:d.p,team:d.team,peak:d.peak||d.r,
        early:!!d.early,c:d.c,d:d.draft})):[],
    // only the teams people coach: the screens show nothing else, and all 365
    // cost 85,000 characters a season in the save
    bracket:typeof packBracket==="function"?packBracket(sea):null,
    classes:mineOnly(off.classes), early:mineOnly(off.early), realigned:off.realigned||[],
    portal:off.portal?{in:mineOnly(off.portal.in), out:mineOnly(off.portal.out), targets:mineOnly(off.portal.targets)}:null};
};
/* a version-1 entry's college-only fields */
LEAGUE.migrateHistory=function(h){
  return {id:"cfb", bowls:h.bowls||{}, draft:h.draft||[], classes:h.classes||{},
          early:h.early||{}, realigned:h.realigned||[]};
};
/* one season of a team's history, in a line */
function mineOnly(o){
  if(!o)return {}; const out={};
  const people=(S.coaches&&S.coaches.length?S.coaches.map((c,i)=>i===(S.turn||0)?S.myTeam:c.myTeam):[S.myTeam]);
  people.concat([S.myTeam]).forEach(t=>{if(o[t])out[t]=o[t]});
  return out;
}
/* one season in a line, for a team's history: how March went */
LEAGUE.seasonLine=function(h,t,r,seed){
  if(h.champion===t)return "National champions"+(seed?" \u00b7 a "+seed+" seed":"");
  if(h.pnote&&h.pnote[t])return h.pnote[t].replace("NCAA tournament \u2014 ","NCAA: ")+(seed?" \u00b7 "+seed+" seed":"");
  if(seed)return "NCAA tournament, "+seed+" seed";
  if(h.groupChamps&&Object.keys(h.groupChamps).some(c=>h.groupChamps[c]===t))return "Conference tournament champions";
  return r[0]>r[1]?"No NCAA bid":"Losing season";
};
/* the mean a freshman newcomer at position i is drawn around (developRoster's
   newcomer, with this focus and recruiting budget): the board's prospects use it */
/* the context a newcomer is drawn in (developRoster's), with these choices: the board's prospects use it */
LEAGUE.offseason.recruitCtx=function(u,t,P){
  const base=eloToRating(u.program[t]), target=(u.classAvg&&u.classAvg[t]!==undefined)?base*0.68+u.classAvg[t]*0.32:base;
  const focus=RECRUIT_FOCUS[(P&&P.recruit)||"balanced"]||{pos:null,r:0,pot:0};
  return {target:target, coach:u.coach[t]||{q:0}, focus:focus, bud:P&&P.budget?applyBudgetRead(P.budget):null, base:base};
};
