/* Weather, engine 53. Ian, Tier 1 item 5: "Is weather built into the games? It should be if not. I haven't seen it."
   Measured before this was written: there was no weather anywhere in the source.

   THE CONTRACT THIS HAS TO KEEP, and the reason it draws no random number.
   A computer game is replayed from a stored copy of its options (core 80_season.js:271 keeps
   {ra,rs,eh,ea,go,ph,pa} in `_rp`, and core 96_moments.js:311 plays it again from `go`). That copy is NOT saved: a
   load replays the season and keeps it again. So anything in `go` must be a pure function of things that survive a
   reload, or the weather would change under a replay and the replay would no longer match the game it is replaying.
   Hence: no `this.rng`, no Math.random, no Date. The only inputs are the clubs, the year, the step and the career's
   own seed, hashed. The same call for the same fixture always gives the same sky, which is also what lets a
   forecast be shown before the match is played.

   Indoor sports get nothing at all: basketball and hockey are played inside, and they are the control group that
   proves this build did not disturb a sport it never touched. */

const WX_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* A city's climate is one letter, set per league in src/leagues/<lg>/05_league.js. Unknown cities read as "M",
   which is the mild default, so a league with no table still works and simply has unremarkable weather.
      N cold north      M mild            S warm south      D desert
      W wet maritime    C dry continental */
const WX_ZONE={
  /* [ coldest month mean F, warmest month mean F, wet 0-3, windy 0-3 ] */
  N:[22,71,2,2], M:[34,78,2,1], S:[54,88,2,1], D:[48,100,0,1], W:[40,66,3,2], C:[20,76,1,3] };

function wxEngine(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=53 }

/* The month a step is played in. LEAGUE.dates is "Sep 10" style and covers the regular season only, so a
   postseason step reads as the month after the last listed date rather than falling off the end. */
function wxMonth(step){
  const D=(typeof LEAGUE!=="undefined"&&LEAGUE.dates)||[];
  const d=String(D[step]||"");
  let m=WX_MON.indexOf(d.split(" ")[0]);
  if(m>=0)return m;
  const last=String(D[D.length-1]||"");
  const lm=WX_MON.indexOf(last.split(" ")[0]);
  if(lm<0)return 6;
  const over=Math.max(0,step-(D.length-1));
  return (lm+Math.min(3,over))%12 }

/* Pure. Returns null where there is no weather to have: an indoor sport, or an engine below 53. */
function wxFor(home,away,year,step){
  if(!wxEngine())return null;
  if(typeof LEAGUE==="undefined"||!LEAGUE.outdoor)return null;
  const dome=(LEAGUE.domes||[]).indexOf(home)>=0;
  const mon=wxMonth(step);
  const seed=(typeof S!=="undefined"&&S&&S.seed)||0;
  const h=strHash(home+"|"+away+"|"+year+"|"+step+"|"+seed+"|wx");
  const pick=(k,n)=>Math.floor(((h>>>(k*5))%1024)/1024*n);       /* separate bits per question, so one roll does not drag the rest */
  if(dome)return {kind:"dome",sev:0,temp:70,wind:0,mon:mon,dome:true};

  const z=(LEAGUE.climate&&LEAGUE.climate[home])||LEAGUE.climateDefault||"M";
  const Z=WX_ZONE[z]||WX_ZONE.M;
  /* temperature: a cosine over the year between the zone's coldest and warmest means, then a few degrees of day
     to day variation. July is the peak, January the trough. */
  const mid=(Z[0]+Z[1])/2, amp=(Z[1]-Z[0])/2;
  const season=-Math.cos((mon-0)/12*2*Math.PI);                   /* -1 in January, +1 in July */
  const temp=Math.round(mid+amp*season+(pick(0,15)-7));
  const wind=Math.round(2+pick(1,9)+Z[3]*2);                      /* mph, a touch windier in windy zones */
  const wet=pick(2,100)<12+Z[2]*9;                                /* does precipitation fall at all */

  let kind="clear", sev=0;
  if(wet){ kind=temp<=34?"snow":"rain"; sev=pick(3,100)<28?2:1 }
  else if(temp>=93){ kind="heat"; sev=temp>=100?2:1 }
  else if(temp<=20){ kind="cold"; sev=temp<=8?2:1 }
  else if(wind>=20){ kind="wind"; sev=wind>=26?2:1 }
  return {kind:kind,sev:sev,temp:temp,wind:wind,mon:mon,dome:false} }

/* What the player is told. No numbers beyond the thermometer, and nothing about what it suits: CLAUDE.md says the
   game never tells the player which plan is best. */
function wxWords(w){
  if(!w)return "";
  if(w.dome)return "Indoors, under the roof";
  const t=w.temp+"°F";
  if(w.kind==="snow")return (w.sev>1?"Heavy snow":"Snow")+", "+t;
  if(w.kind==="rain")return (w.sev>1?"Heavy rain":"Rain")+", "+t;
  if(w.kind==="heat")return (w.sev>1?"Fierce heat":"Hot")+", "+t;
  if(w.kind==="cold")return (w.sev>1?"Bitter cold":"Cold")+", "+t;
  if(w.kind==="wind")return (w.sev>1?"A strong wind":"Windy")+", "+t;
  return "Clear, "+t }

/* The conditions as a line for the live screen. Drawn from core rather than from each sport's board, so one
   insertion serves football, baseball and soccer and the three indoor games are untouched by construction. */
function wxLiveHTML(){
  if(typeof live==="undefined"||!live||!live.g)return "";
  const g=live.g, at=(g.neutral&&g.site)?g.site:g.home;
  const step=(live.w!=null)?live.w:((typeof SEA!=="undefined"&&SEA)?SEA.step:0);
  const year=(typeof SEA!=="undefined"&&SEA)?SEA.year:0;
  const w=wxFor(at,g.away,year,step);
  return w?`<div class="wxline wxlive">${wxWords(w)}</div>`:"" }
