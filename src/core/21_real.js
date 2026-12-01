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
function realName(rg,e){ const c=e[5];
  if(c&&typeof natOn==="function"&&natOn()&&typeof natPoolsOf==="function"){ const P=natPoolsOf(c);
    if(P&&P.length){ const pk=P[rg.int(P.length)];
      if(pk==="home"){ const f=rg.pick(PNAMES_F), l=rg.pick(PNAMES_L); return f+" "+wideLast(f,l,PNAMES_L) }   // the game's own lists (basketball's Americans)
      const pool=NAT_POOLS[pk];
      if(pool&&pool.f&&pool.l)for(let k=0;;k++){ const n=pool.f[rg.int(pool.f.length)]+" "+pool.l[rg.int(pool.l.length)]; if(!natReal(n)||k>=20)return n } } }   // never a real player's name
  return playerName(rg) }
function realRosters(u){ if(!realOn(u))return false;
  const D=REAL_DATA, PL=POS.length, teams=LEAGUE.teams.map(t=>t[0]);
  // each spot's generated ratings across the league, best first
  const pool=POS.map(()=>[]);
  teams.forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(p)pool[i%PL].push(p.r) }));
  pool.forEach(a=>a.sort((x,y)=>y-x));
  // the k-th best real man takes the k-th best generated rating: a spot with fewer real men than places (pro clubs carry
  // two or three quarterbacks, the game four) leaves its lowest ratings to the generated men who fill it
  const rateAt=(P,k)=>{ const a=pool[P]; if(!a.length)return 60; return a[Math.min(k,a.length-1)] };
  teams.forEach(t=>{ const C=D.clubs[t]; if(!C)return; const R=u.roster[t];
    const at=POS.map(()=>[]); C.forEach(e=>at[e[0]].push(e));
    at.forEach((L,P)=>{ L.map(e=>({e:e,r:rateAt(P,e[1])})).sort((a,b)=>b.r-a.r||a.e[1]-b.e[1]).forEach((x,d)=>{ const slot=P+d*PL; if(slot>=R.length)return;
      const g=R[slot], e=x.e, rg=new RNG(strHash("real|"+e[3])>>>0), age=e[2], pos=POS[P].p;
      const ym=age-(typeof AGE_SHIFT!=="undefined"&&AGE_SHIFT[pos]||0), room=ym<=23?rg.gauss(9,4):ym<=25?rg.gauss(5,3):ym<=27?rg.gauss(2,1.5):0;
      const p=Object.assign({},g,{n:realName(rg,e),rid:e[3],age:age,c:age,r:x.r,pot:Math.round(Math.max(x.r,Math.min(99,x.r+room)))});
      if(p.k&&typeof REAL_K==="function")p.k=REAL_K(p,pos,age);   // the league's contract for him at his real rating
      // his real seasons, in the game's stat keys
      const keys=STAT_KEYS[pos]||[], car=blankStats(pos); car.yrs=0;
      p.hist=(e[4]||[]).map(h=>{ const s={g:h[2]||0}; keys.forEach((k,j)=>{ if(h[3+j]!=null)s[k]=h[3+j] }); Object.keys(s).forEach(k=>{ car[k]=(car[k]||0)+s[k] }); car.yrs++; return {y:h[0],t:teams[h[1]]||t,p:pos,s:s} });
      if(car.yrs)p.car=car; else { delete p.car; p.hist=[] }
      R[slot]=p }) });
    if(typeof natOn==='function'&&natOn()&&typeof natDistinct==='function')natDistinct(R); distinctSurnames(R) });   // a repeat surname renamed from his own country's names
  // the generated men left at each spot (a club without enough real men there) take the ratings left over, in their own
  // order, so each spot carries exactly the generated league's ratings
  POS.forEach((_,P)=>{ const used=Math.min(D.n[POS[P].p]||0,pool[P].length), rest=pool[P].slice(used), G=[];
    teams.forEach(t=>(u.roster[t]||[]).forEach((p,i)=>{ if(p&&i%PL===P&&!p.rid)G.push(p) }));
    G.sort((a,b)=>b.r-a.r).forEach((p,k)=>{ if(k<rest.length){ p.r=rest[k]; p.pot=Math.max(p.pot,p.r); if(p.k&&typeof REAL_K==="function")p.k=REAL_K(p,p.p,p.age) } }) });
  if(typeof REAL_FIT==="function")teams.forEach(t=>REAL_FIT(u.roster[t]));   // a league's own after-step (pro football: nobody over the cap)
  u.real=D.season;   // the real season the league was modelled on
  return true }
