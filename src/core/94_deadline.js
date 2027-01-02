/* ============ deadline day by phone (27 December 2026) ============ */
/* On the last day trades are open in the five pro games (soccer: the last day of the January window) the phone rings.
   Three to five calls, one at a time, each from a club whose own table and own roster explain it: one near the top
   that would start a man you have spare, one out of it with a veteran to move, a rival who saw you bench somebody, one
   that has asked before. You take it, ask for a bit more (once, and he may hang up) or say no. The clock on the wall
   goes by calls, never by seconds.

   No offer is made up here. Every one is a deal the Trades tab would do today: tdDeal or ntDeal says yes, the window is
   open, the club is one you may trade with, nobody in it is hurt; it is asked again when the call comes up and again
   when you take it, and it goes through tdDo or ntDo, so a reload plays it back like any trade. He opens with the
   deal HE likes best for that man that still leaves him somewhere to go; "a bit more" is the next one up, no worse for
   you now or later and better in one of them. No dice.

   The card on the week's page only reads: nothing is written until you press something, so a day let go by is the day
   as it always was. S.dl (each coach his own):
     {y, st, tm, n: calls today, q: [who rings, with his terms], at: next in q, u: calls answered, cur: the one on the line,
      ask: 0 not yet | 1 he moved | 2 he would not, log: [{t,n,a}], why, done} */
let DL_UP="", DL_MEMO={}, DL_AT=0, DL_SAID="";
const DL_SHUT={nfl:16,nba:15,nhl:15,mlb:18,epl:19}, DL_OPEN=9;
const dlNt=()=>!!(LEAGUE.trade&&LEAGUE.trade.on&&LEAGUE.trade.on());
const dlKey=()=>S.myTeam+"|"+SEA.year+"|"+SEA.step;
const dlHash=x=>strHash([U.seed||0,SEA.year,S.myTeam,x].join("|"));
/* is it the day, and can you still deal? */
function dlDay(){ return !!(LEAGUE.trade&&typeof S!=="undefined"&&S&&S.myTeam&&SEA&&SEA.roster&&SEA.phase==="week"&&!SEA.half&&!(live&&!live.done)&&SEA.step===tdLastOpen()) }
/* does a stretch of days off from this step run over it? The press then ends there, so that the day is one you see */
function dlAhead(from,to){ return !!(LEAGUE.trade&&SEA.phase==="week"&&from<tdLastOpen()&&tdLastOpen()<to&&(dlNt()?ntState():tdState()).open) }
function dlOpen(){ return dlDay()&&(dlNt()?ntState():tdState()).open }
function dlRead(){ const X=S.dl; return X&&X.y===SEA.year&&X.st===SEA.step&&X.tm===S.myTeam?X:null }

/* ---- the deals ---- */
const dlGets=d=>[].concat(d.get), dlGive=d=>[].concat(d.give)[0];
function dlOut(t,i){ const p=SEA.roster[t][i]; return !p||tdHurt(t,i)||(dlNt()&&ntLocked(p)) }
function dlRules(d){ return !!(d&&d.yes&&dlOpen()&&tdClubs().indexOf(d.t)>=0&&!tdRecent(d.t)&&![].concat(d.a).some(i=>dlOut(S.myTeam,i))&&![].concat(d.b).some(j=>dlOut(d.t,j))) }
/* what a club would really do for the man at my slot a: deals it says yes to that bring you something, now or later */
function dlDeals(t,a,mine){ const my=S.myTeam, T=SEA.roster[t], out=[], add=d=>{ if(d&&d.yes&&(d.now>0||d.fut>0))out.push(d) };
  if(dlNt()){ const L=ntLedger(), th=ntPicksOf(t,L).filter(q=>q.rd===1&&q.y<=SEA.year+2).slice(0,3), me=mine?ntPicksOf(my,L).filter(q=>q.rd===1&&q.y<=SEA.year+2).slice(0,1):[];
    T.forEach((q,b)=>{ if(dlOut(t,b))return; add(ntDeal(my,t,[a],[b])); th.forEach(k=>add(ntDeal(my,t,[a],[b],[],[k]))); me.forEach(k=>add(ntDeal(my,t,[a],[b],[k],[]))) });
    th.forEach(k=>add(ntDeal(my,t,[a],[],[],[k]))); return out }
  const th=tdPickHeld(t), me=mine&&tdPickHeld(my);
  T.forEach((q,b)=>{ if(tdGrp(b)!==tdGrp(a)||dlOut(t,b))return; add(tdDeal(t,a,b)); if(th)add(tdDeal(t,a,b,null,null,"theirs")); if(me)add(tdDeal(t,a,b,null,null,"mine")) });
  return out }
/* kept by the men's names, so a change you make to your own order while he holds the line does not lose the call */
function dlTerms(k,d,x){ return Object.assign({k:k,t:d.t,gn:dlGive(d).n,qn:dlGets(d).map(p=>p.n)},dlNt()?{pa:d.pa,pb:d.pb}:d.pk?{pk:d.pk}:{},x||{}) }
function dlMake(c){ if(!c||!SEA.roster[c.t])return null; const at=(R,n)=>R.findIndex(p=>p&&p.n===n), a=at(SEA.roster[S.myTeam],c.gn), b=c.qn.map(n=>at(SEA.roster[c.t],n)); if(a<0||b.some(j=>j<0))return null;
  const d=dlNt()?ntDeal(S.myTeam,c.t,[a],b,c.pa||[],c.pb||[]):b.length===1?tdDeal(c.t,a,b[0],null,null,c.pk||null):null; return dlRules(d)?d:null }
/* where the man you give would play there, and the man you get here: read off the two rosters after the deal */
function dlSeat(d,mine){ const n=POS.length, p=mine?dlGets(d)[0]:dlGive(d); if(!p)return null; const X=dlNt()?(mine?d.XM.X:d.XT.X):mine?tdAfter(SEA.roster[S.myTeam],d.a,p):tdAfter(SEA.roster[d.t],d.b,p), i=X.indexOf(p); if(i<0)return null;
  const t=mine?S.myTeam:d.t, was=SEA.roster[t][i%n], gone=mine?dlGive(d):dlGets(d)[0];
  return {st:i<n,o:i<n?(was&&was!==gone&&X.indexOf(was)>=0&&!tdHurt(t,i%n)?was:null):X[i%n],i:i} }

/* ---- who rings today ---- */
/* the men ahead of him at his place: as many as start there, all fit and none worse than he is */
function dlSpare(a){ const R=SEA.roster[S.myTeam], g=tdGrp(a), n=POS.filter((P,i)=>tdGrp(i)===g).length, L=R.map((p,i)=>i).filter(i=>i!==a&&R[i]&&tdGrp(i)===g&&!tdHurt(S.myTeam,i)&&R[i].r>=R[a].r).sort((x,y)=>R[y].r-R[x].r); return a>=POS.length&&L.length>=n?R[L[n-1]]:null }
function dlRival(t){ return LEAGUE.rivals&&LEAGUE.rivals.name&&LEAGUE.rivals.name(S.myTeam,t)||(CONF[t]===CONF[S.myTeam]&&!LEAGUE.trade.sameDiv?1:null) }
function dlBench(a){ const M=typeof memRead==="function"&&memRead(), R=SEA.roster[S.myTeam], p=R[a]; if(!M||a<POS.length)return null; const m=M.men.find(x=>x.club===S.myTeam&&memSame(x,memWho(p,a))); if(!m)return null;
  const L=m.ev.filter(e=>(e.k==="bench"||e.k==="back")&&e.y===SEA.year&&e.s!=null), e=L[L.length-1]; return e&&e.k==="bench"&&e.by?e:null }
/* asked before this season: an offer that stood on your week's page, or one you said not now to */
function dlAsked(t,a){ const p=SEA.roster[S.myTeam][a], M=typeof memRead==="function"&&memRead(), m=M&&M.men.find(x=>x.club===S.myTeam&&memSame(x,memWho(p,a))), e=m&&m.ev.filter(x=>x.k==="no"&&x.y===SEA.year&&x.o===t&&x.s!=null).pop(); if(e&&e.s<SEA.step)return {s:e.s,no:1};
  const Z=S.tdShown&&S.tdShown.y===SEA.year?S.tdShown.s:{}, s=Object.keys(Z).map(Number).filter(x=>x<SEA.step&&Z[x]===t+"|"+p.n).pop(); return s==null?null:{s:s} }
function dlCast(){ const my=S.myTeam, R=SEA.roster[my], nt=dlNt(), n=POS.length, C=tdClubs().filter(t=>!tdRecent(t)), W={}; C.forEach(t=>W[t]=tdWin(t));
  const men=R.map((p,i)=>i).filter(i=>R[i]&&!dlOut(my,i)&&R.filter(q=>q&&q.n===R[i].n).length===1), spare={}, bench={}; men.forEach(a=>{ spare[a]=dlSpare(a); bench[a]=dlBench(a) });
  const low=(t,a)=>{ const T=SEA.roster[t], g=tdGrp(a), m=POS.filter((P,i)=>tdGrp(i)===g).length, L=T.filter((p,i)=>p&&tdGrp(i)===g&&!tdHurt(t,i)).map(p=>p.r).sort((x,y)=>y-x); return L.length>=m?L[m-1]:0 };
  const P={short:[],vet:[],rival:[],again:[],build:[],need:[],cover:[]}, put=(k,t,a,w)=>P[k].push({t:t,a:a,w:w,h:dlHash(k+t+R[a].n)});
  C.forEach(t=>men.forEach(a=>{ const p=R[a], up=p.r-low(t,a);
    if(W[t]>0.6&&spare[a]&&up>0)put("short",t,a,up); if(W[t]<0.4)put("vet",t,a,p.age<=25?p.r+100:p.r); if(bench[a]&&dlRival(t))put("rival",t,a,p.r);
    if(dlAsked(t,a))put("again",t,a,p.r); if(W[t]<0.4&&p.age<=25)put("build",t,a,p.r); if(up>0&&W[t]>=0.4)put("need",t,a,-Math.abs(up-4)); if(up<=0&&W[t]>=0.4)put("cover",t,a,up) }));
  const best=(k,x)=>{ const A=dlDeals(x.t,x.a,true); let L=k==="vet"?A:A.filter(d=>!(nt?d.pa.length:d.pk==="mine")); if(k==="vet")L=L.filter(d=>{ const q=dlGets(d)[0], j=[].concat(d.b)[0], my1=nt?d.pa.length:d.pk==="mine"; return q&&q.age>=29&&j<n&&d.now>0&&!(nt?d.pb.length:d.pk==="theirs")&&(dlGive(d).age<=25||my1) });
    if(k==="short"||k==="need")L=L.filter(d=>{ const s=dlSeat(d,false); return s&&s.st }); if(k==="cover")L=L.filter(d=>{ const s=dlSeat(d,false); return s&&!s.st&&s.o&&s.i<2*n }); L.sort((u,v)=>v.score-u.score); const u=L.find(d=>A.some(y=>dlUp(d,y))), d=u||L[0]; return d?{d:d,up:!!u}:null };
  const got={}, most=nt?24:80; Object.keys(P).forEach(k=>{ const L=P[k].sort((x,y)=>y.w-x.w||x.h-y.h), G=got[k]=[], F=[], seen={}; let tries=0;
    for(const x of L){ if(tries>=most||F.filter(y=>y.up).length>=4)break; tries++; const b=best(k,x); if(b)F.push({x:x,d:b.d,up:b.up}) }
    /* first the ones with somewhere to go when you ask for more, then the rest */
    F.filter(y=>y.up).concat(F.filter(y=>!y.up)).forEach(({x,d})=>{ if(G.length>=4||seen[x.t]||seen["#"+x.a])return; seen[x.t]=seen["#"+x.a]=1; G.push(dlTerms(k,d,k==="rival"?{by:bench[x.a].by,s:bench[x.a].s}:k==="again"?dlAsked(x.t,x.a):{})) }) });
  const out=[], used={}; for(let r=0;r<4&&out.length<8;r++)["short","vet","rival","again","build","need","cover"].forEach(k=>{ if(out.length>=8)return; const i=got[k].findIndex(c=>!used[c.t]&&!used["#"+c.gn]); if(i<0)return; const c=got[k].splice(i,1)[0]; used[c.t]=used["#"+c.gn]=1; out.push(c) });
  const N=Math.min(out.length,3+dlHash("n")%3), now=out.slice(0,N).sort((x,y)=>dlHash(x.t)-dlHash(y.t)); return {n:N,q:now.concat(out.slice(N))} }
/* worked out once for the day as it stands */
function dlToday(){ const k=dlKey()+"|"+U.seed+"|"+tdAllTrades().length+"|"+SEA.roster[S.myTeam].map(p=>p?p.n:"").join(); if(DL_MEMO.k!==k){ let v=null; try{ v=dlOpen()?dlCast():null }catch(e){ v=null; DL_MEMO.err=String(e&&e.message||e) } DL_MEMO={k:k,v:v,err:DL_MEMO.err} } return DL_MEMO.v }

/* ---- the day ---- */
function dlNext(X){ X.cur=null; X.ask=0; if(X.done)return; DL_AT=Date.now();
  if(!dlOpen()){ X.done=1; X.why="max"; return }
  while(X.u<X.n&&X.at<X.q.length){ const c=X.q[X.at++]; if(dlMake(c)){ X.cur=c; return } }
  X.done=1; X.why="quiet" }
function dlPick(){ if(!dlDay())return false; let X=dlRead(); if(!X){ const C=dlToday(); if(!C||!C.n)return false; X=S.dl={y:SEA.year,st:SEA.step,tm:S.myTeam,n:C.n,q:C.q,at:0,u:0,cur:null,ask:0,log:[],done:0}; dlNext(X) }
  else if(!X.done&&!(X.cur&&dlMake(X.cur)))dlNext(X);
  DL_UP=dlKey(); DL_SAID=""; DL_AT=Date.now(); return true }
function dlOn(){ try{ if(!DL_UP||!dlDay()||DL_UP!==dlKey())return false; const X=dlRead(); return !!(X&&(X.done||X.cur)) }catch(e){ return false } }
/* the next deal up from this club for the same man: nothing worse for you now or later, and something better */
function dlUp(d,x){ return x.now>=d.now-0.005&&x.fut>=d.fut-0.005&&x.now+x.fut>d.now+d.fut+0.15 }
function dlMore(d){ const L=dlDeals(d.t,[].concat(d.a)[0],true).filter(x=>dlUp(d,x)&&dlRules(x)); return L.sort((x,y)=>(x.now+x.fut)-(y.now+y.fut))[0]||null }
function dlAnswer(id){ if(!dlOn())return false; const X=dlRead(); if(X.done)return false; const c=X.cur, d=dlMake(c), end=a=>{ X.log.push({t:c.t,n:c.gn,q:c.qn.slice(),pk:c.pk||(c.pb&&c.pb.length?"theirs":c.pa&&c.pa.length?"mine":undefined),a:a}); X.u++; X.cur=null };
  if(id==="stop"){ if(c)end("left"); X.cur=null; X.done=1; X.why="stop"; DL_SAID=""; return true }
  if(!d){ DL_SAID="The deal had gone by the time you answered."; dlNext(X); return true }
  if(id==="no"){ end("no"); DL_SAID=`You said no to ${esc(c.t)}.`; if(typeof memNo==="function")memNo(c.t,c.gn); if(typeof memPass==="function")memPass(c.t,c.qn,c.gn); dlNext(X); return true }
  if(id==="more"){ if(X.ask)return false; const m=dlMore(d), h=dlHash("up"+c.t+c.gn);
    if(h%(m?5:3)===0){ end("up"); if(typeof memPass==="function")memPass(c.t,c.qn,c.gn,"up"); DL_SAID=`You asked ${esc(c.t)} for more. He hung up.`; dlNext(X); return true }
    DL_SAID=""; DL_AT=Date.now(); if(m){ X.was=c.qn.slice(); X.cur=Object.assign(dlTerms(c.k,m),c.by?{by:c.by}:{},c.s!=null?{s:c.s}:{},c.no?{no:1}:{}); X.ask=1 } else X.ask=2; return true }
  if(id==="take"){ const k=SEA.step, n0=((S.promos||{})[k]||[]).length; end("take"); (dlNt()?ntDo:tdDo)(d); const ok=((S.promos||{})[k]||[]).length>n0; if(!ok)X.log[X.log.length-1].a="gone";
    DL_SAID=ok?`Done. ${esc(c.gn)} goes to ${esc(c.t)}.`:"The deal fell through."; dlNext(X); return true }
  return false }

/* ---- what he says: a sentence or two, each part read off his table, his roster or your own year ---- */
function dlWhen(s){ const D=(LEAGUE.dates||[])[s]; return SPORT.id==="football"?`in week ${s+1}`:D?`on ${D}`:"earlier this season" }
function dlSay(c,d){ const p=dlGive(d), q=dlGets(d)[0], n=esc(p.n), g=esc(tdGrp(SEA.roster[S.myTeam].indexOf(p))), rec=recStr(c.t), s=dlSeat(d,false), v=dlHash("say"+c.t+c.gn)%2, sp=dlSpare(SEA.roster[S.myTeam].indexOf(p));
  const T=SEA.roster[c.t], out=T.map((x,i)=>i).filter(i=>T[i]&&i<POS.length&&tdGrp(i)===tdGrp(SEA.roster[S.myTeam].indexOf(p))&&tdHurt(c.t,i)&&T[i]!==q)[0];
  const st=w=>s&&s.st?`${w} would start for us${s.o?`, ahead of ${plSafe(c.t,s.o.n)}`:""}.`:"", seat=st("He");
  const lead=out!=null?`We're ${rec}, and ${plSafe(c.t,T[out].n)} is hurt.`:v?`We're ${rec}, and I want more at ${g}.`:`We're ${rec}. I can't leave ${g} the way it is.`;
  if(c.k==="short")return `${lead} ${n} ${sp?`is sitting behind ${plSafe(S.myTeam,sp.n)} with you. `:"is the man I want. "}${seat}`;
  if(c.k==="vet"&&q)return `We're ${rec}, and this isn't our year. ${esc(q.n)} is ${q.age}, and he can help somebody now. ${p.age<=25?`${n} is ${p.age}. He's the one I want${(dlNt()?d.pa.length:d.pk==="mine")?", and your first-round pick with him":""}.`:"I'm after picks."}`;
  if(c.k==="rival"&&c.by)return `I saw you put ${esc(c.by)} in for ${n} ${dlWhen(c.s)}. ${SEA.roster[S.myTeam].indexOf(p)<POS.length?"He's back in your side now, and I'd still like him. ":""}${seat||"I'd like him over here."}`;
  if(c.k==="again"&&c.s!=null)return `I rang about ${n} ${dlWhen(c.s)}${c.no?", and you said not now":" and got nowhere"}. I still want him.${seat?" "+seat:""}`;
  if(c.k==="build")return `We're ${rec}, so I'm looking past this season. ${n} is ${p.age}, and I want him here.`;
  if(c.k==="cover"&&s&&!s.st&&s.o)return `We're ${rec}, and I want better cover at ${g}. ${n} would be behind ${plSafe(c.t,s.o.n)} here.`;
  return `${lead} ${st(n)||`${n} is the man I want.`}` }

/* ---- the screen ---- */
const dlPoss=t=>esc(t)+(/s$/.test(t)?"'":"'s");
/* by calls: a new one moves the hands on, and so does haggling */
function dlTime(X){ const a=DL_OPEN*60, b=(DL_SHUT[LEAGUE.id]||16)*60; return X.done&&X.why!=="stop"&&X.why!=="max"?b:Math.min(b-10,Math.round((a+(b-a)*(X.u+(X.ask?0.45:0.1))/Math.max(1,X.n))/5)*5) }
const dlHour=m=>`${(Math.floor(m/60)+11)%12+1}:${String(m%60).padStart(2,"0")}`;
function dlClock(m,end){ const P=(deg,r)=>{ const x=(deg-90)*Math.PI/180; return [(50+r*Math.cos(x)).toFixed(1),(50+r*Math.sin(x)).toFixed(1)] }, h=P(m/2,24), k=P(m*6,36), e0=P(end/2,42), e1=P(end/2,30); let t="";
  for(let i=0;i<12;i++){ const a=P(i*30,42), b=P(i*30,i%3?39:36); t+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#5B6580" stroke-width="2"/>` }
  return `<svg class="dlclk" viewBox="0 0 100 100" role="img" aria-label="The clock says ${dlHour(m)}. The market shuts at ${dlHour(end)}."><circle cx="50" cy="50" r="46" fill="#161B29" stroke="#3A435C" stroke-width="3"/>${t}<line x1="${e0[0]}" y1="${e0[1]}" x2="${e1[0]}" y2="${e1[1]}" stroke="#E2725B" stroke-width="4" stroke-linecap="round"/><line x1="50" y1="50" x2="${h[0]}" y2="${h[1]}" stroke="#F2EFE6" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${k[0]}" y2="${k[1]}" stroke="#F2EFE6" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#F2EFE6"/></svg>` }
function dlTop(X){ const m=dlTime(X), e=(DL_SHUT[LEAGUE.id]||16)*60; return `<div class="dltop">${dlClock(m,e)}<div><div class="dlhr">${dlHour(m)}</div><div class="fnote">${X.done?"No more calls today.":`The market shuts at ${dlHour(e)}.`}</div></div></div>` }
function dlMan(t,p,mine){ const R=SEA.roster[t], i=R.indexOf(p), st=p.st2, pos=p.p||POS[i%POS.length].p, L=st&&st.g?statLine(pos,st):"", k=p.k;
  return `<div class="dlman"><div class="dlface">${typeof faceSVG==="function"?faceSVG(p.n,teamColor(t),72,p.age):""}</div><div class="mtwho"><div class="dlnm">${plSafe(t,p.n)}${typeof natTag==="function"?natTag(p.n):""}</div>
    <div class="fnote"><span class="dpos">${esc(POS[i%POS.length].p)}</span> ${[i<POS.length?"starter":"backup",`age ${p.age}`,`rated ${p.r}`].concat(p.pot>p.r+2?[`ceiling ${p.pot}`]:[]).map(x=>`<span>${x}</span>`).join(" &middot; ")}</div>
    ${k&&k.sal?`<div class="fnote">${mtMoney(k.sal)} a year, ${k.yrs<=1?"up this summer":`${k.yrs} years to run`}</div>`:""}${L?`<div class="fnote">${esc(L)}</div>`:""}</div></div>` }
function dlPicks(d,mine){ const L=dlNt()?(mine?d.pa:d.pb).map(q=>esc(ntPickName(q))):d.pk===(mine?"mine":"theirs")?[`${mine?"Your":"Their"} first-round pick, #${d.pkSlot} on today's records`]:[]; return L.map(x=>`<div class="dlpk">${x}</div>`).join("") }
/* what changes at your place, in words: who plays, who has to go to make room, the payroll */
function dlHere(d){ const s=dlSeat(d,true), q=dlGets(d)[0], L=[]; if(q&&s)L.push(s.st?`${esc(q.n)} would start for you${s.o&&s.o!==dlGive(d)?`, ahead of ${plSafe(S.myTeam,s.o.n)}`:""}.`:`${esc(q.n)} would be a backup for you${s.o?`, behind ${plSafe(S.myTeam,s.o.n)}`:""}.`);
  if(dlNt()){ if(d.XM.waived.length)L.push(`To make room you would waive ${d.XM.waived.map(p=>plSafe(S.myTeam,p.n)).join(", ")}.`); if(d.XM.signed.length)L.push(`You would sign ${nOf(d.XM.signed.length,"player")} to the minimum to fill the roster.`); L.push(`Your payroll would be ${nbaMoney(d.payM)} (${esc(NBA_TIERW[nbaTier(d.payM)])}).`) }
  return L.join(" ") }
const DL_A={take:"You took it.",no:"You said no.",up:"He hung up.",left:"You put the phone down.",gone:"The deal fell through."};
function dlLogHTML(X){ return X.log.map(e=>`<div class="planrow"><b>${esc(e.t)}</b> rang about ${esc(e.n)}. ${e.a==="take"?`You took it: ${e.q.map(esc).join(", ")||"a first-round pick"}${e.pk&&e.q.length?` ${e.pk==="mine"?"for him and your":"and their"} first-round pick`:""}${e.pk==="mine"?"":" for him"}.`:DL_A[e.a]}</div>`).join("") }
/* how it leaves you: the last word on the day, and the club you will see again (Instinct, 29 December: five times no, and it "ended the day with a list and nothing more") */
function dlLeaves(X){ const my=S.myTeam, L=X.log, took=L.filter(e=>e.a==="take"), said=L.filter(e=>e.a!=="take"&&e.a!=="gone"), nm=[...new Set(said.map(e=>e.n))], out=[], rec=recStr(my), kind=clubWord();
  if(!L.length)return ""; const R=SEA.roster[my], star=nm.map(n=>R.find(p=>p&&p.n===n)).filter(Boolean).sort((a,b)=>b.r-a.r)[0];
  if(took.length)out.push(`${took.length===1?`${esc(took[0].n)} has gone`:`${nOf(took.length,"man","men")} have gone`}, and you are ${rec} with a different ${kind}.`);
  else out.push(`You are ${rec}, and this is the ${kind} you finish with.`);
  if(star)out.push(`${nm.length===1?plSafe(my,star.n):`${plSafe(my,star.n)} was the best of the ${nOf(nm.length,"man","men")} they asked about. He`} stays.`);
  /* the next of them you play, and the man you could have had */
  const g=SEA.sched.filter(x=>x.week>=SEA.step&&!x.cup&&(x.home===my||x.away===my)&&said.some(e=>e.t===(x.home===my?x.away:x.home))).sort((a,b)=>a.week-b.week)[0];
  if(g){ const t=g.home===my?g.away:g.home, e=said.find(x=>x.t===t), q=(e.q||[]).map(n=>SEA.roster[t].find(p=>p&&p.n===n)).filter(Boolean).sort((a,b)=>b.r-a.r)[0]; if(q)out.push(`${plSafe(t,q.n)}, who could have been yours, is still with ${esc(t)}. You play them ${g.week===SEA.step?"next":dlWhen(g.week)}.`) }
  return `<div class="mtline dlend">${out.join(" ")}</div>` }
function dlHTML(){ const X=dlRead(), said=DL_SAID?`<div class="dlsaid">${DL_SAID}</div>`:"";
  const head=k=>`<div class="mtg dlg"><div class="dateline"><h2>Deadline day</h2><span>${k}</span></div>${dlTop(X)}${said}`;
  if(X.done){ const w=X.why==="max"?`That is ${TD_MAX} ${LEAGUE.trade.window?"deals":"trades"} this season, the most a ${clubWord()} makes.`:X.why==="stop"?"You put the phone down for the day.":"The phone has stopped ringing.";
    return head("The end of the day")+`<div class="mtline">${w}</div>${dlLeaves(X)}${X.log.length?`<div class="plancard dllog"><div class="bkick">Your calls</div>${dlLogHTML(X)}</div>`:""}
      <div class="fnote">${X.why==="max"?"":"Your Trades tab is open until you play. "}What the rest of the league did comes in after that.</div><div class="mtskips"><button class="advance" data-dlhold="1">Back to your week</button></div></div>` }
  const c=X.cur, d=dlMake(c); if(!d)return ""; const q=dlGets(d);
  return head(`Call ${X.u+1}`)+`<div class="bkick mtkick">${dlPoss(c.t)} ${LEAGUE.trade.window?"sporting director":"general manager"}</div>
    <div class="dlquote">&ldquo;${X.ask===1?"All right. This is as far as I go.":X.ask===2?"No. The offer is the offer.":dlSay(c,d)}&rdquo;</div>
    <div class="dlside"><div class="bkick">He wants</div>${dlMan(S.myTeam,dlGive(d),true)}${dlPicks(d,true)}</div>
    <div class="dlside"><div class="bkick">You would get</div>${q.map(p=>dlMan(c.t,p)).join("")}${dlPicks(d,false)}</div>
    <div class="mtline mtnum">${dlHere(d)}</div>
    <div class="mtopts"><button class="mtopt" data-dl="take"><b>Take it</b></button>${X.ask?"":`<button class="mtopt" data-dl="more"><b>Ask for a bit more</b><span>Once. He may hang up.</span></button>`}<button class="mtopt" data-dl="no"><b>Say no</b></button></div>
    <div class="mtskips"><button class="skip" data-dlhold="1">Keep him waiting, look at my ${clubWord()}</button><button class="skip" data-dl="stop">Take no more calls</button></div></div>` }
function dlBind(){ const go=f=>e=>{ if(strayTap(e)||Date.now()-DL_AT<350)return; f() }, act=id=>{ if(!dlAnswer(id))return; save(); render(); try{ window.scrollTo({top:0}) }catch(x){} };
  document.querySelectorAll("[data-dl]").forEach(b=>b.onclick=go(()=>b.dataset.dl==="take"?tapTwice(b,"<b>Tap again to make the deal</b>",()=>act("take")):act(b.dataset.dl)));
  document.querySelectorAll("[data-dlhold]").forEach(b=>b.onclick=go(()=>{ DL_UP=""; DL_SAID=""; render(); try{ window.scrollTo({top:0}) }catch(x){} }));
  document.querySelectorAll("[data-dlpick]").forEach(b=>b.onclick=()=>{ if(!dlPick())return; save(); render(); try{ window.scrollTo({top:0}) }catch(x){} });
  document.querySelectorAll(".dlg [data-player]").forEach(x=>x.onclick=e=>{ e.stopPropagation(); const k=x.dataset.player.split("|"); openPlayer(k[0],k.slice(1).join("|")) }) }

/* ---- on the week's page: ringing, on hold, over; and the day after, how it ended. Reads only ---- */
function dlCard(){ try{ return dlCardIn() }catch(e){ DL_MEMO.err=String(e&&e.message||e); return "" } }
function dlCardIn(){ if(!dlDay())return ""; const X=dlRead(); if(!X&&!(dlOpen()&&(dlToday()||{}).n))return "";
  const c=X&&!X.done&&X.cur, t=!X?"The phone is ringing.":X.done?"The calls are over.":c?`${esc(c.t)} ${/s$/.test(c.t)||LEAGUE.trade.window?"are":"is"} on the line, waiting.`:"The phone is ringing.";
  const s=!X?`Other ${clubWord()}s want to talk before the market shuts. Leave it, and nothing changes.`:X.done?`${X.why==="max"?"":"Your Trades tab is open until you play. "}What the rest of the league did comes in after that.`:"He will hold until you play.";
  return `<div class="card dlcard"><div class="olab">Deadline day</div><div class="dlring">${t}</div><div class="psub">${s}</div><button class="promo" data-dlpick="1">${!X?"Pick up the phone":X.done?"See your calls":"Back to the phone"}</button></div>` }
function dlAfter(){ try{ return dlAfterIn() }catch(e){ return "" } }
function dlAfterIn(){ const X=typeof S!=="undefined"&&S&&S.dl; if(!X||!SEA||X.y!==SEA.year||X.tm!==S.myTeam||SEA.phase!=="week")return ""; const k=SEA.step-X.st; if(k<1||k>(LEAGUE.daily?7:3))return "";
  const same=LEAGUE.trade.sameDiv, L=(SEA.cpuTr||[]).filter(x=>x.cpu&&x.step===X.st&&(!same||CONF[x.my]===CONF[S.myTeam])), ln=(t,N)=>N.map(n=>plSafe(t,n)).join(", ");
  return `<div class="grouphead">How deadline day ended</div><div class="card" style="padding:6px 12px">${dlLogHTML(X)}<div class="bkick" style="margin-top:8px">The rest of the ${same?"division":"league"}</div>${L.length?L.map(x=>`<div class="planrow">${esc(x.my)} got ${ln(x.my,[].concat(x.qn,x.qn2||[])).replace(/, ([^,]*)$/,x.qn2?" and $1":", $1")} from ${esc(x.t)} for ${ln(x.t,[].concat(x.gn,x.gn2||[])).replace(/, ([^,]*)$/,x.gn2?" and $1":", $1")}${x.nba&&x.pk.length?` and ${x.pk.map(q=>esc(ntPickName(q))).join(", ")}`:""}.</div>`).join(""):`<div class="planrow">Nobody else made a deal.</div>`}</div>` }
