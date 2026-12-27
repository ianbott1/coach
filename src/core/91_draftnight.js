/* Draft night (pro football, pro basketball, hockey, BASEBALL).

   Round 172: the header said three sports and left baseball out, which sent me looking for a gap that is not
   there. MEASURED (tools/measure/draftnight-open.js), baseball, offseason of 2026: "THE DRAFT IS UNDER WAY. /
   You pick at #7. / 6 picks still to come before you are up. / START THE DRAFT / SKIP TO MY PICK", and it draws
   a lottery line too, exactly as pro basketball does. test/draftroom.js covers baseball as well and passes:
   "mlb: engine 59, 6 picks before yours, room and arrival checked", every group at 4, MATCH. So only this
   header was wrong, and it sent me looking for a gap that does not exist.

   The draft is drawn with its own dice, from the rosters as the season
   ended, so it can be shown pick by pick before the rest of the summer runs
   (contracts, aging and free agency stay on the offseason's own dice). It
   used to run in the middle of that batch, so nothing about it, the lottery
   included, could be known until the summer was over. The players drafted
   still join their rosters at the same point (league run, step 4).

   users: the human coaches' choices by team: draft (style), board (pids in
   order), hand (pids, one per pick of yours, made on draft night; null =
   none made). A pick the coach hasn't made yet: with stopFor set to that
   team, the draft stops there and says who's on the clock; otherwise the
   board, then the staff, decide, exactly as for a skipped draft night.

   Every pick draws the same dice whoever is taken (one draw per prospect
   still on the board, and one prospect goes per pick), so a different
   choice of yours changes later picks only through who is left. */
const DRAFT_NIGHT=0x2f6b1d3;
/* The draft's shape (tuned by measurement, test/draft-years.js): how far prospects spread, how many are
   hidden stars or busts, how foggy everyone's read is. Settable from the environment for the tuning runs. */
// only a set string counts: in a browser there is no process, and the lookup gave false, read as 0 (an empty draft class)
const denv=(k,d)=>{ const v=typeof process!=="undefined"&&process.env?process.env[k]:undefined; return typeof v==="string"&&v!==""&&isFinite(+v)?+v:d };
// Nov 2026 (draft night, round 30): a wider class with hidden stars (8%, +6 now and +6 ceiling) and busts (10%),
// reads 1.8x foggier and 30% of prospects hard to read, classes 1.4x deeper, the whole class 2.5 lower so
// the leagues' talent is unchanged (starters within 0.5 of before, measured). A league can override any of
// these (LEAGUE.offseason.draftShape: pro football keeps the old spread, which held its league's shape);
// the environment overrides both, for the tuning runs.
const DRAFT_DEF={sd:1.6, tp:0.08, tr:6, tpp:6, bp:0.1, fog:1.8, deep:1.4, shift:2.5, unsure:0.3, um:2.2, mock:2.5};
const DRAFT_ENV={sd:"DRAFT_SD",tp:"DRAFT_TP",tr:"DRAFT_TR",tpp:"DRAFT_TPP",bp:"DRAFT_BP",fog:"DRAFT_FOG",deep:"DRAFT_DEEP",shift:"DRAFT_SHIFT",unsure:"DRAFT_UNSURE",um:"DRAFT_UM",mock:"DRAFT_MOCK"};
const DRAFT_K=new Proxy({},{get:(o,k)=>{ const L=(typeof LEAGUE!=="undefined"&&LEAGUE.offseason&&LEAGUE.offseason.draftShape)||{};
  return denv(DRAFT_ENV[k],L[k]!==undefined?L[k]:DRAFT_DEF[k]) }});
/* some prospects are hard to read (a small school, an injury year): everyone misjudges them more, and your
   scouts say so. Fixed per player; the average fog is unchanged (clear reads are sharper). */
function draftUnsure(u,p){ return DRAFT_K.unsure>0&&(strHash((u.seed||0)+"|"+u.year+"|"+p.pid)%1000)/1000<DRAFT_K.unsure }
function draftFogOf(u,p){ if(!(DRAFT_K.unsure>0))return 1; const cm=Math.max(0.2,(1-DRAFT_K.unsure*DRAFT_K.um)/(1-DRAFT_K.unsure)); return draftUnsure(u,p)?DRAFT_K.um:cm }
/* a prospect's hidden shape, on its own dice (sh) so the class's other draws don't move: now and then a
   star (better now, a higher ceiling), now and then a bust (no ceiling); the class's average is kept */
function draftShape(sh,r,pot,lo,hi){
  const star=sh.r()<DRAFT_K.tp, bust=sh.r()<DRAFT_K.bp;
  r=r-DRAFT_K.tp*DRAFT_K.tr-DRAFT_K.shift+(star?DRAFT_K.tr:0);
  pot=pot-DRAFT_K.tp*DRAFT_K.tr-DRAFT_K.shift+(star?DRAFT_K.tr+DRAFT_K.tpp:0);
  r=Math.round(Math.max(lo,Math.min(hi,r)));
  pot=Math.round(Math.min(99,bust?r+2:Math.max(r+2,pot)));
  return {r:r,pot:pot,star:star,bust:bust};
}
/* a team's scouts' read on one prospect: its own dice per team and player, so it never moves;
   a private workout (wk) makes it sharper */
function scoutNoise(u,team){ return Math.max(0.8,2.6-orgEdge(u,team)*1.2)*DRAFT_K.fog }
function scoutRead(u,team,p,wk){
  const noise=scoutNoise(u,team)*(wk?WK_SHARP:draftFogOf(u,p));
  const r=new RNG(((u.seed||0)*69069^((u.year|0)*7919)^Math.imul(p.pid+1,2654435761)^strHash(team)^(wk?0x5f3759df:0))>>>0);
  const raw=p.r+r.gauss(0,noise), rawPot=p.pot+r.gauss(0,noise*1.6), uns=!wk&&draftUnsure(u,p);
  // an unsure read is said as what he's likely to be, not the raw guess: the reads were fair on average, but the
  // high ones you'd pick are mostly the ones that guessed high (a read of 72 averaged 62; Muse: three "unsure"
  // rookies read 73-82 arrived 50-59). Pulled toward the class by how much a read that noisy can be trusted.
  const P=uns?draftPrior(u):null;
  const sr=Math.round(P?P.r+(raw-P.r)*P.vr/(P.vr+noise*noise):raw);
  const sp=P?P.pot+(rawPot-P.pot)*P.vp/(P.vp+noise*noise*2.56):rawPot;
  return {sr:sr,spot:Math.round(Math.max(sr,sp)),wk:!!wk,unsure:uns};
}
function draftPrior(u){
  const C=u.draftClass; if(!C||!C.list||!C.list.length)return null;
  if(C._prior)return C._prior;
  const L=C.list, n=L.length, mr=L.reduce((a,p)=>a+p.r,0)/n, mp=L.reduce((a,p)=>a+p.pot,0)/n;
  const vr=L.reduce((a,p)=>a+(p.r-mr)*(p.r-mr),0)/n, vp=L.reduce((a,p)=>a+(p.pot-mp)*(p.pot-mp),0)/n;
  Object.defineProperty(C,"_prior",{value:{r:mr,pot:mp,vr:vr,vp:vp},enumerable:false,configurable:true});   // not saved
  return C._prior;
}
/* a league's own draft board (pro football, LEAGUE.offseason.draftBoard(u)): {score(style,R,p) on a read, cpu(style,R,p,e,sd)
   for a computer club's pick from the truth plus its scouts' error e (sd its spread), mock(p,sd): what a mock should allow for
   that error}. null (the default, and every other league) keeps draftScore. */
function draftBoardOf(u){ const f=typeof LEAGUE!=="undefined"&&LEAGUE.offseason&&LEAGUE.offseason.draftBoard; return f?f(u)||null:null }
function draftRng(u){ return new RNG((((u.seed||0)*2246822519)^((u.year|0)*48271)^DRAFT_NIGHT)>>>0) }
function draftScore(style,R,p){
  return style==="need"?nflGain(R,p)*1.6+p.r*0.3
        :style==="upside"?p.pot*1.2+p.r*0.2+nflGain(R,p)*0.3
        :p.r+(p.pot-p.r)*0.45+nflGain(R,p)*0.5;
}
/* round 86: first-round picks traded in the season (u.pickOwn, set as the season ends from its trades: {y, own:{club:
   the club that now holds its first-round pick}}). One reading for every part of the draft: the draft, the screen, the
   mock, the teams between two picks. A club can hold two first-rounders, or none. */
function pickOwnMap(u){ const P=u&&u.pickOwn; return P&&P.y===u.year?P.own||{}:{} }
function dnOwnerAt(order,u,overall){ const N=order.length, rd=Math.ceil(overall/N), orig=order[(overall-1)%N], own=pickOwnMap(u);
  if(LEAGUE.pickOwner){ const o=LEAGUE.pickOwner(u,orig,rd,(overall-1)%N+1); if(o)return o }   // pro basketball's pick ledger (traded picks, protections)
  return rd===1&&own[orig]?own[orig]:orig }
function dnPicksOf(t,order,u,rounds){ order=order||dnOrder(); u=u||U; rounds=rounds||LEAGUE.offseason.draftRounds; const out=[];
  for(let o=1;o<=order.length*rounds;o++)if(dnOwnerAt(order,u,o)===t)out.push(o); return out }
function draftNight(u,rec,elo,users,rounds,stopFor){
  users=users||{};
  const rng=draftRng(u), order=nflDraftOrder(rec,elo,rng), N=order.length;
  const prospects=nflDraftClass(u).list.map(p=>Object.assign({},p));
  const used={}, picks=[]; let boardGone=null;
  const DB=draftBoardOf(u);
  // each team's roster with its rookies placed as they're taken, so a later pick sees an earlier one (as before)
  const RR={}, rosterOf=t=>RR[t]||(RR[t]=u.roster[t].slice());
  const nextOf=(t,overall)=>{ for(let o=overall+1;o<=N*rounds;o++)if(dnOwnerAt(order,u,o)===t)return o; return null };
  for(let rd=1;rd<=rounds;rd++)for(let k=0;k<N;k++){
    const overall=(rd-1)*N+k+1, t=dnOwnerAt(order,u,overall), R=rosterOf(t), ch=users[t]||null;
    const style=(ch&&ch.draft)||"bpa";
    const scout=(2.5-orgEdge(u,t)*1.4)*DRAFT_K.fog;     // how often a team misjudges a prospect
    // your staff work from your scouts' read, as you do (workouts included): beating them is judgment, not
    // hidden numbers. The dice are drawn either way, so nothing else moves.
    const wk=ch&&ch.workouts||[], read=ch?(p=>{ const x=scoutRead(u,t,p,wk.indexOf(p.pid)>=0); return Object.assign({},p,{r:x.sr,pot:x.spot}) }):null;
    // a league's own board (LEAGUE.offseason.draftBoard: pro football's front office), null keeps the old one; the dice are the same
    let bi=0,bs=-1e9; prospects.forEach((p,i)=>{if(p.taken)return; const e=rng.gauss(0,scout)*draftFogOf(u,p), s=read?(DB?DB.score(style,R,read(p)):draftScore(style,R,read(p))):DB?DB.cpu(style,R,p,e,scout*draftFogOf(u,p)):draftScore(style,R,p)+e; if(s>bs){bs=s;bi=i}});
    const staff=bi;
    // a coach's own board comes first: the highest player on it still there
    const board=(ch&&ch.board)||[];
    const mine=board.map(id=>prospects.findIndex(p=>p.pid===id&&!p.taken)).find(i=>i>=0);
    if(mine!==undefined)bi=mine;
    // a pick made on draft night
    if(ch&&ch.hand){
      const j=used[t]||0;
      if(j<ch.hand.length){ used[t]=j+1; const i=prospects.findIndex(p=>p.pid===ch.hand[j]&&!p.taken); if(i>=0)bi=i }
      else if(stopFor===t&&!ch.handDone)
        return {stop:{overall:overall,round:rd,pick:k+1,team:t,staff:prospects[staff].pid,suggest:prospects[bi].pid,
                      next:nextOf(t,overall)},order:order,picks:picks,prospects:prospects,rounds:rounds,boardGone:boardGone};
    }
    const p=prospects[bi]; p.taken=true;
    { const q=Object.assign({},p); if(nflGain(R,q)>0.6||!R[q.i]||!R[BK(q.i)]||(typeof fbRoomFor==="function"&&fbRoomFor(R,q)))nflPlace(R,q) }   // round 119: four deep, a place at the end of the spot too
    // a player on someone's board taken before their turn: say so, or the board looks ignored
    Object.keys(users).forEach(ut2=>{ const B=(users[ut2]&&users[ut2].board)||[];
      if(ut2!==t&&B.indexOf(p.pid)>=0){ boardGone=boardGone||{}; (boardGone[ut2]=boardGone[ut2]||[]).push({n:p.n,p:p.p,to:t,overall:overall,yours:nextOf(ut2,overall)}) } });
    picks.push({pid:p.pid,n:p.n,p:p.p,team:t,round:rd,pick:k+1,overall:overall,staff:prospects[staff].pid});
  }
  return {order:order,picks:picks,prospects:prospects,rounds:rounds,boardGone:boardGone};
}
/* the drafted players join their teams (league run, step 4): the same placement as before */
function placeDraftNight(u,DN,rep,pool,leave,why){
  const byPid={}; DN.prospects.forEach(p=>byPid[p.pid]=p);
  const out=[];
  DN.picks.forEach(d=>{
    const t=d.team, R=u.roster[t], p=byPid[d.pid];
    p.draft={round:d.round,pick:d.pick,overall:d.overall,team:t,year:u.year};
    p.k={sal:rookieSal(d.overall),yrs:4}; p.joined=u.year+1; p.drafted=true;
    const g=nflGain(R,p);
    const made=g>0.6||!R[p.i]||!R[BK(p.i)]||(typeof fbRoomFor==="function"&&fbRoomFor(R,p));   // round 119 (pro football four deep): a rookie makes the forty at the end of his spot when he's better than the last man there
    if(made){const o=nflPlace(R,p); if(o){rep.released[t].push(why?{n:o.n,p:o.p,r:o.r,why:why}:{n:o.n,p:o.p,r:o.r});
      if(o.r>=58){o.from=t;pool.push(o)} else leave(t,o,"released")}}
    rep.drafted[t].push({n:p.n,p:p.p,r:p.r,pot:p.pot,from:p.from,d:p.draft,made:made});
    out.push({n:p.n,p:p.p,team:t,r:p.r,pot:p.pot,from:p.from,d:p.draft,made:made,pid:p.pid});
  });
  if(DN.boardGone)rep.boardGone=DN.boardGone;
  return out;
}

/* ---- Draft night, the screen (single-coach careers; a hot seat keeps the board) ----
   Your picks are kept as you make them (S.off.picks.hand), so a reload comes
   back to the same pick, and the summer's run replays them. A pick you leave
   goes to your board, then your staff, as a skipped draft night does. */
const WK_SHARP=denv("DRAFT_WK",0.3);
// private workouts a year: where they're worth something (hockey's draftees rarely make a roster, and one who
// doesn't is gone, so a sharper read there changes nothing: measured, 7 drafts)
function dnWorkouts(){ return (LEAGUE.offseason&&LEAGUE.offseason.workouts)||0 }
function dnOn(){ return !!(S.off&&LEAGUE.offseason&&LEAGUE.offseason.draftRounds&&!isHotSeat()&&S.off.move!=="retire"&&!(S.off.act.userOpen&&S.off.move===null)) }
function dnTeam(){ return S.off&&S.off.move&&S.off.move!=="retire"?S.off.move:S.myTeam }
function dnOrder(){ return nflDraftOrder(SEA.rec,SEA.elo,draftRng(U)) }    // the lottery is the first thing drawn
function dnState(){ const t=dnTeam(), P=S.off.picks;
  return draftNight(U,SEA.rec,SEA.elo,{[t]:{draft:P.draft,board:P.board||[],hand:P.hand||[],handDone:!!P.handDone,workouts:P.workouts||[]}},LEAGUE.offseason.draftRounds,t) }
/* your scouts' read on a prospect; a private workout sharpens it (its own dice per player, so it never moves) */
function dnRead(pid,t){
  t=t||dnTeam(); const p=nflDraftClass(U,t).list[pid];
  return scoutRead(U,t,p,((S.off&&S.off.picks.workouts)||[]).indexOf(pid)>=0);
}
const dnVal=x=>x.sr+(x.spot-x.sr)*0.45;
/* where he'd fit on your roster as it stands */
/* your roster as it will be by the draft: the players you let go are gone (Instinct: a fit note warned a prospect
   "may not make the roster behind" two men the staff plan had just let go) */
function dnRosterAfterPlan(t){ const R=U.roster[t]||[], P=S.off&&S.off.picks&&S.off.picks.resign;
  if(!P||t!==S.myTeam)return R;
  return R.map((p,i)=>p&&p.k&&p.k.yrs<=1&&!P[i]?null:p) }
function dnFit(p,t){ const R=dnRosterAfterPlan(t), i=p.i, x=dnRead(p.pid,t);
  if(i===undefined||i<0)return ""; const s=R[i], b=R[BK(i)];
  if(!s)return "fills an empty starting spot";
  if(x.sr>s.r)return `would start over ${plSafe(t,s.n)} (${s.r})`;
  // the summer keeps a rookie only if he helps (league run, step 4): said here, on your scouts' numbers, so a pick isn't cut by surprise
  const q=Object.assign({},p,{r:x.sr,pot:x.spot});
  // round 120 (Grokbot: "may not make the roster behind the 71 starter and 67 backup" with four places at safety): four
  // deep, his place among the four by your scouts' number, and whether the summer keeps him (the same rule: fbRoomFor)
  if(typeof fbSlots==="function"&&typeof fbDeepRoster==="function"&&fbDeepRoster(R)){
    const L=fbSlots(i).map(j=>R[j]).filter(Boolean).sort((a,b)=>b.r-a.r), k=L.filter(m=>m.r>=x.sr).length, ord=["","second","third","fourth"][k];
    if(k===1)return `backup to ${plSafe(t,L[0].n)} (${L[0].r})`;
    if(k<4&&(L.length<4||fbRoomFor(R,q)))return `${ord} at ${esc(p.p)}, behind ${L.slice(0,k).map(m=>plSafe(t,m.n)+" ("+m.r+")").join(", ")}: plays when the men ahead are hurt`;
    return `<span class="dmaybe">may not make the forty</span>: ${esc(p.p)}'s four are rated ${L.map(m=>m.r).join(", ")}` }
  return b&&!(nflGain(R,q)>0.6)?`<span class="dmaybe">may not make the roster</span> behind ${plSafe(t,s.n)} (${s.r}) and ${plSafe(t,b.n)} (${b.r})`:`backup to ${plSafe(t,s.n)} (${s.r})` }
/* a mock of the picks between now and your next, from your scouts' numbers: who's likely still there */
function dnMock(avail,ahead,key,teams,t){
  // What another team sees is the truth, not your read, plus its own scouting error. So: your read discounted by how
  // reliable it is (a "scouts unsure" read is mostly noise: your top names are partly the luckiest reads), then
  // that team's error, which lets it reach for a hard-to-read prospect as real teams do (test/draft-labels.js: a
  // mock on your reads at face value called players safe who went and gone who stayed). Each team ahead scores
  // with its own roster's needs on the staff's scale.
  const gone={}; if(ahead<=0)return gone; t=t||dnTeam(); const M=60, r=new RNG(key>>>0);
  const vs=avail.map(p=>p.v), m=vs.reduce((x,y)=>x+y,0)/Math.max(1,vs.length);
  const st2=Math.max(1,vs.reduce((x,y)=>x+(y-m)*(y-m),0)/Math.max(1,vs.length));
  // an unsure read is already said as what he's likely to be (scoutRead), so it isn't pulled in a second time;
  // a worked-out one is a sharp read, not a foggy one
  const wks=(S.off&&S.off.picks&&S.off.picks.workouts)||[];
  const q=avail.map(p=>{ const wk=wks.indexOf(p.pid)>=0, sr=scoutNoise(U,t)*(wk?WK_SHARP:draftFogOf(U,p)), k=st2/(st2+sr*sr), pre=!wk&&draftUnsure(U,p), sh=x=>pre?x:m+(x-m)*k;
    const rr=p.sr!==undefined?p.sr:p.r, pp=p.spot!==undefined?p.spot:p.pot;
    const PR=pre?draftPrior(U):null, pv=PR?sr*sr*PR.vr/(PR.vr+sr*sr):sr*sr*k;   // what's still unknown about him
    return Object.assign({},p,{r:sh(rr),pot:sh(pp),pv:pv,fg:draftFogOf(U,p),sdx:Math.sqrt(pv+Math.pow(DRAFT_K.mock*draftFogOf(U,p),2))}) });
  const DB=draftBoardOf(U), DM=DB&&teams?teams.slice(0,ahead).map(tm=>{ const R=U.roster[tm]||[], sc=(2.5-orgEdge(U,tm)*1.4)*DRAFT_K.fog; return q.map(p=>DB.mock(R,p,sc*p.fg)) }):null;   // [mean, spread] a pick
  const base=DM?DM.map(a=>a.map(x=>x[0])):teams?teams.slice(0,ahead).map(tm=>{ const R=U.roster[tm]||[]; return q.map(p=>draftScore("bpa",R,p)) }):null;
  // each team ahead misjudges prospects as its own scouts do (draftNight: its org's scouting, foggier on the hard
  // reads), on top of what you don't know: one spread for every team mocked the board's top names gone too often
  // (test/draft-labels.js at every pick, Nov 2026)
  const sdk=DM?DM.map(a=>a.map(x=>x[1])):teams?teams.slice(0,ahead).map(tm=>{ const sc=(2.5-orgEdge(U,tm)*1.4)*DRAFT_K.fog*(DRAFT_K.mockOrg||0.7); return q.map(p=>Math.sqrt(p.pv+Math.pow(sc*p.fg,2))) }):null;
  for(let n=0;n<M;n++){ const taken=new Set(); for(let k=0;k<ahead;k++){ let bi=-1,bs=-1e9;
      q.forEach((p,i)=>{ if(taken.has(p.pid))return; const v=(base?base[k][i]:dnVal({sr:p.r,spot:p.pot}))+r.gauss(0,sdk?sdk[k][i]:p.sdx); if(v>bs){bs=v;bi=p.pid} }); if(bi<0)break; taken.add(bi) }
    taken.forEach(id=>gone[id]=(gone[id]||0)+1/M) }
  return gone;
}
/* the teams picking between two overall picks (exclusive), from the order */
function dnTeamsBetween(order,a,b){ const out=[]; for(let o=a+1;o<b;o++)out.push(dnOwnerAt(order,U,o)); return out }
/* the labels, one rule everywhere */
function dnLabel(g,at){ return g>0.75?`<span class="dgone">likely gone${at?" by #"+at:""}</span>`:g>0.25?`<span class="dmaybe">might ${at?"last to #"+at:"be there"}</span>`:`<span class="dthere">likely there${at?" at #"+at:""}</span>` }
/* the lottery, in words (basketball, hockey) */
function dnLotteryLine(){
  const before=nflDraftOrder(SEA.rec,SEA.elo), after=dnOrder(), t=dnTeam();
  if(before.join()===after.join())return "";
  const a=after.indexOf(t)+1, b=before.indexOf(t)+1;
  // round 86: a pick that changed hands in a trade goes to the club holding it
  const holder=dnOwnerAt(after,U,1), gaveMine=pickOwnMap(U)[t];
  const top=holder===t?(after[0]===t?"You won the lottery: the first pick is yours.":`${esc(after[0])} won the lottery, and the first pick is yours (theirs came to you in a trade).`)
    :`${esc(after[0])} won the lottery${holder!==after[0]?`, and ${esc(holder)} hold the pick (a trade)`:" and picks first"}.`;
  const you=gaveMine?`Your own pick lands at ${ordinal(a)}, for ${esc(gaveMine)}.`:a===b?`You stay at ${ordinal(a)}.`:a<b?`You move up from ${ordinal(b)} to ${ordinal(a)}.`:`You drop from ${ordinal(b)} to ${ordinal(a)}.`;
  return `<div class="bnews flag"><b>Draft lottery.</b> ${top} ${holder===t||(a===b&&!gaveMine)?"":you}</div>`;
}
/* the offseason screen's draft section: your slot, the lottery, and the way in */
function dnSectionHTML(){
  const t=dnTeam(), mineP=dnPicksOf(t), o=mineP[0]||0, P=S.off.picks, R=mineP.length;
  // round 86: picks you hold, a traded first-rounder included (two, or none)
  const N0=dnOrder().length, own=pickOwnMap(U), plain=Object.keys(own).every(k=>own[k]!==t&&k!==t);
  const pickTxt=plain?`You pick ${ordinal(o)} in each round${R>1?` (${nOf(R,"pick")} in all)`:""}.`
    :`Your picks: ${mineP.map(x=>"#"+x).join(", ")}${mineP.filter(x=>x<=N0).length===2?" (two in the first round: one came in a trade)":mineP.every(x=>x>N0)?" (your first-rounder went in a trade)":""}.`;
  let h=dnLotteryLine()+`<div class="note">${pickTxt}</div>`;
  if(!dnOn())return h;
  const made=(P.hand||[]).length, done=P.handDone||made>=R;
  h+=`<button class="advance gold dnopen" data-dnopen="1">${done?"Draft night: see your class":made?`Draft night: back to pick ${made+1} of ${R}`:"Go to draft night"}</button>`;
  h+=`<div class="note">${done?"Your picks are in.":`Make each pick yourself as the draft unfolds. Some prospects are hard to read, for you and every other team${dnWorkouts()?`: up to ${dnWorkouts()} private workouts get you a much sharper read on the ones you choose`:""}. Any pick you leave goes to your board below, then your staff.`}</div>`;
  return h;
}
function dnRowHTML(p,t,label,canPick){
  const x=dnRead(p.pid,t), wk=S.off.picks.workouts||[];
  return `<div class="drow dnrow">
    <div class="fmain"><div class="fname">${plSafe("#draft:"+p.pid,p.n)}${typeof natTag==="function"?natTag(p.n):""} <span class="dpos">${esc(p.p)}</span> ${label||""}${x.wk?` <span class="dthere">worked out</span>`:x.unsure?` <span class="dmaybe">scouts unsure</span>`:""}</div>
      <div class="fnote">${esc(p.from)} &middot; age ${p.age} &middot; ${x.wk?(o=>`after the workout ~${x.sr}, ceiling ~${x.spot} (your scouts had ~${o.sr}, ~${o.spot})`)(scoutRead(U,t,nflDraftClass(U,t).list[p.pid],false)):`scouts say ~${x.sr}, ceiling ~${x.spot}`}${typeof attrRoleRead==="function"&&attrRoleRead(p,x,t)?` &middot; ${esc(attrLooks(attrRoleRead(p,x,t)))}`:""} &middot; ${dnFit(p,t)}</div></div>
    ${!x.wk&&wk.length<dnWorkouts()?`<button class="skip small" data-dnwork="${p.pid}">Work out</button>`:""}
    ${canPick?`<button class="skip small dnpick" data-dnpick="${p.pid}" data-dnname="${esc(p.n||"")}">Draft</button>`:""}</div>`;
}
/* Round 151 build 1, engine 51: THE ROOM REACTS.
   Tier 2, from the testers: hockey's draft is "a list with a timer", and across the games
   "outcomes resolve the instant you click, so there is no signing-day suspense anywhere".
   MEASURED, not read, and it corrected me twice. The room exists in four games, hockey
   included, and a staged reveal exists too, but this file's own comment says what it is:
   the delay is CSS and nothing waits on it, so six names land in the DOM at once and fade
   in over 1.8 seconds. Nothing is withheld and nothing reacts. A phone shot found the
   second half of it: the offseason page draws training focus first, so draft night opens
   on a wall of training chips with "You're on the clock" below the fold.
   What a list cannot tell you is what the picks MEAN for you, and every fact needed is
   already here: your board (P.board, in your order), your scouts' read of each man
   (dnRead), and the picks themselves. So the room now says it.
   Presentation only: these lines describe picks ALREADY made. The draft computes in
   batches up to your pick and stops (measured: 6 of a 32-long order in pro football, 5 in
   hockey), so no result field moves and letting your staff pick gives the identical class. */
/* UNGATED, Ian's decision, 12 December 2026. The lines are display over picks already
   made, so no result moves on any engine, and gating would have cost testers a whole
   draft: the engine is adopted when the summer commits and the draft runs before that, so
   an engine-50 career would not have seen the room until its SECOND summer. Round 149 set
   the precedent with the h2h line for the same reason. The cost is paid in the old-career
   proof, where `screens` now moves wherever a draft is drawn; that is measured and named
   in the round notes rather than waved through. */
function dnRoomV51(){ return true }
/* the run: three of a position in the last few picks is a run, and it is what a room notices */
function dnRun(since){
  try{ if(since.length<3)return null;
    const tail=since.slice(-5), c={};
    tail.forEach(d=>{ c[d.p]=(c[d.p]||0)+1 });
    let best=null; Object.keys(c).forEach(k=>{ if(!best||c[k]>c[best])best=k });
    return best&&c[best]>=3?{pos:best,n:c[best],of:tail.length}:null }catch(e){ return null } }
/* the men off YOUR board, in your own order, taken since you last picked */
function dnRaided(since,board){
  try{ if(!board||!board.length)return [];
    return since.map(d=>({d:d,at:board.indexOf(d.pid)})).filter(x=>x.at>=0).sort((a,b)=>a.at-b.at) }catch(e){ return [] } }
function dnRoomLines(D,t,since,boardList){
  try{ if(!dnRoomV51()||!since||!since.length)return "";
    const out=[];
    const raid=dnRaided(since,boardList||[]);
    if(raid.length){ const top=raid[0], d=top.d;
      out.push(top.at===0
        ? `<b>${esc(d.n)}</b> was top of your board. ${esc(d.team)} took him at #${d.overall}.`
        : `<b>${esc(d.n)}</b> was ${nth(top.at+1)} on your board, gone at #${d.overall}.`);
      /* nOf takes the plural as its THIRD argument, or it appends an s: this read
         "2 mans off your board", which reading the rendered line caught and a count never
         would have. */
      if(raid.length>1)out.push(`${nOf(raid.length,"man","men")} off your board are gone since your last pick.`); }
    const run=dnRun(since);
    if(run)out.push(`${cap(nOf(run.n,posWord(run.pos)))} in the last ${run.of} picks. It is a run.`);
    if(!out.length){
      /* nothing of yours touched: say what the room is doing anyway, from the picks */
      const last=since[since.length-1];
      if(last)out.push(`${esc(last.team)} take <b>${esc(last.n)}</b> at #${last.overall}.`); }
    return `<div class="dnroom">`+out.slice(0,2).map(x=>`<div class="dnsay">${x}</div>`).join("")+`</div>` }
  catch(e){ return "" } }
function nth(n){ const s=["th","st","nd","rd"], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]) }
function cap(x){ return String(x||"").charAt(0).toUpperCase()+String(x||"").slice(1) }
function posWord(p){ return String(p||"player") }
function draftNightHTML(){
  const t=dnTeam(), D=dnState(), P=S.off.picks, mine=D.picks.filter(d=>d.team===t), wk=P.workouts||[];
  const last=mine.length?mine[mine.length-1].overall:0;
  const board=new Set(P.board||[]);
  let h=`<div class="dateline"><h2>Draft night</h2><span>${SEA.year}</span></div>`+dnLotteryLine();
  // the picks since your last: the latest few revealed one by one (the delay is CSS; nothing waits on it), the rest folded
  const since=D.picks.filter(d=>d.overall>last&&d.team!==t);
  const tick=(d,i,step)=>{ const x=dnRead(d.pid,t);
    return `<div class="dnline${step!==null?" dnrev":""}"${step!==null?` style="animation-delay:${Math.round(i*step)}ms"`:""}><span class="dpick">#${d.overall}</span>
      <span class="dnwho"><b style="color:${teamInk(d.team)}">${esc(d.team)}</b> ${plSafe("#draft:"+d.pid,d.n)} <span class="dpos">${esc(d.p)}</span>${board.has(d.pid)?` <span class="dgone">off your board</span>`:""}</span>
      <span class="dnsc">~${x.sr} / ~${x.spot}</span></div>` };
  /* ROUND 151: the picks ARRIVE, one at a time. What was here before was a CSS fade whose
     own comment admitted it: "the delay is CSS; nothing waits on it". Every name was in the
     DOM the instant you clicked and simply faded in over 1.8 seconds, which is why the
     testers called this "a list with a timer". Nothing was withheld, so nothing could
     surprise you.
     The reveal is SAVED STATE moved by a handler, never a timer: a timer that changes the
     DOM makes the `screens` hash flaky, and nothing here is waited on by doAdvance or by
     the commit. It is keyed to the last pick of the batch, so a new batch starts closed
     and a revisit of the same batch stays where you left it.
     Display only: these picks were computed before you clicked (the draft runs in batches
     up to your pick and stops), so withholding the DRAWING of them moves no result, and
     "Skip to my pick" gives the identical class. */
  const revKey=since.length?since[since.length-1].overall:0;
  if(!S.dnRev||S.dnRev.k===undefined||S.dnRev.key!==revKey)S.dnRev={key:revKey,k:0};
  const shownN=Math.min(since.length,S.dnRev.k|0), waiting=since.length-shownN;
  let tk="";
  if(since.length){ const seen=since.slice(0,shownN), SHOW=6,
      old=seen.slice(0,-SHOW), now=seen.slice(-SHOW);
    tk=`<div class="grouphead">${last?"Since your last pick":"The picks before yours"}</div>`
      +(old.length?`<details class="dnfold"><summary>${nOf(old.length,"earlier pick")}</summary>${old.map(d=>tick(d,0,null)).join("")}</details>`:"")
      +now.map((d,i)=>tick(d,i,null)).join("")
      +(seen.length?dnRoomLines(D,t,seen,P.board||[]):"")
      +((waiting&&D.stop)
        ? `<div class="dnwait">${nOf(waiting,"pick")} still to come before you are up.</div>`
          +`<button class="skip" data-dnone="1">${shownN?"Next pick":"Start the draft"}</button>`
          +`<button class="skip" data-dnskip="1">Skip to my pick</button>`
        : `<div class="note">Beside each name: your scouts' read of him now, then his ceiling.</div>`) }
  if(D.stop&&!waiting){
    const s=D.stop, avail=D.prospects.filter(p=>!p.taken).map(p=>{ const x=dnRead(p.pid,t); return Object.assign({},p,{v:dnVal(x),sr:x.sr,spot:x.spot}) }).sort((a,b)=>b.v-a.v);
    const ahead=s.next?s.next-s.overall-1:0, gone=dnMock(avail,ahead,(U.seed||0)*2246822519^SEA.year*31337^s.overall,dnTeamsBetween(D.order,s.overall,s.next||s.overall));
    const lab=p=>!s.next?"":dnLabel(gone[p.pid]||0,s.next);
    const sug=D.prospects.find(p=>p.pid===s.suggest), fromBoard=board.has(s.suggest);
    h+=`<div class="banner"><div class="bkick">Round ${s.round}, pick ${s.pick} &middot; #${s.overall} overall</div>
      <div class="btitle">You're on the clock.</div>
      <div class="bsub">${s.next?`Your next pick is #${s.next}.`:"Your last pick of the draft."} ${wk.length<dnWorkouts()?`${nOf(dnWorkouts()-wk.length,"private workout")} left. A workout brings one player in for a closer look: your read on him gets much sharper, and the row shows what changed. Worth most on players marked "scouts unsure".`:dnWorkouts()?"Workouts used.":""}</div></div>`+tk;
    h+=`<div class="grouphead">${fromBoard?"Top of your board":"Your staff's pick"}</div>`+dnRowHTML(sug,t,lab(sug),true)
      +`<button class="skip" data-dnstaff="1">${fromBoard?"Take the top of my board":"Let my staff make this pick"}</button>`;
    // the players you worked out stay on the list wherever their sharper read puts them: a workout that showed a
    // "scouts unsure" 80 to be a 60 dropped him off the top 25 with no word (Instinct)
    { const top=avail.filter(p=>p.pid!==s.suggest).slice(0,24), ids=new Set(top.map(p=>p.pid)), pin=avail.filter(p=>p.pid!==s.suggest&&!ids.has(p.pid)&&wk.indexOf(p.pid)>=0);
      h+=`<div class="grouphead">Best available, by your scouts</div>`+top.map(p=>dnRowHTML(p,t,lab(p),true)).join("")
        +(pin.length?`<div class="grouphead">Worked out, further down your list</div>`+pin.map(p=>dnRowHTML(p,t,lab(p),true)).join(""):""); }
    if(s.next)h+=`<div class="note">"Likely there" is a mock of the picks before your next one, from your scouts' numbers; other teams see the class their own way.</div>`;
    h+=`<button class="skip" data-dnrest="1">Let my staff make the rest of my picks</button>`;
    /* round 160: ...and only while one is. `waiting` counts the picks since your last one that you have not
     revealed yet, and it never asked whether you still had a pick coming. So once your class was complete the
     room still said "The draft is under way" and "N picks still to come BEFORE YOU ARE UP", when you were not up
     again. Measured in all three sports that hold a draft: every pick made, dnState().stop null, and the banner
     still reading "under way". dnState().stop is the right signal, since it runs the draft up to your next pick
     and returns nothing when you have none. */
  }else if(waiting&&D.stop){
    /* the room is still filling: the picks lead, your board waits its turn */
    h+=`<div class="banner"><div class="bkick">Round ${D.stop?D.stop.round:1}</div>`
     + `<div class="btitle">${shownN?"On the clock, elsewhere.":"The draft is under way."}</div>`
     + `<div class="bsub">${D.stop?`You pick at #${D.stop.overall}.`:""}</div></div>`+tk;
  }else{
    h+=`<div class="banner"><div class="bkick">${SEA.year} draft</div><div class="btitle">Your class is in.</div>
      <div class="bsub">They join the roster when the new season's rosters are set.</div></div>`+tk;
  }
  if(mine.length)h+=`<div class="grouphead">Your class</div>`+mine.map(d=>{ const p=D.prospects.find(q=>q.pid===d.pid), x=dnRead(d.pid,t);
    return `<div class="drow"><span class="dpick">#${d.overall}</span><div class="fmain"><div class="fname">${plSafe("#draft:"+d.pid,d.n)}${typeof natTag==="function"?natTag(d.n):""} <span class="dpos">${esc(d.p)}</span>${x.wk?` <span class="dthere">worked out</span>`:""}</div>
      <div class="fnote">scouts say ~${x.sr}, ceiling ~${x.spot} &middot; ${(P.hand||[])[mine.indexOf(d)]===undefined||(P.staffPicked||[]).indexOf(d.pid)>=0?"your staff's pick":"your pick"}</div></div></div>` }).join("");
  h+=`<button class="skip" data-dnback="1">Back to the offseason</button>`;
  return h;
}
let dnArmed=null; const DN_ARM=1e12;   // round 120: the second tap's ask doesn't expire
function bindDraftNight(){
  /* round 151: the reveal's two controls. Saved state moved by a handler, so a reload
     keeps your place and nothing is on a clock. "Skip to my pick" is always offered, so
     the ceremony can never hold anyone up. */
  try{
    const go=f=>{ f(); try{ save() }catch(e){} render() };
    document.querySelectorAll("[data-dnone]").forEach(b=>b.onclick=()=>go(()=>{ S.dnRev=S.dnRev||{k:0}; S.dnRev.k=(S.dnRev.k|0)+1 }));
    document.querySelectorAll("[data-dnskip]").forEach(b=>b.onclick=()=>go(()=>{ S.dnRev=S.dnRev||{k:0}; S.dnRev.k=9999 }));
  }catch(e){}
  const P=S.off.picks, go=()=>{ save(); render(); window.scrollTo({top:0,behavior:"auto"}) };
  // the pick you've tapped once lives in the game, not on the button: the board redraws as picks land, and a redraw
  // between the two taps quietly reset it (Instinct). Tapped again within fifteen seconds, it's yours (round 72: five went
  // back to "Draft" while he read the scouts' notes, Instinct); the button names who.
  document.querySelectorAll("[data-dnpick]").forEach(b=>{ const id=+b.dataset.dnpick;
    if(dnArmed&&dnArmed.id===id&&Date.now()-dnArmed.at<DN_ARM){ const nm=(b.dataset.dnname||"").split(" ").slice(-1)[0]; b.innerHTML=nm?"Tap again: draft "+esc(nm):"Tap again"; b.classList.add("armed") }
    b.onclick=()=>{ if(dnArmed&&dnArmed.id===id&&Date.now()-dnArmed.at<DN_ARM){ dnArmed=null; P.hand=(P.hand||[]).concat([id]); go(); return }
      dnArmed={id:id,at:Date.now()}; render(); setTimeout(()=>{ if(dnArmed&&dnArmed.id===id&&Date.now()-dnArmed.at>=DN_ARM){ dnArmed=null; render() } },DN_ARM+50) } });
  document.querySelectorAll("[data-dnstaff]").forEach(b=>b.onclick=()=>{ const D=dnState(); if(D.stop){ P.hand=(P.hand||[]).concat([D.stop.suggest]); if(!(P.board||[]).length||(P.board||[]).indexOf(D.stop.suggest)<0)P.staffPicked=(P.staffPicked||[]).concat([D.stop.suggest]); go() } });
  document.querySelectorAll("[data-dnrest]").forEach(b=>b.onclick=()=>tapTwice(b,"Tap again: your staff picks the rest",()=>{ P.handDone=true; go() }));
  document.querySelectorAll("[data-dnwork]").forEach(b=>b.onclick=()=>{ P.workouts=P.workouts||[]; if(P.workouts.length<dnWorkouts())P.workouts.push(+b.dataset.dnwork); save(); render() });
  document.querySelectorAll("[data-dnback]").forEach(b=>b.onclick=()=>{ S.off.dn=false; go() });
}
/* the offseason screen's own buttons for it */
function bindDraftSection(){
  /* round 172 (Grokbot's item 2, "an offseason of scenes with a live draft night"). This button opened the night
     and then scrolled to the TOP of the offseason page, which is the one place it must not go: the night it just
     opened renders at the BOTTOM. MEASURED on pro football, 1200x900: after the click S.off.dn was true and
     "START THE DRAFT" existed, at y=842 of a 900 viewport with the page scrolled to 0, so the screen still read
     "TRAINING FOCUS" and on any shorter window the night was below the fold entirely. Press the gold button,
     nothing appears to happen. That is a plausible reason a tester reports no draft night when one ships.
     It now goes to the night's own controls, like the offseason's jump links do, and keeps the old behaviour as a
     fallback if they are not drawn. */
  document.querySelectorAll("[data-dnopen]").forEach(b=>b.onclick=()=>{ S.off.dn=true; S.off.picks.hand=S.off.picks.hand||[]; save(); render();
    const a=document.querySelector("[data-dnone],[data-dnskip],[data-dnback]");
    if(a&&a.scrollIntoView)a.scrollIntoView({block:"center",behavior:"auto"});
    else window.scrollTo({top:0,behavior:"auto"}) });
  document.querySelectorAll("[data-dnwork]").forEach(b=>b.onclick=()=>{ const P=S.off.picks; P.workouts=P.workouts||[]; if(P.workouts.length<dnWorkouts())P.workouts.push(+b.dataset.dnwork); save(); render() });
}
/* a change of job: draft night was for the other team */
function dnReset(){ if(!S.off)return; const P=S.off.picks; delete P.hand; delete P.handDone; delete P.staffPicked; delete P.workouts; S.off.dn=false }
