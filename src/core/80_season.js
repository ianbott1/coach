/* ============ Season state machine ============ */
/* featuring's edge scales with the player: your best starter is worth more than your weakest
   (Instinct: featuring anyone did the same). Six points above the starters' average, x1.3; six
   below, x0.5 */
function featureEdge(sea,team,idx){
  const R=sea.roster&&sea.roster[team], p=R&&R[idx]; if(!p)return 0;
  const avg=POS.reduce((t,P,i)=>t+R[i].r,0)/POS.length;
  return FEATURE_EDGE*Math.max(0.5,Math.min(1.3,1+(p.r-avg)/12));
}
/* round 69: each game's line for the player's page (the season's copy of the player: rebuilt by the replay, not saved).
   One flat list of numbers a player, GL_STRIDE a game: step, opponent (its index), home 1/0, for, against, position
   (its index in POS), then the position's stat keys in order (a list per game took 16 MB over a baseball season) */
let GL_STRIDE=0;
function glStride(){ if(!GL_STRIDE)GL_STRIDE=6+Math.max(...Object.keys(STAT_KEYS).map(k=>STAT_KEYS[k].length)); return GL_STRIDE }
/* the ground is 1 at home, and 2 is added for a cup game (round 89: a cup week can hold a league game and a cup tie with
   the same club at the same ground and the same score, and their lines were one game's: 2 of 7,760 soccer team-games) */
let LOG_CUP=false;
function logGame(pl,pos,line,step,tm,a,b,pa,pb){
  const keys=(STAT_KEYS[pos]||[]).concat(typeof logMore==="function"?logMore(pos):[]), home=tm===a, gl=pl.gl||(pl.gl=[]), w=glStride(); if(typeof SEA_MEN!=="undefined")SEA_MEN.add(pl);
  gl.push(step,NAMES.indexOf(home?b:a),(home?1:0)|(LOG_CUP?2:0),home?pa:pb,home?pb:pa,POS.findIndex(P=>P.p===pos));
  for(let i=0;i<w-6;i++)gl.push(i<keys.length?(line[keys[i]]||0):0) }
/* round 74: the old way, a line per player drawn from his rating and the score (a sport's fallback) */
/* round 151: the axes live in a module global that the two main stat sites set per club. This older path sets
   none, so it would have read whichever club was set last. It clears them instead, which is what an older engine
   should see: no axes at all. */
function statLinesOld(rng,c){ try{ if(typeof fbTacSimSet==="function")fbTacSimSet(null,null); if(typeof bsTacSimSet==="function")bsTacSimSet(null,null) }catch(e){}
  return c.act.map(x=>({pl:x.pl,pos:x.P,line:gameStats(rng,x.pl,x.i,c.pf,c.pa,c.pf>c.pa)})) }
/* a whole number split among weights, one unit at a time (a weight of "rest" takes what the tracked players don't) */
function splitDraw(rng,n,w){ const out=w.map(()=>0), T=w.reduce((t,x)=>t+Math.max(0,x),0); if(!(T>0))return out;
  for(let k=0;k<n;k++){ let u=rng.r()*T; for(let i=0;i<w.length;i++){ u-=Math.max(0,w[i]); if(u<0||i===w.length-1){ out[i]++; break } } } return out }
let REPLAY_ON=true;   // round 81: keep each computer game's dice to watch it later
class Season{
  constructor(u,seed){ if(typeof SEA_MEN!=="undefined")SEA_MEN.clear();
    this.rng=new RNG(seed);
    this.year=u.year;
    this.elo=Object.assign({},u.perceived);
    this.preseason=Object.assign({},u.perceived);
    this.roster=u.roster?JSON.parse(JSON.stringify(u.roster)):null;
    if(u.pen)this.pen=JSON.parse(JSON.stringify(u.pen));   // round 117 (baseball, engine 31): the bullpen's six, beside the roster (baseball 11_deep)
    const ph=(u.phil&&PHILOSOPHY[u.phil])?PHILOSOPHY[u.phil].elo:0;
    const tb=Object.assign({},u.trueBase);
    NAMES.forEach(t=>{tb[t]=(tb[t]||0)});   // staff already folded in at the offseason
    if(u.userTeam&&ph)tb[u.userTeam]=(tb[u.userTeam]||0)+ph;
    this.featCost=0;
    this.talent=new Talent(this.rng,tb,this.roster);
    Object.defineProperty(this.talent,"_y",{value:this.year,writable:true,enumerable:false});   // round 119 (pro football, engine 32): the backups' knocks are keyed by the season (football 11_deep)
    this.poll=new LEAGUE.Ranking(Object.assign({},u.perceived));
    SCHED_V=u.schedV||1;                    // see schedOrder
    if(typeof sportPosSet==="function")sportPosSet(u);   /* football: thirteen kinds of man or ten, by the rosters (28 December 2026) */
    ENGINE_V=u.engV||1;                     // round 71 (core 20_engine)
    Object.defineProperty(this,"_styles",{value:typeof styleTable==="function"?styleTable(this):null,writable:true,enumerable:false});
    /* round 151: every computer club's tactical axes for this season, from the squad it starts with, held off the
       save exactly as _styles is. Built HERE, before a single coach move is replayed, which is the whole point: a
       reload rebuilds the season from the same universe, so the table comes out the same and a fit-based pick is
       safe to replay. Reading the roster at call time was the break the round's gate caught, where a trade changed
       the axis a game played before it replayed under. */
    Object.defineProperty(this,"_tacCpu",{value:typeof sportTacCpu==="function"?sportTacCpu(this):null,writable:true,enumerable:false});   // round 92: club styles from the opening rosters
    this.sched=LEAGUE.buildSchedule(this.rng,u.perceived,u.year);
    // a season begun before the deterministic draw (schedV 1) can come out differently on each load:
    // the first load on this build keeps its schedule and the dice after it (rebuild saves the lock),
    // and every load after that uses them (Muse: a reload in the offseason turned 53-29 into 58-24)
    if(SCHED_V<2&&u.schedLock&&u.schedLock.year===u.year){
      this.sched=JSON.parse(JSON.stringify(u.schedLock.sched)); this.rng.a=u.schedLock.a; this.rng.sp=u.schedLock.sp;
    }else if(SCHED_V<2)this._lock={year:u.year,sched:JSON.parse(JSON.stringify(this.sched)),a:this.rng.a,sp:this.rng.sp};
    this.rec={};this.confrec={};
    NAMES.forEach(t=>{this.rec[t]=[0,0];this.confrec[t]=[0,0,0]});   /* round 154: a third slot for ties in the conference record. It stays 0 in every league that cannot tie, and a career saved before tonight carries two slots, which the reads below guard. */
    this.step=0; this.weeks=[]; this.champion=null;
    LEAGUE.post.init(this);                // the league's postseason state
    this.userTeam=null; this.featured=null;
    this.hfa={}; NAMES.forEach(t=>this.hfa[t]=homeField(u,t));
    // staff apply during the season, so a mid-year change actually does something
    this.staffAdj={}; NAMES.forEach(t=>this.staffAdj[t]=staffElo(u,t));
    this.oc=u.oc?JSON.parse(JSON.stringify(u.oc)):null;
    this.dc=u.dc?JSON.parse(JSON.stringify(u.dc)):null;
    this.midFired={}; this._u=u; this.plan="balanced"; this.planLog={};
    this.talkLog=null; if(typeof pplInit==="function")pplInit(this,u);   // round 111: the people (core 93_morale)
  }
  /* The regular season is the core's; everything after it is the league's,
     one phase per step, in the order LEAGUE.post.phases gives. */
  get phase(){
    if(this.step<LEAGUE.weeks)return "week";
    return LEAGUE.post.phases[this.step-LEAGUE.weeks]||"done";
  }
  rankMap(){return this.poll.rankMap()}
  /* The two effective ratings for a scheduled game, so it can be played live. */
  matchupElo(g,plan){
    const a=g.home,b=g.away,neutral=g.neutral;
    const w=Math.min(this.step,LEAGUE.weeks);
    const P=PLANS[plan]||PLANS.balanced;
    let edge=0;
    if(this.userTeam===a||this.userTeam===b)
      edge=(this.userTeam===a?1:-1)*P.edge;
    if(this.featured!==null&&this.featured!==undefined&&this.roster){
      const pl=this.roster[this.userTeam]&&this.roster[this.userTeam][this.featured];
      const hurt=this.talent.active(this.userTeam).some(x=>x.idx===this.featured);
      if(pl&&!hurt)edge+=(this.userTeam===a?1:-1)*featureEdge(this,this.userTeam,this.featured);
    }
    // hockey: how you split the ice time (lines and pairings)
    if(typeof deployEdge==="function"&&(this.userTeam===a||this.userTeam===b))edge+=(this.userTeam===a?1:-1)*deployEdge(this,this.userTeam);
    if(typeof tacEdge==="function"&&(this.userTeam===a||this.userTeam===b))edge+=(this.userTeam===a?1:-1)*tacEdge(this,this.userTeam);   // round 151
    const venue=neutral?0:((this.hfa&&this.hfa[a])||LEAGUE.tuning.hfa)-LEAGUE.tuning.hfa;
    const mh=typeof moraleEdge==="function"?moraleEdge(this,a,!neutral):0, ma=typeof moraleEdge==="function"?moraleEdge(this,b,false):0;   // round 111
    return {
      h:this.talent.eff(a,w)+(this.staffAdj[a]||0)+(neutral?0:LEAGUE.tuning.hfa)+venue+edge+mh,
      a:this.talent.eff(b,w)+(this.staffAdj[b]||0)+ma
    };
  }
  /* Make a change now: the interim is worse, and you hire properly in the offseason. */
  fireCoordinator(team,side){
    /* 31 December 2026 (Ian: "I think you should be able to fire an assistant coach at any time and then be in the market for a new one"): "oc:1" is the second man on the list hired; he takes over from the next game and stays on after the summer */
    if(side.indexOf(":")>0){ const [sd,i]=side.split(":"), S0=sd==="oc"?this.oc:this.dc; if(!S0||!S0[team]||!S0[team].interim)return false; const c=coordMarket(this,team,sd)[+i]; if(!c)return false; const m={n:c.n,q:c.q,t:0,s:c.s}; S0[team]=m; const u=this._u, B=u&&(sd==="oc"?u.oc:u.dc); if(B)B[team]=Object.assign({},m);
      if(this.oc[team]&&this.dc[team])this.staffAdj[team]=(stfQ(this.oc[team],"oc","game")*OFF_SHARE+stfQ(this.dc[team],"dc","game")*DEF_SHARE)*STAFF_ELO; this.midFired[sd]=false; return true }
    const st=side==="oc"?this.oc:this.dc;
    if(!st||!st[team]||(rlV()?st[team].interim:this.midFired[side]))return false;
    const old=st[team];
    // an interim is replacement level: a step down from anyone decent,
    // a genuine upgrade on someone who is drowning
    st[team]={n:"Interim staff", q:INTERIM_Q, t:0, s:old.s, interim:true, was:old.n};
    this.staffAdj[team]=(this.oc&&this.dc&&this.oc[team]&&this.dc[team])
      ? (stfQ(this.oc[team],"oc","game")*OFF_SHARE+stfQ(this.dc[team],"dc","game")*DEF_SHARE)*STAFF_ELO
      : this.staffAdj[team];
    this.midFired[side]=true;
    return true;
  }
  /* a drawn game (LEAGUE.draws): counted per team; each side's rating moves by
     half a result against what was expected of it */
  _drawn(a,b,neutral){
    this.drw=this.drw||{}; this.drw[a]=(this.drw[a]||0)+1; this.drw[b]=(this.drw[b]||0)+1;
    const hfa=neutral?0:LEAGUE.tuning.hfa, exp=1/(1+Math.pow(10,-(this.elo[a]+hfa-this.elo[b])/400));
    const sh=K*0.9*(0.5-exp); this.elo[a]+=sh; this.elo[b]-=sh;
  }
  /* round 74 (engV 4): the players' lines come from the game's own record, a team at a time, so they add up to it (the
     sport's teamLines: who scored, who caught the touchdown, who drove the runs in). They draw on their own numbers
     (seeded by the game), never the season's: a change to how lines are drawn moves no result. Players who didn't
     appear get no line. Seasons begun before keep the old per-player lines (gameStats, on the season's numbers), so
     a save replays as it was played. */
  _creditV4(a,b,hp,ap,drives){
    /* round 163 (engine 56): the ledger is attached HERE, before teamLines, because this is the only point where
       it can reach the box. Measured with the hook placed later, after the result was assembled: all 340 drives
       carried pn and EVERY box total was byte-identical to engine 55, because boxLines reads the player game logs
       that teamLines has already written. The record has to exist before the lines are drawn, not after. */
    this._ledgerOn(a,b,drives);
    [[a,hp,ap,"home"],[b,ap,hp,"away"]].forEach(([tm,pf,pa,side])=>{
      const R=this.roster[tm]; if(!R)return;
      const hurt=new Set(this.talent.active(tm).map(x=>x.idx));
      if(typeof statDeploy==="function")statDeploy(this,tm);
      const act=(typeof sportActOf==="function"&&sportActOf(R,hurt))||POS.map((P,i)=>({pl:hurt.has(i)?R[BK(i)]:R[i], i:i, P:P.p})).filter(x=>x.pl);   // round 119: pro football four deep, the first fit man (football 11_deep)
      const rng=new RNG(strHash(this.year+"|"+this.step+"|"+a+"|"+b+"|"+side));
      let out=[]; try{ out=teamLines(rng,{tm:tm,side:side,pf:pf,pa:pa,drives:drives||[],R:R,act:act,home:a,away:b,sea:this})||[] }catch(e){ out=statLinesOld(rng,{pf:pf,pa:pa,act:act}) }
      out.forEach(o=>{ const pl=o.pl, pos=o.pos; if(!pl||!pos)return; if(!pl.st2)pl.st2=blankStats(pos);
        if(typeof noteGame==="function")noteGame(this,pl,pos,o.line,tm);
        addStats(pl.st2,o.line); pl.last={line:o.line,pos:pos,week:this.step,team:tm}; logGame(pl,pos,o.line,this.step,tm,a,b,hp,ap) });
    });
    if(typeof sportGameExtra==="function")sportGameExtra(this,a,b,drives);
  }
  /* round 120 (Instinct, hockey: "OUT 8 games" froze through thirteen playoff games): from engine 34 a postseason game
     counts down both sides' injuries by the steps since they last did (a bye week heals too; college basketball's
     tournament plays two a step-week: postPerStep), and a man whose time is up plays the next one */
  _postInj(a,b,cup){ if(ENGINE_V>=34&&!cup&&this.step>=LEAGUE.weeks&&this.talent&&this.talent.inj)[a,b].forEach(t=>{ const I=this.talent.inj[t]; if(!I)return;
      const per=LEAGUE.postPerStep||1; I.forEach(e=>{ const el=Math.max(0,this.step-(e.ps!=null?e.ps:LEAGUE.weeks-1)); e.ps=this.step; e.acc=(e.acc||0)+el; const d=Math.floor(e.acc/per); e.acc-=d*per; e.w-=d }); I.filter(e=>e.w<=0).forEach(e=>this.talent.log[t].push({wk:this.step,kind:"back",what:e.k,mag:0}));
      this.talent.inj[t]=I.filter(e=>e.w>0) }) }
  _resolve(a,b,neutral,extra){
    let sd=1, edge=0;
    // a cup tie: a knockout, and nothing to do with anyone's league record
    const cup=!!(extra&&extra.cup); LOG_CUP=cup;
    if(this.userTeam===a||this.userTeam===b)this._userDrives=null;   // this game's drives only (see below)
    // round 111: a question still open when your club next plays is settled first: your answer from the log, else your
    // assistant's (a daily league plays its off days through without you, so it waits for your game, not the next day)
    if((this.userTeam===a||this.userTeam===b)&&this.ppl&&typeof pplResolve==="function")pplResolve(this);
    if(this.userTeam===a||this.userTeam===b){
      const P=PLANS[this.plan]||PLANS.balanced;
      sd=P.sd;
      edge=(this.userTeam===a?1:-1)*P.edge;
      this.planLog[this.step]=this.plan;
      // a featured player gets the ball more, and it shows on Saturdays
      if(this.featured!==null&&this.featured!==undefined&&this.roster){
        const pl=this.roster[this.userTeam][this.featured];
        const hurt=this.talent.active(this.userTeam).some(x=>x.idx===this.featured);
        if(pl&&!hurt)edge+=(this.userTeam===a?1:-1)*featureEdge(this,this.userTeam,this.featured);
      }
      if(typeof deployEdge==="function")edge+=(this.userTeam===a?1:-1)*deployEdge(this,this.userTeam);   // hockey: the ice time
      /* round 151: your tactical axes, the same way, so the win probability the screen shows and the game the
         engine plays cannot disagree. A sport with no axes defines no tacEdge and nothing changes. */
      if(typeof tacEdge==="function")edge+=(this.userTeam===a?1:-1)*tacEdge(this,this.userTeam);
    }
    const venue=neutral?0:((this.hfa&&this.hfa[a])||LEAGUE.tuning.hfa)-LEAGUE.tuning.hfa;
    const w=Math.min(this.step,LEAGUE.weeks);
    // round 111 (engine 25): each side's dressing room and, at home, its crowd (core 93_morale; 0 on older engines)
    const mh=typeof moraleEdge==="function"?moraleEdge(this,a,!neutral):0, ma=typeof moraleEdge==="function"?moraleEdge(this,b,false):0;
    const eloH=this.talent.eff(a,w)+(this.staffAdj[a]||0)+(neutral?0:LEAGUE.tuning.hfa)+venue+edge+mh;
    const eloA=this.talent.eff(b,w)+(this.staffAdj[b]||0)+ma;
    const isUser=(this.userTeam===a||this.userTeam===b);
    // engine 12 (round 89): "auto" is your assistant's pick (Sim ahead leaves it to him), the plan your roster suits. A
    // simmed game is played as the computer plays it (no person's path), so he picks by the computer's measure: simming
    // is then exactly the computer coaching your club (Ian's rule, round 43)
    /* round 172 (engine 63): watching your games no longer costs you the computer managers' read.
       MEASURED, and the first version of this got it backwards. A simmed user took cpuPlanOf's human=false branch,
       which is the IDENTICAL branch the 29 computer clubs take two lines below (verified: same pick in 33 of 33
       club-opponent cases, 0 differing). So the simmed 79.8 was PAR, what a computer manager does with that roster,
       not an oracle above it. A watched game (decideHook set) went through assistantPlan and its staffReadSD read
       and came out at 72.0, which is 7.8 wins UNDER par: the watcher was the one being punished, against
       "players who sim aren't punished".
       Lowering the simmer to 72.0 to match (the first attempt here) left BOTH paths under the computer managers,
       which breaks the same rule more widely. So at 63 auto takes the noiseless branch on BOTH paths: watching
       pays par, like simming. It stays beatable, because this branch ignores the opponent entirely and the
       opponent term can reverse the fit (gameEdge, 20 Dec: signs reverse on 3 of 6 football seeds), so reading
       tonight's matchup yourself is the excellent in-game decision that beats it.
       The computer clubs' picker below is untouched. Below 63, exactly as before. */
    const plan=this.plan==="auto"?cpuPlanOf(this.userTeam,this.userTeam===a?eloH-eloA:eloA-eloH,(typeof planAutoV==="function"&&planAutoV())?false:!!this.decideHook,this.userTeam===a?b:a):PLANS[this.plan]?this.plan:"balanced";
    // and the computer's clubs pick the plan their roster suits (a person's club in a shared seat keeps balanced)
    const hum=t=>this.humans&&this.humans.indexOf(t)>=0;
    const planH=this.userTeam===a?plan:hum(a)?"balanced":cpuPlanOf(a,eloH-eloA), planA=this.userTeam===b?plan:hum(b)?"balanced":cpuPlanOf(b,eloA-eloH);
    // a game already played out live: match on the user's team so the ordering
    // a round happens to use can never lose the result
    const list=this.forcedList||(this.forced?[this.forced]:[]);
    // a cup tie takes only a cup result and a league game only a league one: a league result saves no cup
    // flag, so it matched a cup tie against the same side in the same round, and the replay gave the cup
    // tie the league score (Arsenal beat Brighton 2-1 in the cup, lost 2-3 in the league; replayed, the cup
    // tie was 2-3 and the season after it changed)
    const fi=list.findIndex(F=>(a===F.team||b===F.team)&&(a===F.other||b===F.other)&&!!F.cup===!!cup);
    if(fi>=0){
      const F=list[fi];
      list.splice(fi,1);
      this.forcedList=list; this.forced=null;
      if(F.hurt&&ENGINE_V>=60.993)(this.phHurt=this.phHurt||[]).push(F.hurt);   /* the man who was played hurt, and it went again (59_playhurt) */
      if(F.rested){ this.restAt=this.restAt||{}; this.restAt[F.team]=this.step }   // a game whose starters you rested
      const userScore = F.mine, oppScore = F.theirs;
      let fh = (a===F.team)?userScore:oppScore;
      let fa = (a===F.team)?oppScore:userScore;
      let fm = fh-fa;
      // a level score: a draw (soccer), a shoot-out's winner, or (other sports) never
      let fdraw=false, fpens=F.pens?(a===F.team?(F.pens==="mine"?"home":"away"):(F.pens==="mine"?"away":"home")):null;
      const tie=fm===0&&LEAGUE.ties&&!LEAGUE.draws&&this.phase==="week"&&ENGINE_V>=60.995;   /* 60.995: pro football's ten minutes ran out level in a match you watched, and it stands: a coin gave one side a field goal it never kicked */
      if(fm===0&&!tie&&!(LEAGUE.draws&&(F.draw||fpens))){ if(this.rng.r()<0.5)fh+=3; else fa+=3; fm=fh-fa; }  // should never fire
      if(tie||fm===0&&LEAGUE.draws&&!fpens)fdraw=true;
      const win=fdraw?null:fpens?(fpens==="home"?a:b):(fm>0?a:b), lose=fdraw?null:(win===a?b:a);
      let fsh=0;
      if(fdraw)this._drawn(a,b,neutral);
      else{
        fsh=eloUpdate(this.elo[win],this.elo[lose],Math.max(1,Math.abs(fm)),(win===a)&&!neutral,neutral);
        this.elo[win]+=fsh; this.elo[lose]-=fsh;
        if(!cup&&this.countsInRecord()){this.rec[win][0]++; this.rec[lose][1]++}
      }
      if(LEAGUE.tracksOT&&F.ot&&this.phase==="week"){this.otl=this.otl||{}; this.otl[lose]=(this.otl[lose]||0)+1}
      if(typeof sportAfterGame==="function")sportAfterGame(this,a,b,F.drives,cup||!this.countsInRecord());   // soccer (engine 26): the minutes off each man's condition
      if(this.roster&&ENGINE_V>=4&&typeof teamLines==="function")this._creditV4(a,b,fh,fa,F.drives);   // round 74
      else if(this.roster){
        [[a,fh,fa],[b,fa,fh]].forEach(pair=>{
          const tm=pair[0],pf=pair[1],pa2=pair[2];
          const hurt=new Set(this.talent.active(tm).map(x=>x.idx));
          if(typeof statDeploy=="function")statDeploy(this,tm);   // hockey: the box score follows the ice time
          // a game you watched: goals and assists go to the men the log named, backups too (hockey)
          // soccer too (round 46: Muse, three scorers credited with no goals): the log's scorers get the goals
          const LCf=typeof hkLogCredit==="function"?hkLogCredit:typeof scLogCredit==="function"?scLogCredit:null, HKC=typeof hkLogCredit==="function"&&LCf===hkLogCredit;
          const LC=F.drives&&LCf?LCf(tm,tm===a?"home":"away",F.drives):null, done=new Set();
          // baseball (round 56): the hitters the log named get its home runs, RBI and hits ("0 HOME RUNS" after a three-run homer: Muse)
          const BL=F.drives&&typeof bsLogCredit==="function"?bsLogCredit(tm,tm===a?"home":"away",F.drives):null;
          try{ if(typeof fbTacSimSet==="function")fbTacSimSet(this,tm); if(typeof bsTacSimSet==="function")bsTacSimSet(this,tm) }catch(e){}   /* round 151: this club's axes */
          POS.forEach((P,i)=>{
            const pl=hurt.has(i)?this.roster[tm][BK(i)]:this.roster[tm][i];
            if(!pl)return;
            if(!pl.st2)pl.st2=blankStats(P.p);
            const line=gameStats(this.rng,pl,i,pf,pa2,pf>pa2);
            if(LC&&P.p!=="G"&&P.p!=="GK"){ const c=LC[pl.n]||{goals:0}; line.goals=c.goals; if(HKC)line.ast=c.ast||0;   // soccer's log names scorers, not assists: those stay
              if("pts" in line)line.pts=line.goals+(line.ast||0); if("sog" in line)line.sog=Math.max(line.sog,c.goals); if("shots" in line)line.shots=Math.max(line.shots,c.goals); done.add(pl.n) }
            if(BL&&typeof isPitcher==="function"&&!isPitcher(P.p)){ const c=BL[pl.n]; done.add(pl.n);
              if(c||line.ab){ const C=c||{hr:0,rbi:0,h:0}; line.hr=C.hr; line.rbi=C.rbi; line.h=Math.max(line.h||0,C.h); line.ab=Math.max(line.ab||0,line.h,3); line.r=Math.max(line.r||0,line.hr) } }
            if(typeof noteGame==="function")noteGame(this,pl,P.p,line,tm);
            addStats(pl.st2,line);
            pl.last={line:line,pos:P.p,week:this.step,team:tm}; logGame(pl,P.p,line,this.step,tm,a,b,fh,fa);
          });
          if(BL)Object.keys(BL).filter(nm=>!done.has(nm)).forEach(nm=>{ const i=this.roster[tm].findIndex(p=>p&&p.n===nm); if(i<0)return;
            const pl=this.roster[tm][i], P=POS[i%POS.length]||POS[0], c=BL[nm], line={ab:Math.max(1,c.h),h:c.h,hr:c.hr,rbi:c.rbi,r:c.hr};
            if(!pl.st2)pl.st2=blankStats(P.p); addStats(pl.st2,line); pl.last={line:line,pos:P.p,week:this.step,team:tm}; logGame(pl,P.p,line,this.step,tm,a,b,fh,fa) });
          if(LC)Object.keys(LC).filter(nm=>!done.has(nm)).forEach(nm=>{ const i=this.roster[tm].findIndex(p=>p&&p.n===nm); if(i<0)return;
            const pl=this.roster[tm][i], P=POS[i%POS.length]||POS[0], c=LC[nm], line=HKC?{goals:c.goals,ast:c.ast,pts:c.goals+c.ast,sog:c.goals}:{goals:c.goals,shots:c.goals};
            if(!pl.st2)pl.st2=blankStats(P.p); addStats(pl.st2,line); pl.last={line:line,pos:P.p,week:this.step,team:tm}; logGame(pl,P.p,line,this.step,tm,a,b,fh,fa) });
        });
      }
      const hf=(x,o)=>Math.max(0,Math.min(x,Math.round(x*(0.38+((x*7+o*3+fh+fa)%11)/34))));
      this._postInj(a,b,cup);
      return this._noted(Object.assign({home:a,away:b,hp:fh,ap:fa,hh:hf(fh,fa),ah:hf(fa,fh),
        neutral:neutral,winner:win,loser:lose,margin:Math.abs(fm),
        shift:Math.round(fsh),drives:F.drives},LEAGUE.tracksOT?{ot:F.ot||0,so:!!F.so}:{},
        (LEAGUE.draws||LEAGUE.ties)?{draw:fdraw,pens:fpens}:{},extra||{}));   /* round 154: the record must carry draw wherever a level score can STAND, not only where LEAGUE.draws is set, or a tie yields a record with no draw field and confrec is indexed by a null winner */
    }
    let gopts=isUser&&this.decideHook?{decide:this.decideHook,userIsHome:this.userTeam===a}:null;
    /* round 172 (engine 63): the engine used to conflate TWO different facts in one flag. `humans[sd]` drives the
       plan amplitude (FIT in place of FITC, about twice the size) and whether the opponent's counter is subtracted,
       and it was built from opts.decide, which is set only when you WATCH. So picking a gameplan and watching cost
       you 1.75 wins of 17 in pro football and 2.44 of 38 in soccer on engine 59, measured. Which side is the
       PLAYER'S CLUB does not depend on whether they are watching, so at 63 it is handed over on both paths and
       `decide` goes back to meaning only "they are making the in-game calls". */
    if(isUser&&typeof planVsBothV==="function"&&planVsBothV())gopts=Object.assign({},gopts||{},{userSide:this.userTeam===a?"home":"away"});
    if(LEAGUE.tracksOT||LEAGUE.draws||LEAGUE.postFull)gopts=Object.assign({},gopts||{},{playoff:this.phase!=="week"||cup});   // hockey: sudden death; soccer: extra time and penalties
    // what the sport knows about the two sides before kick-off (soccer: each club's usual approach)
    if(typeof gameCtx==="function")gopts=Object.assign({},gopts||{},{ctx:gameCtx(a,b,this.year,this.step,this)});
    /* round 153: the weather, for the outdoor games only. It goes in HERE, beside ctx, so one site serves all seven
       and so it rides into the replay copy below without a second thought. wxFor draws no random number (core
       16_weather.js explains why it must not), so the same fixture always gets the same sky. */
    if(typeof wxFor==="function"){ const wx=wxFor(a,b,this.year,this.step); if(wx)gopts=Object.assign({},gopts||{},{wx:wx}) }
    /* round 81: any game in the league can be watched (Ian: "Football Manager ... you can watch the full game"). Before a
       computer game is played, where the dice stood and what it was played with are kept (the season's own copy, not
       saved: a load replays the season and keeps them again), so it can be played again from the same dice on a tap
       and shown, without storing a single play. replayGame (core 96) checks it ends the same. */
    if(!isUser&&!this._pk&&REPLAY_ON){ if(!this._rp)Object.defineProperty(this,"_rp",{value:new Map(),writable:true,enumerable:false});
      this._rp.set(this.step+"|"+a+"|"+b+"|"+(cup?1:0),{ra:this.rng.a,rs:this.rng.sp,eh:eloH,ea:eloA,go:gopts?JSON.stringify(gopts):null,ph:planH,pa:planA}) }   // (as text: baseball's lineups cost 4.7 KB a game as objects)
    /* 25 December 2026: the scores shown beside your match (97_around.js) are these very games, played ahead on the same dice. If you then leave your match and have it simmed, it takes dice of its own, or
       every score you have already seen would change */
    const own=isUser&&!this._pk&&typeof lgSeen==="function"&&lgSeen(this,cup)?this.rng:null; if(own)this.rng=new RNG(strHash("own|"+this.year+"|"+this.step+"|"+a+"|"+b));
    const gs=playGame(this.rng,eloH,eloA,planH,planA,gopts);
    let hp=gs.h, ap=gs.a, m=hp-ap;
    // a level score: a draw (soccer), a shoot-out's winner, or (other sports) never
    const pens=LEAGUE.draws&&gs.pens?gs.pens:null;
    /* Round 154: a level final score is allowed by TWO different things. LEAGUE.draws is soccer's whole
       settlement (a point for a draw, three for a win) and it also switches the books to pounds and calls free
       agency the transfer window, so pro football cannot use it to play a ten-minute regular-season tie.
       LEAGUE.ties says only this: a level score stands. No league sets it yet, so with it unset the expression
       below is exactly LEAGUE.draws and nothing moves, which the hockey fast golden at engine 53 proves either
       side of this commit. A league that opts in also needs its record to carry a third column (LEAGUE.recText)
       and its tiebreakers to count a tie as half a win, which is that league's own work and not core's. */
    const level=LEAGUE.draws||LEAGUE.ties;
    if(m===0&&!(level&&(gs.draw||pens))){ if(this.rng.r()<0.5)hp+=3; else ap+=3; m=hp-ap; }   // safety net only
    if(own)this.rng=own;
    if(this._pk)return {home:a,away:b,h:hp,a:ap,drives:gs.drives,ot:gs.ot||0};
    const draw=level&&m===0&&!pens;
    this.lastDrives=gs.drives;
    if(isUser)this._userDrives=gs.drives;
    const win=draw?null:pens?(pens==="home"?a:b):(m>0?a:b), lose=draw?null:(win===a?b:a);
    let sh=0;
    if(draw)this._drawn(a,b,neutral);
    else{
      sh=eloUpdate(this.elo[win],this.elo[lose],Math.max(1,Math.abs(m)),(win===a)&&!neutral,neutral);
      this.elo[win]+=sh;this.elo[lose]-=sh;
      if(!cup&&this.countsInRecord()){this.rec[win][0]++;this.rec[lose][1]++}
    }
    // leagues that count overtime losses (hockey): a point for losing in OT
    if(LEAGUE.tracksOT&&gs.ot&&this.phase==="week"){this.otl=this.otl||{}; this.otl[lose]=(this.otl[lose]||0)+1}
    if(typeof sportAfterGame==="function")sportAfterGame(this,a,b,gs.drives,cup||!this.countsInRecord());   // soccer (engine 26): the minutes off each man's condition
    if(this.roster&&ENGINE_V>=4&&typeof teamLines==="function"){ this._creditV4(a,b,hp,ap,gs.drives);   // round 74
      // round 81: the names the credit put on the plays (football's who-played, the scorers and assists), kept with the
      // dice so a replay names the same men as the box score even after injuries and moves. (Inside this branch: placed
      // between the if and its else, it took the else for itself, and every user game was credited twice.)
      if(!isUser&&this._rp){ const E=this._rp.get(this.step+"|"+a+"|"+b+"|"+(cup?1:0)); if(E)E.st=JSON.stringify((gs.drives||[]).map(d=>[d.by||0,(d.ev||[]).map(e=>e.nm||e.an||e.dp||e.un?[e.nm||0,e.an||0,e.dp||0,e.un||0].concat(e.og?[e.og]:[]):0)])) } }
    else if(this.roster){
      [[a,hp,ap],[b,ap,hp]].forEach(pair=>{
        const tm=pair[0], pf=pair[1], pa=pair[2];
        const hurt=new Set(this.talent.active(tm).map(x=>x.idx));
        if(typeof statDeploy==="function")statDeploy(this,tm);   // hockey: the box score follows the ice time
        try{ if(typeof fbTacSimSet==="function")fbTacSimSet(this,tm); if(typeof bsTacSimSet==="function")bsTacSimSet(this,tm) }catch(e){}   /* round 151: this club's axes */
        POS.forEach((P,i)=>{
          // an injured starter's snaps go to his backup
          const pl=hurt.has(i)?this.roster[tm][BK(i)]:this.roster[tm][i];
          if(!pl)return;
          if(!pl.st2)pl.st2=blankStats(P.p);
          const line=gameStats(this.rng,pl,i,pf,pa,pf>pa);
          if(typeof noteGame==="function")noteGame(this,pl,P.p,line,tm);
          addStats(pl.st2,line);
          pl.last={line:line,pos:P.p,week:this.step,team:tm}; logGame(pl,P.p,line,this.step,tm,a,b,hp,ap);
        });
      });
    }
    this._postInj(a,b,cup);
    const hf=(x,o)=>Math.max(0,Math.min(x,Math.round(x*(0.38+((x*7+o*3+hp+ap)%11)/34))));
    return this._noted(Object.assign({home:a,away:b,hp:hp,ap:ap,
      hh:hf(hp,ap),ah:hf(ap,hp),neutral:neutral,
      winner:win,loser:lose,margin:Math.abs(m),shift:Math.round(sh)},LEAGUE.tracksOT?{ot:gs.ot||0,so:!!gs.so}:{},
      (LEAGUE.draws||LEAGUE.ties)?{draw:draw,pens:pens}:{},extra||{}));   /* round 154: see the note at the sibling site above */
  }
  /* round 111: every result to the people (core 93_morale), read at the step's end */
  /* round 146: an isolated European tie tells the people nothing. pplNote writes squad morale from a result,
     and morale feeds moraleEdge in matchupElo, so a played European tie moved every later league match: at one
     seed it shifted the injury draw for 73 clubs, non-league sides included (AFC Totton, Brackley Town), and
     Arsenal's own count went 1 to 0. That is a shifted random stream, not European wear.
     It is isolated for the same fairness reason as the injuries: only the USER's ties are played, so morale
     from Europe would reach the user's squad and none of their AI rivals'. Europe moving morale is a real
     feature and it belongs to every club at once, which is Ian's call, not a side effect of this one. */
  _noted(r){ if(r&&this.phase!=="week")try{ Object.defineProperty(r,"_st",{value:this.step,enumerable:false,configurable:true});
      /* and your own simmed game keeps its plays, as it does in the season (_week): your playoff series had no box score, alone in the bracket (Muse, 30 December 2026) */
      if((this.userTeam===r.home||this.userTeam===r.away)&&!r.drives&&this._userDrives){ r.drives=this._userDrives; this._ledger(r) } }catch(e){}   /* the day it was played, for its page: the postseason is on no week list */
    if(r&&(r.euro!==undefined||r.lcup!==undefined))return r;
    if(this.ppl&&typeof pplNote==="function")pplNote(this,r); return r }
  /* round 111: a step closes with the people's reckoning: morale, the fans, the room, and perhaps the next question
     (core 93_morale). An open question is settled as your club's next game starts (_resolve) */
  /* the same step either way: all at once, or a game at a time (advSteps) so that the page can go on moving while the others play (resolveWeek, core 99) */
  advance(){ const it=this.advSteps(); while(!it.next().done); }
  *advSteps(){
    const ph=this.phase, st=this.step; yield* this._adv(); if(this.phHurt&&typeof phSeason==="function")phSeason(this); if(this.cu&&typeof cuStep==="function")cuStep(this); if(typeof mvStep==="function")mvStep(this,ph);   /* 63_moves.js */
    if(typeof bmStep==="function")bmStep(this,ph,st);   /* 1 January 2027: firings in the season, fans on the field (62_bigmoments.js) */
    if(this.ppl&&typeof pplStep==="function")pplStep(this,ph,st);
  }
  *_adv(){
    this.prevRank=this.rankMap();
    const p=this.phase;
    if(p==="week"&&!this.half&&ENGINE_V>=9&&typeof cpuDeadline==="function")cpuDeadline(this);   // round 85: deadline day, before its games
    // a cup week (LEAGUE.splitCup) is two advances on one step: the league
    // round, then the midweek cup ties, each played and shown on its own
    if(p==="week"&&LEAGUE.splitCup){
      if(!this.half&&this.cupWeek(this.step)){ yield* this._week("league"); this.half=1; return }
      if(this.half){ yield* this._week("cup"); this.half=0; this.step++; return }
    }
    if(p==="week")yield* this._week();
    else if(p!=="done")this[LEAGUE.post.run[p]]();
    this.step++;
  }
  /* a game counts in the season record in the regular season; in the
     postseason only where the sport counts it (college: bowls and the
     tournament are part of the record; the pros and English play-offs aren't) */
  countsInRecord(){ return this.phase==="week"||!!LEAGUE.postRecord }
  /* round 163 (engine 56): ONE LEDGER, for a simmed game too. A game the player watched kept its plays
     (99_app.js:547, round 136's recAll at engine 44) and the box credited them; a SIMMED game kept none, so
     football/10_players.js fell back to inventing tackles and sacks with a coin flip (its give(), r2.r()<0.20).
     The two surfaces then had no record in common and agreed only by luck, which is the testers' "the ticker
     invents sacks". Measured before building: recAll produced a record for 20 of 20 simmed drives, naming the
     sacker, and only the user's own games store drives at all (17 of 272 in a season), so this is cheap.
     Gated at 56, so a season already in progress is untouched. Sport-neutral: any sport whose HL_SPORT offers
     recAll gets the same treatment, and one that does not is left exactly as it was. */
  _ledgerOn(home,away,drives){
    if(typeof ENGINE_V==="undefined"||ENGINE_V<56)return drives;
    if(!Array.isArray(drives)||!drives.length)return drives;
    if(typeof HL_SPORT==="undefined"||!HL_SPORT||typeof HL_SPORT.recAll!=="function")return drives;
    const L={g:{home:home,away:away},drives:drives,restAt:null};
    drives.forEach(d=>{ if(!d||Array.isArray(d.pn))return;
      try{ const pn=HL_SPORT.recAll(L,d); if(pn&&pn.length)d.pn=pn }catch(e){} });
    return drives }
  _ledger(r){ if(r&&Array.isArray(r.drives))this._ledgerOn(r.home,r.away,r.drives); return r }
  _rs(t){ return LEAGUE.recText?LEAGUE.recText(t,this,this.rec[t]):this.rec[t][0]+"-"+this.rec[t][1] }   // the record a game line shows: hockey keeps its overtime losses, soccer its draws (Grokbot)
  cupWeek(w){ return this.sched.some(g=>g.week===w&&g.cup) }
  *_week(part){
    const w=this.step, prev=this.rankMap(), out=[];
    if(part==="cup"){                      // the midweek ties: added to the week, nothing else moves on
      // a cup with dice of its own for its games (the NBA Cup): the league's results don't move because it's played
      const keepRng=this.rng; if(this.cup&&this.cup.gr)this.rng=this.cup.gr;
      try{
      this.sched.filter(g=>g.week===w&&g.cup).forEach(g=>{
        /* round 146: a European tie is ISOLATED from the domestic season. It is a real, watchable match and it
           decides the European competition; it changes nothing else. Measured without this: men out across the
           league went 57 to 69 at one seed and the whole league table moved, because the tie updated league
           Elo, drew its injuries from the shared talent stream, and added a second talent.advance to the week.
           It plays on Europe's OWN live stream (euro.lrng), so it is reproducible on a reload and takes no
           numbers from the league's. */
        /* round 146 Build 2: the Carabao Cup is isolated for the same reason Europe is, and keyed on its own
           flag. Its fixtures never carry `euro`. */
        const iso=g.euro!==undefined||g.lcup!==undefined;
        let e0=null, ts=null, rk=null, ij=null, lg=null;
        if(iso){
          e0=[this.elo[g.home],this.elo[g.away]];
          const tr=this.talent&&this.talent.rng; if(tr)ts={a:tr.a,sp:tr.sp};
          rk=this.rng;
          const ISO=(g.lcup!==undefined)?this.lcup:this.euro;
          if(ISO&&ISO.lrng)this.rng=ISO.lrng;
          /* The injuries a European tie causes are rolled back, and the reason is FAIRNESS, not tidiness: only
             the USER's ties are played, so leaving them in gave the user's squad 12 more men out across a
             season while their AI rivals in the same competition, whose ties are diced, picked up none. That
             punishes the player for playing. European football tiring a squad is a real feature and it has to
             apply to every club at once, which is a design decision and not mine to take here. */
          if(this.talent&&this.talent.inj){
            ij=[(this.talent.inj[g.home]||[]).slice(),(this.talent.inj[g.away]||[]).slice()];
            lg=[(this.talent.log[g.home]||[]).slice(),(this.talent.log[g.away]||[]).slice()];
          }
        }
        /* round 146: `euro` is carried onto the played record. Soccer's European ties are pushed cup-shaped so
           they take a cup's semantics (no league record, knockout rules), and the competition then has to find
           its own game again to take the score off it: without this the tie was played and the result was
           invisible to 88_euro.js, and the FA Cup could not tell the two apart either. */
        const r=this._resolve(g.home,g.away,g.neutral,{conf:false,cup:true,title:g.title,site:g.site,round:g.round,euro:g.euro,lcup:g.lcup});
        if(iso){
          this.elo[g.home]=e0[0]; this.elo[g.away]=e0[1];
          const tr=this.talent&&this.talent.rng; if(tr&&ts){ tr.a=ts.a; tr.sp=ts.sp }
          if(rk)this.rng=rk;
          if(ij&&this.talent&&this.talent.inj){
            this.talent.inj[g.home]=ij[0]; this.talent.inj[g.away]=ij[1];
            this.talent.log[g.home]=lg[0]; this.talent.log[g.away]=lg[1];
          }
        }
        r.hrank=prev[g.home];r.arank=prev[g.away];
        r.hrec=this._rs(g.home); r.arec=this._rs(g.away);
        if((this.userTeam===g.home||this.userTeam===g.away)&&!r.drives)r.drives=this._userDrives; this._ledger(r);   // a played game keeps its own drives (an earlier game's replaced them, and Rewatch showed a different game: Muse)
        out.push(r) });
      } finally { this.rng=keepRng }
      this.poll.update(out,this.elo);
      const W=this.weeks[w]; W.games=W.games.concat(out); W.cupPlayed=true;
      if(LEAGUE.afterWeek)LEAGUE.afterWeek(this,w);
      return;
    }
    for(const g of this.sched.filter(g=>g.week===w&&!(part==="league"&&g.cup))){
      const r=this._resolve(g.home,g.away,g.neutral,g.cup?{conf:false,cup:true,title:g.title,site:g.site,round:g.round}:{conf:g.conf});
      if(g.conf&&!r.draw){this.confrec[r.winner][0]++;this.confrec[r.loser][1]++}
      /* round 154: a tied conference game used to fall out of the conference record altogether, so a club's
         division line did not add up to the games it played there. It now counts in a third column. */
      else if(g.conf&&r.draw&&this.confrec[g.home]&&this.confrec[g.away]){
        this.confrec[g.home][2]=(this.confrec[g.home][2]||0)+1; this.confrec[g.away][2]=(this.confrec[g.away][2]||0)+1 }
      if(g.conf&&!r.draw&&r.ot&&LEAGUE.tracksOT){this.confotl=this.confotl||{}; this.confotl[r.loser]=(this.confotl[r.loser]||0)+1}   // hockey's division record keeps its overtime losses (Grokbot: "14-14")
      r.hrank=prev[g.home];r.arank=prev[g.away];
      r.hrec=this._rs(g.home);
      r.arec=this._rs(g.away);
      if((this.userTeam===g.home||this.userTeam===g.away)&&!r.drives)r.drives=this._userDrives; this._ledger(r);   // a played game keeps its own drives (an earlier game's replaced them, and Rewatch showed a different game: Muse)
      out.push(r); yield;
    }
    /* a European tie is Europe's business only: it is in the week so it can be watched, and it is kept out of
       the league's poll, the league's awards and the week's talent tick. A week whose midweek part is nothing
       but European ties must not advance talent a second time, or every club in the league gains an injury
       tick because the user qualified for Europe. */
    const dom=out.filter(r=>r.euro===undefined&&r.lcup===undefined);
    this.poll.update(dom,this.elo);
    this._award(w,dom);                   // the league's awards
    if(dom.length||part!=="cup")this.talent.advance(w+1);
    out.sort((a,b)=>Math.min(a.hrank,a.arank)-Math.min(b.hrank,b.arank));
    this.weeks.push({label:LEAGUE.stepLabel?LEAGUE.stepLabel(w):`Week ${w+1}`,date:LEAGUE.dates[w],games:out,
      poll:this.top25(prev),standings:null});
    this.weeks[this.weeks.length-1].standings=this.standings(prev);   /* once the week is in: soccer counts goal difference off the weeks, so the table was a round behind (Instinct, 30 December 2026: +1 above +5) */
    if(part!=="league"&&LEAGUE.afterWeek)LEAGUE.afterWeek(this,w);   // a league's own between-weeks business (soccer: the next cup draw)
  }
  /* every game a team has in a step (a cup week can bring two). On the
     current step of a split cup week, only the part being played. */
  gamesFor(team,step){ let L=this.sched.filter(g=>g.week===step&&(g.home===team||g.away===team));
    if(LEAGUE.splitCup&&step===this.step&&this.cupWeek(step))L=L.filter(g=>!!g.cup===!!this.half);
    return L }
  top25(prev){
    return this.poll.order().slice(0,25).map((t,i)=>({
      rank:i+1,team:t,conf:CONF[t],rec:LEAGUE.recText?LEAGUE.recText(t,this):this.rec[t][0]+"-"+this.rec[t][1],
      prev:prev?prev[t]:0,delta:prev&&prev[t]?prev[t]-(i+1):null}));
  }
  standings(prev){
    const out={};
    LEAGUE.conf.order.forEach(c=>{
      // a league can order its own standings; college goes by conference record
      out[c]=NAMES.filter(t=>CONF[t]===c).sort(LEAGUE.standingsCompare?(x,y)=>LEAGUE.standingsCompare(this,x,y):(x,y)=>{
        /* round 154: a tie is half a win in both the numerator and the games played, which is how every league
           that has ties counts it. With no ties the third slot is 0 and this is the old expression exactly. */
        const cw=t=>this.confrec[t][0]+(this.confrec[t][2]||0)/2, cg=t=>this.confrec[t][0]+this.confrec[t][1]+(this.confrec[t][2]||0);
        const px=cw(x)/Math.max(1,cg(x));
        const py=cw(y)/Math.max(1,cg(y));
        return py-px||this.confrec[y][0]-this.confrec[x][0]||this.elo[y]-this.elo[x];
      }).map(t=>({team:t,cr:LEAGUE.standingsCol?String(LEAGUE.standingsCol.val(t,this)):this.confrec[t][0]+"-"+this.confrec[t][1]+((this.confrec[t][2]||0)?"-"+this.confrec[t][2]:""),   /* round 154: the third number only where a tie actually happened, so no league without ties changes */
                  rec:LEAGUE.recText?LEAGUE.recText(t,this):this.rec[t][0]+"-"+this.rec[t][1],rank:prev?prev[t]:0}));
    });
    return out;
  }
  /* Fold this season's numbers into every player's career line. */
  bankCareers(u){
    // the season's box scores live on this Season's roster copy; the careers
    // they feed belong to the universe's roster, so read one and write the other
    if(!u.roster||!this.roster)return;
    u.carFix=1; const FM=typeof formV==="function"&&formV()?formAll(this):null;
    NAMES.forEach(t=>{
      const live=this.roster[t]||[], keep=u.roster[t]||[];
      keep.forEach((pl,i)=>{
        if(!pl)return;
        if(pl.from===undefined||pl.from===null)pl.from=this.year-(pl.c||0);
        pl.peak=Math.max(pl.peak||0,pl.r||0);
        // round 83: the same man wherever he finished the season: a promotion, a staff role or a trade moves him
        // to another slot (a promoted man's season went unbanked before: same man, same slot only)
        let li=live[i]&&live[i].n===pl.n?i:live.findIndex(x=>x&&x.n===pl.n); const src=li>=0?live[li]:null;
        // round 111: how he ended the season (where he starts the next from), his trust in you, a mentor this year
        if(src&&this.ppl&&src.mo!=null){ pl.moC=Math.round(src.mo); if(src.tr)pl.tr=src.tr; else delete pl.tr; if(src.mentor)pl.mentor=1; else delete pl.mentor }
        if(FM){ const v=src?FM.get(src):null; if(v!=null)pl.sfm=Math.round(v*100)/100; else delete pl.sfm }
        if(!src||!src.st2)return;
        // round 136: a sport may bank the regular season only (sportBankStats: hockey's engine 44; its seasons ran to 109 games
        // with the playoffs in them, the schedule 84); a man with playoff games only banks nothing
        const SS=typeof sportBankStats==="function"&&sportBankStats(src)||src.st2; if(SS!==src.st2&&!SS.g)return;
        if(!pl.car){pl.car=blankStats(POS[li%POS.length].p); pl.car.yrs=0}
        Object.keys(SS).forEach(k=>{ if(typeof SS[k]==="number")pl.car[k]=(pl.car[k]||0)+SS[k] });   // round 93: a season's totals (addStats adds one game per call: every banked season counted one game too many, all seven)
        pl.car.yrs=(pl.car.yrs||0)+1;
        // round 69: the season kept as its own line, for the player's page (careers before this have only the total)
        (pl.hist=pl.hist||[]).push({y:this.year,t:t,p:POS[li%POS.length].p,r:src.r,s:Object.assign({},SS)});
      });
    });
  }
  /* round 111: the crowds and the captains carry into next season (core 93_morale) */
  bankPeople(u){ if(!this.ppl)return; u.fans={}; u.caps={}; NAMES.forEach(t=>{ u.fans[t]=Math.round(this.ppl.fan[t]); if(this.ppl.cap[t])u.caps[t]=this.ppl.cap[t] }) }
  healthy(){const h={};NAMES.forEach(t=>h[t]=this.talent.base[t]+this.talent.slope[t]*LEAGUE.weeks);return h}
  myGame(team,wk){
    const W=this.weeks[wk]; if(!W)return null;
    return W.games.find(g=>g.home===team||g.away===team)||null;
  }
  nextGame(team){
    const g=this.gamesFor(team,this.step)[0];
    return g||null;
  }
}

/* A league adds its postseason (and anything else it needs) to Season here.
   Non-enumerable, like the methods the class defines itself. */
function extendSeason(methods){
  Object.getOwnPropertyNames(methods).forEach(k=>Object.defineProperty(
    Season.prototype,k,{value:methods[k],writable:true,configurable:true,enumerable:false}));
}
