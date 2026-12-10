/* Round 145: the European competition, which until now existed only as a promise. The table has always painted
   the Champions League places (97_views: `pos<=5?"ucl"`) and a club objective reads "A top-seven finish and a
   European place", and then no European match was ever played.
   Scoped by measurement first (tools/measure/foreign-club.js, tools/measure/soccer-calendar.js):
   - A club is a name, a strength and a generated squad (`u.roster[n]=LEAGUE.offseason.newRoster(rng,e)`), because
     15_real.js authors the twenty Premier League clubs only and says "the pyramid below the twenty stays
     generated". So a continental club costs no authored data.
   - A soccer season is 46 steps, the FA Cup already owns ten of them and the window shuts on step 28, leaving 28
     free nights. A league phase of eight fits with room.
   - A club outside the English pyramid breaks exactly three things: `cupTier()` throws on `DIVS[CONF[t]].tier`,
     `LEAGUE.position()` quietly returns 0, and record, rank and roster read undefined. `tdClubs()` is already
     right and excludes it, so no transfer is ever offered abroad. So these clubs get a roster and a record and
     stay OUT of `NAMES`: the tables keep counting 164.
   Every squad here is drawn from a SEPARATE rng stream, seeded from the career's own seed. That is deliberate:
   drawing from the career's rng would shift every later draw and move the whole universe, and the rule is that
   old careers never change. Engine-gated at 46 as well, since the extra matches will run `talent.advance`. */

const EURO_V=46;
const EURO_NAME="Europe";   // the competition's own name on its own tab
/* the competition's short name for a fixture's title, falling back to the old word so nothing can blank it */
const euroTitleFor=c=>{ const C=(typeof EURO2_COMPS!=="undefined")?EURO2_COMPS[c||"ucl"]:null; return (C&&C.short)||"Europe" };
/* the competition the season in progress is in, for the surfaces that are about THIS season (the tab, its
   heading, the champions box). A history line must NOT use this: it would label a past season with the
   competition the club is in now, which is the whole reason a fixture carries its own ecomp. */
const euroNameNow=()=>{ const E=(typeof SEA!=="undefined"&&SEA)?SEA.euro:null; return euroTitleFor(E&&E.comp) };
/* "3rd", not "3th": no ordinal helper exists anywhere in the game, so this file carries its own. */
const euroOrd=n=>(n%100>=11&&n%100<=13)?"th":(n%10===1?"st":n%10===2?"nd":n%10===3?"rd":"th");
/* set only while a continental squad is being drawn; 21_natmix's mixAt honours it and nothing else reads it */
let EURO_MIX=null;
const euroOn=()=>(typeof ENGINE_V!=="number"||ENGINE_V>=EURO_V);

/* 31 continental clubs, invented, each a name, the country whose names its squad leans on, and a strength on the
   same scale as the English clubs (the Premier League's sit about 68). Only countries the game already has names
   for appear here; Turkey, Belgium, Austria, Switzerland, Croatia, Ukraine and Poland have no name pool yet, so
   no club is placed there rather than filling it with men from the wrong country. */
/* The real 2026-27 Champions League league phase, minus the five English clubs, which the game supplies itself:
   31 clubs, their own names (this game uses real club names and invents only players' names), their country, a
   strength, and the UEFA coefficient that strength came from.
   The strength scale is the game's own club Elo, NOT a player rating: Arsenal is 2176, the second tier runs 1300
   to 1700 and the sixth 820 to 1180. The first cut of this file used 58 to 74, the player scale, which would
   have made every continental club far weaker than an amateur side; the probe missed it because it only asked
   whether men existed, not how good they were.
   The mapping is fitted on the five clubs that appear in both the real field and the game (Liverpool 130.0/2064,
   Man City 125.5/2176, Arsenal 119.0/2176, Aston Villa 83.0/1924, Man United 76.5/1952):
     strength = 1626.9 + 4.040 * coefficient
   It puts Bayern at 2223, just above Arsenal, and Sabah at 1651, about an English second-tier club. Coefficients
   lag current form, so a champion lately returned to Europe reads low (Napoli 1881, Stuttgart 1738); that is the
   price of a rule anyone can check rather than strengths I chose by feel. */
const EURO_FIELD=[
  ["Bayern Munich","GER",2223,147.5],
  ["Real Madrid","ESP",2211,144.5],
  ["Paris Saint-Germain","FRA",2160,132.0],
  ["Inter Milan","ITA",2140,127.0],
  ["Barcelona","ESP",2084,113.25],
  ["Atletico Madrid","ESP",2050,104.75],
  ["Borussia Dortmund","GER",2034,100.75],
  ["Roma","ITA",2022,97.75],
  ["Sporting CP","POR",1966,84.0],
  ["Porto","POR",1953,80.75],
  ["Club Brugge","BEL",1931,75.25],
  ["Real Betis","ESP",1928,74.5],
  ["PSV Eindhoven","NED",1915,71.25],
  ["Feyenoord","NED",1914,71.0],
  ["Lille","FRA",1905,68.75],
  ["Bodo/Glimt","NOR",1885,64.0],
  ["Napoli","ITA",1881,63.0],
  ["RB Leipzig","GER",1873,61.0],
  ["Villarreal","ESP",1865,59.0],
  ["Fenerbahce","TUR",1860,57.75],
  ["Shakhtar Donetsk","UKR",1854,56.25],
  ["Galatasaray","TUR",1843,53.5],
  ["Slavia Prague","CZE",1805,44.0],
  ["Slovan Bratislava","SVK",1772,36.0],
  ["VfB Stuttgart","GER",1738,27.5],
  ["AEK Athens","GRE",1724,24.0],
  ["LASK","AUT",1712,21.0],
  ["Como","ITA",1708,19.989],
  ["Lens","FRA",1694,16.699],
  ["Viking","NOR",1660,8.247],
  ["Sabah","AZE",1651,6.0]
];
const EURO_NAMES=EURO_FIELD.map(c=>c[0]);
/* round 146 Build 2: there are three competitions now, so a continental club may come from any of the three
   pools. These three answers are about a CLUB and not about a competition ("is this one of the clubs this
   engine does not model", "how strong is it"), so they search all the pools; only the DRAW cares which
   competition it is building. UEL_FIELD and UECL_FIELD live in 89_euro2.js, which loads after this file, so
   they are read inside the body rather than at definition. */
const euroPools=()=>{ const F=[EURO_FIELD];
  if(typeof UEL_FIELD!=="undefined")F.push(UEL_FIELD);
  if(typeof UECL_FIELD!=="undefined")F.push(UECL_FIELD);
  return F };
const euroFind=t=>{ for(const F of euroPools()){ const c=F.find(x=>x[0]===t); if(c)return c } return null };
const euroIs=t=>!!euroFind(t);
const euroStrength=t=>{ const c=euroFind(t); return c?c[2]:0 };
const euroCoeff=t=>{ const c=euroFind(t); return c?c[3]:0 };
/* which pool a competition draws from, and the English clubs it starts with in season one, where there is no
   last season to read. The real 2026-27 entrants, written down for the same reason the UCL five are. */
/* sorted strongest first, because the draw slices a pool to fit the competition's size: unsorted, the clubs
   it drops are arbitrary rather than the weakest. Measured by tools/measure/euro3.js, which found UEL_FIELD
   out of coefficient order (Eintracht Frankfurt, Atalanta, Wolfsburg). Sorted here rather than in the literal
   so the order holds however the field is edited later. */
const euroPoolFor=c=>{
  const F=(c==="uel"&&typeof UEL_FIELD!=="undefined")?UEL_FIELD:(c==="uecl"&&typeof UECL_FIELD!=="undefined")?UECL_FIELD:EURO_FIELD;
  return F.slice().sort((a,b)=>(b[3]||0)-(a[3]||0)) };
const EURO_FIRST={ucl:["Arsenal","Aston Villa","Liverpool","Manchester City","Manchester United"],
  uel:["Chelsea","Newcastle United"], uecl:["Tottenham Hotspur"]};
/* round 146 Build 2: pool-wide, like the other club lookups. Read from EURO_FIELD alone a Europa or
   Conference club showed a BLANK country beside its name in the table (88_euro.js:822), and euroMixFor got no
   country, so 55% of its players' names fell back instead of being its own. */
const euroNation=t=>{ const c=euroFind(t); return c?c[1]:null };

/* A continental club's squad leans on its own country: about 55 of a hundred home-raised, the rest the spread a
   big European squad really carries. The English tiers' own mixes (21_natmix) are the model for the shape; this
   is one mix re-pointed per country rather than 31 authored lists. */
const EURO_SPREAD=[["BRA",7],["ARG",5],["FRA",4],["ESP",3],["POR",3],["NED",3],["ITA",2],["GER",2],["DEN",2],
  ["NOR",2],["SWE",2],["NGA",2],["SEN",2],["GHA",1],["USA",1],["SCO",1],["IRL",1],["CIV",1],["CMR",1]];
function euroMixFor(nat){
  const out=[[nat,55]];
  EURO_SPREAD.forEach(([c,w])=>{ if(c!==nat)out.push([c,w]) });
  return out;
}

/* Build the field into a career. Called once, where the English clubs are built, and only on engine 46 up. */
/* round 146 Build 2: build ONE pool's squads into a career. The Champions League pool is built eagerly at
   career creation, as Build 1 did, so a Champions League career is unchanged. The other two are built only
   when a career actually enters them (euroRecomp), because a career is in at most one competition and building
   all three eagerly would put some 1700 players nobody ever meets into every soccer save.
   Without this a club in the new pools had NO roster, so scPlayer (soccer/75_screens.js:16) returned null and
   the box score named its scorer "a forward". Its own RNG stream, so the career's own draws do not move. */
function euroBuildPool(u,FIELD,seed){
  if(!u||!u.roster||!(u.engV>=EURO_V)||!FIELD)return 0;
  const rng=new RNG(((+seed||0)^0x5e75)>>>0);
  let made=0;
  FIELD.forEach(([n,nat,e])=>{
    if(u.roster[n])return;
    const keep=(typeof EURO_MIX!=="undefined")?EURO_MIX:null;
    try{
      EURO_MIX=euroMixFor(nat);
      u.roster[n]=atEngine(u.engV,()=>LEAGUE.offseason.newRoster(rng,e));
    } finally { EURO_MIX=keep }
    u.program[n]=e; u.perceived[n]=e;
    u.trueBase[n]=atEngine(u.engV,()=>rosterElo(u.roster[n]));
    made++;
  });
  return made;
}

function euroBuild(u,seed){
  /* the career's OWN engine, not the global ENGINE_V, which is not yet pointed at this career while it is being
     built: gating on the global built nothing at all and the probe said 0 of 31. */
  if(!u||!u.roster||!(u.engV>=EURO_V))return 0;
  const rng=new RNG(((+seed||0)^0x5e75)>>>0);   // its own stream: the career's draws must not move
  let made=0;
  EURO_FIELD.forEach(([n,nat,e])=>{
    if(u.roster[n])return;
    const keep=(typeof EURO_MIX!=="undefined")?EURO_MIX:null;
    try{
      EURO_MIX=euroMixFor(nat);                  // 21_natmix's mixAt honours this while it is set
      /* on the career's own engine, as the trueBase line below does: names by origin are gated on the global
         ENGINE_V through natOn(), and that is still 1 while a universe is being made. Without this the squads
         were built with the old generic lists, so a Spanish club read "Tariq Nakamura" and natOf knew no
         country for any of its 24 men. */
      u.roster[n]=atEngine(u.engV,()=>LEAGUE.offseason.newRoster(rng,e));
    } finally { EURO_MIX=keep }
    u.program[n]=e; u.perceived[n]=e;
    u.trueBase[n]=atEngine(u.engV,()=>rosterElo(u.roster[n]));
    made++;
  });
  return made;
}


/* ---- the league phase ----
   Thirty-six clubs, which is what the field plus the five English places comes to, each playing eight of the
   other thirty-five once: the modern format, and the reason the field is 31 and not 32.
   Entry is the same expression that paints the table zone (97_views: `pos<=5?"ucl"`), read from last season.
   Season one has no last season, so the five are taken by club strength and the game says so; whether a new
   career should instead start outside Europe is Ian's call.
   Nights go only on steps that are free: never a week the FA Cup already owns (a club in it plays twice that
   week and SEA.half is a single boolean), and never the step the transfer window shuts, which has to stay whole
   for the deadline day the sim now stops on. Measured: a 46-step season leaves 28 such steps. */
const EURO_MATCHES=8;
const EURO_SIZE=36;

/* last season's top five, or the five strongest clubs in season one */
/* Who England sends. Ian's rule: season one is whoever really starts in Europe this season, and after that it
   is where you finished.
   The first cut read `u.history`, a field that DOES NOT EXIST anywhere in this game: history is S.history, the
   save's own book, and each entry holds only the coach's own club. So that branch could never fire and every
   season would have handed Europe to the same five clubs forever. Caught by feeding the function a table and
   watching it return the written-down five anyway.
   There is no stored final table to recover either, so one has to be banked while the finished season is still
   in SEA, which euroBank below does from LEAGUE.position. */
function euroEnglish(u,sea,comp){
  const pl=NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1);
  const C=comp||"ucl";
  /* round 146 Build 2: the Europa and Conference Leagues take their English clubs from the banked order, by
     the rule in 89_euro2.js (top four the Champions League, fifth the Europa League, the cup winner too with
     its place passing down, then the best club left to the Conference League). The Champions League keeps its
     old path untouched, so a career that only ever sees it draws exactly what it drew before. */
  if(C!=="ucl"){
    const ord=(u&&u.euroOrder)||null;
    if(Array.isArray(ord)&&typeof euro2Qualified==="function"){
      const q=euro2Qualified(ord.filter(t=>pl.indexOf(t)>=0),(u&&u.euroCupWinner)||null);
      const mine=Object.keys(q).filter(t=>q[t]===C);
      if(mine.length)return mine }
    const first=(EURO_FIRST[C]||[]).filter(t=>pl.indexOf(t)>=0);
    if(first.length)return first;
    return pl.slice().sort((a,b)=>(u.perceived[b]||0)-(u.perceived[a]||0)).slice(C==="uel"?5:6,C==="uel"?7:7) }
  const q=(u&&u.euroQual)||null;
  if(Array.isArray(q)){ const five=q.filter(t=>pl.indexOf(t)>=0).slice(0,5); if(five.length===5)return five }
  /* season one has no last season: the real 2026-27 English five, written down rather than derived, because
     Aston Villa is NOT one of the five strongest clubs in the game, which is what this used to return. */
  const REAL_FIRST=["Arsenal","Aston Villa","Liverpool","Manchester City","Manchester United"];
  const have=REAL_FIRST.filter(t=>pl.indexOf(t)>=0);
  if(have.length===5)return have;
  return pl.slice().sort((a,b)=>(u.perceived[b]||0)-(u.perceived[a]||0)).slice(0,5);
}

/* Banked at season end, while the finished season is still in SEA: LEAGUE.position reads SEA.table and SEA.rec,
   so after the offseason runs the table is gone. Writes a key to U, which the golden `universe` field covers, so
   it is gated on the career's own engine: an older career must not gain it. */
function euroBank(u,sea){
  /* round 145: bank for a career that is ADOPTING this engine, not only one already on it. The bank runs at
     99_app.js:1631 and the career's engine is set at 1674, so a save made on 45 still read 45 here and banked
     nothing; at its first 46 season euroEnglish then found no order and fell back to the written-down 2026 five,
     in whatever year the save had reached. That broke Ian's rule (the real five in season one, where you
     finished after that) for EVERY existing career, which is every tester's. Measured by tools/measure/
     euro-migrate.js: a 2027 migrated career got Arsenal, Aston Villa, Liverpool, Man City, Man Utd while the
     table said Arsenal, Man City, Man Utd, Tottenham.
     The flip at 1674 is unconditional, so a career being committed on a 46 build IS becoming a 46 career and
     banking for it is right. Old careers stay untouched because a 45 BUILD has ENGINE_NOW 45, so this adds
     nothing there: engine-45 soccer fingerprints 29353b3ffff6bc3 before and after. */
  const now=(typeof ENGINE_NOW!=="undefined")?ENGINE_NOW:0;
  if(!u||!sea||!(u.engV>=EURO_V||now>=EURO_V))return 0;
  const pl=NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1);
  if(pl.length<5||typeof LEAGUE.position!=="function")return 0;
  const ord=pl.slice().map(t=>[t,LEAGUE.position(t)||999]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  u.euroQual=ord.slice(0,5);
  /* round 146 Build 2: the Europa and Conference Leagues need more of the table than the top five, and they
     need the FA Cup winner, whose place passes down if they already qualified through the league. Banked
     beside euroQual rather than instead of it, so a career that reads only euroQual is unaffected. */
  u.euroOrder=ord.slice();          // the WHOLE top flight: a cup winner placed 9th or lower must still be found
  u.euroCupWinner=(sea.cup&&sea.cup.winner)||null;
  return u.euroQual.length;
}

/* The nights this season can use, in order: free of FA Cup weeks and of the day the transfer window shuts. */
function euroNights(){
  const cup=(typeof CUP_ROUNDS!=="undefined")?CUP_ROUNDS.map(r=>r.week):[];
  const shut=(typeof tdLastOpen==="function")?tdLastOpen():-1;
  const out=[];
  for(let w=1;w<(LEAGUE.weeks||46);w++){ if(cup.indexOf(w)>=0||w===shut)continue; out.push(w) }
  return out;
}
/* The real shape of the competition, on this game's own calendar (46 steps, Aug 15 to May 8, window shuts at
   step 28 on Jan 26, FA Cup weeks at 7, 10, 13, 17, 21, 25, 29, 33, 38, 45):
     the league phase runs to late January, as the real one ends on 27 January;
     then play-off, last 16, quarter-finals and semi-finals over two legs each, and the final alone.
   Thirteen free nights sit after the window shuts and the knockout needs nine of them, so it fits with slack. */
const EURO_KO=[{k:"po",name:"play-off",legs:2},{k:"r16",name:"last 16",legs:2},
  {k:"qf",name:"quarter-final",legs:2},{k:"sf",name:"semi-final",legs:2},{k:"f",name:"final",legs:1}];
function euroPlan(){
  const free=euroNights(), last=(LEAGUE.weeks||46)-1;
  const shut=(typeof tdLastOpen==="function")?tdLastOpen():28;
  const before=free.filter(w=>w>=4&&w<shut), after=free.filter(w=>w>shut&&w<last);
  if(before.length<EURO_MATCHES||after.length<9)return null;
  /* eight league nights spread across the autumn rather than bunched */
  const league=[]; for(let i=0;i<EURO_MATCHES;i++)league.push(before[Math.floor(i*before.length/EURO_MATCHES)]);
  /* the knockout takes the last nine free nights, the final last of all */
  const ko=[], tail=after.slice(-9);
  let at=0; EURO_KO.forEach(R=>{ const legs=[]; for(let j=0;j<R.legs;j++)legs.push(tail[at++]); ko.push({k:R.k,name:R.name,legs:legs}) });
  return {league:league,ko:ko};
}
function euroDraw(u,sea,seed,comp){
  if(!u||!(u.engV>=EURO_V))return null;
  /* round 146 Build 2: the field is this competition's English clubs plus enough of its own pool to reach
     EURO_SIZE. The Champions League takes five English clubs and all 31 of EURO_FIELD, which is the 36 it
     always was; the Europa and Conference Leagues take one or two English clubs and the strongest 34 or 35
     of their own pool, so the competition is the same size whoever qualified. */
  const CMP=comp||"ucl";
  const eng0=euroEnglish(u,sea,CMP), pool=euroPoolFor(CMP).map(c=>c[0]);
  const clubs=eng0.concat(pool.filter(t=>eng0.indexOf(t)<0).slice(0,EURO_SIZE-eng0.length));
  if(clubs.length!==EURO_SIZE)return null;
  const rng=new RNG(euroSeed(u,(((+seed||0)*31)^0x3a70)>>>0));   // the career's own dice, not the year's
  const plan=euroPlan(); if(!plan)return null; const nights=plan.league;
  /* the order the clubs sit in the circle is the one thing the seed decides */
  const C=clubs.slice();
  for(let i=C.length-1;i>0;i--){ const j=rng.int(i+1); const x=C[i]; C[i]=C[j]; C[j]=x }
  const n=C.length, fixed=n-1, games=[];
  /* spread the eight nights across the whole of the season's free steps, not its opening weeks */
  const used=nights.slice();   // euroPlan already chose the eight league nights, one per round
  for(let r=0;r<EURO_MATCHES;r++){
    const w=used[r];
    for(let i=0;i<n/2;i++){
      const a=i===0?C[fixed]:C[(r+i)%fixed];
      const b=C[(fixed-i+r)%fixed];
      if(a===b)continue;
      const home=rng.int(2)===0;       // one flip, not two
      games.push({week:w,home:home?a:b,away:home?b:a,euro:true,round:r});
    }
  }
  return {clubs:clubs, games:games, nights:used};
}

/* natOf can only name a country that appears in LEAGUE.nat.mix, which 21_natmix builds from the ENGLISH tiers,
   so the men of countries no English tier draws from came back with no country at all: Fenerbahce 15 of 24
   unnamed, Shakhtar 13, Sabah 12, AEK Athens 12 (measured). Their names were right; the game could not say where
   they were from, which on screen is a player with no flag.
   The first attempt pushed these countries straight into LEAGUE.nat.mix and that BROKE THE ONE RULE: mix is also
   natName's fallback when mixAt returns null, so English name generation changed and the engine-45 golden moved
   `screens`, meaning careers already in progress would have had different players. Measured, not reasoned.
   So this list is kept apart and read only when naming a man's country, never when drawing one. */
LEAGUE.nat.also=(()=>{ const have={}, out=[];
  (LEAGUE.nat.mix||[]).forEach(x=>have[x[0]]=1);
  EURO_FIELD.forEach(([n,c])=>{ if(!have[c]){ out.push([c,1]); have[c]=1 } });
  return out })();


/* ---- Playing the league phase ------------------------------------------------------------------------------
   Settled on Europe's OWN dice, outside the engine's _resolve. tools/measure/euro-spike.js priced the other
   path: routing a European game through _resolve needs the 31 clubs that are deliberately not in NAMES to carry
   talent.inj, talent.slope, hfa, staffAdj, confrec and rec, and once those are seeded the next throw moves
   downstream into the people system. Every subsystem keyed on NAMES would need an entry, and each feeds screens,
   stories and the ledger: the same invariant whose violation caused the styleTable bug.
   The price of this choice, stated rather than hidden: a European night has a score and a table, but no
   goalscorers and no injuries. It can be upgraded later for the user's own games alone.
   The model is calibrated on this game's OWN football, measured over 3692 league games of a played season:
   2.51 goals a game (home 1.37, away 1.14), 41% home wins, 31% draws, 29% away wins, commonest scores 1-1,
   1-0, 0-0. At equal strength the two lines below reproduce that; Elo only tilts it. */
const EURO_XG_H=1.37, EURO_XG_A=1.14, EURO_TILT=0.35, EURO_GMAX=8, EURO_TEMPO=0.33;
/* Knuth, on the league's own RNG so a season is reproducible */
function euroPois(rng,m){ const L=Math.exp(-Math.max(0.02,m)); let k=0,p=1;
  while(p>L&&k<=EURO_GMAX){ p*=rng.f(); k++ } return Math.max(0,k-1) }
function euroScore(rng,eH,eA,neutral){
  /* NO hfa term here. The 1.37 / 1.14 split above IS this game's home advantage, measured from its own league
     games, so adding LEAGUE.tuning.hfa on top counted it twice: the first cut gave home 1.78 goals a game
     against the league's 1.37, 2.94 goals a game against 2.51, and 45% home wins. */
  const d=(eH-eA)/400, m=Math.pow(10,d*EURO_TILT);
  /* Normalised, so the TILT changes who scores and not how many goals the night produces. Tilting alone
     inflates the total, because 1.37m + 1.14/m is least at m = 1 and rises either side of it, so a field as
     spread as Europe's scored 1.59 at home against the league's 1.37 (measured over 720 ties). */
  /* a neutral final gives neither side the home share: both start from the mean of the two */
  const B=neutral?(EURO_XG_H+EURO_XG_A)/2:null;
  let h=(neutral?B:EURO_XG_H)*m, a=(neutral?B:EURO_XG_A)/m;
  const k=((neutral?B*2:EURO_XG_H+EURO_XG_A))/(h+a); h*=k; a*=k;
  /* One tempo for the night, shared by both sides. Goals drawn independently are too rarely level: that gave
     23% draws against the league's own 31%, and almost no 0-0, though 0-0 is the third commonest score in the
     league's own games. A cagey match suppresses BOTH teams, which is what makes a draw, so the tempo moves
     them together. Its mean is 1, so it does not change how many goals a season holds. */
  /* 0.33 chosen by measurement over 720 ties: it puts goals a game at the league's 2.51 exactly and keeps all
     four of the league's commonest scores. It leaves draws at 24% against the league's 31%, and a wider tempo
     does not fix that honestly: 0.45 reached 26% but made 0-0 the commonest score at 14% against the league's
     11% and pushed 1-1, the league's own commonest, out of the top four. The gap is the price of settling
     matches outside the engine and is recorded in tools/measure/euro-play.js. */
  const t=Math.max(0.15,Math.min(2.2,1+rng.gauss(0,EURO_TEMPO)));
  return [euroPois(rng,h*t),euroPois(rng,a*t)];
}
/* a club's strength for a European tie: the season's own elo, which is where the league plays from */
function euroElo(sea,t){ const e=sea&&sea.elo?sea.elo[t]:null; return (e==null)?(euroStrength(t)||1800):e }

/* The eight nights, drawn once a season. sea.euro is season state only: no key of U is touched, so a career in
   progress is unaffected and the golden `universe` field cannot see it. */
/* The career's own European dice. Seeding these from the YEAR alone gave every career on earth the identical
   European season: season one's field is fixed, so Arsenal on seed 1 and Wrexham on seed 777 watched the same
   36 clubs play out the same 144 results. S.seasonSeed is derived from the career's own seed (99_app.js:1111)
   and advanced each season (1680), and it is restored with the save, so it varies by career and by year while
   still replaying identically on a reload. */
function euroSeed(u,salt){
  const c=(typeof S!=="undefined"&&S&&S.seasonSeed)?(S.seasonSeed>>>0):0;
  return ((((u&&u.year)||2026)*7919)^(c*2654435761)^salt)>>>0;
}
/* round 146 Build 2: the competition the USER's club is in this season, or null for no European football.
   A career is in at most one, which is why sea.euro stays a single record and only its identity changes. */
function euroCompFor(u,sea){
  const my=sea&&sea.userTeam;
  if(!my)return "ucl";
  const pl=NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1);
  const ord=(u&&u.euroOrder)||null;
  if(Array.isArray(ord)&&ord.length&&typeof euro2Qualified==="function"){
    const q=euro2Qualified(ord.filter(t=>pl.indexOf(t)>=0),(u&&u.euroCupWinner)||null);
    if(q[my]==="uel"||q[my]==="uecl")return q[my];
    return "ucl" }
  for(const C of ["uel","uecl"])if((EURO_FIRST[C]||[]).indexOf(my)>=0)return C;
  return "ucl" }

/* round 146 Build 2: the competition is drawn before the user's club is known, so this is where it is put
   right. Called every week and does its work once: while the competition has no results, no seeding and no
   knockout rounds in it, a career whose league place earned the Europa or Conference League has its field
   redrawn in place. A competition that has been PLAYED is never redrawn, so a save mid-season is safe, and the
   Champions League default means a club in nothing keeps exactly what Build 1 gave it. */
function euroRecomp(u,sea){
  const E=sea&&sea.euro; if(!E)return 0;
  if(E.recomp)return 0;
  if(!sea.userTeam)return 0;
  if((E.res&&E.res.length)||E.seed||(E.ko&&Object.keys(E.ko).length))return 0;
  const want=euroCompFor(u,sea);
  if(!want||want===E.comp){ E.recomp=1; return 0 }
  const draw=euroDraw(u,sea,(sea.year||2026),want);
  if(!draw||!draw.games||!draw.games.length)return 0;
  /* the squads FIRST: enrolment seats a club in the talent engine, but a NAMED man comes from u.roster, and
     without one the box score says "a forward" instead of saying who scored. */
  try{
    euroBuildPool(u,euroPoolFor(want),(sea.year||2026));
    /* and into the SEASON's own copy. sea.roster is a deep copy taken at construction (80_season.js:34), so a
       squad written to u.roster mid-season never reaches scPlayer, which reads sea.roster. Measured before
       this line: 24 men in u.roster for Eintracht Frankfurt, Bayer Leverkusen and Wolfsburg, nothing in
       sea.roster, and the box score still said "a forward" for all 15 of their goals. The Champions League
       path does not need this because euroBuild runs at career creation, before the season copies the roster. */
    if(sea.roster&&u.roster)euroPoolFor(want).forEach(([n])=>{
      if(u.roster[n]&&!sea.roster[n])sea.roster[n]=JSON.parse(JSON.stringify(u.roster[n])) });
  }catch(e){}
  E.comp=want; E.clubs=draw.clubs||null; E.english=euroEnglish(u,sea,want);
  E.fix=draw.games; E.nights=draw.nights; E.done={}; E.ko={}; E.seed=null; E.champion=null;
  E.recomp=1;
  euroEnrol(sea);
  return 1 }

function euroStart(u,sea,seed){
  if(!u||!(u.engV>=EURO_V)||!sea)return null;
  /* round 146 Build 2: which competition is this career in? The banked order decides it, by 89_euro2.js's
     rule; with no banked order (season one) the written-down entrants do, and a club in none of them gets no
     European football, which is correct. */
  /* The user's club is NOT known here: 80_season.js:58 sets sea.userTeam to null AFTER line 57 calls
     LEAGUE.post.init, and the caller fills it in later. So this draws the Champions League, exactly as Build 1
     did, and euroRecomp below redraws it for the Europa or Conference League on the first week, while the
     competition still has no results in it. */
  const comp=euroCompFor(u,sea);
  const eng=euroEnglish(u,sea,comp), draw=euroDraw(u,sea,(+seed||0),comp);
  if(!draw||!draw.games||!draw.games.length)return null;
  sea.euro={ v:EURO_V, comp:comp, clubs:draw.clubs||null, rng:new RNG(euroSeed(u,0xe0a0)),
    /* a stream of its own for the ties that are PLAYED, so a watched tie takes no numbers from the league's
       dice and still replays the same way on a reload */
    lrng:new RNG(euroSeed(u,0x117e)), english:eng,
    fix:draw.games, nights:draw.nights, res:[], done:{},
    plan:euroPlan(), ko:{}, seed:null, champion:null };
  euroEnrol(sea);
  /* euroOpen is NOT called here. 80_season.js:57 calls LEAGUE.post.init BEFORE line 58 sets userTeam, so the
     user's club is unknown at this point: the same ordering that made euroBank run 43 lines before the career's
     engine was set. The weekly hook opens the ties instead, where the club is known. */
  return sea.euro;
}

/* ---- Round 146: the user's own European ties are PLAYED, not diced ----------------------------------------
   Measured before any of this was written (tools/measure/euroreach.js): 0 of 144 ties carried live drives and
   0 of 3855 week-container games involved a continental club, so a career could win Europe without watching a
   minute of it. Against Ian's aim (full matches worth watching) that was the hole in the feature.
   ONLY the user's own ties go live, at most 17 a season. Every other tie stays on Europe's dice. */

/* The live engine reads talent.eff for BOTH clubs (80_season.js matchupElo), and eff is keyed by club, so a
   continental club has to be known to Talent or it returns NaN and the match plays garbage without throwing.
   The strength scale is NOT assumed: it is fitted here, per career, on the clubs that carry BOTH a league Elo
   and a talent rating (the English ones). Measured on 20 top-tier clubs: league Elo mean 1787 sd 200, talent
   mean 1735 sd 202, correlation 0.957, so the mapping is close to identity but it is still measured and not
   hard-coded, because a career's own ratings move. */
function euroFit(sea){
  if(!sea||!sea.talent||!sea.elo)return null;
  const w=Math.min(sea.step||0,(LEAGUE.weeks||38));
  const xs=[],ys=[];
  NAMES.forEach(t=>{ const e=sea.elo[t]; if(e==null)return;
    let f; try{ f=sea.talent.eff(t,w) }catch(er){ return }
    if(!isFinite(f))return; xs.push(e); ys.push(f) });
  if(xs.length<8)return null;
  const mean=a=>a.reduce((p,c)=>p+c,0)/a.length;
  const mx=mean(xs), my=mean(ys);
  let sxy=0,sxx=0;
  for(let i=0;i<xs.length;i++){ sxy+=(xs[i]-mx)*(ys[i]-my); sxx+=(xs[i]-mx)*(xs[i]-mx) }
  if(!(sxx>0))return null;
  const b=sxy/sxx;
  return {b:b, a:my-b*mx, n:xs.length};
}
/* Give a continental club a seat in the season's club-keyed stores.
   Why this is needed: once the user's tie is a real fixture in a week container, EVERY reader of that week
   reaches for the clubs in it. Season._resolve wanted sea.rec[loser], and LEAGUE.recText destructured
   (sea.regRec||sea.rec)[club]. Each one threw on a club outside NAMES. Patching readers one at a time is the
   wrong shape of fix, because the next reader is always one build away: this round has now hit the same fault
   six times (attrRecentre26, styleTable, Talent.active, test/sc-pb, Season._resolve, LEAGUE.recText).
   Why it is safe: the league table is built with NAMES.filter (80_season.js:383), and hfa, staffAdj, rec and
   confrec are all seeded with NAMES.forEach (lines 55 to 61), so a seated club appears in no table, no
   standings and no league count. A European tie is pushed cup-shaped, so countsInRecord never fires for it and
   the seat stays 0-0: the club is reachable, not ranked. */
function euroSeat(sea,t,elo){
  const z=(m,v)=>{ if(m&&typeof m==="object"&&m[t]===undefined)m[t]=v };
  z(sea.rec,[0,0]); z(sea.confrec,[0,0]); z(sea.regRec,[0,0]);
  z(sea.drw,0); z(sea.staffAdj,0);
  z(sea.hfa,(LEAGUE.tuning&&LEAGUE.tuning.hfa)||0);
  z(sea.elo,elo);
  /* the people and morale system keys by club too (core 93_morale.js:66): pplStep read P.run[club].n and threw.
     Seeded at the league's own neutral values, so a continental club has a morale state and no history. */
  const P=sea.ppl;
  if(P){ const y=(m,v)=>{ if(m&&typeof m==="object"&&m[t]===undefined)m[t]=v };
    y(P.fan,55); y(P.cap,null); y(P.chem,60); y(P.run,{n:0,won:null}); }
}
function euroEnrol(sea){
  const E=sea&&sea.euro; if(!E||!sea.talent||typeof sea.talent.enrol!=="function")return 0;
  const fit=euroFit(sea); if(!fit)return 0;
  let n=0;
  /* round 146 Build 2: THE COMPETITION'S OWN CLUBS. LEAGUE.euro.names is the Champions League pool alone, so
     a Europa or Conference season seated none of its 35 clubs and the first game against one threw inside
     Talent.eff (measured: Chelsea and Tottenham both died at step 4, in matchupElo by way of winProb). This is
     the same fault as the empty European box score earlier this round, in a different place. */
  const POOL=(E.clubs&&E.clubs.length)?E.clubs:((LEAGUE.euro&&LEAGUE.euro.names)||[]);
  POOL.forEach(t=>{
    if(NAMES.indexOf(t)>=0)return;                 /* a league club is already modelled */
    const elo=euroElo(sea,t);
    const base=fit.a+fit.b*elo;
    if(!isFinite(base))return;
    if(sea.talent.enrol(t,base))n++;
    euroSeat(sea,t,elo);
  });
  E.enrolled=n; E.fit=[Math.round(fit.a),Math.round(1000*fit.b)/1000,fit.n];
  return n;
}
/* Open the user's own ties as real fixtures, through the FA Cup's own door (87_cup.js cupDraw): a game pushed
   onto sea.sched with a week is materialised into sea.weeks[w].games, and that is what makes a game watchable.
   `euro` carries the fixture's index, so euroNight knows which tie the played game settles. */
function euroOpen(sea,now){
  const E=sea&&sea.euro; if(!E)return 0;
  if(!sea.sched){ E.why='no sched'; return 0 }
  const my=sea.userTeam; if(!my){ E.why='no userTeam'; return 0 }
  E.why=null;
  let n=0, late=0;
  E.fix.forEach((f,i)=>{
    if(f.home!==my&&f.away!==my)return;
    if(f.open)return;
    if(now!=null&&f.week<=now){ late++; return }   /* that night has already gone: it stays on the dice */
    f.open=1;
    /* cup:true, because a European tie has a cup tie's semantics and NOT a league game's: no league record,
       no league points, knockout rules where they apply. Pushed with cup:false it was resolved as a league
       game and Season._resolve threw on this.rec[lose][1]++, since a continental club has no league record.
       That is the fifth time this round that a club outside NAMES reached a store keyed by NAMES.
       `euro` carries the fixture index, and 87_cup.js's own harvest skips anything carrying it. */
    /* ecomp: the competition stamped on the FIXTURE, so it says which one it belongs to on its own. Resolved
       from the live season instead, a game from a past season would be labelled with this season's competition,
       which is wrong exactly in the case this round creates: a club in the Conference League whose record still
       holds last season's Champions League. */
    sea.sched.push({week:f.week, home:f.home, away:f.away, euro:i, ecomp:E.comp||"ucl", cup:true, conf:false,
      /* round 146 Build 2: the fixture's TITLE is what the game page prints after the date ("Sep 8 · Europe"),
         and it was the word "Europe" whichever competition this is. Named from the competition now, so a
         Europa night says Europa League. Seen on a phone shot, not reasoned about: that line is why this tool
         exists. */
      neutral:!!f.neutral, title:(f.title||euroTitleFor(E.comp))});
    n++;
  });
  E.opened=(E.opened||0)+n; E.late=(E.late||0)+late;
  return n;
}
/* settle one night, on Europe's own dice */
function euroNight(sea,w){
  const E=sea&&sea.euro; if(!E||E.done[w])return 0;
  const games=E.fix.filter(f=>f.week===w); if(!games.length)return 0;   // euroDraw calls it `week`, not `night`
  const wk=(sea.weeks&&sea.weeks[w]&&sea.weeks[w].games)||[];
  games.forEach(f=>{
    /* The dice are drawn for EVERY tie, the user's included, and then discarded where the tie was played.
       Drawing in the same order for the same fixtures is what keeps the other 143 ties bit-identical: skipping
       the draw would shift E.rng for every tie after it. */
    const [hp,ap]=euroScore(E.rng,euroElo(sea,f.home),euroElo(sea,f.away));
    let sh=hp, sa=ap, live=0;
    if(f.open){
      const g=wk.find(x=>x&&x.euro===E.fix.indexOf(f)&&x.hp!=null&&x.ap!=null);
      if(g){ sh=g.hp; sa=g.ap; live=1 }
    }
    E.res.push({night:w,home:f.home,away:f.away,hp:sh,ap:sa,live:live,
      winner:sh>sa?f.home:(sa>sh?f.away:null), d:sh===sa});
  });
  E.done[w]=1;
  /* once the eight league nights are done, the finishing order is frozen: every knockout pairing reads it */
  if(E.res.length>=E.fix.length&&!E.seed)E.seed=euroTable(sea).map(r=>r.team);
  return games.length;
}

/* ---- The knockout ------------------------------------------------------------------------------------------
   Pairings come from the league table and use NO dice at all: the play-off is 9 v 24 down to 16 v 17, and every
   round after it pairs the survivors by their league-phase rank. That is one less thing for a reload to have to
   replay, and it makes the table mean something.
   Two legs, settled on aggregate. The higher-ranked club is at home in the SECOND leg, which is the advantage
   the real competition gives it. Level on aggregate goes to penalties: one roll on Europe's own dice weighted
   by Elo, stored so the screen can say so rather than inventing a winner silently. */
function euroPairs(E,k,prev){
  const ord=E.seed||[];                                  // the league phase's finishing order
  const rank=t=>{ const i=ord.indexOf(t); return i<0?999:i };
  if(k==="po"){ const p=[]; for(let i=0;i<8;i++)p.push([ord[8+i],ord[23-i]]); return p }
  const live=(prev||[]).slice().sort((a,b)=>rank(a)-rank(b));
  if(k==="r16"){ const top=ord.slice(0,8), p=[];
    for(let i=0;i<8;i++)p.push([top[i],live[live.length-1-i]]); return p }
  const p=[]; for(let i=0;i<live.length/2;i++)p.push([live[i],live[live.length-1-i]]);
  return p;
}
/* penalties: the better side is likelier, never certain */
function euroPens(rng,eA,eB){
  const x=1/(1+Math.pow(10,-(eA-eB)/800));               // half the Elo weight of a match: a shoot-out is a coin with a thumb on it
  return rng.f()<x?0:1;
}
function euroKoNight(sea,w){
  const E=sea&&sea.euro; if(!E)return 0;
  /* Lazily, so a career saved before this file carried a plan still gets one. The first cut of the knockout
     played ZERO ties because the edit that stored the plan never landed, and the hook's own try/catch hid it; I
     wrote at the time that euroPlan had been read too early and captured a null, which nothing measured and
     which euroDraw's own successful call in the same construction contradicts. euroPlan uses no dice, so
     computing it later cannot change a career. */
  if(!E.plan)E.plan=euroPlan();
  if(!E.plan)return 0;
  if(E.done[w])return 0;                 // as euroNight does: a second call would re-seed the round and burn dice
  const R=E.plan.ko.find(r=>r.legs.indexOf(w)>=0); if(!R)return 0;
  const leg=R.legs.indexOf(w);
  E.ko=E.ko||{};
  /* first leg of a round: seed it from the table, or from who survived the round before */
  if(leg===0&&!E.ko[R.k]){
    const i=EURO_KO.findIndex(r=>r.k===R.k);
    const prevK=i>0?EURO_KO[i-1].k:null;
    let prev=null;
    if(R.k==="r16")prev=(E.ko["po"]||{winners:[]}).winners;
    else if(prevK)prev=(E.ko[prevK]||{winners:[]}).winners;
    E.ko[R.k]={name:R.name,ties:euroPairs(E,R.k,prev).map(([a,b])=>({a:a,b:b,legs:[],agg:[0,0],winner:null,pens:null})),winners:[]};
  }
  const K=E.ko[R.k]; if(!K)return 0;
  const neutral=(R.k==="f");
  K.ties.forEach(t=>{
    if(!t.a||!t.b)return;
    /* the higher-ranked side is at home in the second leg */
    const homeIsA=(R.legs.length===2)?(leg===1):true;
    const H=homeIsA?t.a:t.b, A=homeIsA?t.b:t.a;
    /* the dice are drawn for EVERY tie, the user's included, and then discarded where the tie was played, so
       every other tie in the round keeps the numbers it had */
    const [hp,ap]=euroScore(E.rng,euroElo(sea,H),euroElo(sea,A),neutral);
    let sh=hp, sa=ap, live=0;
    const key="ko:"+R.k+":"+K.ties.indexOf(t)+":"+leg;
    const pg=((sea.weeks&&sea.weeks[w]&&sea.weeks[w].games)||[]).find(x=>x&&x.euro===key&&x.hp!=null);
    if(pg){ sh=pg.hp; sa=pg.ap; live=1 }
    t.legs.push({night:w,home:H,away:A,hp:sh,ap:sa,live:live,
      win:(pg&&pg.winner)||null, pens:!!(pg&&pg.pens)});
    if(homeIsA){ t.agg[0]+=sh; t.agg[1]+=sa } else { t.agg[0]+=sa; t.agg[1]+=sh }
  });
  /* the round is decided once its last leg is played */
  if(leg===R.legs.length-1){
    K.winners=K.ties.map(t=>{
      if(!t.a)return t.b; if(!t.b)return t.a;
      if(t.agg[0]!==t.agg[1]){ t.winner=t.agg[0]>t.agg[1]?t.a:t.b; return t.winner }
      /* level on aggregate. If the deciding leg was the user's own and the engine settled it there (the final
         plays extra time and penalties), take THAT result: rolling again could crown the other side and
         contradict the match the player just watched. */
      const dec=t.legs[t.legs.length-1];
      if(dec&&dec.live&&dec.win&&(dec.win===t.a||dec.win===t.b)){
        if(dec.pens)t.pens=dec.win; t.winner=dec.win; return t.winner }
      const pick=euroPens(E.rng,euroElo(sea,t.a),euroElo(sea,t.b));
      t.pens=pick===0?t.a:t.b; t.winner=t.pens; return t.winner;
    }).filter(Boolean);
    if(R.k==="f")E.champion=K.winners[0]||null;
  }
  E.done[w]=1; return K.ties.length;
}

/* Europe's own tag and rule on the stake row, so a European night does not read "FA CUP". Returning null
   leaves the FA Cup's own values alone, which is every other cup-shaped game. */
/* round 146 Build 2: the words come from the fixture's own competition where it carries one, and from the
   season in progress otherwise (a fixture written before this round has no stamp). "EUROPE" is kept as the last
   fallback so a missing table cannot blank a badge. */
const euroCompInfo=g=>{
  const c=(g&&g.ecomp)||((typeof SEA!=="undefined"&&SEA&&SEA.euro)?SEA.euro.comp:null)||"ucl";
  return (typeof EURO2_COMPS!=="undefined"&&EURO2_COMPS[c])||null };
LEAGUE.cup.tagFor=function(g){ if(!g||g.euro===undefined)return null; const C=euroCompInfo(g); return C?C.tag:"EUROPE" };
/* On a European night the draw button opens Europe's own tab (round 145's extraTab, key "euro"), not the FA Cup draw. */
LEAGUE.cup.viewTabFor=function(g){ return (g&&g.euro!==undefined)?"stand:euro":null };
/* "in the Europe" is not English: the result card says "in Europe" for a European tie. */
LEAGUE.cup.inPhrase=function(g){ if(!g||g.euro===undefined)return null; const C=euroCompInfo(g); return C?("in "+C.name):"in Europe" };
/* Which European games the match engine may settle itself. The league phase is a table and a first leg
   settles nothing, so both may end level: the tie is decided on aggregate by euroKoNight, which is how the
   competition really works. The final is one match, so it keeps extra time and penalties and is decided on
   the pitch. Returning null leaves the FA Cup and every postseason game on the old rule. */
LEAGUE.cup.knockFor=function(g){
  if(!g||g.euro===undefined)return null;
  if(typeof g.euro!=="string")return false;          // league phase: a draw stands
  return g.euro.indexOf("ko:f:")===0;                 // the final only
};
LEAGUE.cup.viewLabelFor=function(g){ if(!g||g.euro===undefined)return null; const C=euroCompInfo(g); return C?("See the "+C.short+" table"):"See the European table" };
/* A continental club's country, for the line under its name on a next-game card: it has no English league
   record and no division. Returning null leaves league clubs to the normal record-and-division line. */
LEAGUE.conf.labelFor=function(t){
  if(typeof CONF!=="undefined"&&CONF[t]!==undefined)return null;
  const row=EURO_FIELD.filter(r=>r&&r[0]===t)[0]; if(!row)return null;
  return (typeof NAT_NAME!=="undefined"&&NAT_NAME[row[1]])||EURO_NAT[row[1]]||row[1];
};
/* Three of Europe's fifteen countries are not in core's NAT_NAME, so four clubs showed a bare code to the
   player (Fenerbahce and Galatasaray TUR, Shakhtar Donetsk UKR, Sabah AZE). Named here and not in NAT_NAME
   on purpose: that map also names players' nationalities in all seven games, so adding to it would move
   screens in sports this build is not touching. */
const EURO_NAT={TUR:"Turkey",UKR:"Ukraine",AZE:"Azerbaijan"};
LEAGUE.cup.ruleFor=function(g){
  if(!g||g.euro===undefined)return null;
  if(typeof g.euro==="string"&&g.euro.indexOf("ko:")===0){
    const R=g.euro.split(":")[1];
    /* the stake line already says one match at a neutral ground, so the rule adds only the rest */
    if(R==="f")return "Level after ninety: extra time, then penalties.";
    /* the stake line already says it is half a tie, so the rule gives only the rule */
    /* what actually happens: a level aggregate is settled by penalties. The match engine cannot be told the
       aggregate mid-match, so the second leg is not given extra time; saying so would promise what the game
       does not do. */
    return "Level on aggregate after the second leg: penalties.";
  }
  return "Eight nights, one table. The top eight go straight through.";
};

/* What is at stake on a European night, in words and never in numbers (Ian's rule: describe effects, don't
   show the engine). Reached because a European tie is pushed cup-shaped and so arrives at LEAGUE.cup.stake.
   A second leg reads the aggregate the player already knows from the first, which is theirs, not the engine's. */
function euroStake(my,opp,g){
  const E=(typeof SEA!=="undefined"&&SEA)?SEA.euro:null;
  const key=g&&g.euro;
  if(typeof key==="string"&&key.indexOf("ko:")===0&&E&&E.ko){
    const bit=key.split(":"), R=bit[1], ti=+bit[2], leg=+bit[3];
    const K=E.ko[R], tie=K&&K.ties&&K.ties[ti];
    const name=(K&&K.name)||"knockout round";   /* the article is added at each use */
    if(R==="f")return `The final. One match, a neutral ground, and the cup goes home with somebody tonight.`;
    if(leg===0)return `First leg of the ${esc(name)} against ${esc(opp)}. Half a tie: nothing is settled tonight.`;
    if(tie&&tie.agg){
      const mineFirst=(tie.a===my);
      const us=mineFirst?tie.agg[0]:tie.agg[1], them=mineFirst?tie.agg[1]:tie.agg[0];
      if(us>them)return `Second leg of the ${esc(name)}. You lead ${us}-${them} on aggregate. See it out.`;
      if(us<them)return `Second leg of the ${esc(name)}. You trail ${us}-${them} on aggregate. It has to come tonight.`;
      return `Second leg of the ${esc(name)}, level at ${us}-${them}. Whoever blinks goes out.`;
    }
    return `Second leg of the ${esc(name)} against ${esc(opp)}.`;
  }
  return `A European night against ${esc(opp)}. The league phase decides who survives the winter.`;
}

/* Seed a knockout round BEFORE its first leg is played, and open the user's own legs as real fixtures.
   Why it is safe: "Pairings come from the league table and use NO dice at all" (see EURO_KO above), so seeding
   a round early consumes no randomness and cannot move a single result. It has to be early because
   euroKoNight seeds lazily at the first leg, which runs AFTER that week was played, and a tie can only be
   watched if it was a fixture before the week.
   The final is a single leg at a NEUTRAL venue, which is carried onto the fixture. */
function euroKoOpen(sea,w){
  const E=sea&&sea.euro; if(!E||!sea.sched)return 0;
  const my=sea.userTeam; if(!my)return 0;
  if(!E.plan)E.plan=euroPlan();
  if(!E.plan||!E.plan.ko)return 0;
  if(!E.seed)return 0;                        /* the league phase has not finished, so nothing is seeded yet */
  let n=0;
  E.plan.ko.forEach(R=>{
    if(R.legs[0]<=w)return;                   /* that round has started: too late to open it */
    if(!E.ko[R.k]){
      const i=EURO_KO.findIndex(r=>r.k===R.k);
      const prevK=i>0?EURO_KO[i-1].k:null;
      let prev=null;
      if(R.k==="r16")prev=(E.ko["po"]||{winners:[]}).winners;
      else if(prevK)prev=(E.ko[prevK]||{winners:[]}).winners;
      if(prevK&&(!prev||!prev.length))return; /* the round before is not decided yet */
      E.ko[R.k]={name:R.name,ties:euroPairs(E,R.k,prev).map(([a,b])=>({a:a,b:b,legs:[],agg:[0,0],winner:null,pens:null})),winners:[]};
    }
    const K=E.ko[R.k], neutral=(R.k==="f");
    K.ties.forEach((t,ti)=>{
      if(t.a!==my&&t.b!==my)return;
      R.legs.forEach((lw,leg)=>{
        if(lw<=w)return;
        const homeIsA=(R.legs.length===2)?(leg===1):true;
        const H=homeIsA?t.a:t.b, A=homeIsA?t.b:t.a;
        if(!H||!A)return;
        const key="ko:"+R.k+":"+ti+":"+leg;
        if(sea.sched.some(g=>g.euro===key))return;
        sea.sched.push({week:lw, home:H, away:A, euro:key, ecomp:E.comp||"ucl", cup:true, conf:false,
          neutral:neutral, title:(R.name||euroTitleFor(E.comp))});
        n++;
      });
    });
  });
  E.koOpened=(E.koOpened||0)+n;
  return n;
}

/* the league phase table: three for a win, one for a draw, goal difference, then goals scored */
function euroTable(sea){
  const E=sea&&sea.euro; if(!E)return [];
  const T={}; const put=t=>T[t]||(T[t]={team:t,pl:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
  (E.english||[]).forEach(t=>put(t)); EURO_FIELD.forEach(([n])=>put(n));
  E.res.forEach(r=>{ const h=put(r.home), a=put(r.away);
    h.pl++; a.pl++; h.gf+=r.hp; h.ga+=r.ap; a.gf+=r.ap; a.ga+=r.hp;
    if(r.d){ h.d++; a.d++; h.pts++; a.pts++ }
    else if(r.hp>r.ap){ h.w++; a.l++; h.pts+=3 }
    else { a.w++; h.l++; a.pts+=3 }
  });
  return Object.keys(T).map(k=>T[k]).sort((x,y)=>y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf||x.team.localeCompare(y.team));
}

/* Chained, never replaced: 87_cup.js owns LEAGUE.post.init and LEAGUE.afterWeek, and this file loads after it. */
const _euroInit=LEAGUE.post.init;
LEAGUE.post.init=function(sea){ _euroInit.call(this,sea);
  try{ euroStart(U,sea,(sea.year||2026)) }catch(e){} };
const _euroAfter=LEAGUE.afterWeek;
LEAGUE.afterWeek=function(sea,w){ if(_euroAfter)_euroAfter.call(this,sea,w);
  /* Open the user's own ties for nights STILL AHEAD, every week, so a tie is a real fixture before its week is
     materialised. A night already behind us cannot be opened and stays on the dice.
     The catches here COUNT what they swallow (sea.euro.err). Empty catches in this file are how a crash in
     scEventTextIn rendered a booking as "" for a whole round without anyone seeing it. */
  /* enrolment repeats every week ON PURPOSE: it is idempotent (Talent.enrol refuses a club it knows, and a seat
     is only written where none exists), and the season's stores are not all built when post.init runs, so the
     weekly call is what guarantees a seat in each of them whatever the construction order. */
  /* BEFORE enrolment and before any tie is opened: the field may still change this week. */
  try{ euroRecomp(U,sea) }catch(e){ if(sea&&sea.euro)sea.euro.err=(sea.euro.err||0)+1 }
  try{ euroEnrol(sea) }catch(e){ if(sea&&sea.euro)sea.euro.err=(sea.euro.err||0)+1 }
  try{ euroOpen(sea,w) }catch(e){ if(sea&&sea.euro)sea.euro.err=(sea.euro.err||0)+1 }
  try{ euroNight(sea,w)||euroKoNight(sea,w) }catch(e){ if(sea&&sea.euro)sea.euro.err=(sea.euro.err||0)+1 }
  /* AFTER the night, not before it. euroNight is what freezes the league-phase table into E.seed, and
     euroKoOpen needs that seeding to know the pairings. Called first it saw no seeding on the week the league
     phase ended, and by the next week the play-off's first leg was already behind us: the user played 2 of
     their 4 knockout legs and the other 2 were diced. */
  try{ euroKoOpen(sea,w) }catch(e){ if(sea&&sea.euro)sea.euro.err=(sea.euro.err||0)+1 } };



/* ---- The trophy, the history and the card ------------------------------------------------------------------
   All three CHAIN 87_cup.js rather than replacing it: the FA Cup still celebrates, still writes its history and
   still draws its card line. This file loads after it, so the originals are captured and called. */
/* how far a club went, for the card and the history book */
function euroFate(sea,t){
  const E=sea&&sea.euro; if(!E)return null;
  if(E.champion===t)return "Winners";
  const F=(E.ko.f&&E.ko.f.ties||[])[0];
  if(F&&(F.a===t||F.b===t))return "Runners-up";
  for(let i=EURO_KO.length-2;i>=0;i--){ const K=E.ko[EURO_KO[i].k];
    if(K&&(K.ties||[]).some(x=>x.a===t||x.b===t))
      return (K.winners||[]).indexOf(t)>=0?null:"Out in the "+EURO_KO[i].name;
  }
  /* in the league phase but not in the knockout at all */
  /* round 146 Build 2: the competition's OWN 36, not the Champions League pool. Read from EURO_NAMES this
     would seat the wrong clubs in a Europa or Conference season, which is the empty box score again. */
  const T=(E.clubs&&E.clubs.length)?E.clubs.slice():(E.english||[]).concat(EURO_NAMES);
  return T.indexOf(t)>=0?"Out in the league phase":null;
}
const _euroTrophy=LEAGUE.trophyNow;
LEAGUE.trophyNow=function(sea,t){
  /* The FA Cup FIRST, which is the opposite of the obvious order and the only one that works. 97_feel.js keys
     each celebration on `SEA.year+":"+tn.key+":"+team` and trophyNow returns ONE trophy, so whichever this
     returns is the only one that can ever fire. Europe's final is step 44 and the FA Cup's is 45: with Europe
     checked first, a club winning BOTH celebrated Europe at 44 and then at 45 got {key:"euro"} again, already
     marked celebrated, so the FA Cup win passed in silence. Checking the cup first lets each fire once on its
     own night, because by step 44 cup.winner is not yet set. */
  const cup=_euroTrophy?_euroTrophy(sea,t):null;
  if(cup)return cup;
  if(sea&&sea.euro&&sea.euro.champion===t)return {key:"euro",line:euroTitleFor(sea.euro.comp)+" champions"};
  return null;
};
const _euroCard=LEAGUE.cardLine;
LEAGUE.cardLine=function(h,team){
  const e=h&&h.league&&h.league.euro;
  /* a European win outranks an FA Cup line on the card; anything less leaves the cup's own line alone */
  /* the entry's OWN competition, not the one the club is in now; an entry written before this round has none
     and falls back to the old word. */
  const en=euroTitleFor(e&&e.comp);
  if(e&&e.mine==="Winners")return (en+" CHAMPIONS").toUpperCase();
  if(e&&e.mine==="Runners-up"&&!(h.league.cup&&h.league.cup.mine==="Winners"))return en+" finalists";
  return _euroCard?_euroCard(h,team):null;
};

/* ---- The surface -------------------------------------------------------------------------------------------
   A tab of its own on the Table screen, behind LEAGUE.ui.extraTab so core carries no soccer-specific code, and
   so this touches nothing in nextUpHTML, which the rivalries work owns.
   Continental clubs are rendered as PLAIN TEXT, never through TL(): that makes a team link, and a link to a club
   with no team page would be a dead end. Their dot takes a neutral colour for the same reason, since teamColor
   reads a map keyed on NAMES. */
/* The real format: top eight go straight through, nine to twenty-four play off, the rest are out.
   These must be the stylesheet's OWN zone names. The first cut invented `zone-q` and `zone-p`, which no CSS
   matches, so the places were invisible on screen while every check passed: `screens` hashes markup and cannot
   see CSS. The stylesheet has exactly `zone-po` and `zone-down` (src/_head.html:912). */
function euroZone(i){ return i<8?"po":(i<24?"":"down") }
function euroRow(r,i,mine){
  const own=NAMES.indexOf(r.team)>=0;
  const nm=own?TL(r.team):esc(r.team);
  const col=own?teamColor(r.team):"var(--line,#444)";
  const gd=r.gf-r.ga, z=euroZone(i);   // "po" through, "down" out, nothing for the play-off places between
  return `<div class="srow${mine?" mine":""}${z?" zone-"+z:""}">`
    +`<span class="spos${i<8?" qual":""}">${i+1}</span>`
    +`<span class="dot" style="background:${col}"></span>`
    +`<span class="steam">${nm}${own?"":` <span class="sconf">${esc(euroNation(r.team)||"")}</span>`}</span>`
    +`<span class="sall">${r.w}-${r.d}-${r.l}</span>`
    +`<span class="sx">${r.gf}:${r.ga}</span>`
    +`<span class="sx">${gd>0?"+":""}${gd}</span>`
    +`<span class="sx"><b>${r.pts}</b></span></div>`;
}
function euroView(){
  const E=SEA&&SEA.euro;
  if(!E)return `<div class="cbox"><div class="chead">Europe</div><div class="note">No European football this season.</div></div>`;
  const T=euroTable(SEA), my=S.myTeam, mine=T.findIndex(r=>r.team===my);
  const played=E.res.length, left=E.fix.length-played;
  const koPlayed=Object.keys(E.ko||{}).length;
  let h=`<div class="dateline"><h2>${esc(euroNameNow())}</h2><span>${E.champion?"won by "+esc(E.champion)
    :koPlayed?"the knockout":played+" of "+E.fix.length+" played"}</span></div>`;
  /* where the user's own club stands, said in words, since that is the question they open this tab to ask */
  if(mine>=0){ const r=T[mine], need=euroZone(mine);
    h+=`<div class="note">${TL(my)} are ${mine+1}${euroOrd(mine+1)} on ${r.pts} point${r.pts===1?"":"s"}`
      +(r.pl?` from ${r.pl} game${r.pl===1?"":"s"}`:"")
      +(left?`, ${need==="po"?"inside the eight that go straight through":need===""?"in the play-off places":"outside the places"}.`:`.`)
      +`</div>`;
  } else if(E.english&&E.english.length){
    h+=`<div class="note">England sent ${E.english.map(t=>TL(t)).join(", ")}. You are not in it this season.</div>`;
  }
  /* the knockout, above the table once it has started: the champion is the thing a player wants first */
  if(E.champion){
    const F=(E.ko.f&&E.ko.f.ties||[])[0], L=F?F.legs[0]:null, other=F?(F.winner===F.a?F.b:F.a):null;
    /* the WINNER's goals first, whichever end they played: printing hp-ap flatly read "Inter beat Bayern 0-1" */
    const cw=L?(L.home===E.champion?L.hp:L.ap):0, cl=L?(L.home===E.champion?L.ap:L.hp):0;
    h+=`<div class="cbox"><div class="chead">${esc(euroNameNow())} champions</div>`
      +`<div class="srow mine"><span class="steam"><b>${NAMES.indexOf(E.champion)>=0?TL(E.champion):esc(E.champion)}</b>`
      +(L?` beat ${NAMES.indexOf(other)>=0?TL(other):esc(other)} ${cw}-${cl}`
          +(F.pens?" on penalties":"")+" in the final":"")+`</span></div></div>`;
  }
  if(E.ko&&Object.keys(E.ko).length){
    h+=`<div class="cbox"><div class="chead">The knockout</div>`;
    EURO_KO.forEach(R=>{ const K=E.ko[R.k]; if(!K||!K.ties.length)return;
      h+=`<div class="srow shead"><span class="steam">${esc(R.name[0].toUpperCase()+R.name.slice(1))}</span></div>`;
      K.ties.forEach(t=>{ const own=t.a===my||t.b===my;
        const nm=x=>NAMES.indexOf(x)>=0?TL(x):esc(x||"");
        /* in the LABEL's order, a then b, not the ground's: the first leg is at b's ground, so printing it
           home-away under an "a v b" label read "A v B 0-2, 1-0" beside an aggregate of 3-0. */
        const legs=t.legs.map(l=>(l.home===t.a?l.hp+"-"+l.ap:l.ap+"-"+l.hp)).join(", ");
        const done=t.winner?`<b>${esc(t.winner)}</b> through${t.pens?" on penalties":""}`:(t.legs.length?"level":"to play");
        h+=`<div class="srow${own?" mine":""}"><span class="steam">${nm(t.a)} v ${nm(t.b)}`
          +(legs?` <span class="sconf">${legs}</span>`:"")+`</span>`
          +`<span class="sall">${t.legs.length===2?t.agg[0]+"-"+t.agg[1]:""}</span>`
          +`<span class="sx">${done}</span></div>`;
      });
    });
    h+=`</div>`;
  }
  h+=`<div class="cbox"><div class="chead">The league phase</div>`
    +`<div class="srow shead"><span class="spos">#</span><span class="dot" style="opacity:0"></span>`
    +`<span class="steam">Club</span><span class="sall">W-D-L</span><span class="sx">Goals</span>`
    +`<span class="sx">GD</span><span class="sx">Pts</span></div>`;
  T.forEach((r,i)=>{ h+=euroRow(r,i,r.team===my) });
  h+=`</div>`;
  /* the latest night's results, which is the other thing they came for */
  const nights=Object.keys(E.done).map(Number).sort((a,b)=>a-b);
  const last=nights.length?nights[nights.length-1]:null;
  if(last!=null){
    const rs=E.res.filter(r=>r.night===last);
    h+=`<div class="cbox"><div class="chead">Matchday ${nights.length}${(LEAGUE.dates||[])[last]?", "+esc(LEAGUE.dates[last]):""}</div>`;
    rs.forEach(r=>{ const own=r.home===my||r.away===my;
      h+=`<div class="srow${own?" mine":""}"><span class="steam">`
        +`${NAMES.indexOf(r.home)>=0?TL(r.home):esc(r.home)} <b>${r.hp}-${r.ap}</b> `
        +`${NAMES.indexOf(r.away)>=0?TL(r.away):esc(r.away)}</span></div>`;
    });
    h+=`</div>`;
  }
  return h;
}

/* soccer-only, and a hook of its own rather than widening LEAGUE.cup: core reads LEAGUE.cup as a single thing
   (pro basketball reads it too, and `LEAGUE.cup.rounds[g.round+1]` would print FA Cup round names over a
   European result). */
LEAGUE.euro={ v:EURO_V, on:euroOn, field:EURO_FIELD, names:EURO_NAMES, is:euroIs,
  nation:euroNation, strength:euroStrength, build:euroBuild,
  matches:EURO_MATCHES, size:EURO_SIZE, english:euroEnglish, bank:euroBank, start:euroStart, night:euroNight, table:euroTable, score:euroScore, plan:euroPlan, ko:EURO_KO, koNight:euroKoNight, pairs:euroPairs, view:euroView, zone:euroZone, nights:euroNights, draw:euroDraw };
