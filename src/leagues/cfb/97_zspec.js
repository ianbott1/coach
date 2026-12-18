/* ============ round 136 (engine 44): college football's kicker and punter ============
   Muse (Dec 3): kickers who are on no roster. The roster carries no kicker or punter, so the games named one drawn from the
   club's name (75_screens kickerName) that no page showed. From engine 44 every program carries a kicker and a punter
   beside its forty (U.spec[team] = {K, P}: a name and a class), shown on the roster page under Specialists; the kicker
   kicks every field goal and the punter holds. They kick as the league's curve has it (no rating: college's kicking
   is calibrated as it is), so nothing the games play out moves. Each summer they're a year on; a senior leaves and a
   freshman comes in, each from a hash of the program, the role and the year (no dice). Pro football's are its front
   office's (leagues/nfl/28_specialists). */
/* ============ round 168 (engine 60): the college kicker gets a rating ============
   Ian: "Every pixel of player movement and action should ultimately be determined by their rating." Measured
   (tools/measure/kicker-bands.js): a college season is IDENTICAL, 9-4 play for play, whether the club's kicker is
   doped to 45 or to 90. The reason is not that the game ignores his rating. He HAS no rating: the round 136 record
   above says so in as many words, "no rating: college's kicking is calibrated as it is", and the object carried
   only a name, a class and a role. So every one of the 132 programs kicked exactly alike by construction.
   From engine 60 he carries `r`, drawn from the same hash as his name so no dice are spent and a career that
   adopts 60 finds the man a new career would. Pro football's kicker already works this way
   (leagues/nfl/28_specialists.js fbKickCtx), and this is deliberately the SAME shape, so the two sports agree. */
const CFB_SPEC_MID=62, CFB_SPEC_SD=9;
function cfbSpecMake(t,role,year,cls){ const R=new RNG(strHash("cfbspec|"+t+"|"+role+"|"+year));
  const o={n:playerName(R),c:cls==null?R.int(4):cls,p:role};
  /* gated: below 60 the object is exactly what it was, field for field, so no stored career moves */
  if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=60)
    o.r=Math.round(Math.max(40,Math.min(92,CFB_SPEC_MID+R.gauss(0,CFB_SPEC_SD))));
  return o }
function cfbSpec(u){ if(!u||typeof ENGINE_V==="undefined"||ENGINE_V<44)return null;
  if(!u.spec){ u.spec={}; NAMES.forEach(t=>{ u.spec[t]={K:cfbSpecMake(t,"K",u.year),P:cfbSpecMake(t,"P",u.year)} }) } return u.spec }
{ const nu0=LEAGUE.onNewUniverse; LEAGUE.onNewUniverse=function(u){ if(nu0)nu0(u); if(ENGINE_NOW>=44)atEngine(ENGINE_NOW,()=>cfbSpec(u)) } }   // a new career: from its first day
/* round 168 (engine 60): what a game knows of them, the SAME shape pro football uses
   (leagues/nfl/28_specialists.js fbKickCtx), so one consumer in the drive engine serves both sports:
   [kick log-odds shift, punt yards] a side, and fbSpecSet (football/50_drives.js:324) reads it into FB_KS and FB_PS.
   Centred on the college mean measured at engine 60 (132 of 132 kickers, mean 61.94, sd 8.67), so an average
   college kicker shifts NOTHING and the sport's existing kicking curve is preserved by construction. Pro football
   centres on 70 because its own pool sits there; using its constant here would hand every college kicker a penalty
   of half a rating band. Gated, so a career below 60 has no kp at all and kicks exactly as it did. */
const CFB_SPEC_KQ=15, CFB_SPEC_PQ=0.3;
function fbKickCtx(h,a){ if(typeof ENGINE_V==="undefined"||ENGINE_V<60)return undefined;
  const sp=cfbSpec(typeof U!=="undefined"?U:null); if(!sp||!sp[h]||!sp[a])return undefined;
  const K=t=>sp[t]&&sp[t].K&&typeof sp[t].K.r==="number"?sp[t].K.r:null;
  const P=t=>sp[t]&&sp[t].P&&typeof sp[t].P.r==="number"?sp[t].P.r:null;
  if(K(h)===null||K(a)===null)return undefined;
  const f=t=>[Math.round((K(t)-CFB_SPEC_MID)/CFB_SPEC_KQ*1000)/1000,
              Math.round(((P(t)===null?CFB_SPEC_MID:P(t))-CFB_SPEC_MID)*CFB_SPEC_PQ*100)/100];
  return {home:f(h),away:f(a)} }
function fbSpecName(t){ const sp=cfbSpec(typeof U!=="undefined"?U:null); return sp&&sp[t]?sp[t].K.n:null }
function fbSpecP(t){ const sp=cfbSpec(typeof U!=="undefined"?U:null); return sp&&sp[t]?sp[t].P.n:null }
/* a summer: a class on; a senior gone, a freshman in his place */
function cfbSpecYear(u){ const sp=cfbSpec(u); if(!sp)return;
  NAMES.forEach(t=>{ const S=sp[t]; if(!S)return; ["K","P"].forEach(role=>{ const x=S[role]; x.c++;
        /* engine 60: a college man improves across his four years, from the same hash, no dice */
        if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=60&&typeof x.r==="number"){
          const R2=new RNG(strHash("cfbspecyr|"+t+"|"+role+"|"+u.year));
          x.r=Math.round(Math.max(40,Math.min(92,x.r+1.2+R2.gauss(0,1.5)))) }
        if(x.c>3){ const nw=cfbSpecMake(t,role,u.year+1,0); nw.was=x.n; S[role]=nw } }) }) }
{ const run1=LEAGUE.offseason.run; LEAGUE.offseason.run=function(u,rng,healthy,elo,rec,choices){ const out=run1.call(this,u,rng,healthy,elo,rec,choices);
    if(u&&u.spec&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=44)cfbSpecYear(u); return out } }
/* the roster page: the specialists under the forty */
{ const rv0=LEAGUE.reservesHTML; LEAGUE.reservesHTML=function(my,hurt){ const h=rv0?rv0.call(this,my,hurt):"", sp=cfbSpec(typeof U!=="undefined"?U:null), S=sp&&sp[my]; if(!S)return h;
    return h+`<div class="grouphead">Specialists</div>`+[["K","Kicker"],["P","Punter"]].map(([k,w])=>{ const x=S[k]; return x?`<div class="prow2"><div class="pmain"><div class="pname sm">${esc(x.n)}</div><div class="psub">${w} &middot; ${classTag(x.c)}${x.was?` &middot; replaces ${esc(x.was)}`:""}</div></div></div>`:"" }).join("") } }
