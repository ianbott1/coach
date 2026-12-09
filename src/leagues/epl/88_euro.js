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
const EURO_FIELD=[
  ["Real Castilla","ESP",73],["Atlético Carpetana","ESP",70],["Sevilla Verde","ESP",66],["Bilbao Athletic","ESP",63],
  ["Internazionale Milano Nord","ITA",72],["Juventus Torino Vecchia","ITA",70],["Roma Lupi","ITA",67],["Napoli Vesuvio","ITA",66],
  ["Bayern München Süd","GER",74],["Dortmund Gelb","GER",69],["Leipzig Rot","GER",66],["Leverkusen Werk","GER",65],
  ["Paris Olympique","FRA",72],["Marseille Vieux-Port","FRA",66],["Lyon Rhône","FRA",64],["Monaco Rocher","FRA",63],
  ["Benfica Lisboa","POR",68],["Porto Douro","POR",67],["Sporting Alvalade","POR",65],
  ["Ajax Amsterdam Noord","NED",67],["PSV Eindhoven Licht","NED",65],["Feyenoord Maas","NED",63],
  ["Olympiakos Pireas","GRE",61],["Panathinaikos Trifylli","GRE",59],
  ["Celtic Parkhead","SCO",63],["Rangers Govan","SCO",62],
  ["København Blå","DEN",60],["Bodø Nord","NOR",59],["Malmö Himmel","SWE",58],
  ["Praha Slavia Rudá","CZE",60],["Beograd Crveni","SRB",58]
];
const EURO_NAMES=EURO_FIELD.map(c=>c[0]);
const euroIs=t=>EURO_NAMES.indexOf(t)>=0;
const euroStrength=t=>{ const c=EURO_FIELD.find(x=>x[0]===t); return c?c[2]:0 };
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

/* soccer-only, and a hook of its own rather than widening LEAGUE.cup: core reads LEAGUE.cup as a single thing
   (pro basketball reads it too, and `LEAGUE.cup.rounds[g.round+1]` would print FA Cup round names over a
   European result). */
LEAGUE.euro={ v:EURO_V, on:euroOn, field:EURO_FIELD, names:EURO_NAMES, is:euroIs,
  nation:euroNation, strength:euroStrength, build:euroBuild };
