const ptsW=n=>`${n} point${n===1?"":"s"}`;   // "1 points" (Instinct, round 15)
/* ============ views: English football ============ */
/* The tables, zones marked (the Premier League's Champions League places and
   the drop; the Championship's automatic promotion and play-offs), the
   play-off bracket, and the stakes line: the title race, the top four, the
   play-off race, the relegation scrap. */
let eplTab=null;
function zoneOf(d,pos){
  const R=DIVS[d];
  if(d==="PL")return pos<=5?"ucl":pos>=18?"down":"";
  if(pos<=R.up)return "up";
  if(R.po&&pos>=R.po[0]&&pos<=R.po[1])return "po";
  if(R.down&&pos>24-R.down)return "down";
  return "";
}
const ZONE_NOTE={ucl:"Champions League",down:"Relegation",up:"Promotion",po:"Play-offs"};
function eplTable(d){
  const my=S.myTeam, T=SEA.table(d);
  return `<div class="grouphead">${esc(LEAGUE.conf.names[d])}</div>`+T.map((t,i)=>{const z=zoneOf(d,i+1), G=SEA.gfga(t);
    return `<div class="frow ${t===my?'mine':''} zone-${z}"><span class="sd">${i+1}</span>
      <span class="dot" style="background:${teamColor(t)}"></span>
      <div class="fmain"><div class="fname">${TL(t)}</div><div class="fnote">${z?ZONE_NOTE[z]:"&nbsp;"}</div></div>
      <span class="fcfp">${SEA.pts(t)} pts &middot; ${recStr(t)} &middot; ${G[0]-G[1]>=0?"+":""}${G[0]-G[1]}</span></div>`}).join("");
}
function eplRankingView(){
  const d=eplTab||CONF[S.myTeam];
  const tabs=`<div class="subtabs"><button class="subtab" data-et="CUP" aria-pressed="${d==="CUP"}">FA Cup</button>${(typeof SEA!=="undefined"&&SEA&&SEA.lcup)?`<button class="subtab" data-et="LCUP" aria-pressed="${d==="LCUP"}">Carabao Cup</button>`:""}${(typeof SEA!=="undefined"&&SEA&&SEA.etro)?`<button class="subtab" data-et="ETRO" aria-pressed="${d==="ETRO"}">EFL Trophy</button>`:""}${DIV_ORDER.map(k=>`<button class="subtab" data-et="${k}" aria-pressed="${d===k}">${esc(LEAGUE.conf.names[k].replace("National League ","NL "))}</button>`).join("")}</div>`;
  if(d==="CUP")return `<div class="dateline"><h2>The FA Cup</h2><span>${SEA.year}</span></div>`+tabs+cupView();
  /* round 146: the Carabao Cup gets a screen of its own beside the FA Cup's. Falls back to the table if the
     career has no cup (an engine-45 save opened on this build), so a save left on this tab is never blank. */
  if(d==="ETRO"){ if(typeof SEA!=="undefined"&&SEA&&SEA.etro)return `<div class="dateline"><h2>The EFL Trophy</h2><span>${SEA.year}</span></div>`+tabs+etroView(); eplTab="CUP" }
  if(d==="LCUP"){ if(typeof SEA!=="undefined"&&SEA&&SEA.lcup)
      return `<div class="dateline"><h2>The Carabao Cup</h2><span>${SEA.year}</span></div>`+tabs+lcupView();
    eplTab="CUP"; }
  return `<div class="dateline"><h2>The table</h2><span>${SEA.year}</span></div>`+tabs+
    eplTable(d)+`<div class="note">Points, then goal difference, then goals scored.</div>`;
}
/* the FA Cup: where you stand and the road so far, the bracket from the
   quarter-finals (drawn round by round, so later slots wait for the draw),
   the latest round in full, earlier rounds your tie and the shocks */
function cupView(){
  const C=SEA.cup, my=S.myTeam; if(!C)return "";
  const tier=t=>DIVS[CONF[t]].tier, R=CUP_ROUNDS;
  const fate=cupFate(SEA,my);
  const enter=tier(my)<=2?"the third round":tier(my)<=4?"the first round":tier(my)===5?"the fourth qualifying round":"the third qualifying round";
  const inNext=C.draws[C.next]&&C.draws[C.next].some(p=>p.indexOf(my)>=0);
  let h=`<div class="note">${fate?`<b>${esc(fate==="Winners"?"FA Cup winners.":fate+".")}</b>`
    :inNext&&!C.played[C.next]?`<b>Still in it:</b> ${esc(R[C.next].name)} next.`
    :`You enter in ${enter}.`} Ties are midweek; level after ninety minutes, extra time and penalties. Semi-finals and the final at Wembley.</div>`;
  if(C.winner)h+=`<div class="note"><b>${esc(C.winner)}</b> win the FA Cup${C.finalist?", beating "+esc(C.finalist)+" in the final":""}.</div>`;
  const tieOf=(i,p)=>C.played[i]?C.played[i].find(x=>x.home===p[0]&&x.away===p[1]):null;
  // your road
  const road=[]; R.forEach((r,i)=>{ const p=C.draws[i]&&C.draws[i].find(p=>p.indexOf(my)>=0); if(!p)return;
    const g=tieOf(i,p), opp=p[0]===my?p[1]:p[0];
    road.push(`<div class="frow mine"><span class="sd">${esc(r.short)}</span><div class="fmain"><div class="fname">${p[0]===my?"vs":r.neutral?"v":"at"} ${TL(opp)}</div>
      <div class="fnote">${esc(LEAGUE.conf.names[CONF[opp]])}</div></div>
      <span class="fcfp">${g?(g.winner===my?"W ":"L ")+(p[0]===my?g.hp+"-"+g.ap:g.ap+"-"+g.hp)+(g.pens?" p":""):"to play"}</span></div>`) });
  if(road.length)h+=`<div class="grouphead">Your road</div>`+road.join("");
  // the bracket: quarter-finals on
  const qf=R.findIndex(r=>r.k==="qf");
  if(C.draws[qf]){
    const col=(i,n)=>{ const D=C.draws[i]||[], out=[];
      for(let k=0;k<n;k++){ const p=D[k]; const g=p?tieOf(i,p):null;
        out.push(g?bgame(g):p?bgame(null,{t:p[0]},{t:p[1]}):bgame(null)) }
      return `<div class="bcol"><div class="bhead">${esc(R[i].name.replace(/^./,c=>c.toUpperCase()))}</div><div class="bgames">${out.join("")}</div></div>` };
    h+=`<div class="grouphead">The last eight</div><div class="bracket">${col(qf,4)}${col(qf+1,2)}${col(qf+2,1)}</div>
      <div class="note">An open draw every round: the semi-final pairings aren't known until the quarter-finals are played.</div>`;
  }
  const row=(g,pair)=>{ const hm=g?g.home:pair[0], aw=g?g.away:pair[1], mine=hm===my||aw===my;
    const sc=g?`${g.hp}&ndash;${g.ap}${g.pens?" p":""}`:"v";
    const shock=g&&tier(g.winner)-tier(g.loser)>=2;
    return `<div class="frow ${mine?'mine':''}"><div class="fmain"><div class="fname">
      <span class="${g&&g.winner===hm?'cupw':''}">${TL(hm)}</span> <span class="cupsc">${sc}</span> <span class="${g&&g.winner===aw?'cupw':''}">${TL(aw)}</span></div>
      <div class="fnote">${esc(LEAGUE.conf.names[CONF[hm]])} v ${esc(LEAGUE.conf.names[CONF[aw]])}${shock?" &middot; <b>giant-killing</b>":""}</div></div></div>` };
  for(let i=Math.min(qf-1,R.length-1);i>=0;i--){
    const drawn=C.draws[i]; if(!drawn)continue;
    const played=C.played[i];
    const latest=i===C.next;
    let list=drawn.map(p=>row(tieOf(i,p),p));
    if(!latest){ list=drawn.map(p=>{ const g=tieOf(i,p);
        return (p.indexOf(my)>=0||(g&&tier(g.winner)-tier(g.loser)>=2))?row(g,p):"" }).filter(Boolean);
      if(!list.length)continue }
    h+=`<div class="grouphead">${esc(R[i].name.replace(/^./,c=>c.toUpperCase()))}${latest&&!played?" &middot; the draw":latest?"":" &middot; your tie and the shocks"}</div>`+list.join("");
  }
  return h;
}
function eplBracket(){
  SEA._seed(); const d=eplTab&&DIVS[eplTab]&&DIVS[eplTab].po?eplTab:(DIVS[CONF[S.myTeam]].po?CONF[S.myTeam]:"CH");
  const P=SEA.po[d], R=P.rounds, S2=P.seeds, six=S2.length===6, sd=t=>SEA.seeds[t];
  const box=(g,a,b)=>g?bgame(g):bgame(null,a?{t:a,s:sd(a)}:null,b?{t:b,s:sd(b)}:null);
  const col=(t,items)=>`<div class="bcol"><div class="bhead">${t}</div><div class="bgames">${items.join("")}</div></div>`;
  let h=`<div class="subtabs">${DIV_ORDER.filter(k=>DIVS[k].po).map(k=>`<button class="subtab" data-et="${k}" aria-pressed="${d===k}">${esc(LEAGUE.conf.names[k].replace("National League ","NL "))}</button>`).join("")}</div>`;
  h+=`<div class="grouphead">${esc(LEAGUE.conf.names[d])} play-offs</div>`;
  if(P.winner)h+=`<div class="note"><b>${esc(P.winner)}</b> win the play-off final and go up.</div>`;
  const cols=[];
  if(six)cols.push(col("Eliminators",[box(R.po1[0],S2[2],S2[5]),box(R.po1[1],S2[3],S2[4])]));
  cols.push(col("Semi-finals",R.po2.length?R.po2.map(g=>bgame(g)):six?[box(null,S2[0],null),box(null,S2[1],null)]:[box(null,S2[0],S2[3]),box(null,S2[1],S2[2])]));
  cols.push(col("Final",[R.po3[0]?bgame(R.po3[0]):bgame(null)]));
  h+=`<div class="bracket">${cols.join("")}</div>`;
  h+=`<div class="note">Going up: ${esc(P.up.join(", ")||"to be decided")}.${P.down.length?" Going down: "+esc(P.down.join(", "))+".":""}</div>`;
  return h;
}
/* a bracket game box (the basketball one's shape) */
/* the Carabao Cup: where you stand, your road, and the bracket from the quarter-finals. Mirrors cupView so the
   two domestic cups read the same way. The ties the player did not play are this competition's own dice, so a
   score is shown for every tie, not only theirs. */
function lcupView(){
  const C=SEA.lcup, my=S.myTeam; if(!C)return "";
  const R=LCUP_ROUNDS;
  const fate=lcupFate(SEA,my);
  const mineIn=i=>{ const D=C.draws[i]||[]; return D.find(p=>p.indexOf(my)>=0)||null };
  let first=-1; for(let i=0;i<R.length;i++)if(mineIn(i)){ first=i; break }
  const inNext=!!mineIn(C.next)&&!C.res[C.next];
  let h=`<div class="note">${fate?`<b>${esc(fate==="winners"?"Carabao Cup winners.":"Out in the "+fate+".")}</b>`
    :inNext?`<b>Still in it:</b> ${esc(R[C.next].name)} next.`
    :first>=0?`You enter in ${esc(R[first].name)}.`:lcupTier(my)<=4?`You come in at the ${esc(R[lcupWay(my)].name)}.`:`The Carabao Cup is for the top four divisions.`}</div>`;
  if(C.winner)h+=`<div class="note"><b>${esc(C.winner)}</b> win the Carabao Cup${C.finalist?", beating "+esc(C.finalist)+" in the final":""}.</div>`;
  const myPz=(C.prize&&C.prize[my])||0;                     // round 147: this cup's own prize money
  if(myPz>0)h+=`<div class="note">Your run has earned <b>${typeof money==="function"?money(myPz):"\u00a3"+myPz+"M"}</b>, which goes into your budget for the summer.</div>`;
  const tieOf=(i,p)=>{ const L=C.res[i]||[];
    return L.find(r=>(r.home===p[0]&&r.away===p[1])||(r.home===p[1]&&r.away===p[0]))||null };
  // your road
  const road=[];
  R.forEach((r,i)=>{ const p=mineIn(i); if(!p)return;
    const g=tieOf(i,p), opp=p[0]===my?p[1]:p[0];
    const sc=g?(g.home===my?g.hp+"-"+g.ap:g.ap+"-"+g.hp):null;
    const won=g&&g.winner?(g.winner===my):null;
    road.push(`<div class="frow mine"><span class="sd">${esc(r.short)}</span><div class="fmain"><div class="fname">${p[0]===my?"vs":r.neutral?"v":"at"} ${TL(opp)}</div>
      <div class="fnote">${esc((LEAGUE.conf.names[CONF[opp]])||"")}${g&&!g.played?" &middot; not your match":""}</div></div>
      <span class="fcfp">${g?((won===null?"":won?"W ":"L ")+sc+(g.pens?" p":"")):"to play"}</span></div>`) });
  if(road.length)h+=`<div class="grouphead">Your road</div>`+road.join("");
  /* round 147 (Muse, 10 Dec 2026: "no draw, no fixture, no round dates, no bracket"): the bracket used to start
     at the quarter-finals, so for the first eighteen weeks of every season there was no bracket to see at all, and
     a club knocked out before the last eight never saw one in its whole season. It now starts at the round the
     user enters and always draws the rounds AHEAD with their week numbers, so the road to Wembley is on the
     screen from day one whether or not a ball has been drawn. The last eight keep the full four-column treatment. */
  const qf=R.findIndex(r=>r.k==="qf");
  const col=(i,n,lab)=>{ const D=C.draws[i]||[], out=[];
    for(let k=0;k<n;k++){ const p=D[k]; const g=p?tieOf(i,p):null;
      out.push(g?bgame(g):p?bgame(null,{t:p[0]},{t:p[1]}):bgame(null)) }
    return `<div class="bcol"><div class="bhead">${esc(lab||R[i].short)}</div>${out.join("")}</div>` };
  if(C.draws[qf]){
    h+=`<div class="grouphead">The bracket</div><div class="bracket">`
      +col(qf,4)+col(qf+1,2)+col(qf+3,1)+`</div>`;
  } else {
    // before the last eight: your own road ahead, round by round, with the week each one is played
    const from=first>=0?first:0;
    // out already: stop at the round you went out in. still in: every round to Wembley.
    const to=fate?R.reduce((a,_,i)=>mineIn(i)?i:a,from):R.length-1;
    const ahead=[]; for(let i=from;i<=to;i++)ahead.push(i);
    if(ahead.length){
      h+=`<div class="grouphead">The road to Wembley</div><div class="bracket">`
        +ahead.map(i=>{ const p=mineIn(i), g=p?tieOf(i,p):null;
          const lab=esc(R[i].short)+" &middot; wk "+R[i].week;
          // YOUR tie, not the round's first one: col() takes draws[i][0], which is somebody else's
          const box=g?bgame(g):p?bgame(null,{t:p[0]},{t:p[1]}):bgame(null);
          return `<div class="bcol"><div class="bhead">${lab}</div>${box}</div>` }).join("")+`</div>`;
    }
  }
  // the latest round in full
  const last=(()=>{ for(let i=R.length-1;i>=0;i--)if(C.res[i]&&C.res[i].length)return i; return -1 })();
  if(last>=0){
    h+=`<div class="grouphead">${esc(R[last].name)}</div>`;
    /* round 147 (Grokbot's cup item 2, and Muse's "giant-killing storylines"): the FA Cup has flagged shocks
       since round 97 (`tier(winner)-tier(loser)>=2`) and the Carabao did not, so the one competition whose field
       is every professional club, the one where a fourth-tier side can draw a champion, said nothing when it
       happened. Same threshold and same words as the FA Cup, deliberately, so the two read alike. */
    const tierOf=t=>{ try{ return lcupTier(t) }catch(e){ return 0 } };
    const shockOf=r=>{ if(!r.winner)return false; const lo=r.winner===r.home?r.away:r.home;
      return tierOf(r.winner)-tierOf(lo)>=2 };
    const mineShock=(C.res[last]||[]).find(r=>r.winner===my&&shockOf(r));
    if(mineShock){ const lo=mineShock.winner===mineShock.home?mineShock.away:mineShock.home;
      h+=`<div class="note"><b>A giant-killing.</b> You knocked out ${esc(lo)}, ${tierOf(lo)===1?"of the top flight":"two divisions above you"}.</div>` }
    h+=(C.res[last]||[]).map(r=>{ const sh=shockOf(r);
      return `<div class="frow ${r.home===my||r.away===my?'mine':''}">
      <div class="fmain"><div class="fname"><span class="${r.winner===r.home?'cupw':''}">${TL(r.home)}</span> <span class="cupsc">${r.hp}-${r.ap}</span> <span class="${r.winner===r.away?'cupw':''}">${TL(r.away)}</span></div>
      <div class="fnote">${r.winner?esc(r.winner)+" through":"level"}${r.pens?" on penalties":""}${sh?" &middot; <b>giant-killing</b>":""}</div></div></div>` }).join("");
  }
  return h;
}
function bgame(g,top,bot){
  const slot=(t,s,pts,win)=>`<div class="bslot ${win?'bwin':''} ${t&&t===S.myTeam?'bmine':''}" style="--tc:${t?teamInk(t):'transparent'}">
    <span class="bseed">${s||""}</span><span class="bteam">${t?esc(t):'<span class="btbd">to be decided</span>'}</span><span class="bpts">${pts===undefined||pts===null?"":pts}</span></div>`;
  if(g)return `<div class="bgame">${slot(g.home,g.hseed,g.hp+(g.pens&&g.pens==="home"?"p":""),g.winner===g.home)}${slot(g.away,g.aseed,g.ap+(g.pens&&g.pens==="away"?"p":""),g.winner===g.away)}</div>`;
  return `<div class="bgame">${slot(top&&top.t,top&&top.s)}${slot(bot&&bot.t,bot&&bot.s)}</div>`;
}
function eplStakes(x){
  const {my,opp,wk,left}=x, out=[], d=CONF[my], T=SEA.table(d), pos=T.indexOf(my)+1, P=t=>SEA.pts(t);
  if(wk<10)return out;
  const R=DIVS[d];
  if(d==="PL"){
    if(pos<=2)out.push({p:90,tag:"TITLE RACE",l:`${pos===1?"Top of the table":"Second, "+(P(T[0])-P(my))+" behind "+esc(T[0])} with ${left} to play.`});
    else if(pos<=7)out.push({p:84,tag:"EUROPE",l:`${pos<=5?"In the Champions League places":"Chasing the top five"}: ${P(T[4])-P(my)>0?ptsW(P(T[4])-P(my))+" off fifth":"fifth or better"}.`});
    const gap=P(my)-P(T[17]);
    if(pos>=15)out.push({p:92,tag:pos>=18?"IN THE DROP ZONE":"RELEGATION SCRAP",l:pos>=18?`${ptsW(P(T[16])-P(my))} from safety with ${left} to play.`:`${gap} point${gap===1?"":"s"} above the drop.`});
  } else {
    const pe=R.po[1], six=R.po[1]-R.po[0]===5;
    const ord=n=>n+(n%10===1&&n%100!==11?"st":n%10===2&&n%100!==12?"nd":n%10===3&&n%100!==13?"rd":"th");   // the places by number (Grokbot)
    if(pos<=R.up)out.push({p:90,tag:"PROMOTION",l:`${ord(pos)}: in the automatic places (top ${R.up}) with ${left} to play.`});
    else if(pos<=pe)out.push({p:86,tag:"PLAY-OFFS",l:`${ord(pos)}: in the play-off places (${ord(R.po[0])} to ${ord(pe)}). ${six&&pos<R.po[0]+2?"Straight to the semi-finals if it stays that way.":six?"An eliminator first.":"A semi-final if it stays that way."}`});
    else if(pos<=pe+4)out.push({p:80,tag:"PLAY-OFF RACE",l:`${ptsW(P(T[pe-1])-P(my))} off the play-offs.`});
    if(R.down&&pos>=24-R.down-2)out.push({p:92,tag:pos>24-R.down?"IN THE DROP ZONE":"RELEGATION SCRAP",l:pos>24-R.down?`${ptsW(P(T[23-R.down])-P(my))} from safety.`:`${ptsW(P(my)-P(T[24-R.down]))} above the drop.`});
  }
  if(CONF[opp]===d&&Math.abs(T.indexOf(opp)+1-pos)<=2)out.push({p:82,tag:"SIX-POINTER",l:`${esc(opp)} are right beside you in the table. Three points for you, none for them.`});
  return out;
}
LEAGUE.ui={
  rankingTab:"Table",
  tableTab:"Table",
  /* round 145: Europe gets a tab of its own on the Table screen. The hook keeps core free of soccer-specific
     code and keeps this out of nextUpHTML, which the rivalries work owns. `on` hides the tab in a career with
     no European football, so an older save shows exactly what it showed before. */
  /* round 146 Build 2: a getter, so the tab names the competition the career is actually in at render time.
     Seen on a phone shot: the tab and its heading both said EUROPE in a Conference League career. */
  extraTab:{ key:"euro", get label(){ return (typeof euroNameNow==="function")?euroNameNow():"Europe" },
    on:()=>!!(typeof SEA!=="undefined"&&SEA&&SEA.euro),
    html:()=>euroView() },                     // round 137: Table is soccer's word; core says Standings
  rankingView:eplRankingView,
  projectedField(){return []},
  postseasonView(){return SEA.phase!=="week"?eplBracket():null},
  afterAdvance(ph){},
  subtab(b){ if(b.dataset.et){eplTab=b.dataset.et;return true} return false },
  stakes:eplStakes,
  clinchTag:t=>"",
  standingsQualify:0,
  // the zones on the standings too (Ian: "not clear who is in the relegation zone"), and goal difference
  standingsZone:(d,pos)=>zoneOf(d,pos),
  standingsCols:[{label:"GD",val:t=>{ const G=SEA.gfga(t), x=G[0]-G[1]; return (x>0?"+":x<0?"&minus;":"")+Math.abs(x) }}]
};

/* round 147 (Muse, 10 December 2026). She played a new Barnsley career on the released build and reported
   that "the cups cannot be found anywhere in the game: no draw, no fixture, no round dates, no bracket",
   scoring soccer 6/10, the lowest in the suite, on a build that HAD all five competitions in it. Instinct,
   playing Aston Villa on the same build, found them and scored it 8/10. The difference was not the club's
   tier: the hub's schedule is the league's own fixtures, lcupOpen pushes the user's tie only from afterWeek,
   and the cup tabs live on another view, so at season start nothing on the hub said a cup existed at all.
   This panel is the answer and it is deliberately the FIRST thing under the next match: every competition
   the club is in, the round it plays next, the WEEK that round falls on, and the opponent once drawn. Each
   row opens that competition. Soccer only: core reaches it through a typeof hook, so the other six games'
   markup is untouched, which is an assertion the goldens check. */
function cupsAheadHTML(){
  if(typeof SEA==="undefined"||!SEA||typeof S==="undefined"||!S||!S.myTeam)return "";
  const my=S.myTeam, step=SEA.step||0, out=[];
  const row=(lab,go,mid,right)=>`<div class="frow cuprow">${GO("cup:"+go,
    `<div class="fmain"><div class="fname">${esc(lab)}</div><div class="fnote">${mid}</div></div>`,"Open the "+lab)}<span class="fcfp">${right}</span></div>`;
  const mineIn=(C,i)=>{ const D=(C.draws&&C.draws[i])||[]; return D.find(x=>x.indexOf(my)>=0)||null };
  const dom=(C,R,playedKey,ents,fateFn,lab,tab)=>{
    if(!C||!R)return;
    let fate=null; try{ if(typeof fateFn==="function")fate=fateFn(SEA,my) }catch(e){}
    if(C.winner===my){ out.push(row(lab,tab,"you won it this season","won")); return }
    if(fate&&fate!=="winners"){ out.push(row(lab,tab,/^(out in|runners)/i.test(fate)?esc(fate.charAt(0).toLowerCase()+fate.slice(1)):"out in the "+esc(fate),"out")); return }
    for(let i=0;i<R.length;i++){                      // a tie you have been drawn in and not yet settled
      const pr=mineIn(C,i); if(!pr)continue;
      const L=(C[playedKey]&&C[playedKey][i])||null;
      const g=L?L.find(x=>(x.home===pr[0]&&x.away===pr[1])||(x.home===pr[1]&&x.away===pr[0])):null;
      if(g&&g.winner)continue;                        // settled: look at the round after it
      const opp=pr[0]===my?pr[1]:pr[0];
      out.push(row(lab,tab,esc(R[i].name)+" &middot; week "+R[i].week,
        (R[i].neutral?"v ":pr[0]===my?"vs ":"at ")+esc(opp))); return;
    }
    for(let i=0;i<R.length;i++){                      // not drawn yet: say which round you enter, and when
      let E=null; try{ E=ents(R[i].k) }catch(e){ E=null }
      if(E&&E.indexOf(my)>=0&&R[i].week>=step){
        out.push(row(lab,tab,esc(R[i].name)+" &middot; week "+R[i].week,"draw to come")); return }
    }
  };
  if(typeof CUP_ROUNDS!=="undefined")dom(SEA.cup,CUP_ROUNDS,"played",k=>cupEntrants(k),
    typeof cupFate==="function"?cupFate:null,"FA Cup","CUP");
  if(typeof LCUP_ROUNDS!=="undefined")dom(SEA.lcup,LCUP_ROUNDS,"res",k=>lcupEntrants(k,U),
    typeof lcupFate==="function"?lcupFate:null,"Carabao Cup","LCUP");
  if(SEA.etro&&SEA.etro.tab[my])dom(SEA.etro,ETRO_ROUNDS,"res",()=>[],etroFate,"EFL Trophy","ETRO");
  const E=SEA.euro;                                   // Europe: the user's own ties are real fixtures, so read them
  /* round 155 (Instinct: a Championship club shown a Champions League panel). The gate was that the SEASON has a
     European competition, not that THIS CLUB is in it, and SEA.euro.comp is set for every career. Measured on
     Birmingham City, a tier 2 club: SEA.euro is {"comp":"ucl"} while the club has 0 European ties in SEA.sched
     and is not one of the 36 in SEA.euro.clubs, and it was shown a Champions League row saying "the draw is to
     come". Gate on the club, through that 36-club field where the save has it, else on having a tie at all. */
  const inEuro=!!E&&(E.clubs?E.clubs.indexOf(my)>=0
    :(SEA.sched||[]).some(g=>g.euro!==undefined&&(g.home===my||g.away===my)));
  if(E&&E.comp&&inEuro){
    const nm=(typeof EURO2_COMPS!=="undefined"&&EURO2_COMPS[E.comp]&&(EURO2_COMPS[E.comp].l||EURO2_COMPS[E.comp].short))||"Europe";
    let fate=null; try{ if(typeof euroFate==="function")fate=euroFate(SEA,my) }catch(e){}
    const nx=(SEA.sched||[]).filter(g=>g.euro!==undefined&&g.week>=step&&(g.home===my||g.away===my))
      .sort((a,b)=>a.week-b.week)[0];
    const euPlayed=(SEA.sched||[]).filter(g=>g.euro!==undefined&&g.week<step&&(g.home===my||g.away===my)).length;
    if(nx)out.push(row(nm,"stand:euro",(nx.title?esc(nx.title):"European night")+" &middot; week "+nx.week,
      (nx.home===my?"vs ":"at ")+esc(nx.home===my?nx.away:nx.home)));
    /* round 147, corrected the morning after the phone shots. euroFate is an END-OF-SEASON verdict and it
       returns WHOLE SENTENCES ("Out in the league phase", "Out in the quarter-finals", "Winners"), or null
       while a club is still alive. Three faults came of my reading it as a round name: the row said "out in
       the Out in the league phase"; it said so AT STEP 0, because a club in the pool and not yet drawn into
       the knockout gets that same verdict; and the winners branch could never run, since it compared against
       lowercase "winners" while euroFate returns "Winners", so a club that had just won the Champions League
       would have been told it went out in the Winners. Trust the verdict only once a tie has been PLAYED. */
    else if(E.winner===my||/^winners$/i.test(fate||""))out.push(row(nm,"stand:euro","you won it this season","won"));
    else if(euPlayed&&fate)out.push(row(nm,"stand:euro",esc(fate),/^out\b/i.test(fate)?"out":""));
    else out.push(row(nm,"stand:euro",euPlayed?"still in it":"the draw is to come","")); }
  /* round 147: what the cup run has earned, which before tonight was nowhere in the game. It is real money:
     it sits in u.kitty and the summer window spends it (27_transfers.js tKitty). */
  const pz=(typeof cupPrizeOf==="function")?cupPrizeOf(SEA,my):0;
  if(pz>0)out.push(`<div class="frow cuprow"><div class="fmain"><div class="fname">Cup run income</div>
    <div class="fnote">it goes into your budget for the summer</div></div><span class="fcfp">${typeof money==="function"?money(pz):"\u00a3"+pz+"M"}</span></div>`);
  if(!out.length)return "";
  return `<div class="grouphead">Cups and Europe</div>${out.join("")}`;
}
