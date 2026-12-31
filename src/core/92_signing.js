/* SIGNING DAY. Round 151, the offseason becomes a night rather than a form.

   The testers' sentence, which is about the whole offseason and not only the draft:
   "outcomes resolve the instant you click, so there is no signing-day suspense anywhere".
   College football and college basketball have no draft at all: their class simply appears
   on the roster when the summer commits, with no moment at all. MEASURED before building:
   a committed class is 19 NAMED men in cfb (Devonte Lockhart QB 74, Makai Song WR2 79) and
   7 in ncaab, so there is something to name.

   DISPLAY ONLY, and that is measured, not asserted: the class is built in ONE pass inside
   endSeason, and this file reads the result afterwards. Nothing here feeds the engine, the
   order of reveals changes nothing, and revealing all of them at once gives the identical
   class. So it is ungated, like the draft room's lines (Ian, 12 December 2026), and reaches
   a career at its very next summer instead of the one after.

   The reveal position is SAVED STATE moved by a handler, never a timer: a timer that
   changes the DOM makes the `screens` hash flaky, and nothing here is waited on by
   doAdvance or by the commit. */

function signingOn(){ const G=S.sign; return !!(G&&G.men&&G.men.length&&!G.done) }

/* Called straight after endSeason, with the names the roster held before it.
   Diffed as a MULTISET, so a newcomer who happens to share a name with a man who left is
   still counted (CLAUDE.md: a club can carry two men of one name). */
function signingCapture(before){
  try{
    if(typeof LEAGUE==="undefined"||!LEAGUE.offseason)return;
    /* cfb and ncaab sign a class; epl works a market, where men go OUT as well as in and a
       deadline day that only showed arrivals would miss half of what the window is.
       MEASURED on a quiet Arsenal window: 1 in (Nathan Lewis GK 73), 1 OUT (Hugo Bernard). */
    /* round 172: the four pro leagues carry faStyles in their offseason config and were still excluded here, so
       nobody playing them ever saw a signing room at all (the testers reported it as hockey having no free
       agency). They get "free": the arrivals the offseason brought in, which is what the loop below already
       builds. null stays the fallback, so a league added later still has to opt in deliberately. */
    const kind=(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab")?"class":(LEAGUE.id==="epl"?"market":
      (LEAGUE.id==="nfl"||LEAGUE.id==="nba"||LEAGUE.id==="nhl"||LEAGUE.id==="mlb")?"free":null);
    if(!kind)return;
    if(!SEA||!SEA.roster)return;
    const R=SEA.roster[S.myTeam]||[]; if(!R.length)return;
    const prev=(before||[]).filter(x=>x&&x.n);
    const had={}; prev.forEach(p=>{ had[p.n]=(had[p.n]||0)+1 });
    const men=[];
    R.forEach((p,i)=>{ if(!p||!p.n)return;
      if(had[p.n]){ had[p.n]--; return }
      /* The diff runs across the WHOLE offseason, which in the four pro leagues includes the draft, so the first
         cut of "free" swept the picks in with the signings and announced rookies as deals. MEASURED on a Toronto
         window: 12 arrivals, ages 27,19,30,31,29,31,29,28,28,18,25,28. Jordan Brennan (19) carried
         from:"Boston University", taken:true and draft:{round:1,pick:11}; Jack Kowalski (27) carried
         k:{sal:0.9,yrs:2} and joined:2027. A pick names itself, so the pick is what we drop: draft night already
         has its own room, and this one is for men the club went out and signed. */
      if(kind==="free"&&p.draft)return;
      if(kind==="class"&&PNT_SEEN&&p.xfY!=null&&PNT_SEEN.indexOf(p.n)>=0)return;   /* you watched him choose on portal night */
      men.push({n:p.n,p:p.p||"",r:p.r||0,i:i,out:false}) });
    if(kind==="market"){
      const now={}; R.forEach(p=>{ if(p&&p.n)now[p.n]=(now[p.n]||0)+1 });
      prev.forEach(p=>{ if(now[p.n]){ now[p.n]--; return }
        men.push({n:p.n,p:p.p||"",r:p.r||0,i:-1,out:true}) });
    }
    if(!men.length)return;
    /* best first is a worse night: the class is revealed in roster order, and the room
       says when the man on screen is the best of it */
    S.sign={y:SEA.year,team:S.myTeam,men:men,at:0,done:false,kind:kind};   /* _rank is derived, rebuilt on demand, never saved */
  }catch(e){}
}
function signingAdvance(all){
  const G=S.sign; if(!G)return;
  G.at=all?G.men.length:Math.min(G.men.length,(G.at|0)+1);
}
/* a senior night is closed by kicking off: the button says "Play the game" and means it */
function signingPlay(){
  /* round 174 (Grokbot: "Carry on did nothing"): the pro farewell stops a press too, and closing it dropped that press,
     so the season stood where it was. Both nights now go on with what was pressed, a "Sim game" as a sim. With the
     summer already open there is nothing to go on with: the summer is what is under it. */
  const G=S.sign, go=G&&(G.kind==="senior"||G.kind==="farewell")&&!S.off, once=!!(G&&G.once);
  signingClose();
  if(go){ const was=simOnce; try{ simOnce=once||was; if(typeof doAdvance==="function")doAdvance() }catch(e){} finally{ simOnce=was } } }
function signingClose(){ if(S.sign)S.sign.done=true }

/* What the room says about the man just revealed. Every fact comes from the class itself
   or from the roster he has joined, so there is nothing here the engine does not already
   know. */
/* A room that says something about every man says nothing. MEASURED on a real 19-man
   class: the first version spoke 17 times and six of its first six lines were "He is
   already your best X", because a 19-man class on a 40-man roster outranks whoever is
   left at most positions. It read as a template, not a night. So the room is rationed:
   the best man always, then at most three who genuinely walk in (by a clear margin, the
   biggest margins first), at most two who push a returner, and one line for a run. Every
   other name passes in silence, which is what makes the ones that speak land. */
function signingRank(G){
  if(G._rank)return G._rank;
  const R=(SEA.roster||{})[G.team]||[];
  const mineAt=p=>R.filter((q,i)=>q&&q.p===p&&G.men.every(x=>x.i!==i));
  const inOnly=(G.kind==="senior"||G.kind==="farewell")?[]:G.men.filter(m=>!m.out);
  const best=inOnly.reduce((b,x)=>!b||x.r>b.r?x:b,null);
  const walk=[], push=[];
  inOnly.forEach(m=>{
    if(best&&m.n===best.n)return;
    const at=mineAt(m.p), top=at.length?at.reduce((b,p)=>!b||p.r>b.r?p:b,null):null;
    if(!top){ walk.push({n:m.n,by:99,none:true,pos:m.p}); return }
    if(m.r-top.r>=5)walk.push({n:m.n,by:m.r-top.r,pos:m.p});
    else if(m.r>=top.r-2)push.push({n:m.n,who:top.n}); });
  walk.sort((a,b)=>b.by-a.by);
  /* two men in at one spot: only the better of them walks into the job (Instinct, 29 December: two midfielders, each "already your best CM") */
  { const got={}; for(let i=0;i<walk.length;i++){ const k=String(walk[i].pos||"").replace(/\d+$/,""); if(k&&got[k])walk.splice(i--,1); else got[k]=1 } }
  const runPos=(()=>{ const c={}; G.men.forEach(m=>{ c[m.p]=(c[m.p]||0)+1 });
    let k=null; Object.keys(c).forEach(x=>{ if(c[x]>=3&&(!k||c[x]>c[k]))k=x }); return k?{p:k,n:c[k]}:null })();
  /* A NIGHT HAS A FIXED NUMBER OF BEATS, whatever the class size. Rationing per man was
     not enough: a 7-man class still spoke 5 times, so nearly every name had a line and it
     read as a template again, which test/signingday.js caught. Three to six beats, built
     in priority order and then cut to the cap. */
  const cap=Math.max(2,Math.min(6,Math.ceil(G.men.length/3)));
  const queue=[];
  if(G.kind==="farewell"){
    /* The words must be TRUE of the man named, not merely evocative. These men are
       filtered on RAW age, while the retirement curve runs on an age adjusted for position
       and engine, so a man of 33 here can carry odds of zero. The first version said "Few
       play on from here", which is a probability claim this does not know: at an adjusted
       33 the shared curve is 0.18, so most of them DO play on. What is verifiable is the
       order, since the list is sorted oldest first, and the age itself. Same fault as the
       "was the last time" line: nothing fails, and the screen is simply wrong. */
    const o=G.men[0];
    if(o)queue.push([o.n,`The oldest man in your squad, at ${o.age}.`]);
    if(G.men[1])queue.push([G.men[1].n,`${G.men[1].age}, and not far behind him.`]);
  }
  if(G.kind==="senior"){
    const best=G.men[0];                      /* already sorted by rating */
    if(best)queue.push([best.n,`The best of them, and the loudest cheer of the night.`]);
    if(G.men[1]&&G.men[1].r>=60)queue.push([G.men[1].n,`${aN(G.men[1].r,1)} ${G.men[1].r}-rated man you will have to replace.`]);
    const thin=G.men.length;
    if(thin>=6&&G.men[2])queue.push([G.men[2].n,`${nOf(thin,"man","men")} walk tonight. Next year is a rebuild.`]);
  }
  /* a market says goodbye as well as hello, and the man you lose is the news */
  if(G.kind==="market"){
    const left=G.men.filter(m=>m.out).sort((a,b)=>b.r-a.r);
    if(left.length)queue.push([left[0].n,left.length>1
      ? `The biggest of ${nOf(left.length,"departure")}.`
      : `He leaves the club.`]);
  }
  if(best)queue.push([best.n,G.kind==="market"?`The best of your business.`
    :G.kind==="free"?`The best of your signings.`:`The best of the class.`]);
  walk.slice(0,3).forEach(w=>queue.push([w.n,w.none
    ? `Nobody else is left at ${esc(w.pos||"the spot")}; the job is his.`
    : `He is already your best ${esc(w.pos)}, by ${w.by}.`]));
  if(runPos){ const lastOfRun=G.men.filter(m=>m.p===runPos.p).slice(-1)[0];
    if(lastOfRun)queue.push([lastOfRun.n,`${nOf(runPos.n,esc(runPos.p))} ${G.kind==="free"?"among your signings":G.kind==="market"?"in one window":"in this class"}. That is a plan.`]) }
  push.slice(0,2).forEach(w=>queue.push([w.n,`He pushes ${plSafe(G.team,w.who)} from day one.`]));
  const said={}; let said_n=0;
  queue.forEach(([n,line])=>{ if(said_n>=cap||said[n])return; said[n]=line; said_n++ });
  G._rank=said; return said;
}
function signingSay(G,k){
  try{
    const m=G.men[k]; if(!m)return "";
    const said=signingRank(G)[m.n];
    return said?`<div class="sgsay">${said}</div>`:"";
  }catch(e){ return "" } }

function signingHTML(){
  const G=S.sign, mkt=G.kind==="market", sen=G.kind==="senior", fw=G.kind==="farewell", fre=G.kind==="free";
  const shown=G.men.slice(0,G.at), left=G.men.length-G.at;
  const ins=G.men.filter(m=>!m.out).length, outs=G.men.length-ins;
  let h=`<div class="dateline"><h2>${fw?"The last home game":sen?"Senior night":mkt?"Deadline day":fre?"Free agency":"Signing day"}</h2><span>${G.y}</span></div>`;
  const done=G.at>=G.men.length;
  h+=`<div class="banner"><div class="bkick">${esc(G.team)}</div>`
   + `<div class="btitle">${done?(fw?"That may have been the last time this crowd sees him.":sen?"They walk off for the last time.":mkt?"The window is shut.":fre?"Your signings are in.":"Your class is in.")
       :G.at?(fw?"And he may not be the only one.":sen?"The next name is called.":mkt?"The phone is still going.":"They keep coming.")
       :(fw?"The home crowd stood for him at the end of the regular season.":sen?"Their last night in this building.":mkt?"The window is open.":fre?"The first deal is signed.":"The first fax is through.")}</div>`
   + `<div class="bsub">${done
       ? (sen
          ? `${nOf(G.men.length,"man","men")} in their final year, honoured before the ${SPORT.id==="basketball"?"tip":SPORT.id==="football"?"kickoff":"start"}.`
          : mkt
          ? `${nOf(ins,"man","men")} in, ${outs} out.`
          : fw
          ? "A goodbye, whatever he decides."   /* it said "1 man signed. They are on the roster" (Instinct) */
          : `${nOf(G.men.length,"man","men")} signed. They are on the roster for ${G.y}.`)
       : `${nOf(left,"name")} still to come.`}</div></div>`;
  if(shown.length){
    h+=`<div class="grouphead">${fw?"Into his last years":sen?"Called out tonight":mkt?"Business done":"Signed"}</div>`;
    /* the whole class in: the men worth a word keep their rows, the rest go in one line a position (Instinct, 29 December: "a long list of near-identical lines") */
    const quiet=done&&!sen&&!fw&&!mkt&&G.men.length>8?G.men.filter((m,k)=>k!==G.at-1&&!signingSay(G,k)):[], group=quiet.length>3?quiet:[];
    h+=shown.map((m,k)=>group.indexOf(m)>=0?"":`<div class="sgrow${k===G.at-1?" sgnew":""}${m.out?" sgout":""}">`
      + `<div class="fmain"><div class="fname">${m.out?`<span class="sgtag">OUT</span> `:""}${m.out&&!fw?plSafe("",m.n):plSafe(G.team,m.n)} <span class="dpos">${esc(m.p)}</span></div>`
      + `<div class="fnote">${fw?`${m.age}, and ${m.r} overall`:sen?`${m.r} overall, final year`:m.out?"leaves the club":mkt||fre?`rated ${m.r} after the summer`:`rated ${m.r}`}</div>${signingSay(G,k)}</div></div>`).join("");
    if(group.length){ const P=[]; group.forEach(m=>{ const p=String(m.p||"").replace(/\d+$/,""), g=P.find(x=>x.p===p); if(g)g.L.push(m); else P.push({p,L:[m]}) });
      h+=`<div class="grouphead">And with them</div>`+P.map(g=>`<div class="sgrow sggrp"><span class="dpos">${esc(g.p)}</span> <span>${g.L.sort((a,b)=>b.r-a.r).map(m=>`${plSafe(G.team,m.n)} <span class="sgr">${m.r}</span>`).join(", ")}</span></div>`).join("") }
  }
  if(!done){
    h+=`<button class="skip" data-sgnext="1">Next name</button>`;
    h+=`<button class="skip" data-sgall="1">${fw?"Who else":sen?"Call them all":mkt?"Show the whole window":fre?"Show every signing":"Show the whole class"}</button>`;
  }else{
    h+=`<button class="skip" data-sgdone="1">${fw?"Carry on":sen?"Play the game":`On to ${G.y}`}</button>`;
  }
  return h;
}
function bindSigning(){
  try{
    const go=(f)=>{ f(); save(); render() };
    /* round 183: the page returns before the shared binding, so a name here was drawn as a link and opened nothing */
    document.querySelectorAll(".sgrow [data-player]").forEach(x=>x.onclick=e=>{ e.stopPropagation(); const k=x.dataset.player.split("|"); openPlayer(k[0],k.slice(1).join("|")) });
    document.querySelectorAll("[data-sgnext]").forEach(b=>b.onclick=()=>go(()=>signingAdvance(false)));
    document.querySelectorAll("[data-sgall]").forEach(b=>b.onclick=()=>go(()=>signingAdvance(true)));
    document.querySelectorAll("[data-sgdone]").forEach(b=>b.onclick=()=>go(()=>signingPlay()));
  }catch(e){}
}

/* SENIOR NIGHT. Round 151, tier 1 thread 4: "no senior night, no veteran's last game".
   The college games say goodbye to nobody: a man in his final year plays his last home
   game and the screen never mentions it, then he is simply gone from the roster in the
   summer. MEASURED before building: players carry `c`, the class year, spread
   {0:2, 1:6, 2:10, 3:22} on a 40-man cfb roster, so c===3 is the final year and there is
   something real to name. The schedule is a flat array of fixtures each carrying its own
   `week`, and the user has 12 fixtures of which 6 are at home.

   Fires ONCE per season, on the last home fixture, in the regular season only. The
   once-a-year flag matters: `SEA.weeks` stops growing when the postseason starts, so a
   check that re-reads the last week would fire again at every postseason step. That trap
   is already in CLAUDE.md and it is why `S.senY` exists.
   Display only, and skippable, like signing day: it names men the season already decided. */
/* A fixture's number: college numbers by `week`, and the pro leagues are measured rather
   than assumed, since assuming cost senior night its first run. Returns null when a
   league numbers its fixtures by neither, and then no night fires there at all. */
function seniorFixNo(g){ return !g?undefined:g.week!==undefined?g.week:g.day!==undefined?g.day:undefined }
function seniorLastHomeWeek(sea,team){
  try{ const S2=sea.sched; if(!Array.isArray(S2))return null;
    let w=null;
    S2.forEach(g=>{ if(!g||g.home!==team)return; const no=seniorFixNo(g); if(no===undefined)return;
      if(w===null||no>w)w=no });
    return w }catch(e){ return null } }
/* THE VETERAN'S LAST GAME. Tier 1 thread 4's other half: "no veteran's last game". A man
   of 36 plays his last home game and the crowd is told nothing; in the summer he is simply
   gone from the roster.
   MEASURED: all five pro leagues share one retirement curve, on an age adjusted for
   position and engine: 0.9 at 36, 0.6 at 35, 0.35 at 34, 0.18 at 33, 0.08 at 32. This
   names men of 34 and over, oldest first, and says it in WORDS: Ian's design rule is that
   the engine's numbers stay hidden, and the adjustment means a raw age is not the odds
   anyway. So the screen says "may", never a percentage. */
function farewellMen(sea,team){
  const R=(sea.roster[team]||[]).filter(Boolean);
  return R.map((p,i)=>({p:p,i:i}))
    /* 33 and over, which is where the shared curve puts a man at 0.18 or more. MEASURED:
       hockey's oldest man is 33 and soccer's is 31, so soccer never has a farewell at all
       and hockey's only just qualifies. A threshold of 34 fired in two leagues of five. */
    .filter(x=>(x.p.age||0)>=33)
    .sort((a,b)=>((b.p.age||0)-(a.p.age||0))||((b.p.r||0)-(a.p.r||0)))
    .map(x=>({n:x.p.n,p:x.p.p||"",r:x.p.r||0,age:x.p.age||0,i:x.i,out:true})); }
/* MEASURED: Arsenal's last LEAGUE home game is its final fixture, so the next advance
   opens the summer and the pro trigger below never gets an advance to run in. Any team
   whose last home game ends its season would miss the farewell, which is about half of
   them. This is the second trigger, fired as the summer opens, and `S.senY` keeps the two
   from both landing in one season. College keeps one trigger only: its ceremony is
   pre-kickoff by definition. */
function farewellAtSeasonEnd(){
  try{
    if(typeof LEAGUE==="undefined")return false;
    if(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab")return false;
    if(!SEA||!SEA.roster||!S.myTeam)return false;
    if(S.senY===SEA.year)return false;
    const men=farewellMen(SEA,S.myTeam);
    if(!men.length)return false;
    S.senY=SEA.year;
    S.sign={y:SEA.year,team:S.myTeam,men:men,at:0,done:false,kind:"farewell",opp:""};
    return true;
  }catch(e){ return false } }
function seniorCapture(){
  try{
    if(typeof LEAGUE==="undefined")return false;
    const coll=(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab");
    if(!SEA||!SEA.roster||!S.myTeam)return false;
    if(S.senY===SEA.year)return false;                   /* once a season, either trigger */
    /* The college ceremony is a regular-season moment and keeps that guard. The pro
       farewell cannot: MEASURED, hockey's last home game is its last regular-season day,
       so by the next advance the phase has already left "week" and the night was blocked
       (42 of 42 home games played, never fired). */
    if(coll&&SEA.phase!=="week")return false;
    /* round 174 (Grokbot: "The last home game" came up before pro football's Wild Card game, with a home play-off still
       possible): the farewell waits until the season is over, in every pro league */
    if(!coll&&SEA.phase!=="done")return false;
    /* BEFORE the game, not after. The ceremony is pre-kickoff, and a night that fired at
       the end of the advance pre-empted the result card, which is the whole payoff for
       playing the game. So this runs at the TOP of doAdvance and looks at the week about
       to be played.
       MEASURED: a PLAYED game in SEA.weeks carries no `week` at all (its keys are home,
       away, hp, ap, hh, ah, neutral, winner, loser, margin, shift, conf, hrank, arank,
       hrec, arec); only the FIXTURE in SEA.sched is numbered. The first version compared
       a played game's `week` and so returned every time: senior night fired 0 times in
       both colleges. */
    /* WHEN. Two different answers, each measured, because one does not fit both.
       COLLEGE, before the game, which is where the ceremony belongs. Fixtures are 0-BASED
       while the weeks label is 1-based: after 5 played weeks the label reads "Week 5" and
       the fixture played was numbered 4, so the fixture ABOUT to be played is the label's
       own number. The first version used `weeks.length+1` and fired a week early, before
       the second-to-last home game; the probe that passed it had only checked that the
       button played A game, never that it was the last HOME game. Verified both ways now:
       cfb 5 -> 6 of 6 home games, ncaab 17 -> 18 of 18.
       PRO, after the game. The same parse does NOT identify a fixture there: pro football
       plays 17 fixtures across 18 weeks and hockey labels by day up to 191, and both fired
       on an advance that played no home game at all (nfl 8 -> 8 of 9, nhl 41 -> 41 of 42).
       So the pros count what has actually been PLAYED, which needs no numbering and is
       exact in every league: the farewell comes once the last home game is behind him. */
    let fix=null;
    if(coll){
      const W0=SEA.weeks||[];
      const lab0=String((W0[W0.length-1]||{}).label||"");
      const m0=lab0.match(/(\d+)/);
      const wk=W0.length?(m0?+m0[1]:W0.length):0;
      const lastHome=seniorLastHomeWeek(SEA,S.myTeam);
      if(lastHome===null||wk!==lastHome)return false;
      fix=(SEA.sched||[]).find(g=>g&&seniorFixNo(g)===wk&&g.home===S.myTeam);
      if(!fix)return false;
    }else{
      const homeTotal=(SEA.sched||[]).filter(g=>g&&g.home===S.myTeam).length;
      if(!homeTotal)return false;
      let homePlayed=0;
      (SEA.weeks||[]).forEach(w=>(w.games||[]).forEach(g=>{
        if(g&&g.home===S.myTeam&&!g.cup)homePlayed++ }));
      /* MEASURED: soccer played 27 home games against 19 home FIXTURES, because cup ties
         are NOT in SEA.sched. Counting every home game therefore overshoots and the
         farewell can fire with league home games still to come. The previous version of
         this said so in a comment and changed nothing, which is the trap CLAUDE.md names:
         an operation that claims success without doing the thing. So count LEAGUE home
         games only, the same `cup` flag the rest of the code picks games by. */
      if(homePlayed<homeTotal)return false;
    }
    let sen, kind;
    if(coll){
      const R=(SEA.roster[S.myTeam]||[]).filter(Boolean);
      sen=R.map((p,i)=>({p:p,i:i})).filter(x=>x.p.c===3)
        .sort((a,b)=>(b.p.r||0)-(a.p.r||0))
        .map(x=>({n:x.p.n,p:x.p.p||"",r:x.p.r||0,i:x.i,out:true}));
      kind="senior";
    }else{
      sen=farewellMen(SEA,S.myTeam);
      kind="farewell";
    }
    if(!sen.length)return false;
    S.senY=SEA.year;
    S.sign={y:SEA.year,team:S.myTeam,men:sen,at:0,done:false,kind:kind,opp:(fix&&fix.away)||""};
    return true;
  }catch(e){ return false } }
