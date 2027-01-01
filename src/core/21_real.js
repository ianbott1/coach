/* round 123 (Ian, Nov 30 and Dec 1: "invented names with ratings and career stats modelled on real players", "95%
   accuracy on player stats and do it fast"): a new career's league is the real one, under invented names.

   A league that carries REAL_DATA (generated from public data by tools/real/<league>.py: each club's real men at the
   game's spots, deepest last, with each man's rank at his spot across the league, his age and his real seasons) has its
   new careers built in two steps. The league is generated as always (same dice); then at each spot the generated
   ratings, pooled across the league and sorted, are handed to the real men in the order of their ranks (the best real
   man the best rating; a spot with fewer real men than places leaves its lowest to the generated men who fill it). The league's spread is the calibrated one; who is good is who
   is good. Each real man keeps one invented name (seeded by his id, the same in every career), his age, a ceiling by age
   and his real seasons as his history. A spot a club has no real man for keeps the generated one.

   On REAL_V and after (a new career), with REAL_DATA present; older careers and other leagues are untouched. */
const REAL_V=36;
function realOn(u){ return typeof REAL_DATA!=="undefined"&&!!REAL_DATA&&!!u&&u.engV>=Math.max(REAL_V,REAL_DATA.eng||REAL_V) }   // a league's own first engine (REAL_DATA.eng): one added later never changes a career made before it
/* his invented name: from his birth country's names where the league has names by origin and the data knows the
   country (e[5]), otherwise the league's own lists; seeded by his id, so the same in every career */
/* round 126: never a real man's name. REAL_DATA.avoid holds the league's real players' names (every man in the data,
   past and present, and a short list of the sport's greats), hashed (strHash after realFold); an invented name that is
   one of them is drawn again */
const realFold=n=>String(n||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().split(/\s+/).filter(Boolean).join(" ");
let REAL_AV=null;
function realTaken(n){ if(typeof REAL_DATA==="undefined"||!REAL_DATA||!REAL_DATA.avoid)return false;
  if(!REAL_AV)REAL_AV=new Set(REAL_DATA.avoid.split(",")); return REAL_AV.has(strHash(realFold(n)).toString(36)) }
function realManName(rg,e){ for(let k=0;k<30;k++){ const n=realManName1(rg,e); if(!realTaken(n)&&!(typeof natReal==="function"&&natReal(n)))return n } return realManName1(rg,e) }
function realManName1(rg,e){ const c=e[5];
  if(c&&typeof natOn==="function"&&natOn()&&typeof natPoolsOf==="function"){ const P=natPoolsOf(c);
    if(P&&P.length){ const pk=P[rg.int(P.length)];
      if(pk==="home"){ const f=rg.pick(PNAMES_F), l=rg.pick(PNAMES_L); return f+" "+wideLast(f,l,PNAMES_L) }   // the game's own lists (basketball's Americans)
      const pool=NAT_POOLS[pk];
      if(pool&&pool.f&&pool.l)for(let k=0;;k++){ const n=pool.f[rg.int(pool.f.length)]+" "+pool.l[rg.int(pool.l.length)]; if(!natReal(n)||k>=20)return n } } }   // never a real player's name
  return playerName(rg) }
function realRosters(u){ if(!realOn(u))return false; const CN=new Map();   // each real man's birth country, for renaming
  /* a league whose first season has moved on a year (baseball's 2027, 17_real27): each man a year older, with the season since behind him */
  const on27=typeof REAL_27!=="undefined"&&u.year>REAL_DATA.season?REAL_27:null, D=on27?Object.assign({},REAL_DATA,{season:u.year,clubs:Object.fromEntries(Object.entries(REAL_DATA.clubs).map(([t,C])=>[t,C.map(e=>{ const x=on27[e[3]]; if(!x)return e; const q=e.slice(); q[2]=x[0]; if(x[1])q[4]=(e[4]||[]).concat([x[1]]); return q })]))}):REAL_DATA, PL=POS.length, teams=LEAGUE.teams.map(t=>t[0]);
  // each spot's generated ratings across the league, best first: pooled over every depth, or (REAL_DATA.tier, college)
  // by depth, starters' ratings to the real starters and so on: without numbers for the line or the front seven, a
  // school's four men there read alike, and pooled they'd lose the gap between a starter and his backup
  // REAL_DATA.div (soccer, round 128): pooled within each division, so each keeps its generated level and the real men
  // their order inside it (pooled over all 92 clubs, League Two's best eleven fell from 47.5 to 41.8, the generated
  // National League's 41.2, and each division's strengths bunched: League One 1221..1398 against 1022..1672)
  const DV=D.div?Object.fromEntries(LEAGUE.teams.map(x=>[x[0],x[2]])):{};
  const tier=!!D.tier, key=(P,d,t)=>(tier?P*16+d:P)+"|"+(DV[t]||""), pool={};
  // only the clubs the data covers (soccer: the Premier League's twenty; the pyramid below keeps its generated men)
  teams.forEach(t=>{ if(!D.clubs[t])return; (u.roster[t]||[]).forEach((p,i)=>{ if(p){ const k=key(i%PL,Math.floor(i/PL),t); (pool[k]=pool[k]||[]).push(p.r) } }) });
  Object.values(pool).forEach(a=>a.sort((x,y)=>y-x));
  // the real men at each spot (and depth), best first by the data's rank: the k-th takes the k-th rating
  const rk={}; teams.forEach(t=>{ const per=POS.map(()=>[]); (D.clubs[t]||[]).forEach(e=>per[e[0]].push(e)); per.forEach((L,P)=>L.forEach((e,d)=>{ const k=key(P,d,t); (rk[k]=rk[k]||[]).push(e) })) });
  const at={}; Object.keys(rk).forEach(k=>rk[k].sort((a,b)=>a[1]-b[1]).forEach((e,j)=>{ at[e[3]]=(pool[k]||[])[Math.min(j,(pool[k]||[1]).length-1)] }));
  // a spot with fewer real men than places (pro clubs carry two or three quarterbacks, the game four) leaves its lowest
  // ratings to the generated men who fill it
  const rateOf=e=>at[e[3]]!=null?at[e[3]]:60;
  teams.forEach(t=>{ const C=D.clubs[t]; if(!C)return; const R=u.roster[t];
    const byP=POS.map(()=>[]); C.forEach(e=>byP[e[0]].push(e));
    byP.forEach((L,P)=>{ L.map(e=>({e:e,r:rateOf(e)})).sort((a,b)=>b.r-a.r||a.e[1]-b.e[1]).forEach((x,d)=>{ const slot=P+d*PL; if(slot>=R.length)return;
      const g=R[slot], e=x.e, rg=new RNG(strHash("real|"+e[3])>>>0), age=e[2], pos=POS[P].p;
      const ym=age-(typeof AGE_SHIFT!=="undefined"&&AGE_SHIFT[pos]||0), room=ym<=23?rg.gauss(9,4):ym<=25?rg.gauss(5,3):ym<=27?rg.gauss(2,1.5):0;
      CN.set(e[3],e[5]);
      const p=Object.assign({},g,{n:realManName(rg,e),rid:e[3],age:age,c:age,r:x.r,pot:Math.round(Math.max(x.r,Math.min(99,x.r+room)))});
      // college (REAL_DATA.college): a class, 0 freshman to 3 senior, not an age; a ceiling by class as a generated man's
      if(D.college){ const cl=Math.max(0,Math.min(3,e[2]|0)); delete p.age; p.c=cl; p.pot=Math.round(Math.max(x.r,Math.min(99,x.r+rg.gauss(10-cl*2.5,5)))) }
      if(p.k&&typeof REAL_K==="function")p.k=REAL_K(p,pos,age);   // the league's contract for him at his real rating
      // round 130: his shape from his own numbers (e[6]: soccer's engine 43), on the career's engine
      if(e[6]&&typeof REAL_SHAPE==="function")atEngine(u.engV,()=>REAL_SHAPE(u,p,e[6]));
      // his real seasons, in the game's stat keys (round 136: REAL_SEASON, a league's own corrections to a season, on its engine)
      const keys=STAT_KEYS[pos]||[], car=blankStats(pos); car.yrs=0;
      // round 136 (engine 44): a past season is the regular season (REAL_PO, the playoff games inside REAL_DATA's seasons:
      // 674 hockey seasons ran past 82 games, the most 107); a season of playoff games only goes. Older careers as they were
      const PO=u.engV>=44&&typeof REAL_PO!=="undefined"&&REAL_PO?REAL_PO[e[3]]:null, reg=h=>{ const q=PO&&PO.find(x=>x[0]===h[0]); return q?h.slice(0,2).concat(h.slice(2).map((v,j)=>v==null?v:Math.max(0,v-(q[1+j]||0)))):h };
      p.hist=(e[4]||[]).map(reg).filter(h=>!PO||h[2]>0).map((h,hj)=>{ const s={g:h[2]||0}; keys.forEach((k,j)=>{ if(h[3+j]!=null)s[k]=h[3+j] }); if(typeof REAL_SEASON==='function')REAL_SEASON(u,e,hj,s,pos);   /* round 136: a league's fix to one season (baseball 44: MLB's games, a pitcher's outs) */ Object.keys(s).forEach(k=>{ car[k]=(car[k]||0)+s[k] }); car.yrs++; return {y:h[0],t:h[1]>=0?(D.names?D.names[h[1]]:teams[h[1]])||t:"elsewhere",p:pos,s:s} });
      if(car.yrs)p.car=car; else { delete p.car; p.hist=[] }
      if(car.yrs&&typeof REAL_HIST==="function")atEngine(u.engV,()=>REAL_HIST(e,p));   // round 136: a league's own fix to a season of the data, on the career's engine (soccer's 2021 games)
      R[slot]=p }) });
    // no surname twice: the real men first, so a generated man is the one renamed (a real man's name is the same in every
    // career); a repeat renamed from his own country's names where the league has them
    const ord=R.filter(p=>p&&p.rid).sort((a,b)=>a.rid<b.rid?-1:a.rid>b.rid?1:0).concat(R.filter(p=>p&&!p.rid));   // real men in id order: a clash between two resolves the same way in every career
    // his surnames to choose from: his country's (the first name's pool, where the league has names by origin), else
    // the wide list
    const NO=typeof natOn==='function'&&natOn(), wide=(typeof widePool==="function"&&widePool())||[];
    const surOf=p=>{ if(NO&&p.rid){ const c=CN.get(p.rid), P=c&&natPoolsOf(c), f=p.n.slice(0,p.n.indexOf(" ")), F=natIdx().f[f], pk=P&&F&&P.find(k=>NAT_POOLS[k]&&F.has(k));
        if(pk)return NAT_POOLS[pk].l;   // his country's surnames, from a pool that has his first name too (round 129: a Quebecer's 'Félix' took English-Canadian surnames, and no country fitted 'Félix Harvey')
        if(P&&P.indexOf("home")>=0)return wide;   // a country on the league's own lists
        const MP=natMixPools(), K=F?[...F].filter(k=>MP.has(k)&&NAT_POOLS[k]).sort():[]; if(K.length)return NAT_POOLS[K[0]].l } return wide };
    // (not natDistinct: it renames by the first name's pool, and a Welshman's 'Ryan Davies' came out 'Ryan Cooper')
    // no surname twice: a real man's repeat from his own country's surnames, by hash (the generated men as before)
    // a generated man's repeat from his first name's pool (where the league has names by origin) or the wide list
    const surGen=p=>{ if(NO){ const f=p.n.slice(0,p.n.indexOf(" ")), F=natIdx().f[f], MP=natMixPools(), K=F?[...F].filter(k=>MP.has(k)&&NAT_POOLS[k]).sort():[]; if(K.length)return NAT_POOLS[K[0]].l } return wide };
    { const seen=new Set(); ord.forEach((p,i)=>{ let l=p.n.slice(p.n.indexOf(" ")+1);
        if(seen.has(l)){ const S=p.rid?surOf(p):surGen(p), f=p.n.slice(0,p.n.indexOf(" ")+1), h=strHash(p.rid||(p.n+"|"+i)); for(let k=0;k<S.length&&(seen.has(l)||realTaken(f+l));k++)l=S[(h+k)%S.length]; p.n=f+l }
        seen.add(l) }) }
    distinctSurnames(ord);
    // a surname changed there can land on a real man's name: another of his surnames, by hash, kept distinct
    const seen=new Set(R.filter(Boolean).map(p=>p.n.slice(p.n.indexOf(" ")+1)));
    ord.forEach(p=>{ if(!p.rid||!realTaken(p.n))return; const S=surOf(p); if(!S.length)return; const f=p.n.slice(0,p.n.indexOf(" ")+1), h=strHash(p.rid);
      for(let k=0;k<S.length;k++){ const l=S[(h+k)%S.length]; if(!seen.has(l)&&!realTaken(f+l)){ seen.add(l); p.n=f+l; break } } }) });
  // the generated men left at each spot (a club without enough real men there) take the ratings left over, in their own
  // order, so each spot carries exactly the generated league's ratings
  Object.keys(pool).forEach(k=>{ const a=pool[k], used=Math.min((rk[k]||[]).length,a.length), rest=a.slice(used), G=[], [kn,dv]=k.split("|"), n=+kn, P=tier?Math.floor(n/16):n, d=tier?n%16:-1;
    teams.forEach(t=>{ if(!D.clubs[t]||(DV[t]||"")!==dv)return; (u.roster[t]||[]).forEach((p,i)=>{ if(p&&i%PL===P&&!p.rid&&(d<0||Math.floor(i/PL)===d))G.push(p) }) });
    G.sort((a,b)=>b.r-a.r).forEach((p,j)=>{ if(j<rest.length){ p.r=rest[j]; p.pot=Math.max(p.pot,p.r); if(p.k&&typeof REAL_K==="function")p.k=REAL_K(p,p.p,p.age) } }) });
  // round 131: a league's shapes read from its real men's own seasons, all at once (basketball's engine 43: each against
  // the league's men at his spot)
  if(typeof REAL_SHAPES==="function")atEngine(u.engV,()=>REAL_SHAPES(u));
  if(typeof REAL_FIT==="function")teams.forEach(t=>{ if(D.clubs[t])REAL_FIT(u.roster[t]) });   // a league's own after-step (pro football: nobody over the cap)
  u.real=D.season;   // the real season the league was modelled on
  return true }
