/* ============ offseason: college football ============ */
/* Players arrive as freshmen, develop for up to four years, and leave by
   graduating or declaring early. Programs sign a class every year, spend a
   budget, drift in prestige, and now and then change conferences. The core
   asks the league for a starting roster and for one offseason at a time. */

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
  // engine 33 (round 119; football 11_deep): the third and fourth men at each spot, young and a further step down
  if(fbDeepNext())[2,3].forEach(k=>{ const tb=[]; [0,1,3,6].forEach((n,c)=>{ for(let i=0;i<n;i++)tb.push(3-c) }); while(tb.length<POS.length)tb.push(0); rng.shuffle(tb);
    POS.forEach((_,i)=>{ const lo=FB32_LO[k-2], e=makePlayer(rng,target-rng.range(lo[0],lo[1]),tb[i],i); e.r=Math.min(e.r,r[i+(k-1)*POS.length].r); r.push(e) }) });
  return distinctSurnames(r);   // round 49: no surname twice on a new roster (core 21_names)
}

/* one newcomer at position i: the class's draw (developRoster), and the
   recruiting board's prospects, which come from exactly this */
function drawNewcomer(rng,C,i){
    const cls=rng.r()<0.62?0:1;
    // a focus concentrates the class: better where you aim, thinner elsewhere
    const bonus=(!C.focus.pos||C.focus.pos.indexOf(POS[i%POS.length].p)>=0)?C.focus.r:(C.focus.off||0);
    const np=makePlayer(rng,C.target-rng.range(4,14)-(C.deep?FB33_NC:0)+(C.coach.q*0.045)+bonus
      +(C.coach.rec||0)*0.5+(C.bud?C.bud.recruitBonus:0),cls,i%POS.length);
    if(C.focus.pot)np.pot=Math.min(99,np.pot+C.focus.pot);
    if(C.focus.dev)np.up=C.focus.dev;
    if(cls===0)np.rec=true;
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
  // engine 33 (round 119): forty from the summer that starts an engine 33 season (an old career fills here: young men a
  // further step down at the third and fourth places of each spot)
  if(fbDeepNext()&&roster.length<FB32_DEPTH*POS.length){ while(roster.length<2*POS.length)roster.push(null);
    [2,3].forEach(k=>POS.forEach((_,i)=>{ const up=roster[i+(k-1)*POS.length], lo=FB32_LO[k-2], e=makePlayer(rng,target-rng.range(lo[0],lo[1]),rng.int(2),i); if(up)e.r=Math.min(e.r,up.r); roster[i+k*POS.length]=e })) }
  const deep=fbDeepRoster(roster);
  // a man gone from slot j: the men behind him at his spot move up a place and a newcomer arrives at the end of it
  const upFrom=j=>{ const s=j%POS.length, D=FB32_DEPTH; let k=Math.floor(j/POS.length); for(;k<D-1;k++)roster[s+k*POS.length]=roster[s+(k+1)*POS.length]; const n=newcomer(s); roster[s+(D-1)*POS.length]=n; arriving.push(n) };
  const C={target:target,coach:coach,focus:focus,bud:bud,base:base,deep:deep};
  // the default newcomer is always drawn (the season's own dice); your board may replace him
  const newcomer=(i)=>rbSign(board,t,u.year,i,drawNewcomer(rng,C,i));
  /* the summer that starts a 60.999 season: everyone who was here ages one year, once. The loop changes the roster as it
     walks it, so a newcomer put further down was reached and aged before he had played (freshmen fell from 26% of
     college basketball's rosters to 6% and from 13% of football's to 4%), and a man moved up into a place already passed was never aged (measured 31 December 2026) */
  const ageOnce=ENGINE_NOW>=60.999, aged=ageOnce?new Set():null;
  for(let i=0;i<roster.length;i++){
    const pl=roster[i];
    if(!pl)continue;
    if(ageOnce){ if(aged.has(pl)||arriving.indexOf(pl)>=0)continue; aged.add(pl) }
    if(pl.c>=3){                                   // senior graduates
      leaving.push({n:pl.n,p:pl.p,r:pl.r,starter:i<POS.length,
                    car:pl.car||null, from:pl.from||null, peak:pl.peak||pl.r,
                    idx:i%POS.length});
      if(deep)upFrom(i);   // engine 33: the men behind move up, the newcomer at the end of the spot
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
      const side=sportOffence(i) ? (staff?staff.oc:0) : (staff?staff.dc:0);
      let g=rng.gauss(base+coach.q*0.035+devMod+(pl.up||0)+feat+(side||0)+(typeof moraleDev==="function"?moraleDev(pl):0),3.0);   // round 111: a happy, professional player grows a touch faster
      pl.r=Math.round(Math.max(30,Math.min(pl.pot,pl.r+g)));
      pl.peak=Math.max(pl.peak||0,pl.r);
      pl.c++;
      // stars leave early for the draft
      let keepOdds=bud?Math.max(0,1-bud.retention):1;
      if(featured!==undefined&&featured!==null&&featured===i)keepOdds*=0.34;
      if(!pxOn() && pl.c>=2 && pl.r>=76 && rng.r() < ((pl.r-74)/34)*keepOdds){   // engine 26: decided at the window (pxPro)
        const wasFeatured=(featured!==undefined&&featured!==null&&featured===i);
        leaving.push({n:pl.n,p:pl.p,r:pl.r,early:true,featured:wasFeatured,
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
  if(!deep)POS.forEach((_,i)=>{
    const s=roster[i], b=roster[BK(i)];
    if(s&&b&&b.r>s.r+2){roster[i]=b;roster[BK(i)]=s}   // clear upgrade wins the job
  });
  if(board)rbSettle(roster,arriving);
  if(deep)POS.forEach((_,i)=>fbClimb(roster,i));   // engine 33: a clear upgrade climbs as far as he's better (after your board's signings take their places)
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
  trenches:{l:"Win the trenches", d:"Load up on the lines, at the cost of the skill spots. Sturdier teams.",
            pos:["OT","OG","C","EDGE","DT"], r:8, off:-5, pot:0},
  skill:   {l:"Skill players",   d:"Quarterbacks and playmakers, at the cost of the lines. Explosive, and streakier.",
            pos:["QB","RB","WR","WR2","TE"], r:5, off:-5, pot:0},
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

/* engine 26: the programs' spread held to the opening one (core 20_engine), before the January window; the screen's
   preview of the window does the same to a copy (LEAGUE.market.before, core 92_market pxU) */
function cfbPreWindow(u){ if(typeof eng26==="function"&&eng26())programRecentre26(u) }
function offseasonRosters(u,rng,healthy,elo,rec,choices){
  /* One human or several: each coached program gets its own choices. */
  const U_CH = choices.users || (choices.userTeam?{[choices.userTeam]:choices}:{});
  const chFor = t=>U_CH[t]||null;
  const leavers={};
  choices=choices||{};
  const risers=[],fallers=[],churn={};
  const ut=choices.userTeam;
  cfbPreWindow(u);

  if(ut&&choices.coach){
    const c=choices.coach;
    u.coach[ut]={n:c.n,q:c.q,t:0,hired:true,arch:c.arch,rec:c.rec||0};
  }
  /* engine 26: the January window, before the spring's development (core 92_market). It replaces the budget's
     four buckets: the money is spent on players now, every program's, by the same rules */
  const market=pxOn()?pxMarket(u,rec,U_CH,false):null;

  NAMES.forEach(t=>{
    const before=u.program[t];
    const c=u.coach[t];
    u.program[t]+=RECRUIT*(elo[t]-u.program[t])
                 +c.q*COACH_BUILD
                 +rng.gauss(0,PROG_NOISE*iscale(u.program[t]));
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
    if(market&&market.pro[t])market.pro[t].forEach(x=>leavers[t].push({n:x.pl.n,p:x.pl.p,r:x.r,early:true,featured:x.featured,
      starter:x.k<POS.length,car:x.pl.car||null,from:x.pl.from||null,peak:Math.max(x.pl.peak||0,x.r),idx:x.k%POS.length}));
    if(market&&market.grad[t])market.grad[t].forEach(pl=>leavers[t].push({n:pl.n,p:pl.p,r:pl.r,starter:false,
      car:pl.car||null,from:pl.from||null,peak:pl.peak||pl.r,idx:pl.i%POS.length}));
    u.trueBase[t]=rosterElo(u.roster[t])
                 +(c.t<=1?ROOKIE_DIP:0)
                 +rng.gauss(0,ROSTER_NOISE);
    u.perceived[t]=0.58*elo[t]+0.42*u.program[t]+rng.gauss(0,PERCEPT_N);
    const d=u.program[t]-before;
    if(d>35)risers.push([t,Math.round(d)]);
    if(d<-35)fallers.push([t,Math.round(d)]);
  });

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
    const signed=6+Math.round(rng.range(0,3))+(fbDeepNext()?6:0);   // engine 33: forty sign about twice as many a year (FBS classes run 20-25 of 85)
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
  let realigned=[];
  if(u.nextRealign&&u.year>=u.nextRealign){
    realigned=realign(u,rng,u.year);
    u.nextRealign=u.year+4+rng.int(4);
  }
  risers.sort((a,b)=>b[1]-a[1]); fallers.sort((a,b)=>a[1]-b[1]);
  // for tests: the whole window, kept off the save (it holds every program's window: a few hundred KB)
  if(market&&typeof S!=="undefined"&&S)Object.defineProperty(S,"lastMarket",{value:market,writable:true,configurable:true,enumerable:false});
  return {risers:risers.slice(0,5),fallers:fallers.slice(0,5),
          churn:churn,classes:classes,early:early,realigned:realigned,
          draft:draftResult, market:market};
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
    return {pool:pool, picks:{recruit:"balanced",
      budget:{recruit:Math.ceil(pool/4),develop:Math.floor(pool/4),
              facility:Math.floor(pool/4),retention:pool-Math.ceil(pool/4)-2*Math.floor(pool/4)}}};
  },
  /* ...and as run() reads them */
  choices(P){ return {board:rbChoices(S.myTeam,P), recruit:P.recruit, budget:P.budget, keep:P.keep||{}, offers:P.offers||[]} }
};

/* the roster economy (core 92_market, engine 26): football's part of the House settlement's cap, and the window */
LEAGUE.market={
  sport:"football", share:0.75,       // the share of the $21.3M cap schools give football (the common 75/15/5/5 split)
  // a power-conference roster: $11M at the bottom of the Power Four, rising with prestige to $38M at the top (the
  // cap's football share, $16.0M, paid in full by most, and a collective on top for a contender), so most power rosters
  // land at $14-16M and contenders at $30M and more (CBS Sports, 2026); a Group of Six roster $1.5-6M, a few million
  p4Base:11, p4Top:27, p4lo:1550, p4span:450, g6Base:1.5, g6Top:4.5, g6lo:1250, g6span:400,
  // what the open market pays a year: a starter at a contender about $1M, the best quarterbacks $3-5M (ESPN, Jan 2026),
  // the lines $1M and more; a Group of Six starter tens of thousands
  v0:1.2, r0:82, k:9.5, floor:0.02,
  pos:{QB:2.2,OT:1.25,OG:0.85,C:0.8,TE:0.8,EDGE:1.25,DT:1.1,WR:1.0,CB:1.0,WR2:0.8,RB:0.75,LB:0.75,S:0.7},
  rosterLimit:105, window:"Jan 4-13", maxIn:8, posPush:{QB:0.3}, draft:"NFL draft",
  /* round 137 (engine 45): what a paid man's pull up a level still counts for. Round 120's third left the Group of Six
     keeping about half its all-conference players where the real sport kept 29.5%. Measured at 6 careers x 6 seasons,
     the figure that moved and what paying a wanted starter then buys the coach (he leaves 95% unpaid either way):
       0.33 (round 120): 48.9% moved, FAILS the 50-85% band; paid he leaves 46%, so paying is worth 49 points
       0.50 (here):      58.5% moved; paid he leaves 62%, worth 33 points
       0.60:             63.4% moved; paid he leaves 71%, worth 24 points
       0.75:             69.9% moved, on the real 70.5%; paid he leaves 84%, worth 11 points
     Round 119's complaint, which round 120 answered, was a paid starter leaving 90% of the time. 0.50 clears the band
     and keeps paying him a real decision; 0.75 buys the last 11 points of realism by making it nearly worthless. */
  upPaid45:0.50,
  before:u=>cfbPreWindow(u),          // what the offseason does to the league before the window
  // underclassmen declare in January, beside the window: the early-entry rule developRoster used, on the rating he'd
  // reach this spring
  pro(pl){ const c=pl.c||0, rE=Math.min(pl.pot||pl.r,pl.r+[6.2,4.0,2.2][c]); return c+1>=2&&rE>=76?{p:(rE-74)/34,r:Math.round(rE)}:null }
};

/* What a season is judged against, and how it is graded. The grade reads the
   result line from seasonResult. */
LEAGUE.goals={
  /* what the job demands, by program strength */
  byWins:true,
  /* engine 25: from what the season's own chances say this roster should win (core expectedWins) */
  expectations(p,xw){
    if(xw!=null){ const w=Math.round(xw);
      if(xw>=10.5)return {w:w,l:"A playoff berth. Anything less is a disappointment.",t:"PLAYOFF OR BUST"};
      if(xw>=8.5)return {w:w,l:`${w} wins and a New Year's bowl. Contend in the conference.`,t:"CONTEND"};
      if(xw>=7.5)return {w:w,l:`${w} wins and a decent bowl. Beat someone you shouldn't.`,t:"PUSH FORWARD"};
      if(xw>=5.5)return {w:w,l:`Get to a bowl game. ${w} wins keeps everyone happy.`,t:"BOWL ELIGIBLE"};
      return {w:w,l:`Show progress. ${w} wins would be real movement here.`,t:"BUILD SOMETHING"} }
    if(p>=1860)return {w:11,l:"A playoff berth. Anything less is a disappointment.",t:"PLAYOFF OR BUST"};
    if(p>=1700)return {w:9,l:"Nine wins and a New Year's bowl. Contend in the conference.",t:"CONTEND"};
    if(p>=1540)return {w:8,l:"Eight wins and a decent bowl. Beat someone you shouldn't.",t:"PUSH FORWARD"};
    if(p>=1400)return {w:6,l:"Get to a bowl game. Six wins keeps everyone happy.",t:"BOWL ELIGIBLE"};
    return {w:4,l:"Show progress. Four wins would be real movement here.",t:"BUILD SOMETHING"};
  },
  isTitle(result){ return /NATIONAL/i.test(result) },
  firstTitle:"First national title of your tenure.",
  grade(wins,losses,result,exp){
    let s=(wins-exp.w)*1.0;
    if(/NATIONAL/i.test(result))s+=5;
    else if(/title game/i.test(result))s+=3;
    else if(/semifinal/i.test(result))s+=2.4;
    else if(/quarterfinal/i.test(result))s+=1.8;
    else if(/first round|Playoff/i.test(result))s+=1.4;
    else if(/^Won the/.test(result))s+=0.8;
    else if(/^Headed to the/.test(result))s+=0.5;   // review round: a bowl berth, still to play
    else if(/^Lost the/.test(result))s+=0.2;
    else if(/No bowl|Losing season/.test(result))s-=(exp.w>=6?1.0:0.2);
    const g=s>=4?"A+":s>=2.6?"A":s>=1.6?"A-":s>=0.9?"B+":s>=0.2?"B":s>=-0.6?"B-":
            s>=-1.4?"C+":s>=-2.2?"C":s>=-3.2?"C-":s>=-4.4?"D":"F";
    const l=s>=2.6?"Far beyond what anyone expected.":
            s>=0.9?"Ahead of schedule.":
            s>=-0.6?"About what was expected.":
            s>=-2.2?"Short of the mark.":
            "A bad year, and everyone knows it.";
    /* a good year that ended badly says so (Instinct, 29 December: 9-4, beaten 34-12 in the bowl, and not a word of it) */
    return {g:g,l:l+(s>=0.9&&/^Lost the/.test(result)&&ENGINE_V>=60.95?" The bowl was a flat way to finish it.":""),miss:s<-0.6};                 // "Short of the mark" or worse
  }
};

/* ---- the history book: what only college football records ---- */
LEAGUE.historyExtras=function(sea,off,my){
  const x=historyExtras0(sea,off,my); if(off.market)x.market=pxHistory(off.market,my); return x };   // engine 26's window, when it ran
function historyExtras0(sea,off,my){
  const bowlOf={}; sea.bowls.forEach(g=>{
    bowlOf[g.winner]=["W",g.title]; bowlOf[g.loser]=["L",g.title]});
  return {id:"cfb", bowls:bowlOf,
    draft:(off.draft&&off.draft.picks)?off.draft.picks
      .filter(d=>d.team===my||d.draft.round<=1)
      .slice(0,40).map(d=>({n:d.n,p:d.p,team:d.team,peak:d.peak||d.r,
        early:!!d.early,d:d.draft})):[],
    classes:off.classes||{}, early:off.early||{}, realigned:off.realigned||[]};
};
/* a version-1 entry's college-only fields */
LEAGUE.migrateHistory=function(h){
  return {id:"cfb", bowls:h.bowls||{}, draft:h.draft||[], classes:h.classes||{},
          early:h.early||{}, realigned:h.realigned||[]};
};
/* one season of a team's history, in a line */
LEAGUE.seasonLine=function(h,t,r,seed){
  if(h.pnote&&h.pnote[t])return h.pnote[t]+(seed?" \u00b7 No. "+seed+" seed":"");
  if(h.champion===t)return "National champions";
  if(seed)return "Playoff, No. "+seed+" seed";
  return r[0]>=6?"No bowl":"Losing season";
};
/* the mean a freshman newcomer at position i is drawn around (developRoster's
   newcomer, with this focus and recruiting budget): the board's prospects use it */
/* the context a newcomer is drawn in (developRoster's), with these choices: the board's prospects use it */
LEAGUE.offseason.recruitCtx=function(u,t,P){
  const base=eloToRating(u.program[t]), target=(u.classAvg&&u.classAvg[t]!==undefined)?base*0.68+u.classAvg[t]*0.32:base;
  const focus=RECRUIT_FOCUS[(P&&P.recruit)||"balanced"]||{pos:null,r:0,pot:0};
  return {target:target, coach:u.coach[t]||{q:0}, focus:focus, bud:P&&P.budget?applyBudgetRead(P.budget):null, base:base};
};
