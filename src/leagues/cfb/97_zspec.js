/* ============ round 136 (engine 44): college football's kicker and punter ============
   Muse (Dec 3): kickers who are on no roster. The roster carries no kicker or punter, so the games named one drawn from the
   club's name (75_screens kickerName) that no page showed. From engine 44 every program carries a kicker and a punter
   beside its forty (U.spec[team] = {K, P}: a name and a class), shown on the roster page under Specialists; the kicker
   kicks every field goal and the punter holds. They kick as the league's curve has it (no rating: college's kicking
   is calibrated as it is), so nothing the games play out moves. Each summer they're a year on; a senior leaves and a
   freshman comes in, each from a hash of the program, the role and the year (no dice). Pro football's are its front
   office's (leagues/nfl/28_specialists). */
function cfbSpecMake(t,role,year,cls){ const R=new RNG(strHash("cfbspec|"+t+"|"+role+"|"+year)); return {n:playerName(R),c:cls==null?R.int(4):cls,p:role} }
function cfbSpec(u){ if(!u||typeof ENGINE_V==="undefined"||ENGINE_V<44)return null;
  if(!u.spec){ u.spec={}; NAMES.forEach(t=>{ u.spec[t]={K:cfbSpecMake(t,"K",u.year),P:cfbSpecMake(t,"P",u.year)} }) } return u.spec }
{ const nu0=LEAGUE.onNewUniverse; LEAGUE.onNewUniverse=function(u){ if(nu0)nu0(u); if(ENGINE_NOW>=44)atEngine(ENGINE_NOW,()=>cfbSpec(u)) } }   // a new career: from its first day
function fbSpecName(t){ const sp=cfbSpec(typeof U!=="undefined"?U:null); return sp&&sp[t]?sp[t].K.n:null }
function fbSpecP(t){ const sp=cfbSpec(typeof U!=="undefined"?U:null); return sp&&sp[t]?sp[t].P.n:null }
/* a summer: a class on; a senior gone, a freshman in his place */
function cfbSpecYear(u){ const sp=cfbSpec(u); if(!sp)return;
  NAMES.forEach(t=>{ const S=sp[t]; if(!S)return; ["K","P"].forEach(role=>{ const x=S[role]; x.c++; if(x.c>3){ const nw=cfbSpecMake(t,role,u.year+1,0); nw.was=x.n; S[role]=nw } }) }) }
{ const run1=LEAGUE.offseason.run; LEAGUE.offseason.run=function(u,rng,healthy,elo,rec,choices){ const out=run1.call(this,u,rng,healthy,elo,rec,choices);
    if(u&&u.spec&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=44)cfbSpecYear(u); return out } }
/* the roster page: the specialists under the forty */
{ const rv0=LEAGUE.reservesHTML; LEAGUE.reservesHTML=function(my,hurt){ const h=rv0?rv0.call(this,my,hurt):"", sp=cfbSpec(typeof U!=="undefined"?U:null), S=sp&&sp[my]; if(!S)return h;
    return h+`<div class="grouphead">Specialists</div>`+[["K","Kicker"],["P","Punter"]].map(([k,w])=>{ const x=S[k]; return x?`<div class="prow2"><div class="pmain"><div class="pname sm">${esc(x.n)}</div><div class="psub">${w} &middot; ${classTag(x.c)}${x.was?` &middot; replaces ${esc(x.was)}`:""}</div></div></div>`:"" }).join("") } }
