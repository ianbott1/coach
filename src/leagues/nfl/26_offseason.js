/* ============ offseason: pro football ============ */
/* Players have ages and contracts. Each offseason, in order:
     1. expiring contracts are re-signed or let go (you choose for your team)
     2. everyone ages: better until about 27, flat, then decline after 30
        (quarterbacks three years later, running backs two years sooner)
     3. some retire
     4. the draft, worst record first, playoff teams by how far they went
     5. free agency, under a hard salary cap
     6. empty spots are filled with replacement-level players
   Salaries are in millions and cover the twenty players the sim tracks. */
const NFL_CAP=110;
/* How well run a franchise is, from its slow-moving strength: good
   organisations develop players better, scout better, and free agents take
   a little less to join them. Without it the draft and free agency flatten
   the league within a few years. */
const orgEdge=(u,t)=>Math.max(-1.5,Math.min(1.5,(u.program[t]-1690)/100));
const AGE_SHIFT={QB:3,RB:-2};
/* engine 26 (review round 2): aging, retirement and who is kept read the position's shift (core ageBase26).
   Quarterbacks a year later again: they hold into their early thirties and start into their late thirties
   (Brady to 45, Rodgers 41, Flacco 40). The re-sign and free-agent cut-offs ignored the shift, so in 360 seasons no
   starting quarterback was older than 34. */
const AGE26={QB:4,RB:-2};
/* a quarterback grows like anyone to 27, then ages at half speed to 35 (four years in hand by then): shifted whole, the
   young ones grew for four more years too and pushed the veterans out (one starter 35 or older a season) */
const age26=p=>{ const P=String(p.p).replace(/\d+$/,""); if(P==="QB"){ const a=p.age||0; return a<=27?0:a<=35?(a-27)*0.5:AGE26.QB } return AGE26[P]||0 };
/* a veteran stays while he's good: to lim anyone useful (lim as before), three years more a man well above the bar */
/* engine 26: the bars read the position's place in the league (core REFPOS26: a starting quarterback sits 1.7 below
   the league's starters, so the flat bar let few reach it, fewer still at 36) */
const bar26=p=>eng26()?((REFPOS26.nfl||{})[String(p.p).replace(/\d+$/,"")]||0):0;
const vetOK=(p,lim)=>eng26()?(p.age-age26(p)<=lim||(p.age-age26(p)<=lim+3&&p.r>=RS_BAR+6+bar26(p))):p.age<=lim;
const POS_PAY={QB:1.75,EDGE:1.15,OT:1.0,TE:0.7,OG:0.75,C:0.7,WR:1.05,WR2:0.8,CB:0.95,DT:0.9,LB:0.7,S:0.7,RB:0.6};

/* What the market pays veterans, scaled so payrolls of the players the sim
   tracks sit near the cap (Nov 2026: hockey payrolls were ~25 against 104,
   so the cap never bit). Rookie scales and minimums are real and stay. */
const PAY=+((typeof process!=="undefined"&&process.env&&process.env.PAY_NFL)||1.75);
const MAX_SAL=0.2*NFL_CAP;      // the league's maximum contract, as a share of the cap
/* the front office (27_frontoffice): a converted career is paid on the real 2026 scale; these read whichever is in force */
const nflMax=()=>foNew()?FO_MAX:MAX_SAL;
const nflMin=()=>foNew()?FO_MIN:0.9;
/* the cap the twenty tracked players are measured against for the season ahead (payroll counts the rest of the roster) */
function nflCapRoom(u,t){ return foNew(u)?FO_CAP-foDeadNext(u,t):NFL_CAP }
function nflAsk(r,pos,age){
  if(foNew())return foAsk(r,pos,age);
  const x=Math.max(0,(r-55)/35);
  let s=(0.8+34*Math.pow(x,2.4))*(POS_PAY[pos]||1);
  const a=age-(AGE_SHIFT[pos]||0);
  if(a>=31)s*=0.78; else if(a>=29)s*=0.9;
  return Math.round(Math.max(0.8,Math.min(MAX_SAL,s*PAY))*10)/10;   // veterans' pay, scaled to the cap; the minimum is real
}
function nflYears(age,pos){const a=age-(AGE_SHIFT[pos]||0); return a<=26?4:a<=29?3:a<=31?2:1}
function payroll(roster){return roster.reduce((s,p)=>s+(p&&p.k?p.k.sal:0),0)+(foNew()?foDepthOf(roster):0)}   // the twenty, and on the real scale the rest of the 53
/* a hard cap: the empty spots left after a signing are filled at the minimum,
   so free agency keeps that much back (fill-ins tipped teams to 102%) */
const fillReserve=R=>Math.max(0,R.filter(x=>!x).length-1)*nflMin();
const ROOKIE_ROOM=8;                        // what re-signing leaves free for the draft class
const nflRookieRoom=()=>foNew()?FO_ROOKIE_ROOM:ROOKIE_ROOM;
/* Which expiring players a team keeps: the best first, while they fit. Worth
   keeping means a starter at least as good as the league's middle starter, or a useful backup at a fair price,
   not past 32 (round 63: the bar was 66 and kept about a quarter of expiring deals). */
const RS_BAR=+((typeof process!=="undefined"&&process.env&&process.env.FB_RS)||65), RB_BAR=+((typeof process!=="undefined"&&process.env&&process.env.FB_RB)||59);
function nflResignPlan(R){
  const exp=[], keep={}; let pay=foNew()?foDepthOf(R):0; RESIGN_WHY={};
  R.forEach((p,i)=>{if(!p)return;
    if(p.k.yrs<=1)exp.push(i); else pay+=p.k.sal});
  exp.sort((a,b)=>R[b].r-R[a].r).forEach(i=>{
    const p=R[i], ask=nflAsk(p.r,p.p,p.age+1);
    const worth=(i<POS.length?p.r>=RS_BAR+bar26(p):p.r>=RB_BAR&&ask<=3*PAY*foK())&&vetOK(p,32);
    keep[i]=worth&&pay+ask<=(foNew()?FO_CAP:NFL_CAP)-nflRookieRoom();
    // why, from the same rule (the screen's reason used to be a fixed string)
    RESIGN_WHY[i]=keep[i]?(i<POS.length?"a starter worth what he's asking":"useful depth at a fair price")
      :!vetOK(p,32)?`his age: ${p.age+1} next season`
      :i<POS.length&&p.r<RS_BAR+bar26(p)?`rated ${p.r}: below what the staff want in a starter`
      :i>=POS.length&&p.r<RB_BAR?`rated ${p.r}: not enough to keep as a backup`
      :i>=POS.length&&ask>3*PAY*foK()?`asking ${money2(ask)}: too much for a backup`
      :`no room under the cap for his ${money2(ask)} ask`;
    if(keep[i])pay+=ask;
  });
  return keep;
}

function nflPlayer(rng,target,age,posIdx){
  const P=POS[posIdx].p, a=age-(AGE_SHIFT[P]||0);
  // young players sit below the level they'll reach; veterans at or past it
  const ageAdj=a<=23?-5:a<=25?-2:a<=29?1:a<=31?0:-3;
  const r=Math.round(Math.max(40,Math.min(97,rng.gauss(target+ageAdj,5))));
  const room=a<=23?rng.gauss(9,4):a<=25?rng.gauss(5,3):a<=27?rng.gauss(2,1.5):0;
  const pot=Math.round(Math.max(r,Math.min(99,r+room)));
  return {n:playerName(rng),p:P,i:posIdx,c:age,age:age,r:r,pot:pot,hz:0,prod:0,st:0,
          k:{sal:nflAsk(r,P,age),yrs:1+rng.int(nflYears(age,P))}};
}

function nflRoster(rng,programElo){
  const target=eloToRating(programElo);
  const ageBag=[23,24,25,26,26,27,27,28,29,30,31,32];
  const r=POS.map((_,i)=>nflPlayer(rng,target,rng.pick(ageBag),i));
  POS.forEach((_,i)=>{
    const b=nflPlayer(rng,target-rng.range(5,13),rng.pick([22,23,24,25,28,31,33]),i);
    b.r=Math.min(b.r,r[i].r); b.k.sal=nflAsk(b.r,b.p,b.age);
    r.push(b);
  });
  // engine 32 (round 119; football 11_deep): the third and fourth men at each spot, below the backup
  if(fbDeepNext())[2,3].forEach(k=>POS.forEach((_,i)=>{ const lo=FB32_LO[k-2], d=nflPlayer(rng,target-rng.range(lo[0],lo[1]),rng.pick(FB32_AGES),i);
    d.r=Math.min(d.r,r[i+(k-1)*POS.length].r); d.pot=Math.max(d.pot,d.r); d.k.sal=nflAsk(d.r,d.p,d.age); r.push(d) }));
  // nobody starts over the cap
  const pay=payroll(r);
  if(pay>NFL_CAP*0.94){const f=NFL_CAP*0.94/pay; r.forEach(p=>p.k.sal=Math.round(p.k.sal*f*10)/10)}
  return distinctSurnames(r);   // round 49: no surname twice on a new roster (core 21_names)
}

/* round 123: the real league's men (core 21_real): his ask at his real rating, and nobody over the cap */
function REAL_K(p,pos,age){ return Object.assign({},p.k,{sal:nflAsk(p.r,pos,age)}) }
function REAL_FIT(r){ const pay=payroll(r); if(pay>NFL_CAP*0.94){ const f=NFL_CAP*0.94/pay; r.forEach(p=>{ if(p&&p.k)p.k.sal=Math.round(p.k.sal*f*10)/10 }) } }

/* the draft: worst regular season first; playoff teams after, by the round
   they went out in; the champion picks last */
function nflDraftOrder(rec,elo){
  const S2=(typeof SEA!=="undefined"&&SEA&&SEA.rounds&&SEA.rounds.wc)?SEA:null;
  const pct=t=>rec[t][0]/Math.max(1,rec[t][0]+rec[t][1]);
  const out=(t)=>{
    if(!S2||!S2.seeds||!S2.seeds[t])return 0;
    if(S2.champion===t)return 5;
    if(S2.rounds.sb.some(g=>g.loser===t))return 4;
    if(S2.rounds.conf.some(g=>g.loser===t))return 3;
    if(S2.rounds.div.some(g=>g.loser===t))return 2;
    return 1;
  };
  return NAMES.slice().sort((a,b)=>out(a)-out(b)||pct(a)-pct(b)||elo[a]-elo[b]);
}

function nflProspects(rng,n,sh){
  const out=[];
  for(let i=0;i<n;i++){
    const q=i/n;
    const posIdx=rng.int(POS.length);
    const age=21+rng.int(3);
    const r0=Math.round(Math.max(45,Math.min(80,rng.gauss(64-13*Math.pow(q,0.7),3.5*DRAFT_K.sd))));
    const pot0=Math.round(Math.min(99,r0+Math.max(2,rng.gauss(11-5*q,4))));
    const {r,pot}=sh?draftShape(sh,r0,pot0,45,86):{r:r0,pot:pot0};      // core/91_draftnight
    out.push({n:playerName(rng),p:POS[posIdx].p,i:posIdx,c:age,age:age,r:r,pot:pot,
              hz:0,prod:0,st:0,from:rng.pick(LEAGUE.draftTeams)});
  }
  return out;
}
/* The coming draft class, made when the offseason opens so a coach can see
   it and build a board. Seeded by the year, so reopening the screen or
   reloading a save shows the same class. sr/spot are a scout's estimates:
   how far off depends on how well run the franchise is (as for the
   computer's own picks). */
function nflDraftClass(u,team){
  if(!u.draftClass||u.draftClass.year!==u.year){
    const rng=new RNG((((u.seed||0)*2654435761)^(u.year*7919)^0x5bd1e995)>>>0);
    const list=nflProspects(rng,Math.round(7*32*DRAFT_K.deep),new RNG((((u.seed||0)*2654435761)^(u.year*7919)^0x7ab1)>>>0)); list.forEach((p,i)=>p.pid=i);
    // no two prospects in one class share a name (two "Tanner Mbeki"s: Grokbot); renamed by hash, so no draw moves
    { const seen=new Set();
          /* round 167, engine 59, measured: the class was distinct within ITSELF but never against the league, so
             48 of 211 drafted men in pro football carried a name the board had already shown and lost it to
             distinctLeague at the summer commit, forename replaced, surname kept. Two testers hit it. Seeding
             `seen` with every name already in the league means the class is drawn clear of them and no drafted man
             is renamed afterwards. Gated, since it moves every class a new career draws. */
          if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=59)NAMES.forEach(t=>(u.roster[t]||[]).forEach(p=>{ if(p&&p.n)seen.add(p.n) }));
          list.forEach(p=>{ let n=p.n, k=0; while(seen.has(n)&&k<LAST.length){ n=n.split(" ")[0]+" "+LAST[(strHash(p.n+"|"+p.pid)+k)%LAST.length]; k++ } p.n=n; seen.add(n) }) }
    u.draftClass={year:u.year,list:list};
  }
  const C=u.draftClass;
  if(team&&C.scoutedFor!==team){
    C.list.forEach(p=>{ const x=scoutRead(u,team,p,false); p.sr=x.sr; p.spot=x.spot });   // core/91_draftnight
    C.scoutedFor=team;
  }
  return C;
}
/* Who will be a free agent: the players other teams' re-signing rules won't
   keep (their own choice, for a person coaching one). Ratings are this
   season's; players age before free agency opens. key identifies a player
   across the offseason. */
const faKey=(team,p)=>team+"|"+p.n+"|"+p.p;
function nflFreeAgentPreview(u,myTeam,users){
  const out=[];
  NAMES.forEach(t=>{
    if(t===myTeam)return;
    const R=u.roster[t], plan=(users&&users[t]&&users[t].resign)||truPlan(nflResignPlan(R),R,t,u.year);
    R.forEach((p,i)=>{ if(!p||p.k.yrs>1||plan[i])return;
      if(p.r<(truV()?54:58)||(eng26()?!vetOK(Object.assign({},p,{age:p.age+1}),33):p.age>=33))return;                  // likely to retire or go unsigned
      out.push({key:faKey(t,p),n:p.n,p:p.p,team:t,age:p.age+1,r:p.r,pot:p.pot,
                ask:Math.round(Math.min(nflMax(),nflAsk(p.r,p.p,p.age+1)*1.1)*10)/10});   // a signing's markup never passes the maximum contract (Instinct: a $22.9M ask over a $20.8M max)
    });
  });
  return out.sort((a,b)=>(b.r+(b.pot-b.r)*0.3-b.age*0.2)-(a.r+(a.pot-a.r)*0.3-a.age*0.2));
}
/* ---- trades ----
   A player's worth to a front office: rating, some of his ceiling while he
   is young, less once he is past 29, and less the more he is paid. */
function tradeValue(p){
  const young=Math.max(0,27-p.age)/5;
  return p.r+(p.pot-p.r)*0.4*young-Math.max(0,p.age-29)*1.5-p.k.sal/(PAY*foK())*0.25;
}
const tradeKey=(t,p)=>t+"|"+p.n+"|"+p.p;
/* Offers for one of your players under contract past this season: up to
   three teams each offer a player (also under contract) at one of your
   weakest spots, worth about the same, who helps them at the position they
   get, and leaves both of you under the cap. Deterministic, so the screen
   shows the same offers until something changes. */
function nflTradeOffers(u,myTeam,idx,humans){
  const R=u.roster[myTeam], give=R[idx]; if(!give||give.k.yrs<2)return [];
  const gv=tradeValue(give), myPay=payroll(R);
  // my weakest starting spots, by how far below the league's typical starter they are
  const need=POS.map((P,i)=>({i:i,gap:R[i]?R[i].r:0})).sort((a,b)=>a.gap-b.gap).slice(0,4).map(x=>x.i);
  const offers=[];
  NAMES.forEach(t=>{
    if(t===myTeam||(humans&&humans.indexOf(t)>=0))return;
    const T=u.roster[t], theirPay=payroll(T);
    // do they want him? he has to beat their starter or their backup at his spot
    const gi=POS.findIndex(P=>P.p===give.p);
    if(!(T[gi]&&give.r>T[BK(gi)].r+1))return;
    let best=null;
    T.forEach((q,j)=>{
      if(!q||q.k.yrs<2||need.indexOf(j%POS.length)<0)return;
      if(j<POS.length&&(!T[BK(j)]||T[BK(j)].r<q.r-8))return;   // they won't gut a spot
      const qv=tradeValue(q); if(qv<gv*0.88||qv>gv*1.08)return;
      if(myPay-give.k.sal+q.k.sal>nflCapRoom(u,myTeam)||theirPay-q.k.sal+give.k.sal>nflCapRoom(u,t))return;
      const fit=Math.abs(qv-gv)-(R[j%POS.length]?(q.r-R[j%POS.length].r)*0.5:0);
      if(!best||fit<best.fit)best={fit:fit,q:q,j:j};
    });
    if(best)offers.push({team:t,give:tradeKey(myTeam,give),get:tradeKey(t,best.q),
      n:best.q.n,p:best.q.p,r:best.q.r,pot:best.q.pot,age:best.q.age,sal:best.q.k.sal,yrs:best.q.k.yrs,fit:best.fit});
  });
  return offers.sort((a,b)=>a.fit-b.fit).slice(0,3);
}
/* carry out an agreed trade: find both players now (after aging), swap them */
function nflApplyTrade(u,myTeam,T,rep,leave,pool){
  const [tt]=T.get.split("|"), mine=u.roster[myTeam], theirs=u.roster[tt];
  const gi=mine.findIndex(p=>p&&tradeKey(myTeam,p)===T.give), qi=theirs?theirs.findIndex(p=>p&&tradeKey(tt,p)===T.get):-1;
  const [,gn,gp]=T.give.split("|"), [,qn,qp]=T.get.split("|");
  if(gi<0||qi<0){rep.trade[myTeam]={done:false,gave:gn,gp:gp,got:qn,qp:qp,with:tt,
      why:gi<0?gn+" retired before it could go through":qn+" retired before it could go through"};return}
  const give=mine[gi], get=theirs[qi];
  mine[gi]=null; theirs[qi]=null; give._tr=get._tr=1;   // traded, not released: no dead money
  // each lands where he fits; whoever drops off the end is released
  [[mine,get,myTeam],[theirs,give,tt]].forEach(([R,p,t])=>{
    p.yrsHere=0; p.joined=u.year+1; p.keep=true;
    const i=POS.findIndex(P=>P.p===p.p);
    if(fbDeepRoster(R)){ p.i=i; const out=fbPlace32(R,p); if(out){rep.released[t].push({n:out.n,p:out.p,r:out.r}); if(out.r>=58){out.from=t;pool.push(out)} else leave(t,out,"released")} }   // engine 32: four deep, by rating
    else if(!R[i]){R[i]=p} else if(!R[BK(i)]){ if(p.r>R[i].r){R[BK(i)]=R[i];R[i]=p}else R[BK(i)]=p }
    else { const out=nflPlace(R,p); if(out){rep.released[t].push({n:out.n,p:out.p,r:out.r}); if(out.r>=58){out.from=t;pool.push(out)} else leave(t,out,"released")} }
  });
  rep.trade[myTeam]={done:true,gave:give.n,gp:give.p,got:get.n,qp:get.p,r:get.r,with:tt};
}
const rookieSal=o=>foNew()?foRookie(o).aav:o<=32?Math.round((10-7*(o-1)/31)*10)/10:o<=64?1.6:1.0;

/* what a player adds at his spot: over the backup, or over the starter */
function nflGain(roster,p){
  const s=roster[p.i], b=roster[BK(p.i)], w=POS[p.i].w;
  const val=x=>x?x.r+(x.pot-x.r)*0.25:0;
  if(!s)return val(p)*w*3;
  if(val(p)>val(s))return (val(p)-val(s))*w*2+ (val(s)-val(b))*w;
  return Math.max(0,val(p)-val(b))*w;
}
/* put a player in: he starts or backs up by rating; whoever drops off is returned */
function nflPlace(roster,p){
  p.i=POS.findIndex(P=>P.p===p.p);
  if(fbDeepRoster(roster))return fbPlace32(roster,p);   // engine 32 (round 119): four deep, by rating; the last at the spot drops off
  const s=roster[p.i], b=roster[BK(p.i)];
  let out=null;
  if(!s){roster[p.i]=p}
  else if(p.r>s.r){out=b;roster[BK(p.i)]=s;roster[p.i]=p}
  else {out=b;roster[BK(p.i)]=p}
  return out;
}

function nflRun(u,rng,healthy,elo,rec,choices){
  const U_CH=choices.users||(choices.userTeam?{[choices.userTeam]:choices}:{});
  // draft night: its own dice, on the rosters as the season ended (core/91_draftnight)
  const DN=draftNight(u,rec,elo,U_CH,7);
  const chFor=t=>U_CH[t]||null, ut=choices.userTeam;
  if(ut&&choices.coach){const c=choices.coach;
    u.coach[ut]={n:c.n,q:c.q,t:0,hired:true,arch:c.arch,rec:c.rec||0}}
  const rep={resigned:{},released:{},retired:{},grew:{},drafted:{},signed:{},filled:{}};
  NAMES.forEach(t=>{rep.resigned[t]=[];rep.released[t]=[];rep.retired[t]=[];rep.grew[t]=[];
    rep.drafted[t]=[];rep.signed[t]=[];rep.filled[t]=[]});
  const pool=[];                                        // free agents
  const risers=[],fallers=[];
  u.alumni=u.alumni||{};
  const leave=(t,p,why)=>{
    if(p.joined>u.year)return;   // arrived this summer and let go before a game: never played here (round 50: a rookie drafted, cut, and listed as a 2026 alumnus: Instinct)
    u.alumni[t]=u.alumni[t]||[];
    u.alumni[t].push({n:p.n,p:p.p,from:Math.min(u.year,p.joined||u.year-(p.yrsHere||1)),to:u.year,   // never after "to" (it read 2027-2026)
      peak:p.peak||p.r,yrs:p.yrsHere||1,draft:p.draft||null,
      line:LEAGUE.records.alumniLine({p:p.p,car:p.car,yrs:p.yrsHere||1}),why:why});
    if(u.alumni[t].length>40){u.alumni[t].sort((a,b)=>b.peak-a.peak);u.alumni[t].length=40}
  };

  const FN=foNew(u); if(FN)foSnapStart(u);
  // engine 32 (round 119): a career's first summer four deep: the third and fourth places, filled at step 6 from the
  // league's replacement level, as an empty place always was
  if(fbDeepNext())NAMES.forEach(t=>{ const R=u.roster[t]; if(R&&!fbDeepRoster(R))while(R.length<FB32_DEPTH*POS.length)R.push(null) });
  NAMES.forEach(t=>{
    const before=u.program[t], c=u.coach[t], R=u.roster[t], ch=chFor(t);
    const plan=(ch&&ch.resign)?ch.resign:truPlan(nflResignPlan(R),R,t,u.year);
    // the front office: the franchise tag (yours, or the computer's on its best man it can't keep), fifth-year options
    const tagI=FN?(ch&&ch.fo?(ch.tag!=null&&R[ch.tag]&&R[ch.tag].k.yrs<=1?ch.tag:null):foCpuTag(u,t,R,plan)):null;
    if(FN){ const OP=ch&&ch.fo?(ch.opt||{}):foOptPlan(R); R.forEach((p,i)=>{ if(foOptAble(p)&&OP[i]){ p.k.opt=foOptSal(p); p.k.yrs++; rep.opts=rep.opts||{}; (rep.opts[t]=rep.opts[t]||[]).push({n:p.n,p:p.p,sal:p.k.opt}) } }) }
    // the organisation moves slowly: results nudge it, they don't define it
    u.program[t]+=0.05*(elo[t]-u.program[t])+c.q*COACH_BUILD*0.4+rng.gauss(0,9);
    u.program[t]=Math.max(1480,Math.min(1920,u.program[t]));
    c.t++;
    // 1. contracts that end now
    for(let i=0;i<R.length;i++){
      const p=R[i]; if(!p)continue;
      p.yrsHere=(p.yrsHere||0)+1;
      if(p.k.yrs>1){p.k.yrs--; if(FN)foAgeDeal(p.k); continue}
      const ask={sal:nflAsk(p.r,p.p,p.age+1),yrs:nflYears(p.age+1,p.p)};
      const keep=!!plan[i]||tagI===i;
      if(keep&&FN){ p.k=tagI===i?foTagDeal(p,u.year+1):foContract(ask.sal,ask.yrs,p.r,(ch&&ch.deal&&ch.deal[i])||"ask",u.year+1);
        rep.resigned[t].push({n:p.n,p:p.p,r:p.r,sal:p.k.sal,yrs:p.k.yrs,gt:p.k.gt,tag:tagI===i?1:undefined}) }
      else if(keep){p.k=ask;rep.resigned[t].push({n:p.n,p:p.p,r:p.r,sal:ask.sal,yrs:ask.yrs})}
      else{R[i]=null;rep.released[t].push({n:p.n,p:p.p,r:p.r});
        if(p.r>=(truV()?54:58)&&vetOK(p,33)){p.from=t;if(ENGINE_V>=60.95)p._mv=1;pool.push(p)} else leave(t,p,"released")}
    }
    if(FN)foSnap(u,t,R);   // the contracts the season ahead starts from: a release from here on leaves dead money
    // 2. aging
    let devMod=(ch&&ch.phil&&PHILOSOPHY[ch.phil])?PHILOSOPHY[ch.phil].dev*0.5:0; const E26=eng26();
    const ocq=(u.oc&&u.oc[t])?stfQ(u.oc[t],"oc","teach"):0, dcq=(u.dc&&u.dc[t])?stfQ(u.dc[t],"dc","teach"):0;
    R.forEach((p,i)=>{
      if(!p)return;
      const was=p.r; p.age++; p.c=p.age;
      const a=p.age-(E26?age26(p):(AGE_SHIFT[p.p]||0));
      const base=E26?ageBase26(a):a<=22?3.4:a<=23?2.7:a<=24?1.9:a<=25?1.1:a<=26?0.4:a<=27?-0.2:a<=28?-0.8:a<=29?-1.5:a<=30?-2.3:a<=31?-3.3:a<=32?-4.3:-5.5;
      const side=sportOffence(i)?ocq*0.02:dcq*0.02;
      const org=a<=29?orgEdge(u,t)*0.75:0;
      const mu=base+c.q*0.02+devMod+side+org+featDev(ch,i)+(typeof moraleDev==="function"?moraleDev(p):0);
      if(E26)develop26(u,p,a,mu,rng,{leap:0,floor:35});   // engine 26: never past 99 (core 20_engine)
      else{
      const g=rng.gauss(mu,2.0);
      p.r=Math.round(Math.max(35,Math.min(g>0?p.pot:99,p.r+g)));
      if(a>=27)p.pot=Math.max(p.r,Math.min(p.pot,p.r+1));
      }
      p.peak=Math.max(p.peak||0,p.r);
      if(p.r-was>=5)rep.grew[t].push({n:p.n,p:p.p,age:p.age,from:was,to:p.r,leap:p.leap===u.year});   // the report's "big summers"
    });
    // 3. retirement
    R.forEach((p,i)=>{
      if(!p)return;
      const a=p.age-(E26?age26(p):(AGE_SHIFT[p.p]||0));
      // round 123 (engine 36): the real league brings men to 41 (Flacco); nobody plays past 40 (the same draw)
      const old41=u.engV>=REAL_V&&p.age>40;
      if(rng.r()<retireOdds(p,a,t)||old41){R[i]=null;p._ret=1;rep.retired[t].push({n:p.n,p:p.p,age:p.age,r:p.r});leave(t,p,"retired")}
    });
    // a starter's empty spot goes to his backup first (four deep: the men behind move up)
    if(fbDeepRoster(R))POS.forEach((_,i)=>fbUpUnit(R,i)); else POS.forEach((_,i)=>{if(!R[i]&&R[BK(i)]){R[i]=R[BK(i)];R[BK(i)]=null}});
    const d=u.program[t]-before;
    if(d>30)risers.push([t,Math.round(d)]); if(d<-30)fallers.push([t,Math.round(d)]);
  });

  // agreed trades go through now: after contracts and aging, before the draft
  rep.trade={};
  Object.keys(U_CH).forEach(t=>{const ch=U_CH[t]; if(ch&&ch.trade)nflApplyTrade(u,t,ch.trade,rep,leave,pool)});
  NAMES.forEach(t=>POS.forEach((_,i)=>{const R=u.roster[t]; if(fbDeepRoster(R)){ fbUpUnit(R,i); return } if(!R[i]&&R[BK(i)]){R[i]=R[BK(i)];R[BK(i)]=null}}));

  // 4. the draft: drawn before the summer began (draft night), placed now
  delete u.draftClass;
  const picks=placeDraftNight(u,DN,rep,pool,leave,null);
  if(FN){ NAMES.forEach(t=>u.roster[t].forEach(p=>{ if(p&&p.drafted&&p.draft&&p.draft.year===u.year&&p.k&&p.k.v!==2)p.k=foRookie(p.draft.overall,u.year+1) }));
    foSettle(u); NAMES.forEach(t=>foSnap(u,t,u.roster[t])) }   // the rookies on the scale; anyone cut so far leaves his dead money

  // a draft class can tip a team over: release the worst-value backups until it fits
  NAMES.forEach(t=>{
    const R=u.roster[t];
    while(payroll(R)+R.filter(x=>!x).length*nflMin()>nflCapRoom(u,t)){        // the empty spots will cost the minimum: count them now
      // what a cut saves: his cap hit, less the dead money he leaves (the real scale; none before)
      const sv=p=>p.k.sal-(FN?foDeadOf(p):0);
      let wi=-1,wv=0;
      R.forEach((p,i)=>{if(!p||i<POS.length||sv(p)<=0.05)return; const v=sv(p)/Math.max(1,p.r-45); if(v>wv){wv=v;wi=i}});
      if(wi<0){ // only starters left over: the most overpaid starter goes
        R.forEach((p,i)=>{if(!p||sv(p)<=0.05)return; const v=sv(p)/Math.max(1,p.r-45); if(v>wv){wv=v;wi=i}})}
      if(wi<0)break;                                                 // nobody's release would save anything
      const out=R[wi]; R[wi]=null; rep.released[t].push({n:out.n,p:out.p,r:out.r,cap:true,dead:FN?foDeadOf(out):undefined});
      if(FN){ foAddDead(u,t,foDeadOf(out)); out._dc=1 }
      if(out.r>=58){out.from=t;pool.push(out)} else leave(t,out,"released");
    }
  });

  // 5. free agency: teams with the most room shop first, a few rounds of it
  pool.forEach(p=>{p.ask=nflAsk(p.r,p.p,p.age); p.i=POS.findIndex(P=>P.p===p.p)});
  // a coach's own targets get the first look, in their order, at the asking
  // price plus a premium for the competing offers, if it fits under the cap
  rep.targets={};
  Object.keys(U_CH).forEach(t=>{
    const ch=U_CH[t]; if(!ch||!ch.targets||!ch.targets.length||!u.roster[t])return;
    const R=u.roster[t]; rep.targets[t]=[];
    ch.targets.forEach(key=>{
      const p=pool.find(x=>!x.signed&&faKey(x.from,x)===key);
      const [team,n,pos]=key.split("|");
      if(!p){rep.targets[t].push({n:n,p:pos,from:team,got:false,why:"wasn't on the market (retired or re-signed)"});return}
      const cost=Math.round(Math.min(nflMax(),p.ask*1.1)*10)/10;
      const bk=fbEndOf(R,p.i);   // engine 32: four deep, the last at his spot
      if(bk&&bk.keep){rep.targets[t].push({n:n,p:pos,from:team,got:false,why:`no room at ${pos}: it would cut ${bk.n}, whom you just signed`});return}
      if(payroll(R)+cost+fillReserve(R)>nflCapRoom(u,t)){rep.targets[t].push({n:n,p:pos,from:team,got:false,why:`wanted $${cost.toFixed(1)}M; you didn't have the room`});return}
      p.signed=true; p.k=FN?foContract(cost,nflYears(p.age,p.p),p.r,"ask",u.year+1):{sal:cost,yrs:nflYears(p.age,p.p)}; p.yrsHere=0; p.joined=u.year+1;
      p.keep=true;                                  // not to be cut again this offseason
      const out=nflPlace(R,p);
      if(out===p&&typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=34){ p.signed=false; p.keep=false; delete p.joined; rep.targets[t].push({n:n,p:pos,from:team,got:false,why:`no room at ${pos}: everyone there is a man you've just signed or kept`}); return }   // round 120: never reported signed when he isn't
      rep.signed[t].push({n:p.n,p:p.p,r:p.r,age:p.age,sal:cost,yrs:p.k.yrs,from:p.from,target:true});
      rep.targets[t].push({n:n,p:pos,from:team,got:true,sal:cost});
      if(out){rep.released[t].push({n:out.n,p:out.p,r:out.r}); if(out.r>=58){out.from=t;out.ask=nflAsk(out.r,out.p,out.age);pool.push(out)} else leave(t,out,"released")}
    });
  });
  const styleOf=t=>{const ch=chFor(t); if(ch&&ch.fa)return ch.fa;
    const rk=NAMES.slice().sort((a,b)=>elo[b]-elo[a]).indexOf(t);
    // bad teams with room are the big spenders, as in the real league; only a
    // few rebuild through youth
    return rk<8?"contend":rk>=28?"young":"balanced"};
  const limit={contend:0.99,balanced:0.93,young:0.85}, maxAge={contend:34,balanced:31,young:27};
  for(let round=0;round<(truV()?8:4);round++){
    const shoppers=NAMES.slice().sort((a,b)=>payroll(u.roster[a])-payroll(u.roster[b]));
    shoppers.forEach(t=>{
      const R=u.roster[t], st=styleOf(t), room=nflCapRoom(u,t)*limit[st]-payroll(R)-fillReserve(R);
      let best=null,bv=0;
      pool.forEach(p=>{if(p.signed||(eng26()?p.age-age26(p):p.age)>maxAge[st]||p.from===t)return;
        const bk=fbEndOf(R,p.i); if(bk&&bk.keep)return;    // would cut a target you just signed (four deep: the last at his spot)
        const cost=Math.round(p.ask*(1+Math.max(0,rng.gauss(0.05,0.08)))*(1-orgEdge(u,t)*0.06)*10)/10;
        if(cost>room)return;
        const v=nflGain(R,p)-cost/(PAY*foK())*0.08;
        if(v>bv){bv=v;best=[p,cost]}});
      if(!best||bv<(truV()?0.3:0.8))return;
      const [p,cost]=best; p.signed=true;
      p.k=FN?foContract(cost,nflYears(p.age,p.p),p.r,"ask",u.year+1):{sal:cost,yrs:nflYears(p.age,p.p)}; p.yrsHere=0; p.joined=u.year+1;
      const out=nflPlace(R,p);
      rep.signed[t].push({n:p.n,p:p.p,r:p.r,age:p.age,sal:cost,yrs:p.k.yrs,from:p.from});
      if(out){rep.released[t].push({n:out.n,p:out.p,r:out.r}); if(out.r>=58&&!out.signed){out.from=t;out.ask=nflAsk(out.r,out.p,out.age);pool.push(out)} else leave(t,out,"released")}
    });
  }
  truLate(pool,U_CH,{R:t=>u.roster[t],pay:payroll,res:fillReserve,cap:t=>nflCapRoom(u,t),end:(R,i)=>fbEndOf(R,i),gain:nflGain,put:(t,p,c)=>{ p.signed=true; p.k=FN?foContract(c,1,p.r,"ask",u.year+1):{sal:c,yrs:1}; p.yrsHere=0; p.joined=u.year+1; const out=nflPlace(u.roster[t],p); rep.signed[t].push({n:p.n,p:p.p,r:p.r,age:p.age,sal:p.k.sal,yrs:1,from:p.from}); if(out){ rep.released[t].push({n:out.n,p:out.p,r:out.r,why:"fa"}); leave(t,out,"released") } }});
  pool.filter(p=>!p.signed).forEach(p=>leave(p.from,p,"unsigned"));
  moversYear(u,pool,rep,{leap:0,floor:35});   // engine 60.95 (core 20_engine)
  NAMES.forEach(t=>u.roster[t].forEach(p=>{if(p)delete p.keep}));

  if(FN){ foSettle(u); foSettleEnd(u) }   // everyone released this summer leaves his dead money
  // 6. fill the gaps, and put the best man at each spot
  NAMES.forEach(t=>{
    const R=u.roster[t];
    for(let i=0;i<R.length;i++)if(!R[i]){
      const p=nflPlayer(rng,53+rng.range(0,5),24+rng.int(8),i%POS.length);
      p.k=FN?foMinDeal(u.year+1):{sal:0.9,yrs:1}; p.joined=u.year+1; R[i]=p;
      rep.filled[t].push({n:p.n,p:p.p,r:p.r});
    }
    if(fbDeepRoster(R))POS.forEach((_,i)=>fbSortUnit(R,i));   // engine 32: four deep, best first
    else POS.forEach((_,i)=>{const s=R[i],b=R[BK(i)]; if(b.r>s.r+1){R[i]=b;R[BK(i)]=s}});
    R.forEach((p,i)=>{p.i=i%POS.length});
    const c=u.coach[t];
    u.trueBase[t]=rosterElo(R)+(c.t<=1?ROOKIE_DIP:0)+rng.gauss(0,ROSTER_NOISE*0.6);
    u.perceived[t]=0.55*elo[t]+0.45*rosterElo(R)+rng.gauss(0,PERCEPT_N*0.6);
  });
  if(ut&&choices.phil)u.phil=choices.phil;
  u.year++;
  risers.sort((a,b)=>b[1]-a[1]); fallers.sort((a,b)=>a[1]-b[1]);
  return {risers:risers.slice(0,5),fallers:fallers.slice(0,5),
    draft:{picks:picks}, contracts:rep,
    cap:Object.fromEntries(NAMES.map(t=>[t,Math.round((payroll(u.roster[t])+(FN?foDead(u,t):0))*10)/10]))};   // (u.year is the new season by now)
}

LEAGUE.cap=NFL_CAP;
LEAGUE.offseason={
  newRoster:nflRoster,
  run:nflRun,
  /* the user's choices, as the offseason screen starts them: re-sign the
     starters worth keeping, spend in free agency like a middling team, draft
     the best player available */
  open(u,t,wins){
    const R=u.roster[t], resign=nflResignPlan(R), asks={};
    R.forEach((p,i)=>{if(p&&p.k.yrs<=1)asks[i]={sal:nflAsk(p.r,p.p,p.age+1),yrs:nflYears(p.age+1,p.p)}});
    nflDraftClass(u,t);                              // made now, so the screen can show it
    return {pool:NFL_CAP, picks:{resign:resign, asks:asks, fa:"balanced", draft:"bpa", board:[], targets:[], block:null, trade:null}};
  },
  choices(P){return {resign:P.resign, fa:P.fa, draft:P.draft, board:P.board||[], targets:P.targets||[], trade:P.trade||null,
                       hand:P.hand||null, handDone:!!P.handDone, workouts:P.workouts||[]}},   // draft night's picks (core/91_draftnight)
  faStyles:{contend:{l:"Spend to contend",d:"Chase the best players available, whatever their age. Uses nearly every dollar."},
            balanced:{l:"Balanced",d:"Fill real holes with players in their prime. Leaves a little room."},
            young:{l:"Stay young",d:"Only players 27 and under, and keep cap space for later."}},
  workouts:3,
  // draft night's shape here (core/91_draftnight): the old spread, fog 1.4. The full shape made the league
  // top-heavy (favourites .665, 13+ win teams 4.4 a season); this keeps favourites in the NFL band (.656)
  // with about half the draft's weight (a well-run draft: starters +0.5 after five drafts). Measured Nov 2026.
  draftShape:{sd:1.0, fog:1.4, shift:1.5, mock:2.0},   // mock: the draft labels' spread, set by test/draft-labels.js (28 drafts in band)
  draftRounds:7,
  draftStyles:{bpa:{l:"Best available",d:"Take the best player on the board, whatever the position."},
               need:{l:"Draft for need",d:"Fill the weakest spots on the roster, even if it means reaching."},
               upside:{l:"Swing for upside",d:"Raw prospects with the highest ceilings. Slower to pay off."}}
};

/* what a season is judged against, and how it is graded */
LEAGUE.goals={
  byWins:true,
  /* engine 25: from what the season's own chances say this roster should win (core expectedWins) */
  expectations(p,xw){
    if(xw!=null){ const w=Math.round(xw);
      if(xw>=11.5)return {w:w,l:"A deep playoff run. Anything less is a disappointment.",t:"SUPER BOWL OR BUST"};
      if(xw>=10)return {w:w,l:"Win the division and a playoff game.",t:"CONTEND"};
      if(xw>=8.5)return {w:w,l:`Get into the playoffs. ${w} wins should do it.`,t:"PLAYOFFS"};
      if(xw>=6.5)return {w:w,l:"Be competitive in December and show the rebuild is working.",t:"PUSH FORWARD"};
      return {w:w,l:`Show progress. ${w} wins would be real movement here.`,t:"BUILD SOMETHING"} }
    if(p>=1790)return {w:12,l:"A deep playoff run. Anything less is a disappointment.",t:"SUPER BOWL OR BUST"};
    if(p>=1720)return {w:10,l:"Win the division and a playoff game.",t:"CONTEND"};
    if(p>=1650)return {w:9,l:"Get into the playoffs. Nine wins should do it.",t:"PLAYOFFS"};
    if(p>=1580)return {w:7,l:"Be competitive in December and show the rebuild is working.",t:"PUSH FORWARD"};
    return {w:5,l:"Show progress. Five wins would be real movement here.",t:"BUILD SOMETHING"};
  },
  /* the bundled objectives, clause by clause, as they happen (Instinct: "Win the division and a playoff game" still
     read "still to do" after the division was clinched) */
  clauseLine(e,my){
    // round 107: once the regular season is over the division is decided, seeded or not (Instinct: the recap said "Finish
    // top of the AFC North" was done while this said "Didn't win the division": the champions are written at seeding)
    const sea=SEA, div=sea.champs&&Object.keys(sea.champs).length?Object.keys(sea.champs).some(d=>sea.champs[d]===my):(sea.phase!=="week"&&typeof sea._tb==="function"&&NAMES.filter(t=>CONF[t]===CONF[my]).sort((a,b)=>sea._tb(a,b))[0]===my);
    const pw=["wc","div","conf","sb"].reduce((n,r)=>n+((sea.rounds&&sea.rounds[r])||[]).filter(g=>g.winner===my).length,0);
    const sn=sea.phase!=="week"&&!(sea.field&&sea.field.length)&&typeof sea.seedsNow==="function"?sea.seedsNow():null;   // not seeded yet (round 42)
    const inP=!!(sea.seeds&&sea.seeds[my])||!!(sn&&Object.values(sn).some(a=>a.indexOf(my)>=0)), out=["wc","div","conf","sb"].some(r=>((sea.rounds&&sea.rounds[r])||[]).some(g=>g.loser===my));
    if(e.t==="CONTEND"){ const a=div?"Division won: done.":(sea.phase==="week"?"Still to do: win the division.":"Didn't win the division.");
      const b=pw>=1?"A playoff win: done.":out||(sea.phase!=="week"&&!inP)?"No playoff win.":"Still to do: a playoff win.";
      return a+" "+b }
    if(e.t==="PLAYOFFS"&&sea.phase!=="week")return inP?"Into the playoffs: done.":"Missed the playoffs.";
    return null;
  },
  isTitle(result){return /SUPER BOWL CHAMPIONS/i.test(result)},
  firstTitle:"First Super Bowl of your tenure.",
  /* A 17-game season is noisy and 14 teams make the playoffs, so each win
     against expectation and each playoff round count for less than in
     college; tuned so grades spread like college's (about 6% A+, 40% of
     seasons missing) and swing less from year to year. */
  grade(wins,losses,result,exp){
    let s=(wins-exp.w)*0.6;
    if(/SUPER BOWL CHAMPIONS/i.test(result))s+=2.5;
    else if(/Lost the Super Bowl/.test(result))s+=1.5;
    else if(/conference championship/.test(result))s+=1.2;
    else if(/divisional round/.test(result))s+=0.9;
    else if(/wild card round|Made the playoffs/.test(result))s+=0.6;
    else if(/Missed the playoffs/.test(result))s-=(exp.w>=10?0.5:0);
    else if(/Losing season/.test(result))s-=(exp.w>=9?1.25:0.25);
    const g=s>=4?"A+":s>=2.6?"A":s>=1.6?"A-":s>=0.9?"B+":s>=0.2?"B":s>=-0.6?"B-":
            s>=-1.4?"C+":s>=-2.2?"C":s>=-3.2?"C-":s>=-4.4?"D":"F";
    const l=s>=2.6?"Far beyond what anyone expected.":s>=0.9?"Ahead of schedule.":
            s>=-0.6?"About what was expected.":s>=-2.2?"Short of the mark.":"A bad year, and everyone knows it.";
    return {g:g,l:l,miss:s<-0.6};                 // "Short of the mark" or worse
  }
};

/* the history book: what only the pros record */
LEAGUE.historyExtras=function(sea,off,my){
  const C=off.contracts||{};
  return {id:"nfl",
    draft:((off.draft&&off.draft.picks)||[]).filter(d=>d.team===my||d.d.round===1&&d.d.pick<=10)
      .map(d=>({n:d.n,p:d.p,team:d.team,r:d.r,pot:d.pot,from:d.from,d:d.d,made:d.made,pid:d.pid})),
    signed:(C.signed&&C.signed[my])||[], resigned:(C.resigned&&C.resigned[my])||[],
    released:(C.released&&C.released[my])||[], retired:(C.retired&&C.retired[my])||[], grew:(C.grew&&C.grew[my])||[], payroll:C.cap?C.cap[my]:null,
    targets:(C.targets&&C.targets[my])||[], trade:(C.trade&&C.trade[my])||null,
    boardGone:(C.boardGone&&C.boardGone[my])||[],
    payroll:off.cap?off.cap[my]:null};
};
LEAGUE.migrateHistory=function(h){return {id:"nfl"}};
LEAGUE.seasonLine=function(h,t,r,seed){
  if(h.pnote&&h.pnote[t])return h.pnote[t]+(seed?" \u00b7 No. "+seed+" seed":"");
  if(h.champion===t)return "Super Bowl champions";
  if(seed)return "Playoffs, No. "+seed+" seed";
  return r[0]>r[1]?"Missed the playoffs":"Losing season";
};
/* home field: the base edge plus the stadium, nothing to do with prestige */
LEAGUE.homeField=(u,t)=>LEAGUE.tuning.hfa+(LEAGUE.venues[t]||0)*0.5;
LEAGUE.trade={by:"Nov 5"};   // round 83: trades in the season, to the deadline (after week 9)
