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
    const kind=(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab")?"class":(LEAGUE.id==="epl"?"market":null);
    if(!kind)return;
    if(!SEA||!SEA.roster)return;
    const R=SEA.roster[S.myTeam]||[]; if(!R.length)return;
    const prev=(before||[]).filter(x=>x&&x.n);
    const had={}; prev.forEach(p=>{ had[p.n]=(had[p.n]||0)+1 });
    const men=[];
    R.forEach((p,i)=>{ if(!p||!p.n)return;
      if(had[p.n]){ had[p.n]--; return }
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
  const wasSenior=S.sign&&S.sign.kind==="senior";
  signingClose();
  if(wasSenior){ try{ if(typeof doAdvance==="function")doAdvance() }catch(e){} } }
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
  const inOnly=G.kind==="senior"?[]:G.men.filter(m=>!m.out);
  const best=inOnly.reduce((b,x)=>!b||x.r>b.r?x:b,null);
  const walk=[], push=[];
  inOnly.forEach(m=>{
    if(best&&m.n===best.n)return;
    const at=mineAt(m.p), top=at.length?at.reduce((b,p)=>!b||p.r>b.r?p:b,null):null;
    if(!top){ walk.push({n:m.n,by:99,none:true}); return }
    if(m.r-top.r>=5)walk.push({n:m.n,by:m.r-top.r,pos:m.p});
    else if(m.r>=top.r-2)push.push({n:m.n,who:top.n}); });
  walk.sort((a,b)=>b.by-a.by);
  const runPos=(()=>{ const c={}; G.men.forEach(m=>{ c[m.p]=(c[m.p]||0)+1 });
    let k=null; Object.keys(c).forEach(x=>{ if(c[x]>=3&&(!k||c[x]>c[k]))k=x }); return k?{p:k,n:c[k]}:null })();
  /* A NIGHT HAS A FIXED NUMBER OF BEATS, whatever the class size. Rationing per man was
     not enough: a 7-man class still spoke 5 times, so nearly every name had a line and it
     read as a template again, which test/signingday.js caught. Three to six beats, built
     in priority order and then cut to the cap. */
  const cap=Math.max(2,Math.min(6,Math.ceil(G.men.length/3)));
  const queue=[];
  if(G.kind==="senior"){
    const best=G.men[0];                      /* already sorted by rating */
    if(best)queue.push([best.n,`The best of them, and the loudest cheer of the night.`]);
    if(G.men[1]&&G.men[1].r>=60)queue.push([G.men[1].n,`A ${G.men[1].r}-rated man you will have to replace.`]);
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
  if(best)queue.push([best.n,G.kind==="market"?`The best of your business.`:`The best of the class.`]);
  walk.slice(0,3).forEach(w=>queue.push([w.n,w.none
    ? `Nobody else is left at ${esc(w.pos||"the spot")}; the job is his.`
    : `He is already your best ${esc(w.pos)}, by ${w.by}.`]));
  if(runPos){ const lastOfRun=G.men.filter(m=>m.p===runPos.p).slice(-1)[0];
    if(lastOfRun)queue.push([lastOfRun.n,`${nOf(runPos.n,esc(runPos.p))} in this class. That is a plan.`]) }
  push.slice(0,2).forEach(w=>queue.push([w.n,`He pushes ${esc(w.who)} from day one.`]));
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
  const G=S.sign, mkt=G.kind==="market", sen=G.kind==="senior";
  const shown=G.men.slice(0,G.at), left=G.men.length-G.at;
  const ins=G.men.filter(m=>!m.out).length, outs=G.men.length-ins;
  let h=`<div class="dateline"><h2>${sen?"Senior night":mkt?"Deadline day":"Signing day"}</h2><span>${G.y}</span></div>`;
  const done=G.at>=G.men.length;
  h+=`<div class="banner"><div class="bkick">${esc(G.team)}</div>`
   + `<div class="btitle">${done?(sen?"They walk off for the last time.":mkt?"The window is shut.":"Your class is in.")
       :G.at?(sen?"The next name is called.":mkt?"The phone is still going.":"They keep coming.")
       :(sen?"Their last night in this building.":mkt?"The window is open.":"The first fax is through.")}</div>`
   + `<div class="bsub">${done
       ? (sen
          ? `${nOf(G.men.length,"man","men")} in their final year, honoured before kickoff.`
          : mkt
          ? `${nOf(ins,"man","men")} in, ${outs} out.`
          : `${nOf(G.men.length,"man","men")} signed. They are on the roster for ${G.y}.`)
       : `${nOf(left,"name")} still to come.`}</div></div>`;
  if(shown.length){
    h+=`<div class="grouphead">${sen?"Called out tonight":mkt?"Business done":"Signed"}</div>`;
    h+=shown.map((m,k)=>`<div class="sgrow${k===G.at-1?" sgnew":""}${m.out?" sgout":""}">`
      + `<div class="fmain"><div class="fname">${m.out?`<span class="sgtag">OUT</span> `:""}${esc(m.n)} <span class="dpos">${esc(m.p)}</span></div>`
      + `<div class="fnote">${sen?`${m.r} overall, final year`:m.out?"leaves the club":`scouts say ~${m.r}`}</div>${signingSay(G,k)}</div></div>`).join("");
  }
  if(!done){
    h+=`<button class="skip" data-sgnext="1">Next name</button>`;
    h+=`<button class="skip" data-sgall="1">${sen?"Call them all":mkt?"Show the whole window":"Show the whole class"}</button>`;
  }else{
    h+=`<button class="skip" data-sgdone="1">${sen?"Play the game":`On to ${G.y}`}</button>`;
  }
  return h;
}
function bindSigning(){
  try{
    const go=(f)=>{ f(); save(); render() };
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
function seniorLastHomeWeek(sea,team){
  try{ const S2=sea.sched; if(!Array.isArray(S2))return null;
    let w=null;
    S2.forEach(g=>{ if(!g||g.home!==team)return; if(g.week===undefined)return;
      if(w===null||g.week>w)w=g.week });
    return w }catch(e){ return null } }
function seniorCapture(){
  try{
    if(typeof LEAGUE==="undefined")return false;
    if(!(LEAGUE.id==="cfb"||LEAGUE.id==="ncaab"))return false;
    if(!SEA||!SEA.roster||!S.myTeam)return false;
    if(S.senY===SEA.year)return false;                   /* once a season */
    if(SEA.phase!=="week")return false;                  /* regular season only */
    /* BEFORE the game, not after. The ceremony is pre-kickoff, and a night that fired at
       the end of the advance pre-empted the result card, which is the whole payoff for
       playing the game. So this runs at the TOP of doAdvance and looks at the week about
       to be played.
       MEASURED: a PLAYED game in SEA.weeks carries no `week` at all (its keys are home,
       away, hp, ap, hh, ah, neutral, winner, loser, margin, shift, conf, hrank, arank,
       hrec, arec); only the FIXTURE in SEA.sched is numbered. The first version compared
       a played game's `week` and so returned every time: senior night fired 0 times in
       both colleges. */
    const wk=(SEA.weeks||[]).length+1;                   /* the week about to be played */
    const lastHome=seniorLastHomeWeek(SEA,S.myTeam);
    if(lastHome===null||wk!==lastHome)return false;
    /* and you must actually be at home that week */
    const fix=(SEA.sched||[]).find(g=>g&&g.week===wk&&g.home===S.myTeam);
    if(!fix)return false;
    const R=(SEA.roster[S.myTeam]||[]).filter(Boolean);
    const sen=R.map((p,i)=>({p:p,i:i})).filter(x=>x.p.c===3)
      .sort((a,b)=>(b.p.r||0)-(a.p.r||0))
      .map(x=>({n:x.p.n,p:x.p.p||"",r:x.p.r||0,i:x.i,out:true}));
    if(!sen.length)return false;
    S.senY=SEA.year;
    S.sign={y:SEA.year,team:S.myTeam,men:sen,at:0,done:false,kind:"senior",opp:(fix.away||"")};
    return true;
  }catch(e){ return false } }
