/* ============ engine 60.9997 (1 January 2027): who steps in? ============
   Ian said yes to "injuries and call-ups: you'd have to decide who steps in and the whole roster would matter", and added: "You can also have injuries come into effect after the game sometimes too like even if they
   aren't out in the game they are out following the game".
   Three things, all behind cuV():
   1. MORE INJURIES, mostly short, to anybody who plays. Measured on the build before (docs: realism check, 31 December 2026) a hockey club lost 26 man-games a season to injury; the NHL's lose about 206. Ours now aim at
      somewhere between a quarter and a half of the real number (CU_R), because every one of them is an interruption. A length is in the club's own games, so "out 2 games" is two games he would have played.
   2. Nearly half of them SHOW AFTER THE GAME: he played on with a knock, it tightened up overnight, a scan found it, or it happened in practice. He is in the game on screen to the end, and out the day after.
   3. When a man you start is out for a while, YOU CHOOSE: the next man in, somebody experienced brought in until he is back, or a young man from below. The young man is usually worse today; he gets better for playing, he is
      yours, and he is there the next time. Nobody says which is best. Leave it, and the next man steps in, which is what every computer club does, so simming costs nothing.
   The hurt man keeps his place in the list and his season's numbers; the man who comes up takes the place of the last fit man at the spot, who sits out meanwhile (sea.cu[].z). A move is kept among the promotions (S.promos), so
   a reload plays it at the same point. */
const CU_V=60.9997;
function cuV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=CU_V }
/* p: the chance in each of n goes, for a club that played. mix: [share, from, to] in the club's games (99: the season). out: how long a man has to be out before you are asked. d: how much likelier a man is to be hurt by his
   place at the spot; "s" a man who starts */
const CU_R={
  nhl:{n:1,p:0.17, mix:[[.42,1,2],[.28,3,6],[.18,7,15],[.09,16,35],[.03,40,99]], d:[.42,.28,.2,.1], out:5},
  nba:{n:1,p:0.20, mix:[[.42,1,2],[.28,3,6],[.18,7,15],[.09,16,35],[.03,40,99]], d:[.6,.28,.12], out:5},
  mlb:{n:1,p:0.135,mix:[[.35,1,3],[.3,8,14],[.2,15,30],[.1,31,60],[.05,61,120]], d:[.75,.25], out:10},
  epl:{n:1,p:0.33, mix:[[.4,1,1],[.3,2,3],[.2,4,8],[.07,9,16],[.03,20,40]], d:["s",.35,.2], out:3},
  nfl:{n:2,p:0.46, mix:[[.4,1,1],[.25,2,3],[.2,4,6],[.08,7,9],[.07,12,99]], d:["s",.3,.15,.08], out:2},
  cfb:{n:2,p:0.44, mix:[[.4,1,1],[.28,2,3],[.2,4,6],[.12,8,99]], d:["s",.3,.15,.08], out:2},
  ncaab:{n:1,p:0.18,mix:[[.5,1,2],[.3,3,6],[.13,7,12],[.07,15,31]], d:[.6,.28,.12], out:3} };
const cuR=()=>CU_R[LEAGUE.id]||CU_R.nhl;
/* how many men start at a spot, and the places that make it up */
function cuN(s){ return typeof SC30_NREF!=="undefined"&&LEAGUE.id==="epl"?SC30_NREF[s]:typeof FB_STARTN!=="undefined"?(FB_STARTN[s]||1):1 }
function cuSpot(R,i){ const P=POS.length, o=[]; for(let j=i%P;j<R.length;j+=P)o.push(j); return o }
const cuArm=i=>typeof BS_SP!=="undefined"&&i%POS.length>=BS_SP[0]&&i%POS.length<=BS_SP[2];   /* baseball's rotation is five places over three spots, and its long man is the sixth */
/* ---- what an absence costs: the club with and without him, the others who are out already counted ---- */
function cuUnit(R,s,H){ if(typeof hkUnitR==="function")return hkUnitR(R,s,H); if(typeof bbUnitR==="function"&&R.length>=3*POS.length)return bbUnitR(R,s,H); if(typeof scUnitR==="function")return scUnitR(R,s,H);
  const P=POS[s], a=R[s], b=R[BK(s)]||a; if(cuArm(s)){ const L=BK(BS_SP[2]), l=R[L]||b, sub=H.has(L)?l.r-6:l.r; return (1-P.bench)*(H.has(s)?sub:a.r)+P.bench*(H.has(BK(s))?(BK(s)===L?l.r-6:sub):b.r) }
  const f=[H.has(s)?null:a,H.has(BK(s))?null:b].filter(Boolean), x=f.length?f[0].r:Math.min(a.r,b.r)-6, y=f.length>1?f[1].r:x-6; return (1-(P.bench||0))*x+(P.bench||0)*y }
function cuCost(R,idx,H){ const s=idx%POS.length, k=Math.floor(idx/POS.length); if(typeof injuryCost32==="function")return injuryCost32(R,idx,[...H].map(i=>({idx:i,w:1})));
  const H2=new Set(H); H2.add(idx); const d=cuUnit(R,s,H)-cuUnit(R,s,H2), w=typeof posW==="function"?posW(POS[s]):POS[s].w; return -w*(k<cuN(s)?Math.max(1,d):Math.max(0,d))*R_SLOPE }
/* every absence at a club, counted again (a man has moved up, come in or come back) */
function cuRe(T,t){ const L=T.inj[t], R=T.roster&&T.roster[t]; if(!L||!L.length||!R)return; const H=new Set(), cap=injTune25().cap; L.forEach(e=>{ if(e.idx==null||!R[e.idx])return; if(!(e.w>0)){ e.m=0; return } e.m=Math.max(-cap,cuCost(R,e.idx,H)*(e.x||1)); H.add(e.idx) }) }
/* ---- who gets hurt ---- */
let CU_PL=null;
/* did the club play in the step before w (a cup week is two goes)? */
function cuHalf(w){ return !!(LEAGUE.splitCup&&SEA.half&&SEA.cupWeek(w-1)) }
function cuPlayed(T,t,w){ if(typeof SEA==="undefined"||!SEA||SEA.talent!==T)return true; const c=LEAGUE.splitCup&&SEA.cupWeek(w-1), h=c?!!SEA.half:null; if(!CU_PL||CU_PL.T!==T||CU_PL.w!==w||CU_PL.h!==h){ const s=new Set(); SEA.sched.forEach(g=>{ if(g.week===w-1&&(h===null||!!g.cup===h)){ s.add(g.home); s.add(g.away) } }); CU_PL={T,w,h,s} } return CU_PL.s.has(t) }
/* g of his club's games from step w on, in steps of the calendar (a cup week counts a man's time down twice) */
function cuSteps(T,t,w,g){ if(typeof SEA==="undefined"||!SEA||SEA.talent!==T)return g; const W=LEAGUE.weeks, D=new Set(), cw=new Set(); let all=0; SEA.sched.forEach(x=>{ if(x.home===t||x.away===t){ if(!x.cup)all++; if(x.week>=w)D.add(x.week) } if(x.cup&&LEAGUE.splitCup&&x.week>=w-1)cw.add(x.week) });
  const L=[...D].sort((a,b)=>a-b), x=L.length>=g?L[g-1]:W-1; let n=0; for(let s=w;s<=x;s++)n+=cw.has(s)?2:1; if(cw.has(w-1)&&!SEA.half)n++; return Math.max(1,n+(L.length<g?Math.round((g-L.length)*(LEAGUE.daily?2:1)):0)) }
const CU_AF=[["knock",0.4],["tight",0.25],["scan",0.15],["train",0.2]];
/* the injuries a club takes from the step before w. H: who is out already. The dice are the club's own for the week and always the same number are thrown, so a full match on screen can ask before it is over */
function cuDraw(T,t,w,rest,own,H){ const R=T.roster&&T.roster[t], out=[]; if(!R||!cuPlayed(T,t,w))return out; const C=cuR(), cup=typeof SEA!=="undefined"&&SEA&&SEA.talent===T&&cuHalf(w), q=new RNG(strHash("cu|"+t+"|"+(typeof SEA!=="undefined"&&SEA&&SEA.talent===T?SEA.year:T._y||0)+"|"+w+(cup?"c":"")+injSeed())>>>0), P=POS.length, h=new Set(H);
  const pr=C.p*rest*(typeof deployHazard==="function"?deployHazard(t):1)*(!own&&LEAGUE.id==="epl"&&typeof sportInjMul==="function"&&typeof SEA!=="undefined"&&SEA&&SEA.talent===T?sportInjMul(t,w):1);
  for(let n=0;n<C.n;n++){ const hit=q.r()<pr, s=pickInjuredPos(q), dk=q.r(), mx=q.r(), ln=q.r(), x=0.9+0.35*q.r(), aft=q.r(), why=q.r(), hh=Math.floor(q.r()*1e6); if(!hit)continue;
    const S=cuSpot(R,s), ns=cuN(s), W=S.map((j,k)=>{ if(!R[j])return 0; const d=C.d[0]==="s"?(k<ns?1:C.d[1+k-ns]||0.05):C.d[k]||0.05; return cuArm(j)?0.5:d*(k&&/^G/.test(POS[s].p)?0.3:1) }); let a=dk*W.reduce((u,v)=>u+v,0), k=0; while(k<S.length-1&&(a-=W[k])>=0)k++; const idx=S[k], p=R[idx]; if(!p||h.has(idx))continue;
    /* somebody has to be left to play: never the last man at a spot, nor a starter's whole cover */
    const fit=S.filter(j=>R[j]&&!h.has(j)).length-1, arms=cuArm(idx)?[...h].filter(cuArm).length:0; if(fit<Math.max(1,ns)||arms>=2)continue;
    let g=1, c=0; for(const m of C.mix){ if(mx<c+m[0]||m===C.mix[C.mix.length-1]){ g=m[1]+Math.floor(ln*(m[2]-m[1]+1)); break } c+=m[0] }
    /* how it came to light. A man deep on the bench is hurt in practice as often as not */
    let how="in"; if(aft<(k>=ns+1?0.7:0.45)||cup){ let z=why*(k>=ns+1?1:1), b=0; for(const [n1,v] of CU_AF){ b+=v; if(z<b){ how=n1; break } } if(how==="in")how="train"; if((cup||k>=ns+1)&&how==="knock")how="train"; if(how==="scan"&&g<3)how="tight" }
    h.add(idx); out.push({idx,g,x,how,hh,b:typeof ijPart==="function"?ijPart(p,hh):"knee"}) }
  return out }
/* in Talent.advance, in the place of the old draw */
function cuAdvance(T,t,w,rest){ const L=T.inj[t], R=T.roster[t]; cuDraw(T,t,w,rest,false,L.map(e=>e.idx)).forEach(z=>{ const p=R[z.idx], wk=cuSteps(T,t,w,z.g), H=new Set(L.map(e=>e.idx)), m=Math.max(-injTune25().cap,cuCost(R,z.idx,H)*z.x);
    L.push({m,x:z.x,w:wk,k:p.p,idx:z.idx,who:p.n,rating:p.r,how:z.how,b:z.b,at:w,g:z.g}); T.log[t].push({wk:w,kind:"injury",what:p.p,who:p.n,mag:Math.round(m),weeks:wk,how:z.how,b:z.b,idx:z.idx,g:z.g}) }); cuRe(T,t) }
/* ---- what is said of it ---- */
function cuPart(b){ return ((typeof IJ_W!=="undefined"&&IJ_W[b])||"Knee").toLowerCase() }
const CU_PRAC=()=>({basketball:"in practice",hockey:"in practice",football:"in practice",soccer:"in training",baseball:"warming up"})[SPORT.id]||"in practice";
function cuWhy(e){ if(!e||!e.how)return ""; const b=cuPart(e.b); return e.how==="in"?`Hurt his ${b} in the game`.replace(/his (upper|lower) body/,"his $1 body"):e.how==="knock"?`Took a knock to the ${b} and finished the game. It was worse the next day`:e.how==="tight"?`Felt his ${b} after the final ${SPORT.id==="baseball"?"out":SPORT.id==="basketball"?"buzzer":"whistle"}`:e.how==="scan"?`Played the whole game. A scan on his ${b} the next day found a problem`:`Hurt his ${b} ${CU_PRAC()}` }
/* a man whose absence matters: he starts (the top two lines in hockey) and he is out long enough to be asked about */
function cuTop(i){ const k=Math.floor(i/POS.length), s=i%POS.length; return LEAGUE.id==="nhl"?k<(POS[s].p==="G"?1:2):cuArm(i)?i!==BK(BS_SP[2]):k<cuN(s) }
function cuLong(e,t){ const g=typeof outGamesIn==="function"?outGamesIn(e.w,t):null; return (g==null?e.w:g)>=cuR().out }
function cuBig(e,t){ return cuTop(e.idx)&&cuLong(e,t) }
/* ---- the men who could come up ---- */
const CU_T={ nhl:{kid:"from the minors",vet:"from the minors",farm:"In the minors",up:"Call up",dn:"Send him down",home:"back to the minors"}, mlb:{kid:"from Triple-A",vet:"from Triple-A",farm:"In the minor leagues",up:"Call up",dn:"Send him down",home:"back to Triple-A"},
  nba:{kid:"from your development team",vet:"a free agent on a short deal",farm:"On your development team",up:"Bring in",dn:"Send him back",home:"back to the development team"}, nfl:{kid:"from the practice squad",vet:"a free agent off the street",farm:"On the practice squad",up:"Bring in",dn:"Send him back",home:"back to the practice squad"},
  cfb:{kid:"a freshman off the scout team",vet:"a senior off the scout team",farm:"On the scout team",up:"Bring up",dn:"Back to the scout team",home:"back to the scout team"}, ncaab:{kid:"a freshman from the end of the bench",vet:"a senior walk-on",farm:"Walk-ons",up:"Bring up",dn:"Back to the walk-ons",home:"back to the walk-ons"},
  epl:{kid:"from the academy",vet:"out of contract, until he is fit again",farm:"In the academy",up:"Bring in",dn:"Send him back",home:"back to the academy"} };
const cuT=()=>CU_T[LEAGUE.id]||CU_T.nhl, cuCol=()=>!!(LEAGUE.classes&&LEAGUE.classes.length), cuGrp=i=>String(POS[i%POS.length].p).replace(/\d+$/,"");
function cuTaken(){ const s=new Set(); Object.keys(SEA.roster).forEach(t=>(SEA.roster[t]||[]).forEach(p=>p&&s.add(p.n))); if(SEA.pen)Object.values(SEA.pen).forEach(L=>(L||[]).forEach(p=>p&&s.add(p.n))); if(typeof U!=="undefined"&&U&&U.farm)Object.values(U.farm).forEach(L=>L.forEach(p=>s.add(p.n))); (SEA.cu||[]).forEach(c=>c.z&&s.add(c.z.n)); if(SEA.fm)Object.values(SEA.fm).forEach(L=>L.forEach(p=>s.add(p.n))); (SEA.wv||[]).forEach(e=>s.add(e.n)); (SEA.lo||[]).forEach(l=>l.z&&s.add(l.z.n)); return s }
/* made with the game's own way of making a man; then his level is set beside the men he would play with. nx: the next man in; ref: the hurt man */
function cuMake(t,i,kind,nx,ref,key){ const q=new RNG(strHash(["cuman",t,SEA.year,i%POS.length,kind,key].join("|")+injSeed())>>>0), col=cuCol(), kid=kind==="kid", used=cuTaken(); let p=null;
  for(let n=0;n<12;n++){ p=typeof makePlayer==="function"?makePlayer(q,nx.r,kid?0:3,i%POS.length):nflPlayer(q,nx.r,kid?19+q.int(4)+(LEAGUE.id==="nfl"?2:0):30+q.int(5),i%POS.length); if(!used.has(p.n))break }
  const lo=LEAGUE.id==="epl"?20:30, u=q.r(), v=q.r(); if(kid){ p.r=Math.round(nx.r-2-7*u); p.pot=Math.round(Math.max(p.r+6,Math.min(ref.r,nx.r+10)+10*v-3)) } else { p.r=Math.round(Math.min(ref.r-2,nx.r-2+5*u)); p.pot=p.r+(col?Math.floor(v*2):0) }
  p.r=Math.max(lo,Math.min(95,p.r)); p.pot=Math.max(p.r,Math.min(97,p.pot)); delete p.at; delete p.ar; if(p.k)p.k=cuPay(p); return p }
function cuPay(p){ const a=p.age||22, m=typeof nbaMin==="function"?nbaMin(a):typeof NFL_MIN==="number"?NFL_MIN:{nhl:0.85,mlb:0.78,nfl:0.885,epl:0.25,nba:1.3}[LEAGUE.id]||0.8; return {sal:m,yrs:2,v:2} }
/* the spot as it stands: the hurt man's place, who comes in for him now, and who would sit out */
function cuSee(t,who){ const R=SEA.roster[t], i=R?R.findIndex(p=>p&&p.n===who):-1; if(i<0)return null; const H=new Set(SEA.talent.active(t).map(e=>e.idx)); if(cuArm(i)){ const L=BK(BS_SP[2]); return R[L]&&!H.has(L)&&!R[L].cu?{i,z:L,nx:L}:null }
  const S=cuSpot(R,i), n=cuN(i%POS.length), at=S.indexOf(i), fit=S.filter(j=>R[j]&&!H.has(j)), nx=LEAGUE.id==="nhl"?fit.find(j=>S.indexOf(j)>at):fit[n-1], z=fit.filter(j=>!R[j].cu&&!R[j].ln&&!R[j].sy).pop(); return nx==null||z==null||R[nx].cu?null:{i,z,nx} }
function cuOpts(t,e){ const V=cuSee(t,e.who); if(!V)return null; const R=SEA.roster[t], nx=R[V.nx], ref=R[V.i], key=e.who+"|"+(e.at||0), up=new Set(R.filter(Boolean).map(p=>p.n)), below=mvOn()&&SEA.fm?SEA.fm[t]||[]:null, farm=(below||(typeof U!=="undefined"&&U&&U.farm&&U.farm[t])||[]).filter(p=>!below||mvAge(p)<=25).filter(p=>cuGrp(p.i)===cuGrp(V.i)&&!up.has(p.n)).sort((a,b)=>(b.r*2+b.pot)-(a.r*2+a.pot))[0];
  const kid=farm?Object.assign(JSON.parse(JSON.stringify(farm)),{i:V.i%POS.length,p:POS[V.i%POS.length].p,own:1}):cuMake(t,V.i,"kid",nx,ref,key); const old=below&&below.filter(p=>mvAge(p)>25&&cuGrp(p.i)===cuGrp(V.i)&&!up.has(p.n)).sort((a,b)=>b.r-a.r)[0];   /* 60.99996: the older hand is one of the men below */
  return {V,nx,z:R[V.z],ref,kid,vet:old?Object.assign(JSON.parse(JSON.stringify(old)),{i:V.i%POS.length,p:POS[V.i%POS.length].p,own:1}):cuMake(t,V.i,"vet",nx,ref,key)} }
/* ---- up and down ---- */
function cuUp(sea,tm,x){ const R=sea.roster&&sea.roster[tm]; if(!R)return; const keep=SEA; let V; try{ SEA=sea; V=cuSee(tm,x.w) }finally{ SEA=keep } if(!V)return; const T=sea.talent, p=Object.assign(JSON.parse(JSON.stringify(x.p)),{cu:1}), e0=rosterElo(R), z=R[V.z], nx=R[V.nx]; if(p.mo==null)p.mo=68; if(R.some(q=>q&&q.n===p.n))return;
  if(nx&&nx!==z&&nx.mo!=null)nx.mo=Math.max(3,nx.mo-5); else if(z&&z.mo!=null)z.mo=Math.max(3,z.mo-7);   /* the man who was next in line saw it */
  if(cuArm(V.i))R[V.z]=p; else { const S=cuSpot(R,V.i), L=S.map(j=>R[j]); L.splice(L.indexOf(z),1); L.splice(L.indexOf(R[V.i])+1,0,p); cuMove(T,tm,R,S,L) }
  T.base[tm]+=rosterElo(R)-e0; (sea.cu=sea.cu||[]).push({t:tm,w:x.w,n:p.n,z,at:sea.step,kid:x.k==="kid"?1:0,r0:p.r}); cuRe(T,tm) }
/* men put in new places at a spot, each with his injury */
function cuMove(T,tm,R,S,L){ const by=new Map(); (T.inj[tm]||[]).forEach(e=>{ if(S.indexOf(e.idx)>=0&&R[e.idx])by.set(R[e.idx],e) }); S.forEach((j,k)=>{ R[j]=L[k] }); by.forEach((e,p)=>{ const k=L.indexOf(p); if(k>=0)e.idx=S[k] }) }
/* he goes back, and the man who sat out has his place again. What he learned goes with him */
function cuDown(sea,c){ const R=sea.roster[c.t], i=R.findIndex(p=>p&&p.n===c.n), T=sea.talent, L0=sea.cu; sea.cu=L0.filter(x=>x!==c); if(i<0)return; const e0=rosterElo(R), p=R[i]; (sea.cuGone=sea.cuGone||[]).push({t:c.t,p,kid:c.kid}); if(mvOn())mvFarmIn(sea,c.t,p); T.inj[c.t]=(T.inj[c.t]||[]).filter(e=>e.idx!==i);
  if(cuArm(i))R[i]=c.z; else { const S=cuSpot(R,i), L=S.map(j=>R[j]); L.splice(L.indexOf(p),1); L.push(c.z); cuMove(T,c.t,R,S,L) } T.base[c.t]+=rosterElo(R)-e0; cuRe(T,c.t) }
const cuFit=(sea,c)=>!(sea.talent.inj[c.t]||[]).some(e=>e.who===c.w&&e.w>0);
/* after a step: the hurt man is fit, you have had the chance to keep the other one, and have not: he goes back */
function cuStep(sea){ if(!cuV()||!sea.cu||!sea.cu.length)return; sea.cu.slice().forEach(c=>{ if(c.keep)return; if(!cuFit(sea,c)){ delete c.fit; return } if(c.fit==null){ c.fit=sea.step; return } const g=sea.sched&&sea.phase==="week"?sea.sched.some(x=>x.week>=c.fit&&x.week<sea.step&&(x.home===c.t||x.away===c.t)):true; if(g)cuDown(sea,c) }) }
/* a move kept among the promotions: cu up, ck kept, cd back down */
function cuReplay(sea,x,tm){ if(x.cu)return cuUp(sea,tm,x.cu); const c=(sea.cu||[]).find(y=>y.t===tm&&y.n===(x.ck||x.cd)); if(!c)return; if(x.ck){ c.keep=1; if(mvOn()&&sea.fm){ const p=(sea.roster[tm]||[]).find(q=>q&&q.n===c.n); sea.fm[tm]=(sea.fm[tm]||[]).filter(q=>q.n!==c.n); if(p)delete p.cu; mvSend(sea,tm,c.z) } } else cuDown(sea,c) }
function cuDo(x){ S.promos=S.promos||{}; const k=stepKey(); (S.promos[k]=S.promos[k]||[]).push(x); swapDepth(SEA,x); save(); render() }
/* ---- the end of the season ---- */
function cuGrow(p,g,all){ const u=Math.min(1,g/Math.max(4,all*0.35)), d=Math.max(0,(p.pot||p.r)-p.r); return Math.round(d*0.45*u) }
/* into next season's rosters: a man you kept has the place of the one who made way; the young ones who went back down are on your books below */
function cuCarry(u){ if(!SEA||!cuV()||u._cuc===SEA.year)return; Object.defineProperty(u,"_cuc",{value:SEA.year,writable:true,configurable:true,enumerable:false}); const all=LEAGUE.daily?82:LEAGUE.weeks; const clean=p=>{ const q=JSON.parse(JSON.stringify(p)), g=q.st2&&q.st2.g||0; q.r=Math.min(97,q.r+cuGrow(q,g,all)); ["st2","cu","own","mo","last","log","at","ar","bench","tr","gl"].forEach(k=>delete q[k]); return q };
  (SEA.cu||[]).forEach(c=>{ const p=(SEA.roster[c.t]||[]).find(x=>x&&x.n===c.n), R=u.roster[c.t]; if(!p||!R)return; const i=R.findIndex(x=>x&&x.n===c.z.n); if(c.keep&&i>=0){ const q=clean(p), n=q.r; q.r=p.r; q.i=R[i].i; q.p=R[i].p; q.joined=SEA.year; q.yrsHere=0; if(R[i].k){ q.k=Object.assign({},cuPay(q),{yrs:Math.max(2,1)}) } q.r=Math.max(q.r,n); R[i]=q; const H=u.farm&&u.farm[c.t]; if(H)u.farm[c.t]=H.filter(x=>x.n!==q.n) } else if(c.kid)cuFarmAdd(u,c.t,clean(p)) });
  (SEA.cuGone||[]).forEach(c=>{ if(c.kid)cuFarmAdd(u,c.t,clean(c.p)) }) }
function cuFarmAdd(u,t,p){ u.farm=u.farm||{}; const L=(u.farm[t]||[]).filter(x=>x.n!==p.n); p.i=p.i%POS.length; L.push(p); u.farm[t]=L }
/* before the season's numbers go into the books: everybody in the list who was in it when it began */
function cuHome(sea){ (sea.cu||[]).slice().forEach(c=>{ if(!c.keep)cuDown(sea,c) }) }
/* the summer below: a year older and a little better; the draft's men who start down there; gone when they are too old for it, or somebody else's */
function cuSummer(u,off,teams){ if(ENGINE_NOW<CU_V)return; const col=cuCol(), on=new Set(); NAMES.forEach(t=>(u.roster[t]||[]).forEach(p=>p&&on.add(p.n))); u.farm=u.farm||{}; Object.keys(u.farm).forEach(t=>{ if(teams.indexOf(t)<0)delete u.farm[t] });
  teams.forEach(t=>{ let L=(u.farm[t]||[]).filter(p=>p&&!on.has(p.n)); L.forEach(p=>{ const h=strHash("farm|"+p.n+"|"+u.year)%100/100; p.c=(p.c||0)+1; if(!col)p.age=p.c=(p.age||p.c-1)+1; p.r=Math.min(p.pot,p.r+Math.round(Math.max(0,p.pot-p.r)*(0.12+0.2*h))); if(ENGINE_NOW>=MV_V&&mvLg()&&p.k&&p.k.yrs>1)p.k.yrs-- });
    L=L.filter(p=>col?p.c<=3:(p.age||20)<=(LEAGUE.id==="epl"?22:25)); ((off&&off.draft&&off.draft.picks)||[]).forEach(d=>{ if(d.team!==t||d.made!==false||on.has(d.n)||L.some(p=>p.n===d.n))return; const i=POS.findIndex(P=>P.p===d.p||P.p.replace(/\d+$/,"")===String(d.p).replace(/\d+$/,"")); if(i<0)return; const a=d.age||(LEAGUE.id==="nfl"?22:LEAGUE.id==="epl"?18:20); L.push({n:d.n,p:POS[i].p,i,c:a,age:a,r:Math.round(d.r),pot:Math.round(Math.max(d.r,d.pot||d.r)),hz:0,prod:0,st:0,k:cuPay({age:a})}) });
    L.sort((a,b)=>(b.r+b.pot)-(a.r+a.pot)); u.farm[t]=L.slice(0,ENGINE_NOW>=MV_V&&mvLg()?14:10) }) }
/* ---- on the screen ---- */
let CU_OPEN=null;
const cuKey=e=>SEA.year+"|"+e.who+"|"+(e.at||0);
function cuAsk(my){ if(!cuV()||!SEA||SEA.phase!=="week"||SEA.half&&false||!SEA.talent)return []; return SEA.talent.active(my).filter(e=>!e.susp&&!e.ph&&e.at!=null&&cuBig(e,my)&&!(SEA.cu||[]).some(c=>c.t===my&&c.w===e.who)) }
function cuSince(my,at){ return SEA.sched.some(x=>x.week>=at&&x.week<SEA.step&&(x.home===my||x.away===my)) }
function cuMan(p,x){ const col=cuCol(); return `<b>${esc(p.n)}</b><i>${p.r}</i><em>${col&&x?"":col?esc({FR:"freshman",SO:"sophomore",JR:"junior",SR:"senior"}[String(classTag(p.c)).toUpperCase()]||classTag(p.c)):p.age?`age ${p.age}`:""}${x?(col?"":", ")+x:""}</em>` }
function cuCardHTML(my,e){ const O=cuOpts(my,e); if(!O)return ""; const u=outUnit(e.w,my), T=cuT(), line=LEAGUE.id==="nhl"&&POS[O.V.i%POS.length].p!=="G"; const room=p=>p.pot-p.r>=12?"a high ceiling":p.pot-p.r>=7?"room to grow":"close to his ceiling";
  const row=(k,h,d)=>`<button class="cuopt" data-cu="${k}|${esc(e.who)}"><span class="cuh">${h}</span><span class="cud">${d}</span></button>`;
  return `<div class="attn cucard"><div class="attnmain"><div class="fname">${esc(e.who)} (${esc(POS[O.V.i%POS.length].p)}) is out ${injSeason(e.w)?"for the season":u.n+" "+u.w}. Who steps in?</div>
    <div class="cdesc">${esc(cuWhy(e))}.</div>
    ${row("next",cuMan(O.nx),line?"The next man moves up, and everybody behind him does too.":cuArm(O.V.i)?"The long man out of the bullpen takes his turn.":"The next man in. He has been waiting for this.")}
    ${row("vet",cuMan(O.vet,esc(T.vet)),injSeason(e.w)?"He has done it before, and he is here for the rest of the season.":`He has done it before, and he goes when ${esc(String(e.who).split(" ").slice(-1)[0])} is back.`)}
    ${row("kid",cuMan(O.kid,O.kid.own&&LEAGUE.id!=="epl"?"one of yours, "+esc(T.farm).toLowerCase():esc(T.kid)),`${room(O.kid).replace(/^./,c=>c.toUpperCase())}. He gets better for playing, and he stays yours.`)}
    <div class="fnote">Bring somebody in and ${esc(O.z.n)} ${injSeason(e.w)?"makes way for him":"sits out until he goes"}${O.nx!==O.z?`, and ${esc(O.nx.n)} won't like being passed over`:""}. Play on and the next man steps in.</div></div></div>` }
/* the cards under "Needs a decision": a new absence until the club has played without him, and a man who is fit again */
function cuCards(my){ if(!cuV()||SEA.phase!=="week")return []; const no=S.cuNo||{}, out=[]; cuAsk(my).forEach(e=>{ if(no[cuKey(e)]||cuSince(my,e.at))return; const h=cuCardHTML(my,e); if(h)out.push(h) });
  (SEA.cu||[]).forEach(c=>{ if(c.t!==my||c.keep||c.fit==null)return; const p=SEA.roster[my].find(x=>x&&x.n===c.n); if(!p)return; const g=p.st2&&p.st2.g||0; out.push(`<div class="attn"><div class="attnmain"><div class="fname">${esc(c.w)} is fit again</div><div class="cdesc">${esc(c.n)} came in for him${g?` and has played ${g} ${g===1?"game":"games"}`:""}. Keep him and ${esc(c.z.n)} ${mvOn()?(mvGoes(SEA,c.z).free?"goes down instead":"has to clear waivers"):"leaves the squad for good"}.</div></div>
      <div class="attnbtns"><button class="attnbtn" data-cu="down|${esc(c.n)}">${esc(cuT().dn)}</button><button class="attnbtn" data-cu="keep|${esc(c.n)}">Keep him</button></div></div>`) }); return out }
/* beside a hurt man on the roster page: change your mind later */
function cuRowBtn(my,i){ const e=cuAsk(my).find(x=>x.idx===i); if(!e)return ""; return CU_OPEN===e.who?`${cuCardHTML(my,e)}<button class="skip small" data-cu="shut|">Never mind</button>`:cuSee(my,e.who)?`<button class="promo" data-cu="open|${esc(e.who)}">Who steps in?</button>`:"" }
function cuTag(p){ return p&&p.cu?` <span class="startag">CALLED UP</span>`:p&&p.ln?mvTag(p):"" }
function cuFarmHTML(my){ if(!cuV())return ""; if(mvOn()&&SEA.fm)return mvFarmHTML(my); const L=((typeof U!=="undefined"&&U&&U.farm&&U.farm[my])||[]).filter(p=>!SEA.roster[my].some(x=>x&&x.n===p.n)), A=(SEA.cu||[]).filter(c=>c.t===my); let h="";
  if(A.length)h+=`<div class="grouphead">In for somebody</div>`+A.map(c=>`<div class="frow"><div class="fmain"><div class="fname">${plSafe(my,c.n)} for ${plSafe(my,c.w)}</div><div class="fnote">${c.keep?`Here to stay. ${esc(c.z.n)} has left the squad.`:`${esc(c.z.n)} (${c.z.r}) sits out until he goes back.`}</div></div></div>`).join("");
  if(L.length)h+=`<div class="grouphead">${esc(cuT().farm)}</div><div class="note">Yours, and not ready yet. When somebody at his spot is out for a while, he is one of the men you can turn to.</div>`+L.map(p=>`<div class="frow"><div class="fmain"><div class="fname">${esc(p.n)}</div><div class="fnote">${esc(String(p.p).replace(/\d+$/,""))} &middot; ${cuCol()?esc(classTag(p.c)):"age "+p.age} &middot; ${p.pot>p.r?"ceiling "+p.pot:"at ceiling"}</div></div><span class="prate sm">${p.r}</span></div>`).join("");
  return h }
function cuTap(v){ const k=v.split("|")[0], n=v.slice(k.length+1), my=S.myTeam; if(k==="open"||k==="shut"){ CU_OPEN=k==="open"?n:null; render(); return } if(k==="down"){ cuDo({cd:n}); return } if(k==="keep"){ cuDo({ck:n}); return }
  const e=cuAsk(my).find(x=>x.who===n); if(!e)return; CU_OPEN=null; if(k==="next"){ S.cuNo=S.cuNo||{}; Object.keys(S.cuNo).forEach(q=>{ if(q.indexOf(SEA.year+"|"))delete S.cuNo[q] }); S.cuNo[cuKey(e)]=1; save(); render(); return } const O=cuOpts(my,e); if(O)cuDo({cu:{w:n,k,p:k==="vet"?O.vet:O.kid}}) }
function cuBind(){ document.querySelectorAll("[data-cu]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); cuTap(b.dataset.cu) }) }
