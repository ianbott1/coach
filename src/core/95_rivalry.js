/* ============ rivalries you can feel (round 143) ============
   What the game card says when the next fixture is a rivalry: which rivalry it is, the head-to-head
   record as it stands with the games already played, the run one side is on, and a revenge line
   where the last meeting was a defeat. Grokbot's reason is the one that matters: a reason to watch
   game 37 of 82.

   All of it is READ, never stored. The club-against-club series is already banked at the end of
   each season (LEAGUE.rivals.record, called from endSeason), and the meetings since are counted off
   SEA.weeks and the postseason containers, the way natOf derives a nationality without storing it.
   No save field moves and nothing here is gated on the engine: an old career opened on this build
   plays exactly the games it always played, described better.

   Two things this fixes as well as adds. The card's old series line was computed from U.series
   alone, which is banked at the end of a season, so it excluded the meetings of the season you are
   in: college basketball's card read "4-2 in the series" with the clubs at 5-2 including the game
   just played, and soccer's read "0-2-1" at 1-2-1 (tools/measure/rival-surface.js on e61fdbc). And
   it was drawn only where the sport names its rivalries, so pro football, pro basketball, hockey
   and baseball had no rivalry record on the card at all.

   The record is the career's own: U.series starts empty when a career does, so it counts the
   meetings this coach's world has played and not a century of them. Hence "your first meeting" and
   not "the first meeting", which read as a plain falsehood on Alabama against Auburn. */

/* A division is a rivalry only where the club also plays outside it. In soccer every league fixture
   is a division fixture, so there the division is the league and not a rivalry, and only the named
   derbies count. Read off the schedule, so a realignment or a promotion answers for itself. */
function rivDivPlays(team){
  if(typeof SEA==="undefined"||!SEA||!SEA.sched||typeof CONF==="undefined")return false;
  const seen=new Set();
  SEA.sched.forEach(g=>{ if(g.cup)return;
    if(g.home===team)seen.add(g.away); else if(g.away===team)seen.add(g.home) });
  let inDiv=0; seen.forEach(o=>{ if(CONF[o]===CONF[team])inDiv++ });
  return seen.size>inDiv;
}

/* What this fixture is, in the league's own terms: a named rivalry, else the division. */
function rivalryOf(a,b){
  if(!a||!b||a===b||typeof LEAGUE==="undefined"||!LEAGUE.rivals)return null;
  const nm=LEAGUE.rivals.name&&LEAGUE.rivals.name(a,b);
  if(nm)return {label:nm.charAt(0).toUpperCase()+nm.slice(1),named:true};
  if(!rivDivPlays(a))return null;
  const hit=((LEAGUE.rivals.of||{})[a]||[]).find(x=>x.o===b);
  /* the division's own name, with nothing added: Ian's call, 9 December. "AFC West rivals" said nothing the
     Rivalries heading above it does not, and the plain name is what the schedule row and the game card already
     show, so all three now read the same string. A named rivalry still reads its name. */
  return (hit&&hit.n)?{label:hit.n,named:false}:null;
}

/* This season's completed meetings between the two, oldest first. */
function rivalryMeetings(a,b){
  const out=[], seen=new Set();
  const pair=g=>(g.home===a&&g.away===b)||(g.home===b&&g.away===a);
  (SEA.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{
    if(!g||seen.has(g)||g.hp===undefined||!pair(g))return; seen.add(g); out.push(g) }));
  if(typeof SEA.postGamesFor==="function")SEA.postGamesFor(a).forEach(x=>{
    const g=x&&(x[0]||x);
    if(g&&g.hp!==undefined&&!seen.has(g)&&pair(g)){ seen.add(g); out.push(g) } });
  return out;
}

/* The record as it stands: the seasons already banked, plus the meetings since. `runs` is the
   results most recent first, so the streak is the run at its head. */
function rivalryRecord(my,opp){
  const s=(LEAGUE.rivals.series&&typeof U!=="undefined"&&U)?LEAGUE.rivals.series(U,my,opp):null;
  let w=s?(s.w||0):0, l=s?(s.l||0):0, d=s?(s.d||0):0;
  /* U.series has no year guard of its own, so once a season is banked its games must not be
     counted a second time off SEA.weeks */
  const banked=!!(s&&s.games&&s.games.some(g=>g.y===SEA.year));
  const mine=banked?[]:rivalryMeetings(my,opp);
  const res=g=>g.winner===my?1:(g.winner&&!g.draw&&g.winner!=="draw")?0:0.5;
  mine.forEach(g=>{ const r=res(g); if(r===1)w++; else if(r===0)l++; else d++ });
  const runs=mine.slice().reverse().map(res);
  (s&&s.games||[]).forEach(g=>runs.push(g.w===my?1:g.w?0:0.5));
  let n=0; if(runs.length&&runs[0]!==0.5){ while(n<runs.length&&runs[n]===runs[0])n++ }
  let last=null;
  const lastNew=mine.length?mine[mine.length-1]:null, lastOld=(s&&s.games&&s.games[0])||null;
  if(lastNew){
    last={won:res(lastNew), year:SEA.year, wk:lastNew.week,
      mine:lastNew.home===my?lastNew.hp:lastNew.ap,
      theirs:lastNew.home===my?lastNew.ap:lastNew.hp};
  }else if(lastOld){
    /* a banked game keeps its score as winner-loser, so which way round it goes is the winner */
    const p=String(lastOld.s||"").split("-"), hi=+p[0], lo=+p[1];
    const won=lastOld.w===my?1:lastOld.w?0:0.5;
    if(isFinite(hi)&&isFinite(lo))
      last={won:won, year:lastOld.y, wk:null,
        mine:won===0?lo:hi, theirs:won===0?hi:lo};
  }
  return {w:w,l:l,d:d,n:w+l+d, streak:n>1?{mine:runs[0]===1,n:n}:null, last:last};
}

/* when the last meeting was: this season's date, or the season it was */
function rivalryWhen(L){
  if(L.year!==SEA.year)return L.year===SEA.year-1?"last season":`in ${L.year}`;
  const dt=L.wk!=null&&LEAGUE.dates?LEAGUE.dates[L.wk]:null;
  return dt?`on ${esc(dt)}`:"earlier this season";
}

/* The rivalry line on the game card. Where the fixture is not a rivalry, the head-to-head line the
   card has always drawn, in the same words, so a non-rival card does not move. */
function rivalrySeriesHTML(opp){
  const my=(typeof S!=="undefined"&&S)?S.myTeam:null;
  if(!my||!opp||typeof SEA==="undefined"||!SEA)return "";
  const R=rivalryOf(my,opp);
  if(!R)return rivalryPlainHTML(opp);
  const r=rivalryRecord(my,opp), bits=[];
  /* "head-to-head" and not "in the series": baseball and the other best-of-N sports draw serLine
     directly above this ("Game 2 of 3 on the road . you trail 1-0"), and two lead-or-trail figures
     stacked, counted over different things and written in opposite orders, is worse than either
     line alone. Measured: 132 of 132 of baseball's rival cards carry a serLine above this one. */
  if(!r.n)bits.push("your first meeting");
  else bits.push(`head-to-head: ${r.w>r.l?"you lead":r.w<r.l?"you trail":"level"} <b>${r.w}-${r.l}</b>${r.d?`, ${r.d} drawn`:""}`);
  if(r.streak)bits.push(r.streak.mine?`you've won ${r.streak.n} straight`:`they've won ${r.streak.n} straight`);
  if(r.last){
    const sc=`${r.last.mine}-${r.last.theirs}`, when=rivalryWhen(r.last);
    if(r.last.won===0)bits.push(`<b class="rivrev">Revenge:</b> they beat you ${sc} ${when}`);
    else if(r.last.won===1)bits.push(`last time you won ${sc} ${when}`);
    else bits.push(`last time a draw, ${sc} ${when}`);
  }
  return `<div class="series rivser"><b class="rivname">${esc(R.label)}</b> &middot; ${bits.join(" &middot; ")}</div>`;
}
function rivalryPlainHTML(opp){
  const H=(typeof h2hWith==="function")?h2hWith(opp):null; if(!H)return "";
  return `<div class="series"><b>${H.w}-${LEAGUE.draws?H.d+"-":""}${H.l}${!LEAGUE.draws&&H.d?"-"+H.d:""}</b> against them in your games${H.s?` &middot; last time ${H.won===1?"you won":H.won===0?"they won":"a draw"}, ${H.s}${H.y!==SEA.year?" ("+H.y+")":""}`:""}</div>`;
}

/* round 143, second piece: the rivalry across seasons, and the mark on the schedule row. */

/* rivDivPlays reads the whole fixture list, which is fine once on a game card and not fine once per
   schedule row: baseball draws 162 of them against a 2430-game list. Memoised per club per season;
   SEA.sched does not change inside a season, and a new season gets a new key. */
var RIV_DIVP={};
function rivDivPlaysMemo(team){
  if(typeof SEA==="undefined"||!SEA)return false;
  /* the league belongs in the key: pro basketball and hockey both have a Boston, and a harness that loads
     two games in one context would otherwise read one league's answer for the other. The probe loads all
     seven in one process and reads 11299 of 11299, so this is insurance rather than a fault observed. */
  const k=(LEAGUE&&LEAGUE.id||"")+"|"+team+"|"+SEA.year;
  if(RIV_DIVP[k]===undefined)RIV_DIVP[k]=rivDivPlays(team);
  return RIV_DIVP[k];
}

/* The label for a schedule row. The named rivalry keeps LEAGUE.rivals.name's own string byte for byte,
   so college football, college basketball and soccer rows cannot move; the division label is added only
   where that returns null, which is the four pro sports. */
function rivalryMark(team,opp){
  const nm=LEAGUE.rivals.name&&LEAGUE.rivals.name(team,opp);
  if(nm)return nm;
  if(!rivDivPlaysMemo(team))return "";
  const hit=((LEAGUE.rivals.of||{})[team]||[]).find(x=>x.o===opp);
  return (hit&&hit.n)?hit.n:"";
}

/* The rivalry season by season. The banked series keeps at most 25 games (every league's rivals.record
   does s.games.shift() past 25) and baseball reaches that in TWO seasons, measured 12 games then 13, so
   the oldest year of a full window is a part season and a tally for it would be a lie. A year is shown
   only where the whole of it sits inside the window, which means dropping the oldest once the window is
   full. Postseason meetings are banked unmarked beside league ones, so these are "meetings" and never
   "the season series", which is the different count 96_goals.js's rival objective is about. */
function rivalryThread(my,opp){
  const s=(LEAGUE.rivals.series&&typeof U!=="undefined"&&U)?LEAGUE.rivals.series(U,my,opp):null;
  const by={}, order=[];
  (s&&s.games||[]).forEach(g=>{
    if(by[g.y]===undefined){ by[g.y]={y:g.y,w:0,l:0,d:0}; order.push(g.y) }
    const b=by[g.y]; if(g.w===my)b.w++; else if(g.w)b.l++; else b.d++ });
  order.sort((a,b)=>a-b);
  /* The exact test for "games have been dropped", not a guess at the cap. s.w accumulates all-time wins per
     club and is NEVER shifted, while s.games is capped, so the all-time total exceeding the window's length
     is precisely the case where the oldest year is a part season. games.length>=25 was wrong: the shift
     fires only PAST 25, so a pair with exactly 25 meetings has lost nothing and keeps its oldest year. */
  /* series() returns w and l as NUMBERS derived from the never-shifted all-time map, not the map itself, so
     Object.keys over them is empty and an earlier version of this line silently disabled clipping entirely.
     Caught by reading the screen: baseball's thread summed to 14-24 under an aggregate of 14-25. */
  const allTime=s?((s.w||0)+(s.l||0)+(s.d||0)):0;
  const full=!!(s&&s.games&&allTime>s.games.length), clipped=full&&order.length>1;
  const out=(clipped?order.slice(1):order).map(y=>by[y]);
  /* the season being played is not in the bank until endSeason, so it comes off the weeks the same way
     the card's figure does, and only when the bank does not already hold it */
  if(!(s&&s.games&&s.games.some(g=>g.y===SEA.year))){
    const mine=rivalryMeetings(my,opp);
    if(mine.length){
      const c={y:SEA.year,w:0,l:0,d:0,now:true};
      mine.forEach(g=>{ const r=g.winner===my?1:(g.winner&&!g.draw&&g.winner!=="draw")?0:0.5;
        if(r===1)c.w++; else if(r===0)c.l++; else c.d++ });
      out.push(c);
    }
  }
  return {years:out, clipped:clipped};
}
function rivalryThreadHTML(my,opp){
  const T=rivalryThread(my,opp);
  if(T.years.length<2)return "";       // one season is not a thread
  const bits=T.years.map(y=>`<span class="rivyr${y.now?" now":""}">${y.y} <b>${y.w}-${y.l}${y.d?"-"+y.d:""}</b></span>`);
  return `<div class="rivthread">${T.clipped?`<span class="rivclip">earlier meetings not kept</span> `:""}${bits.join(" ")}</div>`;
}

/* The team page's Rivalries block. Three things it did not do before: it listed every club the bank held a
   series against, which in soccer is the whole division (measured: 22 rows for Arsenal after three seasons,
   because epl's rivals.of is every other club), it took its figure straight from U.series so the number
   excluded the season being played, and it had no history behind the aggregate. The filter and the figure now
   come from the same two functions the game card uses, so the page and the card cannot disagree.
   This page draws any club, not only the player's, so the second person is used only for the player's own. */
function rivalryBlockHTML(t){
  if(typeof U==="undefined"||!U||!U.series||!LEAGUE.rivals.of||!LEAGUE.rivals.of[t])return "";
  const rows=(LEAGUE.rivals.of[t]||[]).map(x=>{
    const r=rivalryRecord(t,x.o); if(!r.n)return null;
    return {o:x.o, R:rivalryOf(t,x.o), r:r, n:x.n};
  }).filter(Boolean);
  if(!rows.length)return "";
  /* Every banked pair keeps its row. Filtering the list by rivalryOf removed the block outright from the
     148 of soccer's 164 clubs that have no named derby, taking 19 head-to-head records each with it, which
     is a removal nobody asked for rather than a tidy-up. So a rivalry is sorted first, labelled and given
     its history, and every other pair keeps exactly the row it had. */
  rows.sort((a,b)=>(b.R?1:0)-(a.R?1:0)||b.r.n-a.r.n);
  const mine=(typeof S!=="undefined"&&S)?S.myTeam===t:false;
  return `<div class="grouphead">Rivalries</div>`+rows.map(x=>{
    const note=[esc(x.R?x.R.label:(x.n||""))].filter(Boolean);
    if(x.r.streak)note.push(`${esc(x.r.streak.mine?t:x.o)} has won ${x.r.streak.n} straight`);
    return `<div class="frow${x.R?" rivrow":""}">
      <span class="dot" style="background:${teamColor(x.o)}"></span>
      <div class="fmain"><div class="fname">vs ${TL(x.o)}</div>
      <div class="fnote">${note.join(" &middot; ")}</div>${x.R?rivalryThreadHTML(t,x.o):""}</div>
      <span class="fcfp ${x.r.w>x.r.l?'up':x.r.w<x.r.l?'dn':''}" title="${mine?"Your":esc(t)+"'s"} record in ${
        x.r.n} meeting${x.r.n===1?"":"s"}">${x.r.w}-${x.r.l}${x.r.d?"-"+x.r.d:""}</span></div>`;
  }).join("");
}
