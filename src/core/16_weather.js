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
  /* 1 January 2027, from 60.9998: baseball's year begins on the 25th of March and was played in the cold of the 1st (31 degrees on opening day in Cleveland): there the day counts too, up to July (the summer holds on into September) */
  const day=mon<7&&ENGINE_V>=60.9998&&typeof SPORT!=="undefined"&&SPORT.id==="baseball"?Math.max(0,Math.min(30,(+(String((LEAGUE.dates||[])[step]||"").split(" ")[1])||1)-1))/30.5:0;
  const season=-Math.cos((mon+day)/12*2*Math.PI);                 /* -1 in January, +1 in July */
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
  /* round 154: the same resolver the field is painted from, so the words and the sky always agree */
  const w=(typeof wxLiveNow==="function")?wxLiveNow():null;
  return w?`<div class="wxline wxlive">${wxWords(w)}</div>`:"" }

/* ---- Round 154: weather you can SEE ------------------------------------------------------------------------
   Ian, 14 December: "do the fields look different now when it is raining, snowing etc?" They did not. Weather was
   three lines of text and an effect on play, while the pitch, field and ballpark were drawn the same in a blizzard
   as in clear sun. This is the shared skin all four outdoor games draw, so a snowy night looks like the same night
   in every sport.

   Determinism matters as much as the look. The match record (_rp) is NOT saved: a load replays the season, so
   anything drawn from a match must be a pure function of what survives a reload. These particles are placed from
   strHash over the same inputs the weather itself uses, never from Math.random, never from a clock. A replay of a
   February match in Buffalo snows exactly as it snowed. */
function wxV54(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=54 }

/* The live match's weather, or null. Shared by the text line and the drawing so the two can never disagree. */
function wxLiveNow(){
  if(typeof reelSky==="function"){ const q=reelSky(); if(q!==undefined)return q }   /* a play of the season's reel is drawn under the sky it was played under */
  /* Round 154, and a fault the football session measured, not me: this read `live` alone, so a REWATCH or another
     club's replay drew a clear field while the line of text above it still named snow. A contradiction on screen is
     worse than drawing nothing, so the text line and the painters now resolve through this one function and cannot
     disagree. A rewatch carries its own step (watch.step, set right after startWatch at every call site). The year
     is the season in progress, which is right for a replay of this season's games, and replayGame only replays
     those; a rewatch of an older season would name the wrong sky, and no path reaches one. */
  const pick=(g,step)=>{ if(!g)return null;
    const at=(g.neutral&&g.site)?g.site:g.home;
    const year=(typeof SEA!=="undefined"&&SEA)?SEA.year:0;
    return wxFor(at,g.away,year,step) };
  if(typeof live!=="undefined"&&live&&live.g)
    return pick(live.g,(live.w!=null)?live.w:((typeof SEA!=="undefined"&&SEA)?SEA.step:0));
  if(typeof watch!=="undefined"&&watch&&watch.g&&watch.step!=null)return pick(watch.g,watch.step);
  return null }

/* How the sky sits on the ground. tint is laid over the playing surface at alpha a; fall is the particle kind.
   Severity 2 is plainly heavier than severity 1 in every row, which is the thing a player actually notices. */
const WX_SKIN={
  clear:[{tint:"#FFF3C4",a:0.00,fall:null,n:0},{tint:"#FFF3C4",a:0.00,fall:null,n:0}],
  dome: [{tint:"#FFFFFF",a:0.00,fall:null,n:0},{tint:"#FFFFFF",a:0.00,fall:null,n:0}],
  rain: [{tint:"#1B3A52",a:0.22,fall:"rain",n:44},{tint:"#10273A",a:0.36,fall:"rain",n:96}],
  snow: [{tint:"#E4EDF6",a:0.34,fall:"snow",n:90},{tint:"#F2F7FB",a:0.56,fall:"snow",n:190}],   /* round 154: looked at, not just counted. Snow SETTLES, so the ground goes white; at 0.26 and 0.42 the pitch still read as an ordinary green day with white dots on it. */
  heat: [{tint:"#FFB24D",a:0.10,fall:"haze",n:7},{tint:"#FF8A2B",a:0.17,fall:"haze",n:11}],
  cold: [{tint:"#9FC2E8",a:0.13,fall:null,n:0},{tint:"#7FAEE0",a:0.21,fall:null,n:0}],
  wind: [{tint:"#CBD8C9",a:0.07,fall:"gust",n:5},{tint:"#BCCCBA",a:0.12,fall:"gust",n:9}] };

function wxSkin(w){ if(!w||!wxV54())return null;
  const row=WX_SKIN[w.kind]; if(!row)return null;
  const s=row[Math.max(0,Math.min(1,(w.sev||1)-1))];
  return (s&&s.a>0)||(s&&s.fall)?s:null }

/* The layer itself, for an SVG of W by H user units. Call it LAST so it sits over the surface and under nothing.
   `tag` separates one surface's particles from another's on the same screen, so a diamond and an inset do not get
   identical snow. Wind leans the rain: a 30mph crosswind is visible in the streaks. */
function wxLayerSVG(w,W,H,tag){
  const s=wxSkin(w); if(!s)return "";
  const key=(w.kind||"")+"|"+(w.sev||0)+"|"+(w.temp||0)+"|"+(w.wind||0)+"|"+(tag||"")+"|wxfx";
  const h0=strHash(key), rnd=(i,k,n)=>{ const v=strHash(key+"|"+i+"|"+k); return (v>>>0)%n };
  const lean=Math.max(-0.55,Math.min(0.55,((w.wind||0)-10)/40));
  let out=`<g class="wxfx" aria-hidden="true" style="--wxh:${H}px">`;
  if(s.a>0)out+=`<rect x="0" y="0" width="${W}" height="${H}" fill="${s.tint}" opacity="${s.a}"/>`;
  for(let i=0;i<s.n;i++){
    const x=rnd(i,"x",1000)/1000*W, y=rnd(i,"y",1000)/1000*H, d=(rnd(i,"d",900)/1000).toFixed(2);
    if(s.fall==="rain"){ const len=(H*0.055)*(1+rnd(i,"l",60)/100);
      out+=`<line class="wxp wxrain" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x+len*lean).toFixed(1)}" y2="${(y+len).toFixed(1)}" style="animation-delay:-${d}s"/>` }
    else if(s.fall==="snow"){ const r=(H*0.008)*(1+rnd(i,"r",120)/100);
      out+=`<circle class="wxp wxsnow" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" style="animation-delay:-${d}s"/>` }
    else if(s.fall==="haze"){ const ry=H*0.012;
      out+=`<ellipse class="wxp wxhaze" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(W*0.09).toFixed(1)}" ry="${ry.toFixed(1)}" style="animation-delay:-${d}s"/>` }
    else if(s.fall==="gust"){ const len=W*0.16;
      out+=`<line class="wxp wxgust" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x+len).toFixed(1)}" y2="${(y-len*0.08).toFixed(1)}" style="animation-delay:-${d}s"/>` } }
  return out+"</g>" }

/* WHERE THE WEATHER IS ACTUALLY DRAWN, and a correction to my own first cut.

   I put the SVG layer above into fieldSVG in soccer and baseball, rebuilt, and measured: 26 live matches with
   precipitation, 0 of them drawing it. The check was right and the code was in the wrong place. fieldSVG has NO
   CALLERS in either sport, so I had skinned a screen nobody draws, and the live surface is a 2D CANVAS (HL.cv in
   core/97_highlights.js, painted by HL_SPORT.pitch). The SVG helper is kept because it is correct and cheap and
   the two fieldSVG call sites guard it with typeof, but the canvas is what a player sees.

   Painting on the canvas has a real advantage: core/97_highlights.js:252 is the ONE place every sport's clip draws
   its surface, so all four outdoor games are covered by a single call, and the indoor games are covered for free
   because wxFor already returns null wherever LEAGUE.outdoor is false.

   Particle positions are a pure function of (weather, index, t), so the same frame of the same match draws the same
   sky twice. wxFallAt is separated from the painting so that determinism can be measured without reading pixels. */
function wxFallAt(w,W,H,t){
  const s=wxSkin(w); if(!s||!s.fall)return [];
  const key=(w.kind||"")+"|"+(w.sev||0)+"|"+(w.temp||0)+"|"+(w.wind||0)+"|wxfx";
  /* Round 154, found by LOOKING at it rather than counting pixels: strHash(key|i|"x") and strHash(key|i|"y") differ
     by one character, so for sequential i the two came out correlated and the flakes fell on a visible diagonal
     corridor across the pitch. One hash per particle, scrambled per field, decorrelates them. */
  const mix=(v,k)=>{ let z=(v+Math.imul(0x9E3779B9,k+1))>>>0;
    z=Math.imul(z^(z>>>16),0x21F0AAAD)>>>0; z=Math.imul(z^(z>>>15),0x735A2D97)>>>0; return (z^(z>>>15))>>>0 };
  const H0=strHash(key+"|"+0)>>>0;
  const rnd=(i,k,n)=>mix((H0+Math.imul(i,0x27D4EB2F))>>>0, k.charCodeAt(0))%n;
  const lean=Math.max(-0.55,Math.min(0.55,((w.wind||0)-10)/40));
  const T=(typeof t==="number"&&isFinite(t))?t:0, out=[];
  for(let i=0;i<s.n;i++){
    const x0=rnd(i,"x",1000)/1000, y0=rnd(i,"y",1000)/1000, sp=0.55+rnd(i,"s",80)/100;
    let f=y0;
    if(s.fall==="rain")f=(y0+T*2.1*sp)%1;
    else if(s.fall==="snow")f=(y0+T*0.42*sp)%1;
    /* round 154: the sway phase was Math.sin((T*1.3+i)*1.7), keyed to the INDEX, so neighbouring flakes moved
       together and the snow banded into visible diagonal stripes. The phase is now the flake's own hash. */
    const ph=rnd(i,"p",628)/100, sway=s.fall==="snow"?Math.sin(T*1.3+ph)*(W*0.012):0;
    out.push({ x:x0*W+sway+(s.fall==="rain"?f*H*lean:0), y:f*H,
               len:s.fall==="rain"?H*0.055*(1+rnd(i,"l",60)/100):0,
               r:s.fall==="snow"?H*0.0035*(1+rnd(i,"r",170)/100):0,
               /* depth: a flake near the camera is bigger and brighter, one far off is small and faint. Uniformly
                  opaque circles of one size read as scattered dots rather than as falling snow. */
               o:s.fall==="snow"?0.38+rnd(i,"o",55)/100:1, lean:lean, i:i }) }
  return out }

/* The tint, laid straight after the surface, so the players are drawn on top of the weather and not under it. */
function wxPaintTint(x,W,H){
  const w=(typeof wxLiveNow==="function")?wxLiveNow():null, s=wxSkin(w);
  if(!s||!(s.a>0)||!x)return false;
  try{ x.save(); x.globalAlpha=s.a; x.fillStyle=s.tint; x.fillRect(0,0,W,H); x.restore() }catch(e){ return false }
  return true }

/* Round 154: re-lay the sky on a piece of the surface that was drawn LATE. The tint goes down straight after the
   pitch so the players are on top of the weather, but a sport that paints part of its own surface from frame(),
   after the tint, paints the weather off it again. Football's end zones do exactly that: measured by the football
   session, the field whitened 41 to 52% in heavy snow while the end zones whitened 1 to 14%, so the snow stopped
   dead at the goal lines. Any surface piece drawn after the tint calls this on its own rect. */
function wxPaintTintRect(x,X,Y,W,H){
  if(typeof M3!=="undefined"&&M3&&(M3.paint||M3.rec)){ const q=wxLiveNow(); if(q&&q.kind==="snow")return }   /* the 3D field has snow of its own lying on it */
  const w=(typeof wxLiveNow==="function")?wxLiveNow():null, s=wxSkin(w);
  if(!s||!(s.a>0)||!x)return false;
  try{ x.save(); x.globalAlpha=s.a; x.fillStyle=s.tint; x.fillRect(X,Y,W,H); x.restore() }catch(e){ return false }
  return true }

/* The falling, laid over everything, because rain between the camera and the pitch is what reads as rain. */
function wxPaintFall(x,W,H,t){
  const w=(typeof wxLiveNow==="function")?wxLiveNow():null, s=wxSkin(w);
  if(!s||!s.fall||!x)return 0;
  const ps=wxFallAt(w,W,H,t); if(!ps.length)return 0;
  try{ x.save();
    if(s.fall==="rain"){ x.strokeStyle="rgba(207,230,255,0.55)"; x.lineWidth=Math.max(0.8,H*0.004); x.lineCap="round";
      x.beginPath(); ps.forEach(p=>{ x.moveTo(p.x,p.y); x.lineTo(p.x+p.len*p.lean,p.y+p.len) }); x.stroke() }
    else if(s.fall==="snow"){
      ps.forEach(p=>{ x.globalAlpha=p.o; x.fillStyle="#FFFFFF"; x.beginPath(); x.arc(p.x,p.y,p.r,0,6.2832); x.fill() }); x.globalAlpha=1 }
    else if(s.fall==="haze"){ x.fillStyle="rgba(255,217,160,0.13)";
      ps.forEach(p=>{ x.beginPath(); x.ellipse(p.x,p.y,W*0.09,H*0.012,0,0,6.2832); x.fill() }) }
    else if(s.fall==="gust"){ x.strokeStyle="rgba(255,255,255,0.22)"; x.lineWidth=Math.max(0.6,H*0.003); x.lineCap="round";
      x.beginPath(); ps.forEach(p=>{ const L=W*0.16; x.moveTo(p.x,p.y); x.lineTo(p.x+L,p.y-L*0.08) }); x.stroke() }
    x.restore() }catch(e){ return 0 }
  return ps.length }
