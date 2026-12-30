/* ============ the summer's hard choices (29 December 2026) ============ */
/* A tester (Instinct): "Offseason as a few hard choices. Three or four dilemmas where you cannot have both (the veteran captain or the rising star), with the rest handled quietly.
   Today it is one long pre-filled page that is easy to accept without reading."

   Two men to a screen, and a reason why it is one or the other that is true of the summer as it stands: one place, money for one, one pick, one swap. The going through them, the
   saving and the reload are the meetings' own (94_meetings); a summer with no such pair for a slot falls back on a meeting with one man. As there, nothing here is a new
   decision: every answer writes what the full page's own buttons write (S.off.picks), agreeing with what stands writes nothing, and a skipped summer is the summer it always was.

   A choice is S.off.meet.cast[slot] = {duo, a, b, n, ..}, a and b being who they are:
     own i (your roster slot) / mind key (a college man of yours) / fa, bid, portal, recruit key / swap o (the offer) / pick pid (a prospect).
   After them the summer is one short page (hcBriefHTML): what you chose, what needs you, and a line for each thing your staff do. Every detail is one press away (S.off.full). */
const HC_SLOTS=["stay","swap","next","now","argue"], HC_MAX=4;
function hcTop(){ return Math.max.apply(null,POS.map(x=>x.w||0))||1 }
function hcW(i){ return 0.55+0.45*(POS[i%POS.length].w||0)/hcTop() }
/* what a starter is worth here: the men in a choice about the future of the club have to matter to it */
function hcPar(){ const R=U.roster[S.myTeam]||[]; let s=0,n=0; R.slice(0,POS.length).forEach(p=>{ if(p){ s+=p.r; n++ } }); return n?s/n:60 }
function hcUsed(){ const X=S.off.meet, u=new Set(); mtKeys(X).forEach(k=>{ const c=X.cast[k]; if(c){ if(c.duo){ u.add(c.a.n); u.add(c.b.n) } else u.add(c.n) } }); return u }
function hcOver(run){ return mtTry(run,()=>LEAGUE.ui.offseasonBlock()) }
function hcGone(P,p){ return !!(P.trade&&P.trade.giveName===p.n)||(P.sales||[]).some(o=>o.key===tKey(S.myTeam,p)) }
function hcBest(L){ return L.sort((a,b)=>b.v-a.v||(a.a.n<b.a.n?-1:1))[0]||null }
function hcCast(c){ if(!c)return null; delete c.v; c.n=c.a.n; return c }
function hcAim(P,key,on){ P.targets=(P.targets||[]).filter(x=>x!==key); if(on)P.targets=[key].concat(P.targets) }
function hcKitty(P){ return P.kitty+(P.sales||[]).reduce((s,o)=>s+o.fee,0)-(P.bids||[]).reduce((s,k)=>s+(((P.bidTerms||{})[k]||{}).fee||0),0) }
function hcBid(Q,x,on){ Q.bids=(Q.bids||[]).filter(k=>k!==x.key); if(on){ Q.bids=Q.bids.concat([x.key]); Q.bidTerms=Object.assign({},Q.bidTerms||{},{[x.key]:{fee:x.fee,wage:x.wage}}) } }
function hcAims(P,key){ return (P.targets||[]).indexOf(key)>=0 }

/* ---- the clubs with contracts ---- */
const HC_PRO={
  stay(P,used){ const my=S.myTeam, R=U.roster[my], out=[];
    const E=mtExpiring(P).filter(i=>!used.has(R[i].n)&&retireRiskP(R[i])<0.5&&!hcGone(P,R[i])), st=i=>mtStarted(my,R[i].n);
    /* the old hand whose deal is up, and the young man who would have his place */
    E.filter(i=>R[i].age>=28&&st(i)).forEach(i=>{ const L=mtLeft(P,i%POS.length,i), y=L[mtNeed(i%POS.length)-1]; if(!y||used.has(y.n)||y.age>25||y.pot-y.r<4||y.r<R[i].r-14||y.pot<R[i].r+1&&y.r<R[i].r-5/* he would never be as good: no choice at all */||st(R.indexOf(y))||(P.asks||{})[R.indexOf(y)]!==undefined)return;
      if(hcOver(Q=>mtResign(Q,i,true))===null)out.push({duo:"heir",a:{k:"own",i:i,n:R[i].n},b:{k:"own",i:R.indexOf(y),n:y.n},v:mtWorth(R[i],i)*1.6}) });
    /* two deals up, and the money keeps one of them */
    const T=E.slice().sort((a,b)=>mtWorth(R[b],b)-mtWorth(R[a],a)).slice(0,7), one=T.map(i=>hcOver(Q=>{ T.forEach(j=>{ if(j!==i&&!P.resign[j])mtResign(Q,j,false) }); mtResign(Q,i,true) })===null);
    T.forEach((i,x)=>T.slice(x+1).forEach((j,y)=>{ if(!one[x]||!one[x+1+y]||!(st(i)||st(j)))return; if(hcOver(Q=>{ mtResign(Q,i,true); mtResign(Q,j,false) })!==null||hcOver(Q=>{ mtResign(Q,i,false); mtResign(Q,j,true) })!==null)return;
      if(hcOver(Q=>{ mtResign(Q,i,true); mtResign(Q,j,true) })!==null){ const [a,b]=R[i].age>=R[j].age?[i,j]:[j,i]; out.push({duo:"money",a:{k:"own",i:a,n:R[a].n},b:{k:"own",i:b,n:R[b].n},v:(mtWorth(R[i],i)+mtWorth(R[j],j))*0.75}) } }));
    /* yours, or another club's man for the same place */
    const F=nflFreeAgentPreview(U,my);
    E.filter(i=>st(i)&&mtNeed(i%POS.length)===1).forEach(i=>{ const p=R[i], room=mtTry(Q=>mtResign(Q,i,false),()=>mtSpend());
      const x=F.filter(x=>x.p===POS[i%POS.length].p&&!used.has(x.n)&&x.ask<=room&&Math.abs(x.r-p.r)<=8&&(Math.abs(x.age-p.age-1)>=3||x.r>=p.r+3)).sort((a,b)=>(b.r+(b.pot-b.r)*0.3)-(a.r+(a.pot-a.r)*0.3))[0];
      if(x&&hcOver(Q=>mtResign(Q,i,true))===null)out.push({duo:"theirs",a:{k:"own",i:i,n:p.n},b:{k:"fa",key:x.key,n:x.n},v:mtWorth(p,i)*1.1}) });
    return hcCast(hcBest(out)) },
  swap(P,used){ const my=S.myTeam, R=U.roster[my], out=[], W=hcTop();
    /* a man of yours for a man of theirs: one of them for now, the other for later */
    if(P.trade===null&&P.block!==undefined&&!(typeof nbaFO==="function"&&nbaFO())&&!LEAGUE.draws)R.forEach((p,i)=>{ if(!p||p.k.yrs<2||!mtStarted(my,p.n)||used.has(p.n)||retireRiskP(p)>=0.3)return;
      nflTradeOffers(U,my,i,nflHumans()).forEach(o=>{ if(used.has(o.n)||Math.max(o.r,o.pot,p.pot)<hcPar()+2||p.pot>=o.pot+4&&hcW(i)>1.4*hcW(POS.findIndex(z=>z.p===o.p))/* a young quarterback for an old guard is not a question */||!(o.age<=p.age-4&&o.pot>=p.pot+3&&o.r<=p.r+1||o.age>=p.age+4&&o.r>=p.r+3&&p.pot>=o.pot+1))return;
        out.push({duo:"trade",a:{k:"own",i:i,n:p.n},b:{k:"swap",o:Object.assign({},o,{giveName:p.n,giveSal:p.k.sal}),n:o.n,team:o.team},v:(p.r+o.r+Math.max(p.pot,o.pot)-150)*hcW(i)-o.fit}) }) });
    /* soccer: his fee is the only way to pay for the other */
    if(typeof tOffers==="function"&&P.kitty!=null){ const H=nflHumans(), room=mtSpend(), M=tMarket(U,my,H).filter(x=>x.willing&&x.starter&&x.age<32&&!used.has(x.n));
      tOffers(U,my,H).forEach(o=>{ const i=R.findIndex(p=>p&&tKey(my,p)===o.key), p=R[i]; if(!p||used.has(p.n)||hcGone(P,p))return; const spent=(P.bids||[]).reduce((s,k)=>s+(((P.bidTerms||{})[k]||{}).fee||0),0);
        const x=M.filter(x=>x.fee>P.kitty-spent&&x.fee<=P.kitty-spent+o.fee&&x.wage<=room+p.k.sal).sort((a,b)=>b.r*hcW(b.i)-a.r*hcW(a.i))[0];
        if(x)out.push({duo:"sale",a:{k:"own",i:i,n:p.n},b:{k:"bid",key:x.key,n:x.n},o:{key:o.key,team:o.team,fee:o.fee},v:p.r+x.r+20}) });
      /* two men for sale, and a kitty that buys one */
      const k=hcKitty(P), C=M.filter(x=>x.fee<=k&&x.wage<=room&&(P.bids||[]).indexOf(x.key)<0).sort((a,b)=>b.r*hcW(b.i)-a.r*hcW(a.i)).slice(0,10);
      C.forEach((x,m)=>C.slice(m+1).forEach(y=>{ if(x.fee+y.fee<=k)return; const [a,b]=x.age>=y.age?[x,y]:[y,x]; out.push({duo:"fees",a:{k:"bid",key:a.key,n:a.n},b:{k:"bid",key:b.key,n:b.n},v:x.r+y.r+Math.min(8,a.age-b.age)}) })) }
    if(out.length)return hcCast(hcBest(out));
    /* two men you could sign, and room for one */
    const room=mtSpend(), need=x=>{ const i=POS.findIndex(q=>q.p===x.p), L=mtLeft(P,i), q=L[mtNeed(i)-1]; return x.r-(q?q.r:x.r-12) }, C=nflFreeAgentPreview(U,my).filter(x=>x.ask<=room&&!used.has(x.n)&&x.age<35).map(x=>({x:x,up:need(x)})).filter(q=>q.up>=2).sort((a,b)=>b.up*hcW(POS.findIndex(q=>q.p===b.x.p))-a.up*hcW(POS.findIndex(q=>q.p===a.x.p))).slice(0,14);
    C.forEach((q,m)=>C.slice(m+1).forEach(r=>{ const one=q.x.p===r.x.p&&mtNeed(POS.findIndex(z=>z.p===q.x.p))===1, [a,b]=q.x.age>=r.x.age?[q.x,r.x]:[r.x,q.x]; if(one?!(b.pot>=a.pot+2&&a.r>=b.r):q.x.ask+r.x.ask<=room)return; out.push({duo:one?"seat":"room",a:{k:"fa",key:a.key,n:a.n},b:{k:"fa",key:b.key,n:b.n},v:q.up+r.up+Math.min(6,a.age-b.age)}) }));
    return hcCast(hcBest(out)) },
  /* one pick: the man who helps now, or the one who may be better than he is */
  next(P,used){ if(!dnOn()||(P.hand||[]).length||P.handDone)return null; const t=dnTeam(), o=dnPicksOf(t)[0]||0, N=dnOrder().length; if(!o||o>N)return null;
    const C=nflDraftClass(U,t), L=C.list.map(p=>{ const x=dnRead(p.pid); return {pid:p.pid,n:p.n,i:p.i,p:p.p,age:p.age,sr:x.sr,spot:x.spot,v:dnVal(x)} }), ahead=o-1;
    const gone=ahead>0?dnMock(C.list.map(p=>{ const x=dnRead(p.pid); return Object.assign({},p,{v:dnVal(x),sr:x.sr,spot:x.spot}) }),ahead,(((U.seed||0)*2246822519)^(SEA.year*31337))>>>0,dnTeamsBetween(dnOrder(),0,ahead+1)):{};
    const A=L.filter(x=>(gone[x.pid]||0)<=0.5).sort((a,b)=>b.v-a.v).slice(0,8), out=[];
    A.forEach(a=>A.forEach(b=>{ if(a!==b&&a.sr>=b.sr+3&&b.spot>=a.spot+3)out.push({duo:"pick",a:{k:"pick",pid:a.pid,n:a.n},b:{k:"pick",pid:b.pid,n:b.n},o:o,v:a.v+b.v+(a.sr-b.sr+b.spot-a.spot)*0.4}) }));
    return hcCast(hcBest(out)) },
  now(P,used){ const my=S.myTeam, R=U.roster[my]; const L=R.map((p,i)=>({p:p,i:i})).filter(x=>x.p&&mtStays(P,x.i)&&!hcGone(P,x.p)&&!used.has(x.p.n)&&retireRiskP(x.p)<0.3&&!(P.topt&&P.topt[x.i]===false));
    return hcNow(L.filter(x=>x.p.age>=29&&mtStarted(my,x.p.n)),L.filter(x=>x.p.age<=24&&x.p.pot-x.p.r>=4),x=>({k:"own",i:x.i,n:x.p.n})) }};
/* the old hand and the young man: the captain first where he is one of the old hands, and a pair at one position before any other */
function hcNow(V,Y,ref){ const out=[], par=hcPar(); V.forEach(v=>Y.forEach(y=>{ if(v.p.r<par-4||y.p.pot<par+2)return; if(v.p===y.p||mtCollege()&&(y.p.c||0)>=(v.p.c||0))return; const same=v.i%POS.length===y.i%POS.length;
    out.push({duo:"now",a:ref(v),b:ref(y),v:v.p.r*hcW(v.i)+(y.p.r*0.2+y.p.pot*0.8)*hcW(y.i)+(hcCap(v.p)?25:0)+(same?6:0)}) })); return hcCast(hcBest(out)) }
function hcCap(p){ try{ return !!(SEA.ppl&&SEA.ppl.cap&&SEA.ppl.cap[S.myTeam]===p.n) }catch(e){ return false } }

/* ---- the colleges ---- */
function hcSans(L,keys){ return L.minds.reduce((s,m)=>s+(L.keep[L.key(m)]&&keys.indexOf(L.key(m))<0&&!L.goes(m,true)?m.ask:0),0) }
function hcKeep(Q,key,v){ Q.keep=Object.assign({},Q.keep||{},{[key]:v}) }
const HC_COL={
  stay(P,used){ const L=mtMinds(P), T=pxTyp(pxU(),L.t), out=[], F=(L.rep.fillP&&L.rep.fillP[L.t])||[], two=L.B.two, C=L.minds.filter(m=>!used.has(m.pl.n)&&L.goes(m,false)&&!L.goes(m,true)), v=m=>Math.max(1,m.pl.r-T+20)*(m.st?1:0.5)*hcW(m.i), ref=m=>({k:"mind",key:L.key(m),n:m.pl.n});
    C.forEach(m=>{ const base=hcSans(L,[L.key(m)]);
      if(m.st&&(m.pl.c||0)>=2&&base+m.ask<=two)L.minds.forEach(y=>{ if(y===m||y.i%POS.length!==m.i%POS.length||y.st||(y.pl.c||0)>1||y.pl.pot-y.pl.r<4||y.pl.r<m.pl.r-14||y.pl.pot<m.pl.r+1&&y.pl.r<m.pl.r-5||used.has(y.pl.n)||L.goes(y,!!L.keep[L.key(y)]))return;
        if(L.minds.some(z=>z!==m&&z!==y&&z.i%POS.length===m.i%POS.length&&z.pl.r>y.pl.r&&!L.goes(z,!!L.keep[L.key(z)])))return; out.push({duo:"heir",a:ref(m),b:ref(y),v:v(m)*1.6}) });
      C.forEach(q=>{ if(L.key(q)<=L.key(m)||!(m.st||q.st))return; const b=hcSans(L,[L.key(m),L.key(q)]); if(b+m.ask>two||b+q.ask>two||b+m.ask+q.ask<=two+0.005)return; const [x,y]=(m.pl.c||0)>=(q.pl.c||0)?[m,q]:[q,m]; out.push({duo:"money",a:ref(x),b:ref(y),v:(v(m)+v(q))*0.75}) });
      if(m.st&&base+m.ask<=two)Object.keys(L.ents).forEach(k=>{ const e=L.ents[k]; if(!e||e.from===L.t||used.has(e.n)||base+e.V>two||base+m.ask+e.V<=two+0.005||e.r<m.pl.r-4)return; const q=mtDepth(L,e.i,m.pl.n)[0]; if(q&&e.i%POS.length!==m.i%POS.length&&e.r<q.r+2)return;
        out.push({duo:"portal",a:ref(m),b:{k:"portal",key:k,n:e.n},v:v(m)*0.7+(e.r-T)*0.6}) }) });
    /* a young man of yours with the place in front of him, or a ready-made one from the portal */
    const ES=Object.keys(L.ents).map(k=>({k:k,e:L.ents[k]})).filter(x=>x.e&&x.e.from!==L.t&&!used.has(x.e.n)&&x.e.V<=two-L.kept);
    L.minds.forEach(y=>{ if((y.pl.c||0)>1||y.pl.pot-y.pl.r<5||used.has(y.pl.n)||L.goes(y,!!L.keep[L.key(y)]))return; const q=mtDepth(L,y.i%POS.length,y.pl.n)[0]; if(q&&q.r>y.pl.r)return;
      ES.filter(x=>x.e.i%POS.length===y.i%POS.length&&x.e.r>=y.pl.r+3&&(x.e.c||0)>(y.pl.c||0)).sort((a,b)=>b.e.r-a.e.r).slice(0,3).forEach(x=>out.push({duo:"trust",a:ref(y),b:{k:"portal",key:x.k,n:x.e.n},v:(v(y)+Math.max(0,y.pl.pot-T)*0.5)*0.9+(x.e.r-y.pl.r)*0.3})) });
    out.sort((a,b)=>b.v-a.v); const X=out.find((x,i)=>x.duo!=="portal"&&x.duo!=="trust"||i<12&&pxChance(L.t,L.ents[x.b.key],1.25,P)>=0.3); return hcCast(X||null) },
  /* two men in the portal, and money for one */
  swap(P,used){ const L=mtMinds(P), left=L.B.two-L.kept, T=pxTyp(pxU(),L.t), C=[];
    Object.keys(L.ents).forEach(k=>{ const e=L.ents[k]; if(!e||e.from===L.t||used.has(e.n)||e.V>left)return; const q=mtDepth(L,e.i,e.n)[0], up=e.r-(q?q.r:Math.min(T,e.r)-12); if(up>=2)C.push({k:k,e:e,v:up*hcW(e.i)}) });
    const per={}, G=C.sort((a,b)=>b.v-a.v||b.e.r-a.e.r).filter(x=>(per[x.e.i]=(per[x.e.i]||0)+1)<=12).filter(x=>pxChance(L.t,x.e,mtOffer(P,x.k)||1,P)>=0.25).slice(0,16), out=[];
    G.forEach((x,i)=>G.slice(i+1).forEach(y=>{ const one=x.e.i%POS.length===y.e.i%POS.length; const [a,b]=(x.e.c||0)!==(y.e.c||0)?(x.e.c||0)>(y.e.c||0)?[x,y]:[y,x]:x.e.r>=y.e.r?[x,y]:[y,x]; if(one?(a.e.c||0)===(b.e.c||0)&&Math.abs(a.e.V-b.e.V)<0.3*Math.max(a.e.V,b.e.V):x.e.V+y.e.V<=left+0.005)return; out.push({duo:one?"rivals":"offers",a:{k:"portal",key:a.k,n:a.e.n},b:{k:"portal",key:b.k,n:b.e.n},v:x.v+y.v+(one?4:0)}) }));
    return hcCast(hcBest(out)) },
  /* one spot in the class: the one who will come, or the better one who may not */
  next(P,used){ const my=S.off.move||S.myTeam, open=rbOpenSpots(my), B=rbPool(my,P), out=[];
    Object.keys(open).forEach(k=>{ if(open[k].length!==1)return; const L=B.filter(x=>x.i===+k&&!used.has(x.n)); L.forEach(a=>L.forEach(b=>{ const ca=rbChance(a), cb=rbChance(b);
      if(a!==b&&ca>=0.55&&cb<=ca-0.2&&b.r>=a.r+5&&b.pot>=a.pot)out.push({duo:"recruit",a:{k:"recruit",key:a.key,n:a.n},b:{k:"recruit",key:b.key,n:b.n},gone:open[k][0],v:(a.r+b.r-2*a.M+20)*hcW(+k)}) })) });
    return hcCast(hcBest(out)) },
  now(P,used){ const L=mtMinds(P), C=L.minds.filter(m=>!used.has(m.pl.n)&&!L.goes(m,!!L.keep[L.key(m)])).map(m=>({p:m.pl,i:m.i,st:m.st,key:L.key(m)}));
    return hcNow(C.filter(x=>x.st&&(x.p.c||0)>=1),C.filter(x=>(x.p.c||0)<=1&&x.p.pot-x.p.r>=4),x=>({k:"mind",key:x.key,n:x.p.n})) }};

/* ---- what each answer does, and what it costs you ---- */
function hcOpt(id,l,s,on,run,d){ return {id:id,l:l,s:s,on:!!on,run:run,d:d} }
function hcChoices(c){ const P=S.off.picks, my=S.myTeam, R=U.roster[my], A=esc(mtSurname(c.a.n)), B=esc(mtSurname(c.b.n)), a=c.a, b=c.b, F=(x,y)=>[x,y];
  const need=(ok)=>{ if(!ok)throw new Error("gone") };
  try{ if(a.k==="own")need(R[a.i]&&R[a.i].n===a.n); if(b.k==="own")need(R[b.i]&&R[b.i].n===b.n);
    let O=null, N=null;
    if((c.duo==="heir"||c.duo==="money"||c.duo==="theirs")&&a.k==="own"){ need(P.asks&&P.asks[a.i]); const da=mtDeal(P,a.i), ka=mtStays(P,a.i), pay=d=>`${mtMoney(d.sal)} a year for ${mtYears(d.yrs)}`;
      if(c.duo==="heir")O=F(hcOpt("a",`Keep ${A}`,`${a.n} stays, ${b.n} waits`,ka,Q=>mtResign(Q,a.i,true),`${pay(da)}. ${B} waits behind him.`),
        hcOpt("b",`Give ${B} the place`,`${b.n} gets the place, ${a.n} goes`,!ka,Q=>mtResign(Q,a.i,false),`${A} leaves for nothing. If ${B} isn't ready, you find out in the season.`));
      else if(c.duo==="money"){ need(P.asks[b.i]); const db=mtDeal(P,b.i), kb=mtStays(P,b.i);
        O=F(hcOpt("a",`Pay ${A}`,`${a.n} stays, ${b.n} goes`,ka&&!kb,Q=>{ mtResign(Q,b.i,false); mtResign(Q,a.i,true) },`${pay(da)}. ${B} goes, and any club can have him.`),
          hcOpt("b",`Pay ${B}`,`${b.n} stays, ${a.n} goes`,kb&&!ka,Q=>{ mtResign(Q,a.i,false); mtResign(Q,b.i,true) },`${pay(db)}. ${A} goes, and any club can have him.`));
        if(ka===kb||c.z)N=ka&&kb?hcOpt("n","Pay them both","both stay",1,()=>{},"Someone else has to go before the season can start."):hcOpt("n","Let them both go","both go",!ka&&!kb,Q=>{ mtResign(Q,a.i,false); mtResign(Q,b.i,false) },"The money stays free for someone else.") }
      else { const x=nflFreeAgentPreview(U,my).find(y=>y.key===b.key); need(x); const on=hcAims(P,b.key);
        O=F(hcOpt("a",`Keep ${A}`,`${a.n} stays`,ka&&!on,Q=>{ hcAim(Q,b.key,false); mtResign(Q,a.i,true) },`${pay(da)}. ${B} signs somewhere else.`),
          hcOpt("b",`Go for ${B}`,`${a.n} goes, and ${b.n} is your first call`,!ka&&on,Q=>{ mtResign(Q,a.i,false); hcAim(Q,b.key,true) },`About ${mtMoney(x.ask)} a year, and he may still say no. ${A} is gone either way.`));
        if(ka&&on)N=hcOpt("n","Both of them",`${a.n} stays, and ${b.n} is on your list`,1,()=>{},"Two men for one place."); else if(!ka&&!on||c.z)N=hcOpt("n","Neither",`${a.n} goes, and your staff fill his place`,!ka&&!on,Q=>{ mtResign(Q,a.i,false); hcAim(Q,b.key,false) },"Your staff find someone for the place.") } }
    else if(c.duo==="trade"){ const p=R[a.i], o=b.o, on=!!(P.trade&&P.trade.get===o.get&&P.trade.give===o.give); need(U.roster[o.team].some(q=>q&&q.n===o.n)&&(!P.trade||on));
      O=F(hcOpt("a",`Keep ${A}`,`${a.n} stays, and you turn ${o.team} down`,!on,Q=>{ Q.trade=null },`${B} stays with ${esc(o.team)}.`),hcOpt("b",`Trade for ${B}`,`${b.n} comes from ${o.team} for ${a.n}`,on,Q=>{ Q.trade=JSON.parse(JSON.stringify(o)); Q.block=null },`${A} plays for ${esc(o.team)} next season.`)) }
    else if(c.duo==="sale"){ const x=tMarket(U,my,nflHumans()).find(y=>y.key===b.key); need(x); const so=(P.sales||[]).some(q=>q.key===c.o.key), bi=(P.bids||[]).indexOf(b.key)>=0;
      O=F(hcOpt("a",`Keep ${A}`,`${a.n} stays, and you turn ${c.o.team} down`,!so&&!bi,Q=>{ Q.sales=(Q.sales||[]).filter(q=>q.key!==c.o.key); Q.bids=(Q.bids||[]).filter(k=>k!==b.key) },`No money from ${esc(c.o.team)}, and ${B} stays where he is.`),
        hcOpt("b",`Sell him, sign ${B}`,`${a.n} sold for ${money(c.o.fee)}, and a bid in for ${b.n}`,so&&bi,Q=>{ Q.sales=(Q.sales||[]).filter(q=>q.key!==c.o.key).concat([JSON.parse(JSON.stringify(c.o))]); Q.bids=(Q.bids||[]).filter(k=>k!==b.key).concat([b.key]); Q.bidTerms=Object.assign({},Q.bidTerms||{},{[b.key]:{fee:x.fee,wage:x.wage}}) },`${money(c.o.fee)} in, ${money(x.fee)} out. ${A} plays for ${esc(c.o.team)}.`));
      if(so!==bi)N=hcOpt("n",so?"Sell him, and keep the money":"Bid, and hope to find the money",so?`${a.n} sold for ${money(c.o.fee)}`:`a bid in for ${b.n}`,1,()=>{},"") }
    else if(c.duo==="fees"){ const M=tMarket(U,my,nflHumans()), x=M.find(q=>q.key===a.key), y=M.find(q=>q.key===b.key), oa=(P.bids||[]).indexOf(a.key)>=0, ob=(P.bids||[]).indexOf(b.key)>=0, d=p=>`${money(p.fee)}, and ${money(p.wage)} a year in wages.`; need(x&&y);
      O=F(hcOpt("a",`Bid for ${A}`,`a bid in for ${a.n}`,oa&&!ob,Q=>{ hcBid(Q,y,0); hcBid(Q,x,1) },d(x)),hcOpt("b",`Bid for ${B}`,`a bid in for ${b.n}`,ob&&!oa,Q=>{ hcBid(Q,x,0); hcBid(Q,y,1) },d(y)));
      if(oa===ob||c.z)N=oa&&ob?hcOpt("n","Bid for both","bids in for both",1,()=>{},"The first one you asked for gets the money."):hcOpt("n","Bid for neither","no bid for either",!oa&&!ob,Q=>{ hcBid(Q,x,0); hcBid(Q,y,0) },"Half of what you don't spend is there next summer.") }
    else if(c.duo==="room"||c.duo==="seat"){ const M=nflFreeAgentPreview(U,my), x=M.find(q=>q.key===a.key), y=M.find(q=>q.key===b.key), oa=hcAims(P,a.key), ob=hcAims(P,b.key); need(x&&y);
      const one=(p,k,o)=>Q=>{ hcAim(Q,o,false); hcAim(Q,k,true) }, d=(p,q)=>`About ${mtMoney(p.ask)} a year. He may still choose another club, and ${q} signs somewhere else.`;
      O=F(hcOpt("a",`Go for ${A}`,`${a.n} is your first call`,oa&&!ob,one(x,a.key,b.key),d(x,B)),hcOpt("b",`Go for ${B}`,`${b.n} is your first call`,ob&&!oa,one(y,b.key,a.key),d(y,A)));
      if(oa===ob||c.z)N=oa&&ob?hcOpt("n","Ask them both","both are on your list",1,()=>{},"The second signs only if there is money left."):hcOpt("n","Leave them both","neither of them",!oa&&!ob,Q=>{ hcAim(Q,a.key,false); hcAim(Q,b.key,false) },"Your staff fill the gaps in their own way.") }
    else if(c.duo==="pick"){ need(dnOn()&&!(P.hand||[]).length); const bd=P.board||[], ia=bd[0]===a.pid, ib=bd[0]===b.pid, put=(k,o)=>Q=>{ Q.board=[k].concat((Q.board||[]).filter(z=>z!==k&&z!==o)) };
      O=F(hcOpt("a",`Take ${A}`,`${a.n} is top of your draft board`,ia,put(a.pid,b.pid),`He can help sooner. ${B} goes to somebody else.`),hcOpt("b",`Take ${B}`,`${b.n} is top of your draft board`,ib,put(b.pid,a.pid),`He needs time, and not all of them get there. ${A} goes to somebody else.`));
      if(!ia&&!ib||c.z)N=hcOpt("n","Leave it to your scouts","your scouts make the pick",!ia&&!ib,Q=>{ Q.board=(Q.board||[]).filter(z=>z!==a.pid&&z!==b.pid) },"They take whoever they like best when your turn comes.") }
    else if(c.duo==="recruit"){ const L=rbPool(S.off.move||my,P), x=L.find(q=>q.key===a.key&&q.n===a.n), y=L.find(q=>q.key===b.key&&q.n===b.n), bd=P.rboard||[], at=k=>{ const i=bd.indexOf(k); return i<0?99:i }; need(x&&y); const ia=at(a.key)<at(b.key), ib=at(b.key)<at(a.key);
      const put=(k,o)=>Q=>{ Q.rboard=[k].concat((Q.rboard||[]).filter(z=>z!==k&&z!==o)) }, w=q=>{ const h=rbChanceWord(q); return `${mtCap(h)}. ${MT_CH[h].replace("pick you","commit").replace("go elsewhere","sign elsewhere")}` };
      O=F(hcOpt("a",`Go after ${A}`,`${a.n} is top of your board`,ia,put(a.key,b.key),w(x)),hcOpt("b",`Go after ${B}`,`${b.n} is top of your board`,ib,put(b.key,a.key),w(y)));
      if(!ia&&!ib||c.z)N=hcOpt("n","Leave it to your staff","your staff recruit the spot",!ia&&!ib,Q=>{ Q.rboard=(Q.rboard||[]).filter(z=>z!==a.key&&z!==b.key) },"They recruit the spot as usual.") }
    else if(c.duo==="now"){ const F9=PHILOSOPHY, set=k=>Q=>{ Q.phil=k };
      O=F(hcOpt("a",`Lean on ${A}`,`${a.n} and the old hands play`,P.phil==="win_now",set("win_now"),F9.win_now.d),hcOpt("b",`Build around ${B}`,`${b.n} and the young men play`,P.phil==="build",set("build"),F9.build.d));
      N=hcOpt("n","Neither: the best man plays","the best man plays, whatever his age",P.phil!=="win_now"&&P.phil!=="build",set("balanced"),"Nobody is promised anything.") }
    else { /* the colleges: money for one */
      const L=mtMinds(P), m=k=>L.minds.find(q=>L.key(q)===k), set=v=>v?1:0; const pa=!!L.keep[a.key];
      if(c.duo==="heir"){ const x=m(a.key); need(x&&m(b.key)); O=F(hcOpt("a",`Pay ${A}`,`${a.n} is paid, ${b.n} waits`,pa,Q=>hcKeep(Q,a.key,1),`${pxMoney(x.ask)}. ${B} waits behind him another year.`),hcOpt("b",`Give ${B} the place`,`${b.n} gets the place, ${a.n} is not paid`,!pa,Q=>hcKeep(Q,a.key,0),`As things stand ${A} would enter the portal.`)) }
      else if(c.duo==="money"){ const x=m(a.key), y=m(b.key), pb=!!L.keep[b.key]; need(x&&y); O=F(hcOpt("a",`Pay ${A}`,`${a.n} is paid, ${b.n} is not`,pa&&!pb,Q=>{ hcKeep(Q,a.key,1); hcKeep(Q,b.key,0) },`${pxMoney(x.ask)}. As things stand ${B} would enter the portal.`),hcOpt("b",`Pay ${B}`,`${b.n} is paid, ${a.n} is not`,pb&&!pa,Q=>{ hcKeep(Q,a.key,0); hcKeep(Q,b.key,1) },`${pxMoney(y.ask)}. As things stand ${A} would enter the portal.`));
        if(pa===pb||c.z)N=pa&&pb?hcOpt("n","Pay them both","both are paid",1,()=>{},"Someone else has to go unpaid before the season can start."):hcOpt("n","Pay neither","neither is paid",!pa&&!pb,Q=>{ hcKeep(Q,a.key,0); hcKeep(Q,b.key,0) },"The money stays free for the portal.") }
      else if(c.duo==="trust"){ const x=m(a.key), e=L.ents[b.key], lv=mtOffer(P,b.key); need(x&&e); const l2=lv||(e.V*1.25<=L.B.two-L.kept?1.25:1), w=pxChanceWord(pxChance(L.t,e,l2,P));
        O=F(hcOpt("a",`Trust ${A}`,`the place is ${a.n}'s, and no offer to ${b.n}`,!lv,Q=>mtSetOffer(Q,b.key,0),`He learns by playing. ${B} signs somewhere else.`),hcOpt("b",`Go for ${B}`,`an offer goes to ${b.n}, and ${a.n} waits`,lv,Q=>mtSetOffer(Q,b.key,l2),`An offer of ${pxMoney(e.V*l2)}. ${mtCap(w)}. ${MT_CH[w]} If he comes, ${A} sits.`)) }
      else if(c.duo==="portal"){ const x=m(a.key), e=L.ents[b.key], lv=mtOffer(P,b.key), w=e&&pxChanceWord(pxChance(L.t,e,lv||1.25,P)); need(x&&e); const l2=lv||(e.V*1.25<=L.B.two-hcSans(L,[a.key])?1.25:1);
        O=F(hcOpt("a",`Pay ${A}`,`${a.n} is paid, and no offer to ${b.n}`,pa&&!lv,Q=>{ hcKeep(Q,a.key,1); mtSetOffer(Q,b.key,0) },`${pxMoney(x.ask)}. ${B} signs somewhere else.`),hcOpt("b",`Go for ${B}`,`${a.n} is not paid, and an offer goes to ${b.n}`,!pa&&lv,Q=>{ hcKeep(Q,a.key,0); mtSetOffer(Q,b.key,l2) },`An offer of ${pxMoney(e.V*l2)}. ${mtCap(w)}. ${MT_CH[w]} ${A} would go either way.`));
        if(pa&&lv)N=hcOpt("n","Try for both",`${a.n} is paid, and ${b.n} has an offer`,1,()=>{},"The offer counts only if there is money left for it."); else if(!pa&&!lv||c.z)N=hcOpt("n","Neither",`${a.n} is not paid, and no offer to ${b.n}`,!pa&&!lv,Q=>{ hcKeep(Q,a.key,0); mtSetOffer(Q,b.key,0) },"The money stays free for someone else.") }
      else { const x=L.ents[a.key], y=L.ents[b.key], la=mtOffer(P,a.key), lb=mtOffer(P,b.key), left=L.B.two-L.kept; need(x&&y); const lv=(e,l)=>l||(e.V*1.25<=left?1.25:1), d=(e,l)=>{ const w=pxChanceWord(pxChance(L.t,e,lv(e,l),P)); return `${pxMoney(e.V*lv(e,l))}. ${mtCap(w)}. ${MT_CH[w]}` };
        O=F(hcOpt("a",`Go for ${A}`,`an offer to ${a.n}, none to ${b.n}`,la&&!lb,Q=>{ mtSetOffer(Q,b.key,0); mtSetOffer(Q,a.key,lv(x,la)) },d(x,la)),hcOpt("b",`Go for ${B}`,`an offer to ${b.n}, none to ${a.n}`,lb&&!la,Q=>{ mtSetOffer(Q,a.key,0); mtSetOffer(Q,b.key,lv(y,lb)) },d(y,lb)));
        if(!!la===!!lb||c.z)N=la&&lb?hcOpt("n","Offers to both","both have an offer",1,()=>{},"Whichever says yes first gets the money."):hcOpt("n","Neither of them","no offer to either",!la&&!lb,Q=>{ mtSetOffer(Q,a.key,0); mtSetOffer(Q,b.key,0) },"The money stays free for someone else.") } }
    return N?O.concat([N]):O }catch(e){ if(String(e.message)!=="gone")S.off.meet.err=c.duo+": "+String(e&&e.message||e); return null } }

/* ---- the screen ---- */
/* one of the two: his face and what is known about him */
function hcMan(r){ const my=S.myTeam;
  if(r.k==="own")return mtMan("lose",{i:r.i,n:r.n}); if(r.k==="mind")return mtMan("argue",{m:"pay",key:r.key,n:r.n}); if(r.k==="recruit"||r.k==="fa"||r.k==="bid"||r.k==="portal")return mtMan("sign",{m:r.k,key:r.key,n:r.n});
  if(r.k==="pick"){ const t=dnTeam(), p=nflDraftClass(U,t).list[r.pid], x=dnRead(r.pid); return {p:p,i:p.i,team:"#draft:"+r.pid,pos:p.p,facts:[esc(p.from),`age ${p.age}`,`scouts say ~${x.sr}, ceiling ~${x.spot}`],lines:x.unsure?["Hard to read, your scouts say."]:[],tag:"",age:p.age} }
  const o=r.o, q=U.roster[o.team].find(z=>z&&z.n===o.n), L=mtLive(o.team,o.n), st=L&&L.p.st2, s=st&&st.g?statLine(o.p,st):""; return {p:q,i:POS.findIndex(z=>z.p===o.p),team:o.team,pos:o.p,facts:[esc(o.team),`age ${o.age+1} next season`,`rated ${o.r}${o.pot>o.r+2?", ceiling "+o.pot:""}`,`${mtMoney(o.sal)} a year`],lines:s?[`This season: ${esc(s)}.`]:[],tag:"",age:o.age} }
const HC_H={heir:"One place, two men",money:"Money for one",theirs:"Yours or theirs",trade:"A swap on the table",sale:"One pays for the other",room:"Room for one",pick:"One pick",recruit:"One spot in the class",now:"This season, or the ones after",portal:"Money for one",offers:"Money for one",trust:"One place, two men",rivals:"One place, two men",seat:"One place, two men",fees:"Money for one"};
/* why it is one or the other: true of the summer as it stands */
function hcWhy(c,A,B){ const P=S.off.picks, my=S.myTeam, nm=(M,r)=>plSafe(M.team,r.n), a=nm(A,c.a), b=nm(B,c.b), R=U.roster[my];
  if(c.duo==="heir")return mtCollege()?`Both play ${esc(A.pos)}. ${a} has one year left and wants paying. ${b} wants to play.`:`Both play ${esc(A.pos)}. ${a}'s contract is up, and ${b} is next in line.`;
  if(c.duo==="money"){ if(mtCollege()){ const L=mtMinds(P), m=k=>L.minds.find(q=>L.key(q)===k), o=hcSans(L,[c.a.key,c.b.key])+m(c.a.key).ask+m(c.b.key).ask-L.B.two; return `Other programs are calling them both. Paying the two of them would put you ${pxMoney(Math.max(0.005,o))} over budget.` }
    const w=hcOver(Q=>{ mtResign(Q,c.a.i,true); mtResign(Q,c.b.i,true) }); return `Both contracts are up. ${w?`Keep the two of them and you are ${esc(w.charAt(0).toLowerCase()+w.slice(1))}.`:"As the summer stands now, you could just about pay both."}` }
  if(c.duo==="theirs")return `One place at ${esc(A.pos)}. ${a}'s contract is up, and ${b} is free to talk.`;
  if(c.duo==="trade")return `${esc(c.b.team)} would give you ${b} for ${a}.`;
  if(c.duo==="sale")return `${esc(c.o.team)} bid ${money(c.o.fee)} for ${a}. Without that money you can't pay for ${b}.`;
  if(c.duo==="room")return `You can offer about ${mtMoney(mtSpend())} a year. Together they want more than that.`;
  if(c.duo==="seat")return `One place at ${esc(A.pos)}, and both of them are free to talk.`;
  if(c.duo==="fees")return `There is ${money(hcKitty(P))} in the transfer kitty. That buys one of them.`;
  if(c.duo==="pick")return `You pick ${ordinal(c.o)}. As your scouts see it, either could still be there.`;
  if(c.duo==="recruit")return `${esc(c.gone)} graduates, and that is the only spot at ${esc(A.pos)}.`;
  if(c.duo==="now")return `${hcCap(A.p)?`${a} is your captain. `:""}Somebody has to play: the men who have done it, or the men who might.`;
  if(c.duo==="trust")return `One place at ${esc(A.pos)}. As it stands it is ${a}'s, and ${b} is in the portal.`;
  if(c.duo==="rivals")return `One place at ${esc(A.pos)}, and both of them are in the portal.`;
  const L=mtMinds(P); if(c.duo==="offers")return `You have ${pxMoney(Math.max(0,L.B.two-L.kept))} left for the portal. Together they cost more than that.`;
  return `${a} wants paying, and ${b} is in the portal. You can't pay for both.` }
function hcHTML(c,N){ const A=hcMan(c.a), B=hcMan(c.b), O=hcChoices(c), k=mtKeys(S.off.meet)[S.off.meet.at]; let q=""; const own=r=>r.k==="own"||r.k==="mind";
  if(typeof memMeet==="function")[[A,c.a],[B,c.b]].forEach(([M,r])=>{ if(!q&&own(r)){ const s=memMeet(k,M.p,M.i); if(s)q=`<div class="mtline">${s} <span class="fnote">${esc(mtSurname(r.n))}</span></div>` } });
  const card=(M,r,o)=>`<div class="hccard${o.on?" on":""}"><div class="hcface">${typeof faceSVG==="function"?faceSVG(M.p.n,M.team.charAt(0)==="#"?"#888":teamColor(M.team),104,M.age):""}</div>
      <div class="hcname">${plSafe(M.team,r.n)}</div><div class="mtpos"><span class="dpos">${esc(M.pos)}</span> ${M.tag}</div>
      <div class="fnote">${M.facts.filter(f=>f!=="starter"&&f!=="backup").join("<br>")}</div>${M.lines.filter(x=>!/class="memq"/.test(x)).slice(0,1).map(x=>`<div class="hcline">${x}</div>`).join("")}
      <button class="mtopt" data-mt="${o.id}"><b>${o.l}</b><span>${o.d}</span>${o.on?'<i>as it stands</i>':""}</button></div>`;
  return `<div class="mtg hcg"><div class="dateline"><h2>The summer of ${SEA.year+1}</h2><span>${N[1]>1?`Choice ${N[0]} of ${N[1]}`:"One choice"}</span></div>
    <div class="bkick mtkick">${HC_H[c.duo]}</div><div class="mtline">${hcWhy(c,A,B)}</div>${q}
    <div class="hcduo">${card(A,c.a,O[0])}${card(B,c.b,O[1])}</div>
    ${O[2]?`<div class="mtopts"><button class="mtopt" data-mt="n"><b>${O[2].l}</b><span>${O[2].d}</span>${O[2].on?'<i>as it stands</i>':""}</button></div>`:""}
    ${hcFoot(N)}</div>` }
/* one of the answers always says it is how things stand, so agreeing is a press on that: the only other way out is out of all of them */
function hcFoot(N){ return `${N[0]<N[1]?`<div class="mtskips"><button class="skip" data-mtskip="all">Leave the rest to your staff</button></div>`:""}
    <div class="fnote mtfoot">Nothing is final until the season begins.</div>` }

/* ---- the short page ---- */
function hcBrief(){ const o=S&&S.off; return !!(o&&o.brief&&!o.full&&!(o.dn&&typeof dnOn==="function"&&dnOn())) }
/* the men outside the club who came up in a choice, and whether you went for them (core 94_memory reads it) */
function hcOuts(X){ const out=[]; mtKeys(X).forEach(k=>{ const c=X.cast[k], a=X.ans[k]; if(!c||!a||!c.duo)return; [["a",c.a],["b",c.b]].forEach(([id,r])=>{ if(/^(fa|bid|portal|recruit)$/.test(r.k))out.push({m:r.k,key:r.key,n:r.n,yes:a===id}) }) }); return out }
function hcRecap(M){ return mtKeys(M).map(k=>{ const c=M.cast[k]; if(!c)return ""; const o=(mtChoices(k,c)||[]).find(x=>x.on); if(!o)return "";
    return `<div class="hcrow"><div>${c.duo?`<span class="bkick">${HC_H[c.duo]}</span><div>${mtCap(esc(o.s))}.</div>`:`<span class="bkick">${mtHead(k,c)}</span><div>${esc(c.n)}: ${esc(o.s)}.</div>`}</div><button class="skip small" data-mtredo="${k}">${M.ans[k]?"Change":"Decide"}</button></div>` }).join("") }
/* a line for each thing your staff do with the rest, and where the full page has it */
function hcQuiet(){ const P=S.off.picks, my=S.myTeam, R=U.roster[my], L=[], list=a=>a.length<3?a.join(" and "):a.slice(0,2).join(", ")+` and ${a.length-2} more`;
  if(mtCollege()){ const D=mtMinds(P), paid=D.minds.filter(m=>D.keep[D.key(m)]).length, of=(P.offers||[]).filter(o=>D.ents[o[0]]), RF=LEAGUE.offseason.recruitFocus[P.recruit]||{l:"Balanced"};
    const go=D.minds.filter(m=>D.goes(m,!!D.keep[D.key(m)])).sort((a,b)=>b.pl.r-a.pl.r).map(m=>plSafe(D.t,m.pl.n));
    L.push(["Your players",`${paid} of ${D.minds.length} paid, ${pxMoney(D.kept)} of ${pxMoney(D.B.two)}.${go.length?` ${mtCap(list(go))} would ${paid===D.minds.length?"still ":""}enter the portal.`:""}`,"Your players"]);
    L.push(["Portal",of.length?`Offers to ${list(of.map(o=>plSafe(D.ents[o[0]].from,D.ents[o[0]].n)))}.`:"No offers out.","Transfer portal"]);
    L.push(["Recruiting",`${esc(RF.l)}${(P.rboard||[]).length?`, the ${P.rboard.length>1?"men":"man"} on your board first`:""}.`,"Recruiting board"]); return L }
  const E=mtExpiring(P), keep=E.filter(i=>mtStays(P,i)).sort((a,b)=>R[b].r-R[a].r), go=E.filter(i=>!mtStays(P,i)).sort((a,b)=>R[b].r-R[a].r), nm=i=>plSafe(my,R[i].n), r=mtRoom(), FA=LEAGUE.offseason.faStyles[P.fa]||LEAGUE.offseason.faStyles.balanced;
  L.push(["Contracts",E.length?`${keep.length?`${mtCap(list(keep.map(nm)))} re-sign${keep.length===1?"s":""}.`:"Nobody re-signs."}${go.length?` ${mtCap(list(go.map(nm)))} go${go.length===1?"es":""}.`:""} ${r.x>=0?mtMoney(r.x)+" "+r.w+".":""}`:"Nobody's contract is up.","Expiring contracts"]);
  const br=go.filter(i=>typeof prFor==="function"&&prFor(my,i)); if(br.length)L.push(["A broken promise",`You told ${list(br.map(nm))} the call would come.`,"Expiring contracts",1]);
  L.push([LEAGUE.draws?"Free transfers":"Free agency",`${(P.targets||[]).length?`${nOf(P.targets.length,"man","men")} of yours first, then `:""}${esc((P.targets||[]).length?FA.l.toLowerCase():FA.l)}.`,LEAGUE.draws?"Free transfers":"Free agency"]);
  if(LEAGUE.draws)L.push(["Transfers",`${(P.bids||[]).length?nOf(P.bids.length,"bid")+" in":"No bids"}, ${(P.sales||[]).length?nOf(P.sales.length,"sale"):"nobody sold"}.`,"The transfer window"]);
  if(P.trade)L.push(["Trade",`${plSafe(my,P.trade.giveName)} for ${plSafe(P.trade.team,P.trade.n)}.`,"Trade block"]);
  if(typeof dnOn==="function"&&dnOn())L.push(["Draft",`${(P.handDone||(P.hand||[]).length)?"Your picks are in.":(P.board||[]).length?"Your man first, then your staff.":"Your staff make the picks."}`,"dn"]);
  return L }
function hcPart(x){ const m=/<div class="grouphead[^>]*>([\s\S]*?)<\/div>/.exec(x); return m?offLabel(m[1]):"" }
function hcBriefHTML(){ const A=S.off.act, M=S.off.meet, long=LEAGUE.ui.offseasonScreen(), parts=long.split(/(?=<div class="(?:grouphead|plancard|firedbox|bkick tally)\b)/), out=A.userOpen||S.off.move&&S.off.move!==S.myTeam, block=out?null:LEAGUE.ui.offseasonBlock();
  /* what only you can settle comes straight off the full page, with its own buttons */
  const mine=parts.slice(1).filter(x=>/^<div class="firedbox/.test(x)||/^(Where do you go next|You have offers|Hire a new)/.test(hcPart(x))||block&&/^(Expiring contracts|Your players: what they ask|Your players|Budget)/.test(hcPart(x)));
  const did=!out&&M&&M.team===S.myTeam?hcRecap(M):"", row=q=>`<div class="hcrow${q[3]?" hcwarn":""}"><div><span class="bkick">${q[0]}</span><div>${q[1]}</div></div>${q[2]==="dn"?`<button class="promo" data-dnopen="1">Draft night</button>`:`<button class="skip small" data-hcfull="${esc(q[2])}">Open</button>`}</div>`;
  return `<div class="hcbrief">${parts[0]}${block?`<div class="note"><b>${esc(block)}.</b> Someone has to go before the season can start.</div>`:""}${mine.join("")}
    ${did?`<div class="grouphead">Your choices</div><div class="hcrows">${did}</div>`:""}
    ${out?"":`<div class="grouphead">Your staff do the rest</div><div class="hcrows">${hcQuiet().map(row).join("")}</div>`}
    <button class="skip hcall" data-hcfull="1">Every detail of the summer</button></div>` }
function hcBackHTML(){ return S.off&&S.off.brief&&S.off.full?`<button class="skip small hcback" data-hcbrief="1">&larr; Back to the short page</button>`:"" }
function hcBind(){ document.querySelectorAll("[data-hcfull]").forEach(b=>b.onclick=e=>{ if(e&&e.stopPropagation)e.stopPropagation(); if(mtStray(e))return; S.off.full=1; save(); render(); const w=b.dataset.hcfull;
    try{ const h=w==="1"?null:[...document.querySelectorAll("#view .grouphead")].find(x=>offLabel(x.innerHTML).indexOf(w)===0); if(h)h.scrollIntoView({block:"start",behavior:"auto"}); else window.scrollTo({top:0}) }catch(x){} });
  document.querySelectorAll("[data-hcbrief]").forEach(b=>b.onclick=()=>{ delete S.off.full; save(); render(); try{ window.scrollTo({top:0}) }catch(x){} });
  document.querySelectorAll("[data-mtredo]").forEach(b=>b.onclick=e=>{ if(!mtStray(e)&&mtRedo(b.dataset.mtredo)){ save(); render(); try{ window.scrollTo({top:0}) }catch(x){} } }) }
