/* ============ the summer's three meetings (26 December 2026) ============ */
/* A tester: "The offseason as three meetings, not one long page: the man you might lose, the one you might sign, the
   one your assistant disagrees about." When a summer opens, before the long page, one man to a screen: his face, his
   season, and two or three choices.

   Nothing here is a new decision. Every choice writes what the long page's own button for it writes (S.off.picks), so
   the page behind shows it as made and can change it. A choice already standing writes nothing at all, and skipping
   writes nothing, so a skipped summer is the summer it always was. Nothing here draws from the season's dice.

   The state is S.off.meet: the club, how many meetings are behind you (at, over MT_K), who each was about (a slot or a
   key, and his name) and what you said. Each man is chosen as his meeting comes up, so the second meeting knows what
   you did in the first, and kept from then on, so a reload comes back to the same man. A summer without it (an older
   save, or a coach out of a job, whose contracts are no longer his to settle) goes straight to the page. A sport or a
   summer with no real case for a meeting goes without it. */
const MT_K=["lose","sign","argue"];
/* 29 December 2026: the slots are the summer's hard choices now (core 94_choices), two men at a time, and a man on his own, as below, is what a slot falls back on. A summer saved before that keeps its own three */
function mtKeys(M){ return M&&M.v===2?HC_SLOTS:MT_K }
const MT_ONE={stay:"lose",swap:"sign",argue:"argue"};
function mtKind(k,c){ return c&&c.f||MT_ONE[k]||k }
function mtHead(k,c){ k=mtKind(k,c); return MT_H[k] }
const MT_H={lose:"The man you might lose",sign:"The man you might sign",argue:"The man your assistant disagrees about"};
const mtStray=e=>!!(e&&e.detail>0&&Date.now()-MT_AT<350);   /* a finger on whatever the next screen drew under it: a name, a row, the button that begins the season */
let MT_AT=0;                                             /* when this screen came up: the second half of a double tap is not an answer */

function mtCollege(){ return typeof pxOn==="function"&&pxOn() }
function mtMoney(x){ return mtCollege()?pxMoney(x):typeof money==="function"?money(x):money2(x) }
function mtCap(s){ s=String(s||""); return s.charAt(0).toUpperCase()+s.slice(1) }
function mtSurname(n){ const a=String(n||"").split(" "); return a.length>1?a.slice(1).join(" "):a[0] }
function mtYears(n){ return n+" year"+(n===1?"":"s") }
/* the season's own copy of a man: his numbers and where he played are there */
function mtLive(team,n){ try{ const R=SEA.roster[team]||[], i=R.findIndex(p=>p&&p.n===n); return i<0?null:{p:R[i],i:i} }catch(e){ return null } }
function mtStarted(team,n){ const L=mtLive(team,n); if(!L)return false;
  return LEAGUE.id==="epl"&&typeof scIsStarter==="function"?scIsStarter(SEA.roster[team],L.i):L.i<POS.length }
/* the summer as it would stand with one thing changed, put back afterwards */
function mtTry(run,read){ const P=S.off.picks; S.off.picks=JSON.parse(JSON.stringify(P));
  try{ run(S.off.picks); return read(S.off.picks) }finally{ S.off.picks=P } }

/* ---- the clubs with contracts ---- */
function mtStays(P,j){ return !(P.asks&&P.asks[j]!==undefined)||!!(P.resign&&P.resign[j])||(P.tag!=null&&P.tag===j) }
/* who is left at a position next season, best first, as the plan stands */
function mtLeft(P,i,not){ const R=U.roster[S.myTeam], swap=P.trade&&P.trade.giveName, sold=(P.sales||[]).map(o=>o.key), out=[];
  R.forEach((p,j)=>{ if(!p||j===not||j%POS.length!==i||!mtStays(P,j)||swap&&p.n===swap)return;
    if(P.topt&&P.topt[j]===false)return; if(sold.length&&sold.indexOf(tKey(S.myTeam,p))>=0)return; out.push(p) });
  return out.sort((a,b)=>b.r-a.r) }
function mtNeed(i){ return LEAGUE.id==="epl"&&typeof scDeepRoster==="function"&&scDeepRoster(U.roster[S.myTeam])?SC30_NREF[i]:1 }
function mtDeal(P,i){ const a=P.asks[i], p=U.roster[S.myTeam][i];
  if(LEAGUE.id==="nfl"&&foNew()&&P.fo){ const k=foContract(a.sal,a.yrs,p.r,(P.deal&&P.deal[i])||"ask",U.year+1); return {sal:k.sal,yrs:k.yrs} }
  return a }
/* what your own men may still cost before the page stops you, and what it is called here */
function mtRoom(){ const my=S.myTeam, pay=nflPlannedPay();
  if(LEAGUE.id==="nfl")return {x:nflCapRoom(U,my)-pay,w:"under the cap"};
  if(LEAGUE.budgetOf)return {x:LEAGUE.budgetOf(U,my)-pay,w:"of the wage budget"};
  if(typeof nbaFO==="function"&&nbaFO())return {x:nbaBudget(U,my)-pay,w:"inside your owner's limit"};
  return {x:(LEAGUE.taxLine||LEAGUE.cap)-pay,w:"under the tax line"} }
/* what you could offer another club's man today: the page's own sums, with the draft class already paid for */
function mtSpend(){ const pay=nflPlannedPay();
  if(LEAGUE.id==="nfl")return nflCapRoom(U,S.myTeam)-pay-nflRookieRoom();
  if(LEAGUE.budgetOf)return LEAGUE.budgetOf(U,S.myTeam)-pay-0.5;
  if(typeof nbaFO==="function"&&nbaFO())return nbaCanSpend().amt;
  return LEAGUE.cap-pay-ROOKIE_ROOM }
function mtResign(P,i,on){ P.resign[i]=on; if(P.tag!=null&&P.tag===i)P.tag=null }
function mtAfter(run){ return mtTry(run,()=>{ const b=LEAGUE.ui.offseasonBlock(), r=mtRoom();
  return b?`${b}: someone else would have to go before the season can start.`:`Leaves you ${mtMoney(Math.max(0,r.x))} ${r.w}.` }) }
function mtBehind(P,i){ const L=mtLeft(P,i%POS.length,i), n=mtNeed(i%POS.length), q=L[n-1], pos=POS[i%POS.length].p, on=mtStarted(S.myTeam,U.roster[S.myTeam][i].n);
  return q&&!on?`You would still have ${q.n} there, rated ${q.r}.`:q?`${n>1?"The place would go to":"Next in line:"} ${q.n}, rated ${q.r}.`:L.length?`You would be a man short at ${pos}.`:`You would have nobody at ${pos}.` }
/* the two answers to a contract that is up, and the tag where there is one */
function mtContract(P,i,tag){ const d=mtDeal(P,i), out=[
    {id:"keep",l:`Re-sign him: ${mtMoney(d.sal)} a year for ${mtYears(d.yrs)}`,s:"re-signing",on:!!P.resign[i]&&P.tag!==i,run:Q=>mtResign(Q,i,true)},
    {id:"go",l:"Let him go",s:"letting him go",on:!P.resign[i]&&P.tag!==i,run:Q=>mtResign(Q,i,false)}];
  if(tag&&LEAGUE.id==="nfl"&&foNew()&&P.fo&&i<POS.length)out.push({id:"tag",l:`Franchise tag: ${mtMoney(foTagVal(U.roster[S.myTeam][i]))} for one year`,s:"tagged",on:P.tag===i,run:Q=>{ Q.tag=i; Q.resign[i]=false }});
  out.forEach(o=>{ o.d=o.id==="go"?`Any club can sign him. ${mtBehind(P,i)}`:mtAfter(o.run)+(o.id==="tag"?" He is up again next summer.":"") });
  return out }
function mtWorth(p,i){ const W=Math.max.apply(null,POS.map(x=>x.w||0))||1, w=(POS[i%POS.length].w||0)/W;
  return Math.max(1,p.r-35)*(0.55+0.45*w)*(1-retireRiskP(p)) }
function mtExpiring(P){ const R=U.roster[S.myTeam]; return Object.keys(P.asks||{}).map(Number).filter(i=>R[i]) }

const MT_PRO={
  lose(P){ const R=U.roster[S.myTeam], my=S.myTeam;
    const L=mtExpiring(P).map(i=>({i:i,v:mtWorth(R[i],i)*(mtStarted(my,R[i].n)?1:0.5)})).sort((a,b)=>b.v-a.v);
    return L.length&&L[0].v>1?{i:L[0].i,n:R[L[0].i].n}:null },
  /* the free agent (or, in soccer, the man for sale) who fits the biggest hole and whom you can pay */
  sign(P){ const my=S.myTeam, room=mtSpend(), W=Math.max.apply(null,POS.map(x=>x.w||0))||1, out=[];
    const add=(x,m)=>{ const i=POS.findIndex(q=>q.p===x.p); if(i<0)return; const L=mtLeft(P,i), q=L[mtNeed(i)-1], up=q?x.r-q.r:12;
      if(up<2)return; out.push({m:m,key:x.key,n:x.n,v:up*(0.55+0.45*(POS[i].w||0)/W)*(x.age>=33?0.5:1)}) };
    nflFreeAgentPreview(U,my).forEach(x=>{ if(x.ask<=room)add(x,"fa") });
    if(typeof tMarket==="function"&&P.kitty!=null)tMarket(U,my,nflHumans()).forEach(x=>{ if(x.willing&&x.fee<=P.kitty&&x.wage<=room+0.5&&x.age<33)add(x,"bid") });
    out.sort((a,b)=>b.v-a.v||(a.m==="fa"?-1:1)); const b=out[0]; return b?{m:b.m,key:b.key,n:b.n}:null },
  /* a man whose deal is up, where the staff's own rule says one thing and his season says another */
  argue(P,not){ const my=S.myTeam, R=U.roster[my], st=staffResignPlan(), out=[];
    mtExpiring(P).forEach(i=>{ const p=R[i]; if(p.n===not||retireRiskP(p)>=0.5)return; const on=mtStarted(my,p.n), v=mtWorth(p,i);
      const pr=typeof prFor==="function"&&prFor(my,i), left=mtLeft(P,i%POS.length,i).length;
      if(!st[i]){ const why=pr?"promise":on?"started":!left?"alone":p.age<=23&&p.pot-p.r>=5?"young":""; if(why)out.push({i:i,n:p.n,why:why,v:v*({promise:9,started:4,alone:2,young:1})[why]}) }
      else if(!on)out.push({i:i,n:p.n,why:"bench",v:v*0.8}) });
    out.sort((a,b)=>b.v-a.v); const b=out[0]; return b?{i:b.i,n:b.n,why:b.why}:null }};

/* ---- the colleges: the money and the portal (core 92_market), and the recruiting board ---- */
function mtMinds(P){ const t=pxTeam(), L=pxLedger(t,P); L.t=t; L.key=m=>pxKey(t,m.pl); L.goes=(m,paid)=>pxH(L.key(m)+"|"+U.year+"|enter")<pxEnterP(m,paid); return L }
function mtDepth(L,i,not){ const F=(L.rep.fillP&&L.rep.fillP[L.t])||[]; return pxSlots(L.rep.rosters[L.t],i).map(j=>L.rep.rosters[L.t][j]).filter(p=>p&&(p.c||0)<3&&p.n!==not&&F.indexOf(p)<0).sort((a,b)=>b.r-a.r) }
function mtOffer(P,key){ const o=(P.offers||[]).find(x=>x[0]===key); return o?o[1]:0 }
function mtSetOffer(P,key,lv){ const has=mtOffer(P,key); P.offers=!lv?(P.offers||[]).filter(o=>o[0]!==key):has?P.offers.map(o=>o[0]===key?[key,lv]:o):(P.offers||[]).concat([[key,lv]]) }
const MT_CH={likely:"Most like him would pick you.","a battle":"About half like him would pick you.","a long shot":"Most like him go elsewhere."};
function mtPay(P,key){ const L=mtMinds(P), m=L.minds.find(x=>L.key(x)===key); if(!m)return null; const paid=!!L.keep[key];
  const say=on=>L.goes(m,on)?"As things stand he would enter the portal.":pxEnterP(m,on)>=0.3?"As things stand he would stay, but he might go.":"As things stand he would stay.";
  const set=v=>Q=>{ Q.keep=Object.assign({},Q.keep||{},{[key]:v}) };
  const o=paid||L.goes(m,true)?0:L.kept+m.ask-L.B.two, over=o>1e-6?"Over budget by "+pxMoney(o):"";   /* the page's own sum (pxBlock), without playing the whole window again to get it */
  return [{id:"keep",l:`Pay him what he asks: ${pxMoney(m.ask)}`,s:"paying him",on:paid,run:set(1),d:say(true)+(over?` ${over}: someone else would have to go unpaid.`:"")},
    {id:"go",l:"Don't pay him",s:"not paying him",on:!paid,run:set(0),d:say(false)}] }
const MT_COL={
  /* the best man the money decides: he stays if he is paid and is gone if he is not, or the other way about */
  lose(P){ const L=mtMinds(P), T=pxTyp(pxU(),L.t), W=Math.max.apply(null,POS.map(x=>x.w||0))||1;
    const v=m=>Math.max(1,m.pl.r-T+20)*(m.st?1:0.5)*(0.55+0.45*(POS[m.i].w||0)/W);
    const C=L.minds.filter(m=>L.goes(m,false)!==L.goes(m,true)).sort((a,b)=>v(b)-v(a)); return C[0]?{key:L.key(C[0]),n:C[0].pl.n}:null },
  sign(P){ const L=mtMinds(P), left=L.B.two-L.kept, W=Math.max.apply(null,POS.map(x=>x.w||0))||1, T=pxTyp(pxU(),L.t), out=[];
    Object.keys(L.ents).forEach(k=>{ const e=L.ents[k]; if(!e||e.from===L.t||!(e.V<=left))return; const q=mtDepth(L,e.i,e.n)[0], up=e.r-(q?q.r:Math.min(T,e.r)-12); if(up>=2)out.push({e:e,v:up*(0.55+0.45*(POS[e.i].w||0)/W)}) });
    out.sort((a,b)=>b.v-a.v);
    const hit=out.find(x=>pxChance(L.t,x.e,mtOffer(P,x.e.key)||1,P)>=0.35); if(hit)return {m:"portal",key:hit.e.key,n:hit.e.n};
    return mtRecruit(P) },
  argue(P,not){ const L=mtMinds(P), st=pxStaffKeep(pxU(),L.t,SEA.rec,null,L.minds), T=pxTyp(pxU(),L.t), out=[];
    L.minds.forEach(m=>{ const k=L.key(m); if(m.pl.n===not)return; if(!st[k]&&m.st)out.push({m:"pay",key:k,n:m.pl.n,why:"started",v:200+m.pl.r}); else if(st[k]&&!m.st&&L.goes(m,true)!==L.goes(m,false))out.push({m:"pay",key:k,n:m.pl.n,why:"bench",v:m.pl.r});
      else if(st[k]&&!m.st)out.push({m:"pay",key:k,n:m.pl.n,why:"bench",v:m.pl.r-100}) });
    /* a man the staff are bidding for, over one of yours who started and is coming back */
    if(P.offersStaff&&typeof pxOffersMine==="function")JSON.parse(P.offersStaff).forEach(o=>{ const e=L.ents[o[0]]; if(!e||e.n===not||!mtOffer(P,o[0]))return; const q=mtDepth(L,e.i,e.n)[0];
      if(q&&e.r>q.r&&mtStarted(L.t,q.n))out.push({m:"bid",key:o[0],n:e.n,why:"over",who:q.n,v:100+e.r}) });
    out.sort((a,b)=>b.v-a.v); const b=out[0]; if(b)delete b.v; return b||null }};
/* no portal man worth it: the recruit who fits the biggest hole the seniors leave */
function mtRecruit(P){ const B=rbPool(S.off.move||S.myTeam,P), W=Math.max.apply(null,POS.map(x=>x.w||0))||1;
  const C=B.filter(x=>rbChance(x)>=0.4&&x.r>=x.M+2).sort((a,b)=>(b.r-b.M)*(0.55+0.45*(POS[b.i].w||0)/W)-(a.r-a.M)*(0.55+0.45*(POS[a.i].w||0)/W));
  return C[0]?{m:"recruit",key:C[0].key,n:C[0].n}:null }

/* ---- what can be said to each of them, from the summer as it stands now ---- */
function mtChoices(k,c){ if(c&&c.duo)return hcChoices(c); k=mtKind(k,c); const P=S.off.picks;
  if(!mtCollege()&&c.m!=="recruit"){
    if(k!=="sign"){ const p=U.roster[S.myTeam][c.i]; if(!p||p.n!==c.n||!P.asks||!P.asks[c.i])return null; return mtContract(P,c.i,k==="lose") }
    if(c.m==="bid"){ const x=tMarket(U,S.myTeam,nflHumans()).find(y=>y.key===c.key), on=(P.bids||[]).indexOf(c.key)>=0; if(!x)return null;
      return [{id:"yes",l:`Bid ${money(x.fee)}, and ${money(x.wage)} a year in wages`,s:"bid in",on:on,d:`Leaves ${money(Math.max(0,P.kitty-x.fee))} in the transfer kitty.`,
          run:Q=>{ if((Q.bids||[]).indexOf(c.key)<0)Q.bids=(Q.bids||[]).concat([c.key]); Q.bidTerms=Object.assign({},Q.bidTerms||{},{[c.key]:{fee:x.fee,wage:x.wage}}) }},
        {id:"no",l:"Leave him where he is",s:"no bid",on:!on,d:"Your staff spend only on free transfers unless you bid.",run:Q=>{ Q.bids=(Q.bids||[]).filter(y=>y!==c.key) }}] }
    const x=nflFreeAgentPreview(U,S.myTeam).find(y=>y.key===c.key), on=(P.targets||[]).indexOf(c.key)>=0; if(!x)return null;
    const fo=typeof nbaFO==="function"&&nbaFO();
    return [{id:"yes",l:fo?`Make him an offer: ${nbaMoney(x.ask)} a year for ${mtYears(nbaYears(x.age,x.r))}`:`Go after him first: about ${mtMoney(x.ask)} a year`,s:fo?"offer in":"your first call",on:on,
        d:fo?"Other teams will bid too, and he weighs it all.":`He gets your first look when ${LEAGUE.draws?"the window":"free agency"} opens. The price can still move over the summer.`,
        run:Q=>{ if((Q.targets||[]).indexOf(c.key)<0)Q.targets=[c.key].concat(Q.targets||[]) }},
      {id:"no",l:"Leave him to the others",s:"passed",on:!on,d:"Your staff fill the gaps in their own way.",run:Q=>{ Q.targets=(Q.targets||[]).filter(y=>y!==c.key) }}] }
  if(c.m==="recruit"){ const x=rbPool(S.off.move||S.myTeam,P).find(y=>y.key===c.key), on=(P.rboard||[]).indexOf(c.key)>=0; if(!x||x.n!==c.n)return null; const w=rbChanceWord(x);
    return [{id:"yes",l:"Put him on top of your board",s:"on your board",on:on,d:`${mtCap(w)}. ${MT_CH[w].replace("pick you","commit").replace("go elsewhere","sign elsewhere")}`,run:Q=>{ if((Q.rboard||[]).indexOf(c.key)<0)Q.rboard=[c.key].concat(Q.rboard||[]) }},
      {id:"no",l:"Leave it to your staff",s:"left to your staff",on:!on,d:"They recruit the spot as usual.",run:Q=>{ Q.rboard=(Q.rboard||[]).filter(y=>y!==c.key) }}] }
  if(k==="lose"||c.m==="pay")return mtPay(P,c.key);
  const L=mtMinds(P), e=L.ents[c.key], lv=mtOffer(P,c.key), left=L.B.two-L.kept; if(!e)return null;
  const o=(q,l,s)=>{ const w=pxChanceWord(pxChance(L.t,e,q,P)); return {id:"o"+q,l:`${l}: ${pxMoney(e.V*q)}`,s:s,on:lv===q,d:`${mtCap(w)}. ${MT_CH[w]}`,run:Q=>mtSetOffer(Q,c.key,q)} };
  if(c.m==="bid")return [Object.assign(o(lv||1.25,"Go after him","offer in"),{id:"yes",on:!!lv}),{id:"no",l:`Stay with ${c.who}`,s:"no offer",on:!lv,d:"The money stays free for someone else.",run:Q=>mtSetOffer(Q,c.key,0)}];
  const out=[o(1,"Offer him his price","offer in")]; if(e.V*1.25<=left||lv===1.25)out.push(o(1.25,"Make it a strong offer","strong offer in"));
  if(lv&&lv!==1&&lv!==1.25)out.push(o(lv,"Your offer as it stands","offer in"));
  return out.concat([{id:"no",l:"Don't bid",s:"no offer",on:!lv,d:"The money stays free for someone else.",run:Q=>mtSetOffer(Q,c.key,0)}]) }

/* ---- going through them ---- */
function mtCast(k){ try{ const M=S.off.meet, P=S.off.picks, B=mtCollege()?MT_COL:!P.asks?null:MT_PRO; if(!B)return null;
    if(M.v===2){ const used=hcUsed(), D=mtCollege()?HC_COL:HC_PRO, n=HC_SLOTS.filter(q=>q!==k&&M.cast[q]).length; if(n>=HC_MAX)return null;
      const d=D[k]&&D[k](P,used); if(d&&hcChoices(d))return d; const f=MT_ONE[k]; if(!f||k==="argue"&&n>=HC_MAX-1)return null;
      const c=B[f](P,M.cast.stay?M.cast.stay.n:null); if(!c||used.has(c.n))return null; c.f=f; return mtChoices(f,c)?c:null }
    const not=M.cast.lose?M.cast.lose.n:null, other=M.cast.sign?M.cast.sign.n:null;
    let c=B[k](P,not); if(c&&k==="argue"&&other&&c.n===other)c=null;
    return c&&mtChoices(k,c)?c:null }catch(e){ S.off.meet.err=k+": "+String(e&&e.message||e); return null } }
/* the next one with someone to talk about, or the end. One already cast is kept: you have been there, and may be going back over it */
function mtSettle(){ const M=S.off.meet, K=mtKeys(M); while(M.at<K.length){ const k=K[M.at]; if(!M.cast[k]){ const c=mtCast(k); if(c){ M.cast[k]=c; /* neither of them, as the summer opened: that answer stays open to a coach who goes back */ const N=c.duo&&(mtChoices(k,c)||[]).find(o=>o.id==="n"&&o.on); if(N&&/^(Neither|Let them both go|Bid for neither|Leave |Pay neither)/.test(N.l))c.z=1 } } if(M.cast[k]&&mtChoices(k,M.cast[k]))break; M.at++ }
  if(M.at>=K.length)M.done=1; else M.n=mtCount(); MT_AT=Date.now() }
function mtOpen(){ if(!S.off||S.off.meet||S.off.act.userOpen)return; S.off.meet={v:2,team:S.myTeam,at:0,cast:{},ans:{}}; mtSettle() }
function mtOn(){ const o=S&&S.off, M=o&&o.meet; return !!(M&&!M.done&&!o.act.userOpen&&M.team===S.myTeam&&M.cast[mtKeys(M)[M.at]]) }
function mtNext(){ const M=S.off.meet; if(M.redo){ delete M.redo; M.done=1; MT_AT=Date.now() } else { M.at++; mtSettle() } }
function mtAnswer(id){ if(!mtOn())return false; const M=S.off.meet, k=mtKeys(M)[M.at], o=(mtChoices(k,M.cast[k])||[]).find(x=>x.id===id); if(!o)return false;
  if(!o.on)o.run(S.off.picks); M.ans[k]=id; mtNext(); return true }
function mtSkip(all){ if(!mtOn())return false; if(all)S.off.meet.done=1; else mtNext(); return true }
/* back to one you have answered, from the short page */
function mtRedo(k){ const M=S.off&&S.off.meet, i=mtKeys(M).indexOf(k); if(!M||i<0||!M.cast[k]||!mtChoices(k,M.cast[k]))return false; M.at=i; M.n=[1,1]; M.redo=1; delete M.done; MT_AT=Date.now(); return mtOn() }

/* ---- the screen ---- */
function mtSide(i){ const K=SPORT.id, p=POS[i%POS.length].p; return K==="football"?(sportOffence(i)?"oc":"dc"):K==="baseball"?(isPitcher(p)?"dc":"oc"):/^(GK|G|D|D2|CB|FB|C|PF)$/.test(p)&&!(K==="hockey"&&p==="C")?"dc":"oc" }
/* the assistant who works with him; the other one where that job is open this summer */
function mtAide(i){ const s=mtSide(i), open=S.off.staff||{}; for(const d of [s,s==="oc"?"dc":"oc"]){ const c=!open[d]&&stfOf(S.myTeam,d); if(c&&!c.interim)return {c:c,side:d} } return null }
/* who he is: where from, how old, how good, his season, and how long he has been here */
function mtMan(k,c){ const my=S.myTeam, P=S.off.picks, col=mtCollege()||c.m==="recruit", yr=x=>(LEAGUE.classes&&LEAGUE.classes[Math.min(3,(x||0)+1)])||"";
  let team=my, i=c.i, p=null, facts=[], tag="";
  if(c.m==="recruit"){ p=rbPool(S.off.move||my,P).find(x=>x.key===c.key); i=p.i; team="#rec:"+String(c.key).replace("|",":"); facts=[p.c>=1?"a transfer":"a freshman",`rated ${p.r}, ceiling ${p.pot}`]; tag=rbStarsHTML(p.stars) }
  else if(col){ const L=mtMinds(P), e=L.ents[c.key], m=L.minds.find(x=>L.key(x)===c.key);
    if(k==="lose"||c.m==="pay"){ p=m.pl; i=m.i; facts=[m.st?"starter":"backup",yr(p.c)+" next season",`rated ${p.r}`] }
    else { p=e; i=e.i; team=e.from; facts=[esc(e.from),yr(e.c)+" next season",`rated ${e.r}`,esc(e.why)] } }
  else if(k!=="sign"){ p=U.roster[my][i]; facts=[mtStarted(my,p.n)?"starter":"backup",`age ${p.age+1} next season`,`rated ${p.r}${p.pot>p.r+2?", ceiling "+p.pot:""}`] }
  else { const x=c.m==="bid"?tMarket(U,my,nflHumans()).find(y=>y.key===c.key):nflFreeAgentPreview(U,my).find(y=>y.key===c.key); p=x; team=x.team; i=POS.findIndex(q=>q.p===x.p); facts=[esc(x.team),`age ${x.age}`,`rated ${x.r}${x.pot>x.r+2?", ceiling "+x.pot:""}`] }
  const L=team.charAt(0)==="#"?null:mtLive(team,p.n), lp=L&&L.p, st=lp&&lp.st2, pos=POS[i%POS.length].p, lines=[];
  if(st&&st.g){ const s=statLine(lp.p||pos,st); if(s)lines.push(`This season: ${esc(s)}${/\bin \d+ games?$/.test(s)?"":(/ in /.test(s)?", ":" in ")+nOf(st.g,"game")}.`) }
  if(team===my&&lp){ let y=1; const H=lp.hist||[]; for(let j=H.length-1;j>=0&&H[j].t===my;j--)y++; lines.push(`His ${y===1?"first":ordinal(y)} year here${lp.mo!=null?`, and he is ${moWord(lp.mo)}`:""}.`) }
  if(team===my&&typeof memMeet==="function"){ const q=memMeet(k,p,i); if(q)lines.push(q) }   /* something he remembers (core 94_memory) */
  return {p:p,i:i,team:team,pos:p.p||pos,facts:facts,lines:lines,tag:tag,age:lp?(lp.age!=null?lp.age:lp.c):p.age!=null?p.age:p.c} }
/* a better man than he is may be going whatever you pay: there is nothing to decide about him, but you should hear it here */
function mtGone(L,m){ const G=L.minds.filter(x=>L.goes(x,true)&&L.goes(x,false)).map(x=>({pl:x.pl,i:x.i,w:"is going whatever you pay"})).concat((L.minds.pro||[]).map(x=>({pl:x.pl,i:x.k%POS.length,w:"is leaving for the draft"})));
  const g=G.filter(x=>x.pl.r>m.pl.r).sort((a,b)=>b.pl.r-a.pl.r)[0]; return g?` ${plSafe(L.t,g.pl.n)}, your ${esc(POS[g.i].p)} rated ${g.pl.r}, ${g.w}.`:"" }
/* the one line that says why this man is in the room */
function mtWhy(k,c,M){ const my=S.myTeam, P=S.off.picks, pos=M.pos;
  if(k==="lose"){ if(!mtCollege())return `His contract is up${P.asks[c.i].out?": he opted out of his last year":""}. The call is yours before the market opens.${retireRiskNote(M.p).replace(/^ &middot; /," There is one more thing: ")}`.replace(/(re-signed or not)$/,"$1.");
    const L=mtMinds(P), m=L.minds.find(x=>L.key(x)===c.key), w=pxWhyOf(m,false); return `Other programs are calling him. ${PX_LINE[w]||""}${mtGone(L,m)}` }
  if(k==="sign"){ if(c.m==="recruit"){ const o=rbOpenSpots(S.off.move||my)[M.i]||[]; return `${o.length?o.map(esc).join(" and ")+" graduat"+(o.length===1?"es":"e")+", and":"You have"} a spot is open at ${esc(pos)}.` }
    let q,n=1; if(mtCollege())q=mtDepth(mtMinds(P),M.i,c.n)[0]; else { n=mtNeed(M.i); q=mtLeft(P,M.i)[n-1] }
    const how=mtCollege()?"He is in the transfer portal.":c.m==="bid"?`${esc(M.team)} would sell him.`:"His contract is up and he is free to talk.";
    return `${how} ${q?`He would play ahead of ${plSafe(my,q.n)}, rated ${q.r}.`:n>1?`You are a man short at ${esc(pos)} for next season.`:`As it stands you have nobody at ${esc(pos)} for next season.`}` }
  return "" }
/* the assistant's opinion and his reason, then what speaks the other way: two facts, and no verdict */
function mtArgue(c,M){ const my=S.myTeam, P=S.off.picks, first=esc(mtSurname(c.n)); let say, other;
  if(mtCollege()){ const L=mtMinds(P), st=pxStaffKeep(pxU(),L.t,SEA.rec,null,L.minds), m=L.minds.find(x=>L.key(x)===c.key);
    if(c.m==="bid"){ const q=mtDepth(L,M.i,c.n)[0]; say=`I'd bring ${first} in. ${q?`He is better than what we have at ${esc(M.pos)}, and we have the money.`:"We have the money."}`; other=`${plSafe(my,c.who)} started for you there and is coming back.` }
    else if(st[c.key]){ say=`I'd pay ${first}. We need men behind the starters, and he is worth what he asks.`; const s=L.minds.find(x=>x.i===m.i&&x.st); other=`He was a backup for you this season${s?`, behind ${plSafe(my,s.pl.n)}`:""}.` }
    else { say=`I wouldn't pay ${first}. The money has to go round, and I'd put it elsewhere.`; other="He started for you this season." } }
  else { const p=U.roster[my][c.i], keep=!!staffResignPlan()[c.i], why=mtCap(staffWhy(p,c.i,keep)).replace(/^His age: (\d+) next season$/,"He will be $1 next season");
    say=`${keep?"I'd keep":"I'd let"} ${first}${keep?"":" go"}. ${esc(why)}.`;
    const R=SEA.roster[my]||[], L=mtLive(my,p.n), s=L&&R[L.i%POS.length];
    other=c.why==="promise"?"You told him the call would come.":c.why==="started"?"He started for you this season.":c.why==="alone"?`Without him you have nobody at ${esc(M.pos)}.`:c.why==="young"?`He is ${p.age}, with plenty of growing still to do.`:`He was a backup for you this season${s&&s.n!==p.n?`, behind ${plSafe(my,s.n)}`:""}, and he wants ${mtMoney(mtDeal(P,c.i).sal)} a year.` }
  const A=mtAide(M.i);
  return `<div class="mtaide">${A?`<span class="stpic mtaface" data-mtaide="${A.side}"></span>`:""}<div><span class="sayname">${A?`${esc(A.c.n)}, ${esc(SPORT.staff[A.side].long)}`:"Your staff"}</span><div class="mtsaid">&ldquo;${say}&rdquo;</div></div></div>
    <div class="mtline">${other}</div>` }
/* how many there are: the ones behind you and the ones still to come, as the summer stands */
function mtCount(){ const M=S.off.meet, K=mtKeys(M), was=M.cast; let n=0, me=0; M.cast=Object.assign({},was);
  try{ K.forEach((k,j)=>{ if(!M.cast[k]&&j>M.at){ const c=mtCast(k); if(c)M.cast[k]=c } if(M.cast[k]){ n++; if(j<=M.at)me=n } }) }finally{ M.cast=was } return [me,n] }
function mtHTML(){ const X=S.off.meet, k0=mtKeys(X)[X.at], c=X.cast[k0], N=X.n||[1,1]; if(c.duo)return hcHTML(c,N); const k=mtKind(k0,c), M=mtMan(k,c), O=mtChoices(k,c), ink=M.team.charAt(0)==="#"?"#888":teamColor(M.team);
  return `<div class="mtg"><div class="dateline"><h2>The summer of ${SEA.year+1}</h2><span>${N[1]>1?`Choice ${N[0]} of ${N[1]}`:"One choice"}</span></div>
    <div class="bkick mtkick">${k==="argue"&&!mtAide(M.i)?"The man your staff disagree about":MT_H[k]}</div>
    <div class="mtman"><div class="mtface">${typeof faceSVG==="function"?faceSVG(M.p.n,ink,116,M.age):""}</div>
      <div class="mtwho"><div class="mtname">${plSafe(M.team,M.p.n)}${typeof natTag==="function"?natTag(M.p.n):""}</div><div class="mtpos"><span class="dpos">${esc(M.pos)}</span> ${M.tag}</div>
        <div class="fnote">${M.facts.join(" &middot; ")}</div></div></div>
    ${M.lines.map(x=>`<div class="mtline mtnum">${x}</div>`).join("")}
    ${k==="argue"?mtArgue(c,M):`<div class="mtline">${mtWhy(k,c,M)}</div>`}
    <div class="mtopts">${O.map(o=>`<button class="mtopt" data-mt="${o.id}"><b>${esc(o.l)}</b><span>${esc(o.d)}</span>${o.on?'<i>as it stands</i>':""}</button>`).join("")}</div>
    ${hcFoot(N)}</div>` }
/* on the page behind: what you settled, read off the summer as it stands, so it stays true when you change your mind */
function mtRecapHTML(){ try{ const M=S.off&&S.off.meet; if(!M||M.team!==S.myTeam||(S.off.move&&S.off.move!==S.myTeam))return ""; const L=mtKeys(M).filter(k=>M.ans[k]&&M.cast[k]).map(k=>{ const c=M.cast[k], o=(mtChoices(k,c)||[]).find(x=>x.on); return o?`<div class="planrow">${c.duo?mtCap(esc(o.s))+".":`<b>${esc(c.n)}</b> ${esc(o.s)}`}</div>`:"" }).join("");
    return L?`<div class="plancard mtrecap"><div class="bkick">Your choices</div>${L}</div>`:"" }catch(e){ return "" } }
function mtBind(){ const go=f=>e=>{ if(strayTap(e)||Date.now()-MT_AT<350)return; if(!f())return; save(); render(); try{ window.scrollTo({top:0}) }catch(x){} };
  document.querySelectorAll("[data-mt]").forEach(b=>b.onclick=go(()=>mtAnswer(b.dataset.mt)));
  document.querySelectorAll("[data-mtskip]").forEach(b=>b.onclick=go(()=>mtSkip(b.dataset.mtskip==="all")));
  document.querySelectorAll(".mtg [data-player]").forEach(x=>x.onclick=e=>{ e.stopPropagation(); if(mtStray(e))return; const k=x.dataset.player.split("|"); openPlayer(k[0],k.slice(1).join("|")) });
  document.querySelectorAll("[data-mtaide]").forEach(x=>{ const s=x.dataset.mtaide, c=stfOf(S.myTeam,s); if(c)stfPut(x,c,S.myTeam,56,0) }) }
