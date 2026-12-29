/* ---- players with a memory ----
   About five men a club remember what happened between you and them, and bring it up later: a benching, a place given
   back, your word, a big game or a bad one, an offer you turned down, a contract, a trade, the club you left.

   WORDS ONLY. Nothing here is read by a game, a dice draw, a mood, a rating or a transfer. The store is S.mem (one a
   coach: COACH_FIELDS), and it is written in two ways, never while a season is replayed and never by a render:
     at a click of yours   memBench memTalk memTrade memNo memSummer
     at a save             memSync: the games since the last save, read from the season's own records, once each
   {men:[{n,p,b,club,ev:[...]}], y,u,club: read up to here, pend: a benching not yet played, sum: a summer not yet
   settled, line: this week's line, last: when the last one was said, said: this season's}. A man is his name and the
   year he was born (his name and position in college, where nobody has an age); where he plays now is looked up, never
   kept. An entry: k what, y season, s step (none: the offseason), o a club, by a man, w which kind, t r his game. */
/* 29 December 2026: and so do the men you could have had (club "~", five of them): the one a club offered you and you said no, the free agent you left to the others, the one you walked away from on portal night. They are other
   clubs' men, so they ask nothing of you; you hear from one when he is on the other side. What was said before a match is the match's story (94_return): if he then has a big one, he has the last word after it. */
const MEM_OUT="~", MEM_MEN=5, MEM_EV=6, MEM_W={pass:5,broke:6,let:6,traded:6,sold:6,bench:5,back:5,nopay:5,word:4,kept:4,tag:4,no:3,deal:3,came:3,left:3,gone:3,vs:2,big:1,bad:1};
const MEM_MO={Jan:"January",Feb:"February",Mar:"March",Apr:"April",May:"May",Jun:"June",Jul:"July",Aug:"August",Sep:"September",Oct:"October",Nov:"November",Dec:"December"};
function memRead(){ return typeof S!=="undefined"&&S&&S.mem&&Array.isArray(S.mem.men)?S.mem:null }
function memWho(p,i){ return {n:p.n,p:p.p||(i>=0?POS[i%POS.length].p:""),b:p.age!=null?SEA.year-p.age:null} }
function memSame(m,w){ return m.n===w.n&&(m.b!=null&&w.b!=null?m.b===w.b:m.p===w.p) }
/* where he stands on a club's list, or -1: two men of one name there and nobody is guessed at */
function memOn(team,m){ const R=(SEA.roster&&SEA.roster[team])||[]; let at=-1, n=0; R.forEach((p,i)=>{ if(p&&p.n===m.n){ n++; if(memSame(m,memWho(p,i)))at=i } }); return n===1?at:-1 }
function memAt(m){ const L=NAMES.filter(t=>memOn(t,m)>=0); return L.length===1?L[0]:null }
/* what is worth keeping: the thing that cuts deepest, the longer ago the less, and a man with a story over a man with one line */
function memWorth(m){ return Math.max.apply(null,m.ev.map(e=>(MEM_W[e.k]||0)-0.5*(SEA.year-e.y)))+0.7*(m.ev.filter(e=>MEM_W[e.k]>1).length-1) }
function memAdd(w,e,club){ const M=S.mem; club=club||S.myTeam; let m=M.men.find(x=>memSame(x,w));
  if(m&&m.ev.some(x=>x.k===e.k&&x.y===e.y&&x.s===e.s&&x.o===e.o))return m;
  if(!m||m.club!==club){ const L=M.men.filter(x=>x.club===club&&x!==m);
    if(L.length>=MEM_MEN){ const low=L.map(x=>[memWorth(x),x]).sort((a,b)=>a[0]-b[0])[0]; if(memWorth({ev:[e]})+(e.k==="pass"&&e.s==null?0.2:0)<=low[0])return null; /* the summer is nearer than the season before it */ M.men.splice(M.men.indexOf(low[1]),1) }
    if(!m){ m={n:w.n,p:w.p,b:w.b,ev:[]}; M.men.push(m) } m.club=club }
  /* one big game and one bad one at a time: a long season would push everything else out of his six */
  if(e.k==="big"||e.k==="bad"||e.k==="vs"){ const j=m.ev.findIndex(x=>x.k===e.k); if(j>=0){ const x=m.ev[j]; if(x.y===e.y&&(e.k==="bad"?x.q<=e.q:x.q>=e.q))return m; m.ev.splice(j,1) } }
  /* a club that keeps ringing is one thing to remember: the last time you said no */
  if(e.k==="pass")m.ev=m.ev.filter(x=>!(x.k==="pass"&&x.o===e.o&&x.y===e.y));
  m.ev.push(e); const at=x=>x.y*1e4+(x.s==null?9999:x.s); m.ev=m.ev.map((x,i)=>[at(x),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]).slice(-MEM_EV); return m }

/* ---- at a click ---- */
function memReady(){ memSync(); return !!(memRead()&&S.mem.y===SEA.year&&S.mem.club===S.myTeam) }
/* before a move in the depth chart: who was starting. It is a benching once he has sat out the next game */
function memBench(){ try{ if(!memReady())return; const M=S.mem, my=S.myTeam, R=SEA.roster[my]; if(M.pend)return;
  const hurt=new Set(SEA.talent.active(my).map(e=>e.idx)); M.pend={s:SEA.step,st:R.slice(0,POS.length).map((p,i)=>p&&!hurt.has(i)?p.n:"")} }catch(e){} }
function memTalk(T,a){ try{ const q=memTalkE(T); if(q&&memReady())S.mem.said=S.mem.said.concat([q.id]).slice(-30); if(a!=="promise"||!T.n||!/^(trade|minutes|contract)$/.test(T.k)||!memReady())return; const R=SEA.roster[S.myTeam], i=R.findIndex(p=>p&&p.n===T.n);
  if(i>=0&&memOn(S.myTeam,memWho(R[i],i))>=0)memAdd(memWho(R[i],i),{k:"word",w:T.k,y:SEA.year,s:SEA.step}) }catch(e){} }
/* after a trade: the men you sent and the men you got, as they stand on the two lists now */
function memTrade(to,gave,got){ try{ if(!memReady())return; const my=S.myTeam, one=(t,p,e)=>{ const w=p&&memWho(p,-1), i=w?memOn(t,w):-1; if(i>=0)memAdd(memWho(SEA.roster[t][i],i),Object.assign({y:SEA.year,s:SEA.step,o:to},e)) };
  gave.filter(Boolean).forEach(p=>one(to,p,{k:"traded"})); got.filter(Boolean).forEach(p=>one(my,p,{k:"came",w:"trade"})) }catch(e){} }
function memNo(club,n){ try{ if(!club||!n||!memReady())return; const R=SEA.roster[S.myTeam], i=R.findIndex(p=>p&&p.n===n); if(i<0||memOn(S.myTeam,memWho(R[i],i))<0)return;
  memAdd(memWho(R[i],i),{k:"no",y:SEA.year,s:SEA.step,o:club}); save() }catch(e){} }

/* he will be out there: a starter, and fit. A pitcher's day is not known before it */
function memUp(team,m){ const i=memOn(team,m), R=SEA.roster[team]; if(i<0||!(LEAGUE.id==="epl"&&typeof scIsStarter==="function"?scIsStarter(R,i):i<POS.length)||SPORT.id==="baseball"&&isPitcher(POS[i%POS.length].p))return false; try{ return !SEA.talent.active(team).some(e=>e.idx===i) }catch(e){ return true } }
const memFaces=(t,m)=>m.club===MEM_OUT?memUp(t,m):memOn(t,m)>=0;
/* you could have had one of theirs, and said no: the best man in the deal, if he starts for them. by: the man of yours they wanted; w: up when you asked for more and they hung up */
function memPass(club,L,by,w){ try{ if(!club||!L||!memReady())return; const R=SEA.roster[club]||[], I=L.map(n=>R.findIndex(p=>p&&p.n===n)).filter(i=>i>=0&&i<POS.length&&memOn(club,memWho(R[i],i))>=0).sort((a,b)=>R[b].r-R[a].r); if(!I.length)return;
  const q=memWho(R[I[0]],I[0]), m=S.mem.men.find(x=>memSame(x,q)); memAdd(q,Object.assign({k:"pass",y:SEA.year,s:SEA.step,o:club,by:by||""},w?{w:w}:{}),m?m.club:MEM_OUT); save() }catch(e){ memPass.err=String(e&&e.stack||e) } }

/* ---- the summer: what you decided, kept until the new season shows how it ended ---- */
function memSummer(){ try{ if(!memReady())return; const M=S.mem, o=S.off, P=o.picks, my=S.myTeam, R=U.roster[my]||[], out=[], met={}, X=o.meet&&o.meet.team===my?o.meet:null, moved=!!(o.move&&o.move!==my);
  if(X)mtKeys(X).forEach(k=>{ const c=X.cast[k]; if(X.ans[k]&&c&&c.duo!=="now")(c.duo?[c.a.n,c.b.n]:[c.n]).forEach(n=>met[n]=X.ans[k]) });
  const put=(p,i,how,x)=>{ const w=memWho(p,i); if(R.filter(q=>q&&q.n===p.n).length>1||out.some(q=>memSame(q,w)))return; const known=M.men.some(m=>memSame(m,w)), m=met[p.n]!==undefined;
    if(m||known||(i>=0&&i<POS.length&&/^(let|sold|tag|swap)$/.test(how)))out.push(Object.assign(w,{how:how,met:m?1:0},x||{})) };
  if(!moved){
    if(P.trade&&P.trade.giveName){ const i=R.findIndex(p=>p&&p.n===P.trade.giveName); if(i>=0)put(R[i],i,"swap",{}) }
    if((P.sales||[]).length&&typeof tOffers==="function"){ const O=tOffers(U,my,nflHumans()); P.sales.forEach(s=>{ const f=O.find(q=>q.key===s.key), i=f?R.findIndex(p=>p&&p.n===f.n):-1; if(i>=0)put(R[i],i,"sold",{o:s.team}) }) }
    if(mtCollege()){ const L=mtMinds(P); L.minds.forEach(m=>put(m.pl,m.i,L.keep[L.key(m)]?"paid":"unpaid")) }
    else Object.keys(P.asks||{}).map(Number).forEach(i=>{ if(R[i])put(R[i],i,P.tag===i?"tag":P.resign&&P.resign[i]?"deal":"let") });
    /* the man you went after: where he was before */
    const Q9=X?mtKeys(X).find(k=>X.cast[k]&&!X.cast[k].duo&&mtKind(k,X.cast[k])==="sign"):null, c=Q9&&X.cast[Q9], H9=X?hcOuts(X):[], came=(n,w)=>{ const from=NAMES.filter(t=>(SEA.roster[t]||[]).some(p=>p&&p.n===n)); if(from.length>1||from[0]===my)return; const F=from[0]&&SEA.roster[from[0]], i=F?F.findIndex(p=>p&&p.n===n):-1;
      out.push(Object.assign(i>=0?memWho(F[i],i):{n:n,p:"",b:null},{how:"came",w:w,o:from[0]||""})) };
    H9.filter(h=>h.yes).forEach(h=>came(h.n,h.m==="bid"?"bid":h.m==="recruit"?"board":""));
    if(c&&X.ans[Q9]&&X.ans[Q9]!=="no")came(c.n,c.m==="bid"?"bid":c.m==="recruit"?"board":"");
    if((P.bids||[]).length&&typeof tMarket==="function"){ const K=tMarket(U,my,nflHumans()); P.bids.forEach(k=>{ const x=K.find(q=>q.key===k); if(x&&!(c&&c.n===x.n)&&!H9.some(h=>h.n===x.n))came(x.n,"bid") }) } }
  /* the man you might have signed and left alone, in your meetings or on portal night, if you did not change your mind before the end */
  if(!moved){ const pass=(n,from,w)=>{ const R9=SEA.roster[from], j=R9?R9.findIndex(p=>p&&p.n===n):-1; if(from===my||j<0||memOn(from,memWho(R9[j],j))<0||out.some(q=>q.n===n))return; out.push(Object.assign(memWho(R9[j],j),{how:"pass",w:w,o:from})) };
    try{ const Q8=X?mtKeys(X).find(k=>X.cast[k]&&!X.cast[k].duo&&mtKind(k,X.cast[k])==="sign"):null, one=Q8&&X.ans[Q8]==="no"&&X.cast[Q8];
      (one?[one]:[]).concat(X?hcOuts(X).filter(h=>!h.yes):[]).forEach(c=>{
      if(c&&c.m==="fa"&&(P.targets||[]).indexOf(c.key)<0){ const f=nflFreeAgentPreview(U,my).find(x=>x.key===c.key); if(f)pass(c.n,f.team,"fa") }
      if(c&&c.m==="bid"&&(P.bids||[]).indexOf(c.key)<0){ const f=tMarket(U,my,nflHumans()).find(x=>x.key===c.key); if(f)pass(c.n,f.team,"bid") }
      if(c&&c.m==="portal"&&!mtOffer(P,c.key)){ const f=mtMinds(P).ents[c.key]; if(f)pass(c.n,f.from,"portal") } })
      if(o.pnt&&o.pnt.log)o.pnt.log.filter(r=>r.no&&!r.call).sort((a,b)=>b.r-a.r).slice(0,1).forEach(r=>pass(r.n,r.from,"walk")) }catch(e){ memSummer.err=String(e&&e.stack||e) } }
  M.men.forEach(m=>{ if(m.club===my&&memOn(my,m)>=0&&!out.some(q=>memSame(q,m)))out.push({n:m.n,p:m.p,b:m.b,how:"stay"}) });
  M.sum={y:SEA.year,club:my,men:out} }catch(e){} }
/* a free agent who changes clubs is not a year older in the new season (the summer's own habit, in the pro games), so the year he was born, as we read it, has moved by one: follow him there, by name and position */
function memBorn(L){ L.forEach(m=>{ if(m.b==null||NAMES.some(t=>memOn(t,m)>=0))return; const q={n:m.n,p:m.p,b:m.b+1}, t=memAt(q); if(!t)return; const i=memOn(t,q); if(memWho(SEA.roster[t][i],i).p===m.p)m.b++ }) }
function memSettle(M){ const X=M.sum, y=X.y, was=X.club, now=S.myTeam; delete M.sum;
  if(X.y!==SEA.year-1)return;
  X.men.forEach(q=>{ if(q.how==="came"){ const R=SEA.roster[was]||[], i=R.findIndex(p=>p&&p.n===q.n); if(i>=0&&now===was&&(q.b==null||SEA.year-R[i].age===q.b)&&memOn(was,memWho(R[i],i))>=0)memAdd(memWho(R[i],i),{k:"came",y:y,o:q.o,w:q.w},was); return }
    if(q.how==="pass"){ const t=memAt(q); if(t&&t!==now&&now===was&&memOn(t,q)<POS.length){ const m=M.men.find(x=>memSame(x,q)); memAdd(q,{k:"pass",w:q.w,y:y,o:q.o},m?m.club:MEM_OUT) } return }
    const here=memOn(was,q)>=0, at=here?was:memAt(q), e={y:y}; if(!at)return;
    const pr=Object.values(prBook()).some(r=>r&&r.team===was&&r.who===q.n&&r.endY===y&&r.status==="kept");
    if(here){ if(q.how==="deal"&&!pr)e.k="deal"; else if(q.how==="tag")e.k="tag"; else if(q.how==="paid"&&q.met)Object.assign(e,{k:"deal",w:"pay"}); else if(q.how==="unpaid"&&q.met)e.k="nopay"; else if(q.how==="stay"&&now!==was)Object.assign(e,{k:"gone",o:now}); if(e.k==="gone"&&Object.values(prBook()).some(r=>r&&r.team===was&&r.who===q.n&&r.endY===y&&r.status==="left"))e.w="word" }
    else { e.o=at; if(q.how==="let")e.k="let"; else if(q.how==="unpaid")Object.assign(e,{k:"let",w:"pay"}); else if(q.how==="sold"&&at===q.o)e.k="sold"; else if(q.how==="swap")e.k="traded"; else e.k="left" }
    if(e.k)memAdd(q,e,was) }) }

/* ---- at a save: the games since the last one ---- */
/* your games from a up to b (memAtNow), from the players' own game logs, each one found in the season's results as well */
function memRows(team,a,b){ const w=glStride(), G={}, R=SEA.roster[team]||[], post=(SEA.postGamesFor?SEA.postGamesFor(team):[]).map(x=>Array.isArray(x)?x[0]:x);
  const real=(k,o,f,g)=>((SEA.weeks[k]&&SEA.weeks[k].games)||[]).concat(k>=SEA.weeks.length||!SEA.weeks[k]?post:[]).some(x=>x&&((x.home===team&&x.away===o&&x.hp===f&&x.ap===g)||(x.away===team&&x.home===o&&x.ap===f&&x.hp===g)));
  R.forEach((p,i)=>{ const L=p&&p.gl; if(!L)return; for(let j=L.length-w;j>=0&&L[j]*2+1>=a;j-=w){ const u=L[j]*2+(L[j+2]&2?1:0); if(u<a||u>=b)continue; const o=NAMES[L[j+1]], id=[L[j],o,L[j+3],L[j+4],L[j+2]&2].join("|");
    if(!G[id])G[id]={k:L[j],o:o,f:L[j+3],a:L[j+4],cup:L[j+2]&2,ok:real(L[j],o,L[j+3],L[j+4]),men:[]}; const x={}, pos=POS[L[j+5]]?POS[L[j+5]].p:""; (STAT_KEYS[pos]||[]).forEach((n,q)=>{ x[n]=L[j+6+q] });
    G[id].men.push({p:p,i:i,x:{pos:pos,s:x},q:rate10({pos:pos,s:x},{hp:L[j+3],ap:L[j+4]},"home")}) } });
  return Object.values(G).filter(g=>g.ok).sort((x,y)=>x.k-y.k||x.cup-y.cup) }
/* how far the season has got: a cup week plays its league game and its tie as two halves of one step */
function memAtNow(){ return SEA.step*2+(SEA.half?1:0) }
/* days between two steps, from the calendar; steps past it (the postseason) count as they are played */
function memGap(a,b){ const D=LEAGUE.dates||[], K=Object.keys(MEM_MO), k0=K.indexOf(String(D[0]).slice(0,3)), f=s=>{ const m=s<LEAGUE.weeks&&/^([A-Z][a-z]{2}) (\d+)/.exec(D[s]||""), k=m?K.indexOf(m[1]):0; return m?Date.UTC(SEA.year+(k<k0?1:0),k,+m[2])/864e5:null }, x=f(a), y=f(b);
  return x!=null&&y!=null?Math.round(y-x):(b-a)*(LEAGUE.daily||LEAGUE.skipIdle?1:3.5) }
function memSync(){ try{ if(typeof S==="undefined"||!S||!S.myTeam||!SEA||!SEA.roster||!SEA.roster[S.myTeam])return; let M=memRead(); const my=S.myTeam, to=memAtNow();
  if(M&&M.y===SEA.year&&M.club===my&&M.u===to)return;
  const old=!M; if(old)M=S.mem={men:[]};
  if(M.y!==SEA.year||M.club!==my){
    memBorn(M.men); if(M.sum)memBorn(M.sum.men);
    if(M.sum&&M.sum.y<SEA.year)memSettle(M);
    M.men=M.men.filter(m=>NAMES.some(t=>memOn(t,m)>=0)&&(m.club!==MEM_OUT||M.club===my&&m.ev.some(e=>e.k==="pass"&&e.y>=SEA.year-1))); delete M.tale; M.y=SEA.year; M.club=my; M.u=0; M.said=[]; delete M.pend; delete M.line;
    /* your word about a contract, as the summer settled it; and in a career from before this, the men who have left you */
    const B=(S.saga&&S.saga.prom)||{}; Object.keys(B).forEach(k=>{ const r=B[k]; if(!r||!/^(kept|broke)$/.test(r.status)||r.team!==my||(!old&&r.endY!==SEA.year-1))return; const R=SEA.roster[my], i=R.findIndex(p=>p&&p.n===r.who); if(i>=0&&memOn(my,memWho(R[i],i))>=0)memAdd(memWho(R[i],i),{k:r.status,y:r.endY,w:"contract"}) });
    if(old){ const G=(S.saga&&S.saga.gone)||{}; Object.keys(G).forEach(n=>{ const at=NAMES.filter(t=>(SEA.roster[t]||[]).some(p=>p&&p.n===n)); if(at.length!==1||at[0]===G[n].from)return; const i=SEA.roster[at[0]].findIndex(p=>p&&p.n===n); memAdd(memWho(SEA.roster[at[0]][i],i),{k:"left",y:G[n].y},G[n].from) }) } }
  if(M.u===to)return;
  const G=memRows(my,M.u,to), R=SEA.roster[my], tonight=[];
  if(SEA.ppl&&SEA.userTeam===my)SEA.ppl.news.forEach(x=>{ if((x.k!=="kept"&&x.k!=="broke")||x.s*2+1<M.u||x.s>SEA.step)return; const i=R.findIndex(p=>p&&p.n===x.n); if(i>=0&&memOn(my,memWho(R[i],i))>=0)memAdd(memWho(R[i],i),{k:x.k,y:SEA.year,s:x.s}) });
  G.forEach((g,gi)=>{ const end=gi===G.length-1, won=g.f>g.a, lost=g.f<g.a, at={y:SEA.year,s:g.k,o:g.o,r:[g.f,g.a]}, best=Math.max.apply(null,g.men.map(m=>m.q||0));
    if(M.pend&&g.k>=M.pend.s){ const st=M.pend.st; delete M.pend;
      st.forEach((n,i)=>{ if(!n||st.indexOf(n)!==i)return; const j=R.findIndex(p=>p&&p.n===n), by=R[i]; if(j<POS.length||memOn(my,memWho(R[j],j))<0||!by||by.n===n)return; memAdd(memWho(R[j],j),{k:"bench",y:SEA.year,s:g.k,by:by.n}) });
      R.slice(0,POS.length).forEach((p,i)=>{ if(!p||st.indexOf(p.n)>=0||memOn(my,memWho(p,i))<0)return; const m=M.men.find(x=>memSame(x,memWho(p,i))), b=m&&m.ev.filter(e=>e.k==="bench"||e.k==="back").pop(); if(b&&b.k==="bench"&&m.club===my)memAdd(memWho(p,i),{k:"back",y:SEA.year,s:g.k}) }) }
    g.men.forEach(x=>{ if(x.q==null||memOn(my,memWho(x.p,x.i))<0)return; const w=memWho(x.p,x.i), m=M.men.find(z=>memSame(z,w)&&z.club===my), t=memGame(x.x), told=!!t;
      if(end&&m&&told&&x.q>=8)tonight.push({m:m,t:t,q:x.q,ev:m.ev.slice(),team:my,g:g});
      if(told&&(x.q>=9.2&&x.q===best||m&&x.q>=8.6))memAdd(w,Object.assign({k:"big",t:t,q:+x.q.toFixed(2)},at)); else if(m&&lost&&x.q<=4.6)memAdd(w,Object.assign({k:"bad",q:+x.q.toFixed(2)},at)) });
    /* a man you once had, on the other side */
    const O=M.men.filter(m=>memOn(g.o,m)>=0&&m.ev.some(e=>MEM_PRE[e.k])); if(O.length)memRows(g.o,g.k*2,g.k*2+2).forEach(h=>{ if(h.o!==my||h.f!==g.a||h.a!==g.f)return; h.men.forEach(x=>{ const m=O.find(z=>memSame(z,memWho(x.p,x.i))), t=m&&x.q>=8?memGame(x.x):""; if(!t)return;
      if(end)tonight.push({m:m,t:t,q:x.q+1,ev:m.ev.slice(),team:g.o,g:g}); memAdd(memWho(x.p,x.i),Object.assign({k:"vs",t:t,q:+x.q.toFixed(2)},m.club===MEM_OUT?{w:"pass"}:{},at),m.club) }) }) });
  M.u=to; memPick(M,tonight) }catch(e){ memSync.err=String(e&&e.stack||e) } }

/* ---- this week's line: chosen here, once a step, and only printed on the page ----
   At most one a week, none said twice in a season, and never the last one again. */
function memPick(M,tonight){ delete M.line; const day=LEAGUE.daily||LEAGUE.skipIdle, my=S.myTeam, u=memAtNow(); if(SEA.phase==="done"&&!tonight.length)return;
  /* the man this match was about has had a big one: he may answer his own line, whatever day it is */
  const Z=M.tale, paid=Z&&Z.y===SEA.year?tonight.filter(z=>z.m.n===Z.n&&z.team===Z.team&&z.g.o===Z.o&&z.g.k>=Z.s):[]; if(tonight.length||SEA.step>(Z?Z.s+7:0))delete M.tale;
  if(M.last&&M.last.y===SEA.year&&memGap(M.last.s,SEA.step)<7&&!paid.length)return; if(paid.length)tonight=paid;
  const C=[], add=(w,m,L,kinds,x)=>{ const E=L.filter((e,i)=>kinds[e.k]&&!(e.y===x.y&&e.s===x.s)&&!(e.k==="word"&&L.slice(i+1).some(z=>z.k==="kept"||z.k==="broke"||z.k==="gone"))).sort((a,b)=>(MEM_W[a.k]>1?0:1)-(MEM_W[b.k]>1?0:1)||(b.y-a.y)||((b.s==null?9999:b.s)-(a.s==null?9999:a.s))); E.forEach(e=>C.push(Object.assign({w:w,n:m.n,m:m,e:e,id:[w,m.n,e.k,e.y,e.s].join("|")},x))) };
  tonight.sort((a,b)=>b.q-a.q).forEach(z=>add("post",z.m,z.ev,z.team===my?MEM_POST:MEM_VS,{vs:z.team===my?0:1,team:z.team,o:z.g.o,t:z.t,y:SEA.year,s:z.g.k}));
  let g=null; if(SEA.phase==="week"){ g=cardGame(my); if(g&&!day&&g.week!=null&&g.week!==SEA.step)g=null } const opp=g?(g.home===my?g.away:g.home):SEA.phase!=="week"&&SEA.phase!=="done"&&SEA.postNext?(SEA.postNext(my)||{}).opp:null;
  const P=opp&&SEA.ppl&&SEA.userTeam===my?SEA.ppl.prom:{}; M.men.forEach(m=>{ const d=P[m.n]; if(!d||d.t!==my||d.by-SEA.step>(day?7:1)||memOn(my,m)<POS.length)return; add("due",m,m.ev.filter(e=>e.w!=="contract"),{word:1},{team:my,o:opp}) });
  /* your own man, against the club that asked for him or the one you got him from */
  if(opp&&!paid.length)M.men.filter(m=>m.club===my&&m.ev.some(e=>MEM_OWN[e.k]&&e.o===opp)&&memUp(my,m)).forEach(m=>add("own",m,m.ev.filter(e=>e.o===opp&&(e.k==="no"||e.k==="came"&&/^(trade|bid)$/.test(e.w))&&e.y>=SEA.year-1),MEM_OWN,{team:my,o:opp}));
  if(opp&&!paid.length)M.men.filter(m=>memFaces(opp,m)).sort((a,b)=>memWorth(b)-memWorth(a)).forEach(m=>add("pre",m,m.ev.filter(e=>e.k!=="pass"||e.y>=SEA.year-1),MEM_PRE,{team:opp,o:opp}));
  /* facing a man you let go is the rare one: it goes first, and an ordinary line is kept back in the week before it */
  const R={pre:0,own:0.5,due:1,post:2}, L=C.filter(x=>M.said.indexOf(x.id)<0).sort((a,b)=>R[a.w]-R[b.w]), c=L[0]; if(!c)return;
  if(c.w!=="pre"&&c.w!=="own"&&!paid.length&&M.men.some(m=>m.ev.some(e=>MEM_PRE[e.k]&&M.said.indexOf(["pre",m.n,e.k,e.y,e.s].join("|"))<0)&&(SEA.sched||[]).some(q=>q.week>SEA.step&&(q.home===my||q.away===my)&&memGap(SEA.step,q.week)<7&&memFaces(q.home===my?q.away:q.home,m))))return; const q=memSay(c.vs?"vs":c.w,c.m,c.e,M.said.length); if(!q||q===M.prev)return;
  M.said=M.said.concat([c.id]).slice(-30); M.prev=q; M.last={y:SEA.year,s:SEA.step}; M.line={y:SEA.year,u:u,w:c.w,n:c.n,p:c.m.p,b:c.m.b,team:c.team,o:c.o,q:q,k:c.e.k,e:[c.e.y,c.e.s==null?null:c.e.s]};
  if(c.w==="pre"||c.w==="own")M.tale={y:SEA.year,s:SEA.step,n:c.n,team:c.team,o:c.o};
  if(c.t)M.line.t=c.t; if(c.e.w)M.line.ew=c.e.w; if(c.w==="due")M.line.d=memWhen(c.e)+"|"+c.e.w }

/* ---- the words ---- */
function memWeekly(){ return SPORT.id==="football" }
/* his game in words, or nothing where his line has nothing to tell (a defender's one shot) */
function memGame(x){ const o=Object.assign({},x.s), sp=SPORT.id; if((sp==="hockey"||sp==="soccer")&&x.pos!=="G"&&x.pos!=="GK"&&!o.goals)return o.ast?`set up ${o.ast===1?"a goal":o.ast+" goals"}`:"";
  if(sp==="football"&&(o.car||o.att)&&(o.rec||0)<3&&(o.cyd||0)<20&&!o.ctd)o.rec=0; return storyMan(sp,{pos:x.pos,s:o}) }
function memWhen(e){ if(e.s==null)return e.y>=SEA.year-1?`last ${OFFW()}`:`after the ${e.y} season`; if(e.y===SEA.year-1)return "last season"; if(e.y<SEA.year)return `in the ${e.y} season`;
  const D=LEAGUE.dates||[], d=e.s<LEAGUE.weeks?D[e.s]:"", now=D[Math.min(SEA.step,D.length-1)]||""; if(!d)return LEAGUE.draws?"in the play-offs":"in the postseason"; if(memWeekly())return `in week ${e.s+1}`;
  return d.slice(0,3)===now.slice(0,3)?`on ${d}`:`back in ${MEM_MO[d.slice(0,3)]||d}` }
function memDay(e){ if(e.s==null)return `After ${e.y}`; const D=LEAGUE.dates||[], d=e.s<LEAGUE.weeks?D[e.s]:""; if(!d)return `${LEAGUE.draws?"Play-offs":"Postseason"}, ${e.y}`; if(memWeekly())return `Week ${e.s+1}, ${e.y}`;
  const K=Object.keys(MEM_MO); return `${d}, ${e.y+(K.indexOf(d.slice(0,3))<K.indexOf(String(D[0]).slice(0,3))?1:0)}` }
function memScore(r){ const f=r[0], a=r[1], hi=Math.max(f,a), lo=Math.min(f,a); return `${/^(8|11$|18$)/.test(String(hi))?"an":"a"} ${hi}-${lo} ${f>a?"win":f<a?(LEAGUE.draws?"defeat":"loss"):LEAGUE.draws?"draw":"tie"}` }
/* what happened, as it stands on his page */
function memFact(e){ const o=esc(e.o||""), by=esc(e.by||""), pay=e.w==="pay";
  switch(e.k){
    case "bench": return `You started ${by} over him.`;
    case "back": return "You gave him his place back.";
    case "word": return e.w==="contract"?`You promised him talks about a new deal in the ${OFFW()}.`:e.w==="trade"?"He wanted out. You promised him a bigger role.":"You promised him his chance.";
    case "kept": return e.w==="contract"?"You had promised him talks, and he got his new deal.":"He got the start you had promised him.";
    case "broke": return e.w==="contract"?"You had promised him talks. No new deal came.":"The chance you promised him never came.";
    case "big": return `A big game: he ${esc(e.t)} against ${o}, ${memScore(e.r)}.`;
    case "pass": return e.w==="fa"?`His contract was up and he was free to talk. You left him to the others.`:e.w==="bid"?`${o} would have sold him. You left him where he was.`:e.w==="portal"?"He was in the transfer portal. You didn't bid.":e.w==="walk"?"You had an offer in to him on portal night, and walked away.":`${o} offered him to you${by?` for ${by}`:""}. ${e.w==="up"?"You asked for more, and they hung up.":"You said no."}`;
    case "vs": return `${e.w==="pass"?`He played against you for ${o}`:`He came back to face you with ${o}`}, and ${esc(e.t)}. For you it was ${memScore(e.r)}.`;
    case "bad": return `A game to forget against ${o}, ${memScore(e.r)}.`;
    case "no": return `${o} asked for him. You said not now.`;
    case "traded": return `You traded him to ${o}.`;
    case "sold": return `You sold him to ${o}.`;
    case "came": return e.w==="trade"?`You traded for him. He came from ${o}.`:e.w==="bid"?`You bid for him, and he came${o?` from ${o}`:""}.`:e.w==="board"?"You put him on top of your board, and he signed.":`You went after him, and he signed${o?` from ${o}`:""}.`;
    case "deal": return pay?"You paid him what he asked, and he stayed.":"His contract was up. You gave him a new one.";
    case "nopay": return "You didn't pay him what he asked. He stayed anyway.";
    case "tag": return "His contract was up. You used the franchise tag on him.";
    case "let": return pay?`You didn't pay him what he asked, and he left for ${o}.`:`You let his contract run out. He is with ${o} for the new season.`;
    case "left": return `He left you${o?` for ${o}`:""}.`;
    case "gone": return e.w==="word"?`You left for the ${o} job before the talks you promised him came due.`:`You left for the ${o} job.` }
  return "" }
/* what he says about it: two the calm way, then the way of a man with a short fuse or a big idea of himself */
const MEM_POST={
  bench:(w,e)=>[`I didn't enjoy watching ${e.by} from the bench ${w}. I'd rather answer it like this.`,`You put ${e.by} in ahead of me ${w}. That was your job. Today was mine.`,`You sat me down ${w} and gave ${e.by} my place. I hope you were watching.`,`The bench, ${w}. You remember. So do I.`],
  back:w=>[`I got my place again ${w}. I wanted you to be glad about it.`,`I had to wait for my place, and ${w} I got it. I'm not handing it over now.`,`You sat me down, and then ${w} you needed me again. Now you know why.`],
  word:(w,e)=>e.w==="contract"?[`You said ${w} that we'd talk about my contract. I'm giving you something to talk about.`,`You owe me a talk about a new deal. You said so ${w}. Bring the tape of this one.`]:e.y<SEA.year?[`You promised me ${e.w==="trade"?"a bigger role":"a chance"} ${w}. I haven't forgotten that.`]:[`You promised me ${e.w==="trade"?"a bigger role":"a chance"} ${w}. I'm still waiting for it.`,`I'm not a starter yet. You promised ${w} that I'd get my chance. I haven't stopped working.`],   /* still open: had he started, it would be kept */
  kept:(w,e)=>e.w==="contract"?[`You said we'd talk, and ${w} I got my deal. I don't forget that.`]:[`You said I'd get my chance, and ${w} I got it. I don't forget that.`,`Your word was good ${w}. That one was for you.`],
  broke:(w,e)=>e.w==="contract"?[`You said we'd talk about a new deal, and ${w} it never happened. I can only do this and hope you notice.`]:[`You promised me a chance ${e.y===SEA.year?"this season":w} and it ran out. I had to find another way to say it.`,`You gave me your word and it came to nothing. So I'll let the game talk.`],
  bad:(w,e)=>[`I owed everyone a game after ${e.o} ${w}.`,`Nobody has to remind me about ${e.o} ${w}. I hope this helps.`,`I've been carrying ${e.o} around since ${e.r[0]}-${e.r[1]} went up on the board. I can put it down now.`],
  no:(w,e)=>[`${e.o} came asking for me ${w} and you kept me here. I wanted you to be right.`,`You could have sent me to ${e.o} ${w}. I'm glad you're not that quick with the phone.`],
  deal:(w,e)=>e.w==="pay"?[`You paid me to stay ${w}. I wanted you to get your money's worth.`]:[`You gave me a new deal ${w}. I wanted to earn it.`],
  nopay:w=>[`You wouldn't pay me what I asked ${w}, and I stayed anyway. Something to think about.`],
  tag:w=>[`You put the tag on me ${w} instead of a long deal. I'll keep making the case.`],
  came:(w,e)=>e.w==="board"?[`You had me on top of your board. I wanted to look like it.`]:[`You came for me ${w}. I wanted to show you why.`] };
/* the same men after a good game against you */
const MEM_VS={
  pass:(w,e)=>/^(fa|bid|portal)$/.test(e.w||"")?[`You could have had me ${w}. I thought I'd show you what you passed on.`,`You looked at me ${w} and went another way. That's all right. I found somewhere to play.`]:e.w==="walk"?[`You had an offer in to me ${w} and you took it back. I haven't.`]:e.w==="up"?[`You nearly had me ${w}. Then you asked for a little more. Was it worth it?`,`They were ready to send me to you ${w}, and you wanted something extra on top. I hope you still have it.`]:[`You could have had me ${w}. That's all I'll say about it.`,`They offered me to you ${w}, and you said no. I'm glad somebody wrote it down.`,`They'd have given me to you ${w}. You wanted to keep ${e.by||"your own man"}. How did that look from over there?`,`You said no to me ${w}. Say it again now.`],
  let:(w,e)=>e.w==="pay"?[`You wouldn't pay me what I asked ${w}. I think they got a fair price.`]:[`I'd have stayed, you know. You let my contract run out ${w}. I thought about that today.`,`You let me go ${w}. It's just business, until you're on the other side of it.`,`You let me walk ${w}. That's what walked.`],
  traded:w=>[`You traded me ${w}. No hard words. I just wanted you to see that.`,`You sent me here ${w}. I hope you had a good view.`],
  sold:w=>[`You sold me ${w}. I hope you spent it well.`,`You took the money for me ${w}. Ask yourself today if it was enough.`],
  left:w=>[`I know that bench of yours. It was strange to look over and see you there.`],
  gone:(w,e)=>[`You went off to ${e.o} ${w}. We're all right here, as you can see.`,`You used to stand on our side. I wanted you to remember what that looked like.`] };
/* your own man, before he meets the club that wanted him, or the one he came from */
const MEM_OWN={
  no:(w,e)=>[`${e.o} asked for me ${w} and you said no. I'd like them to see why they asked.`,`I could have been in the other dressing room for this one. You kept me ${w}. Let me show you both something.`],
  came:(w,e)=>[`${e.o} let you have me ${w}. I've been looking at this date ever since.`,`I know every one of them over there. They sent me to you ${w}. I haven't forgotten how it felt.`] };
const MEM_PRE={
  pass:(w,e)=>/^(fa|bid|portal)$/.test(e.w||"")?[`You could have had me ${w}. You'll get a good look at me now.`,`You passed on me ${w}. I notice things like that.`]:e.w==="walk"?[`You had an offer in to me ${w}, and then you didn't. I'll see you out there.`]:e.w==="up"?[`You nearly had me ${w}. Then you asked for a little more. I'll show you what that cost.`,`I had half a bag packed ${w}, and then you wanted something extra on top. See you out there.`]:[`They'd have sent me to you ${w}, and you said no. No hard feelings. Well, a few.`,`I could have been on your side for this. You said no ${w}.`,`You didn't want me ${w}. Remember that when you see me coming.`,`You kept ${e.by||"your man"} and left me here ${w}. Let's see who got that right.`],
  let:(w,e)=>e.w==="pay"?[`You wouldn't pay me what I asked ${w}. They were happy to have me. I'll see you out there.`]:[`You let me go ${w}. I've had this one marked since the schedule came out.`,`I'd have stayed, you know. You let my contract run out ${w}. Now I'm on the other side.`,`You let me walk ${w}. Come and see what you let walk.`],
  traded:w=>[`You traded me ${w}. No hard words. I just want to beat you.`,`I found out ${w} what I was worth to you. Now it's your turn to find out.`,`You sent me here ${w}. I haven't forgotten the phone call.`],
  sold:w=>[`You sold me ${w}. I hope you spent it well.`,`You took the money for me ${w}. Now I get to play against it.`],
  left:w=>[`I've played for you, so I know what you'll tell them about me. It won't help.`,`It'll be strange, seeing you on the other bench.`],
  gone:(w,e)=>[`You went off to ${e.o} ${w} and we stayed here. We've all been looking forward to this.`,`You used to stand on our side. Then the ${e.o} job came up ${w}. I remember the day.`] };
const MEM_DUE={ word:w=>[`You gave me your word ${w}. I'm still sitting here.`,`I've waited, like you asked me to ${w}. How much longer is it going to be?`,`You promised. That was ${w}. I've been counting the games.`,`You said ${w} I'd get my chance. Did you mean it?`] };
const MEM_MEET={
  bench:(w,e)=>[`You put ${e.by} in ahead of me ${w}. I'd like to know where I stand.`,`I've thought about it since ${e.by} got my place ${w}. Tell me straight what you want from me.`,`You sat me down ${w}. You don't get to act as if that didn't happen.`],
  back:w=>[`You sat me down, and then ${w} you gave me my place again. I remember both.`],
  word:(w,e)=>e.w==="contract"?[`You told me ${w} that we'd have this talk. I've been waiting for it.`]:[`You promised me something ${w}. I haven't forgotten.`],
  kept:w=>[`You kept your word to me ${w}. That counts for something.`],
  broke:w=>[`You gave me your word, and nothing came of it. I'm listening, but I'm listening more carefully now.`],
  big:(w,e)=>[`${e.o}, ${w}. You saw what I can do.`,`I keep thinking about the ${e.o} game ${w}. I'd like more of those.`],
  bad:(w,e)=>[`I know what the ${e.o} game ${w} looked like. I haven't forgotten it either.`],
  no:(w,e)=>[`${e.o} asked for me ${w} and you said no. I took that to mean something.`],
  deal:(w,e)=>[`You wanted me to stay ${w}. Do you still?`],
  nopay:w=>[`You wouldn't pay what I asked ${w}, and I stayed. I'm asking again.`],
  tag:w=>[`You used the tag on me ${w}. I'd like to know what this one is going to be.`],
  came:(w,e)=>e.w==="trade"&&e.o?[`You came for me at ${e.o} ${w}. I'd like it to be for more than that.`]:[`You came for me ${w}. I'd like to know what for.`] };
function memSay(w,m,e,nth){ const T=w==="post"?MEM_POST[e.k]:w==="vs"?MEM_VS[e.k]:w==="pre"?MEM_PRE[e.k]:w==="own"?MEM_OWN[e.k]:w==="due"?MEM_DUE[e.k]:MEM_MEET[e.k]; if(!T)return ""; const L=T(memWhen(e),e), t=traitsOf({n:m.n}), hot=t.te<=8||t.am>=15;
  const A=e.k==="pass"?L:L.length>2?(hot?L.slice(2):L.slice(0,2)):L; return A[(strHash([m.n,w,e.k,e.y,e.s].join("|"))+(nth||0))%A.length] }

/* ---- on the page (reads only) ---- */
function memHTML(p,team){ try{ const M=memRead(); if(!M||!p)return ""; const i=(SEA.roster[team]||[]).indexOf(p), m=i>=0&&M.men.find(x=>memSame(x,memWho(p,i))); if(!m||memOn(team,m)<0)return "";
  return `<div class="grouphead">Between you and him</div><div class="memlist">${m.ev.slice().reverse().map(e=>`<div class="memrow"><span class="memday">${esc(memDay(e))}</span><span>${memFact(e)}</span></div>`).join("")}</div>` }catch(e){ return "" } }
function memNow(w,opp){ const M=memRead(), L=M&&M.line; return L&&L.y===SEA.year&&L.u===memAtNow()&&w.indexOf(L.w)>=0&&L.o===opp&&memOn(L.team,L)>=0?L:null }
function memBox(L,lead){ return `<div class="memsay">${lead}<div class="memq">&ldquo;${esc(L.q)}&rdquo;</div></div>` }
/* on the next game's card: a man you once had, or one still waiting on your word */
function memNext(opp){ try{ const L=memNow(["pre","own","due"],opp); if(!L)return ""; const n=plSafe(L.team,L.n); if(L.w==="own")return memBox(L,L.k==="no"?`${esc(opp)} asked for ${n}, and he is still yours.`:`${n} came to you from ${esc(opp)}.`); if(L.w==="pre")return memBox(L,L.k==="pass"?`${n} could have been yours.`:`${n} is with ${esc(opp)} now.`);
  if(memOn(L.team,L)<POS.length)return ""; const d=L.d.split("|"); return memBox(L,`You promised ${n} ${d[1]==="trade"?"a bigger role":"his chance"} ${esc(d[0])}. He isn't starting yet.`) }catch(e){ return "" } }
function memNextMan(opp){ try{ const L=memNow(["pre"],opp); return L?L.n:"" }catch(e){ return "" } }
/* under the result: after the game he has just had */
function memPost(opp){ try{ const L=memNow(["post"],opp); return L?memBox(L,`${plSafe(L.team,L.n)} ${esc(L.t)}${L.team===S.myTeam?"":`, for ${esc(L.team)}`}.`):"" }catch(e){ return "" } }
/* in the summer's meetings: one man brings something up, the first of them who has something to bring */
function memMeet(k,p,i){ try{ const M=memRead(), X=S.off&&S.off.meet; if(!M||!X)return ""; const f=n=>M.men.find(m=>m.n===n&&m.club===S.myTeam&&memOn(S.myTeam,m)>=0&&m.ev.some(e=>MEM_MEET[e.k]));
  /* one man's words a summer: the first of your own men in the choices who has something to say */
  const mine=q=>{ const c=X.cast[q]; if(!c)return []; if(c.duo)return [c.a,c.b].filter(r=>r.k==="own"||r.k==="mind").map(r=>r.n); return mtKind(q,c)!=="sign"&&c.m!=="bid"&&c.m!=="recruit"?[c.n]:[] };
  const K=mtKeys(X), first=K.find(q=>mine(q).some(f)); if(!first||(first!==k&&mtKind(first,X.cast[first])!==k)||mine(first).find(f)!==p.n)return ""; const m=f(p.n); if(!m)return "";
  const own=m.ev.filter(e=>e.k==="word"&&e.w==="contract"&&e.y===SEA.year)[0], e=own||m.ev.filter(x=>MEM_MEET[x.k]).sort((a,b)=>(MEM_W[b.k]-0.5*(SEA.year-b.y))-(MEM_W[a.k]-0.5*(SEA.year-a.y)))[0]; return `<span class="memq">&ldquo;${esc(memSay("meet",m,e))}&rdquo;</span>` }catch(e){ return "" } }
/* a man who comes to you with something on his mind may have something else on it: the promise that came to nothing, the club you would not let him go to. The first of these he has not brought up already */
const MEM_TALK={
  broke:(w,e)=>[`You gave me your word once already, and nothing came of it. Why would this be any different?`,`I waited on a promise from you ${e.y===SEA.year?"this season":w}. I'm not doing that twice.`],
  no:(w,e)=>[`${e.o} wanted me ${w} and you wouldn't let me go. I thought that meant something.`,`You told ${e.o} no ${w}. So what did you keep me for?`],
  bench:(w,e)=>[`You put ${e.by} in ahead of me ${w}. I never did hear why.`],
  kept:w=>[`You kept your word to me ${w}. That's why I'm asking you.`],
  nopay:w=>[`You wouldn't pay me what I asked ${w}, and I stayed anyway. I've not forgotten it.`],
  tag:w=>[`You put the tag on me ${w} instead of a proper deal. I'd like that settled.`] };
const MEM_TALKS={trade:["broke","no","bench","nopay"],minutes:["broke","no","bench"],role:["broke","no"],bench:["broke","no"],contract:["broke","no","tag","nopay","kept"]};
function memTalkE(T){ const M=memRead(), K=T&&T.n&&MEM_TALKS[T.k]; if(!M||!K||M.club!==S.myTeam)return null; const m=M.men.find(x=>x.n===T.n&&x.club===S.myTeam&&memOn(S.myTeam,x)>=0); if(!m)return null;
  for(const k of K){ const e=m.ev.filter(x=>x.k===k&&x.y>=SEA.year-1&&(k!=="bench"||x.y===SEA.year)).pop(), id=e&&["talk",m.n,e.k,e.y,e.s].join("|"); if(e&&(M.said||[]).indexOf(id)<0)return {m:m,e:e,id:id} } return null }
function memTalkQ(T){ try{ const q=memTalkE(T); if(!q)return ""; const L=MEM_TALK[q.e.k](memWhen(q.e),q.e); return `<div class="memsay"><div class="memq">&ldquo;${esc(L[strHash(q.id)%L.length])}&rdquo;</div></div>` }catch(e){ return "" } }
