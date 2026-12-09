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
const euroIs=t=>EURO_NAMES.indexOf(t)>=0;
const euroStrength=t=>{ const c=EURO_FIELD.find(x=>x[0]===t); return c?c[2]:0 };
const euroCoeff=t=>{ const c=EURO_FIELD.find(x=>x[0]===t); return c?c[3]:0 };
const euroNation=t=>{ const c=EURO_FIELD.find(x=>x[0]===t); return c?c[1]:null };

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
function euroEnglish(u,sea){
  const pl=NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1);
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
  if(!u||!(u.engV>=EURO_V)||!sea)return 0;
  const pl=NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1);
  if(pl.length<5||typeof LEAGUE.position!=="function")return 0;
  const ord=pl.slice().map(t=>[t,LEAGUE.position(t)||999]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  u.euroQual=ord.slice(0,5);
  return u.euroQual.length;
}

/* the nights this season can use, in order */
function euroNights(){
  const cup=(typeof CUP_ROUNDS!=="undefined")?CUP_ROUNDS.map(r=>r.week):[];
  const shut=(typeof tdLastOpen==="function")?tdLastOpen():-1;
  const out=[];
  for(let w=1;w<LEAGUE.weeks;w++){ if(cup.indexOf(w)>=0||w===shut)continue; out.push(w) }
  return out;
}

/* Eight opponents each, nobody twice, nobody playing two European games on one night. The circle method, so
   those properties hold by construction rather than by a search that can fail: one club is fixed and the rest
   rotate, which is a round-robin, and eight of its thirty-five rounds are played.
   The first version of this paired by shuffling and searching, and chose home and away with two separate coin
   flips, which let a club be drawn as both sides; the "fix" for that then took an arbitrary other opponent and
   corrupted the pairings. The probe read 69 pairs drawn twice, clubs playing between three and twelve games, and
   54 clubs out twice on one night. It also had every night inside the season's first nine weeks. */
function euroDraw(u,sea,seed){
  if(!u||!(u.engV>=EURO_V))return null;
  const clubs=euroEnglish(u,sea).concat(EURO_NAMES);
  if(clubs.length!==EURO_SIZE)return null;
  const rng=new RNG((((+seed||0)*31)^0x3a70)>>>0);
  const nights=euroNights(); if(nights.length<EURO_MATCHES)return null;
  /* the order the clubs sit in the circle is the one thing the seed decides */
  const C=clubs.slice();
  for(let i=C.length-1;i>0;i--){ const j=rng.int(i+1); const x=C[i]; C[i]=C[j]; C[j]=x }
  const n=C.length, fixed=n-1, games=[];
  /* spread the eight nights across the whole of the season's free steps, not its opening weeks */
  const used=[];
  for(let r=0;r<EURO_MATCHES;r++)used.push(nights[Math.floor(r*nights.length/EURO_MATCHES)]);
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

/* soccer-only, and a hook of its own rather than widening LEAGUE.cup: core reads LEAGUE.cup as a single thing
   (pro basketball reads it too, and `LEAGUE.cup.rounds[g.round+1]` would print FA Cup round names over a
   European result). */
LEAGUE.euro={ v:EURO_V, on:euroOn, field:EURO_FIELD, names:EURO_NAMES, is:euroIs,
  nation:euroNation, strength:euroStrength, build:euroBuild,
  matches:EURO_MATCHES, size:EURO_SIZE, english:euroEnglish, bank:euroBank, nights:euroNights, draw:euroDraw };
