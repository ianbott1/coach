/* Football's box score (round 73, core 96_moments): the scoring summary, in the drive chart's words, and each side's
   drives by how they ended. Every point is a drive's own. */
function sportBox(g){
  const D=g.drives||[]; let R=[]; try{ R=driveScript(g,D) }catch(e){ R=[] }
  const side=h=>D.filter(d=>d.home===h), cnt=(h,k)=>side(h).filter(d=>k.indexOf(d.kind)>=0).length;
  /* round 154: a safety's two points go to the side WITHOUT the ball (fbOTPlay keeps them on `saf`, not on
     `pts`), so each side's total is its own drives' points plus the safeties its defense scored. */
  const pf=h=>side(h).reduce((t,d)=>t+(d.pts||0),0)+side(!h).reduce((t,d)=>t+(d.saf||0),0);
  const rows=[["Points",pf(false),pf(true)],
    ["Drives",side(false).filter(d=>d.kind!=="ONSIDE").length,side(true).filter(d=>d.kind!=="ONSIDE").length],
    ["Touchdowns",cnt(false,["TD"]),cnt(true,["TD"])],["Field goals",`${cnt(false,["FG"])} of ${cnt(false,["FG","MISS"])}`,`${cnt(true,["FG"])} of ${cnt(true,["FG","MISS"])}`],
    ["Turnovers",cnt(false,["INT","FUM"]),cnt(true,["INT","FUM"])],["Punts",cnt(false,["PUNT"]),cnt(true,["PUNT"])],["Stopped on downs",cnt(false,["DOWNS"]),cnt(true,["DOWNS"])]];
  /* round 154: the overtime's own scores. A safety is credited to the side that scored it, not the side that was
     tackled; a two-point try alone (college, from the third overtime) says what it was. */
  const word=d=>d.kind==="SAF"?"safety":d.kind==="TWO"?"two-point conversion":d.kind==="FG"?"field goal":"touchdown";
  const list=D.map((d,i)=>[d,i]).filter(([d])=>d.pts>0||d.saf>0).map(([d,i])=>({c:[d.q>=5||d.ot?"OT":"Q"+d.q,
    esc(tAb((d.saf?!d.home:d.home)?g.home:g.away)),
    esc(d.kind==="SAF"||d.kind==="TWO"?word(d):(R[i]&&R[i].text||word(d)))+(d.kind==="TD"&&d.pts!==7?` <span style="color:var(--muted)">(${d.pts===8?"two-point try good":d.pts===6?(d.two===false||/two-point|went for two/.test(d.note||"")?"two-point try failed":/extra point/.test(d.note||"")?"extra point missed":"no extra point"):d.pts+" pts"})</span>`:""),`${d.a}&ndash;${d.h}`]}));
  return boxTeams(g,rows,false)+(list.length?`<div class="boxhead">Scoring</div>`+statTable(["","","",""],list,3):"");
}

/* round 74: each side's passer, runner, receivers (and the receivers the roster doesn't carry, the tight ends and backs:
   the rest of the catches and yards; review round: named for who they are, not a row that reads like a missing man) and the defenders who made a play */
function sportBoxPlayers(g,BL){
  return ["away","home"].map(sd=>{ const R=BL[sd], nm=x=>boxNm(g[sd],x.n), q=R.find(x=>x.pos==="QB"), out=[];
    if(ENGINE_V>=44)fbBoxOff44(R,nm,out); else {
    if(q)out.push({c:[nm(q)+' <span style="color:var(--muted)">passing</span>',`${q.s.cmp}/${q.s.att}`,q.s.pyd,q.s.ptd,q.s.int].map(String)});
    if(q&&(q.s.car||q.s.rtd))out.push({c:[nm(q)+' <span style="color:var(--muted)">rushing</span>',`${q.s.car} car`,q.s.ryd,q.s.rtd,""].map(String)});   // engine 26: his runs
    R.filter(x=>x.pos==="RB"&&(x.s.car||x.s.rtd)).forEach(x=>out.push({c:[nm(x)+' <span style="color:var(--muted)">rushing</span>',`${x.s.car} car`,x.s.ryd,x.s.rtd,""].map(String)}));
    const rc=R.filter(x=>(x.pos==="WR"||x.pos==="WR2")&&(x.s.rec||x.s.ctd));
    rc.forEach(x=>out.push({c:[nm(x)+' <span style="color:var(--muted)">receiving</span>',`${x.s.rec} rec`,x.s.cyd,x.s.ctd,""].map(String)}));
    if(q){ const r=q.s.cmp-rc.reduce((t,x)=>t+x.s.rec,0), y=q.s.pyd-rc.reduce((t,x)=>t+x.s.cyd,0); if(r>0)out.push({c:['<span style="color:var(--muted)">Tight ends and backs</span>',`${r} rec`,String(y),"",""]}) } }
    /* round 114 (Ian: defensive stats): every defender who did something, his tackles, sacks, tackles for a loss,
       passes defended and picks, most tackles first (the leading tacklers alone were listed before) */
    const DEF={EDGE:1,DT:1,LB:1,CB:1,S:1}, n0=v=>v||0, dl=R.filter(x=>DEF[x.pos]&&(n0(x.s.tkl)+n0(x.s.sck)+n0(x.s.tfl)+n0(x.s.pd)+n0(x.s.ints))>0)
      .sort((a,b)=>n0(b.s.tkl)-n0(a.s.tkl)||n0(b.s.sck)-n0(a.s.sck)||n0(b.s.ints)-n0(a.s.ints));
    const drows=dl.map(x=>({c:[nm(x)+` <span style="color:var(--muted)">${esc(x.pos)}</span>`,n0(x.s.tkl),x.s.mt==null?"":n0(x.s.mt),n0(x.s.sck),x.s.tfl==null?"":n0(x.s.tfl),x.s.pd==null?"":n0(x.s.pd),x.s.ints==null?"":n0(x.s.ints)].map(String)}));
    return boxSide(g,sd,["","","Yds","TD","INT"],out)+(drows.length?`<div class="boxhead boxsub">${esc(g[sd])} defense</div>`+statTable(["","Tkl","Missed","Sck","TFL","PD","INT"],drows,1):"") }).join("");
}
/* round 136 (engine 44): every man who threw, ran or caught has his own line (a backup who came in his own; the back's
   catches his): no bucket, every catch is a named man's */
function fbBoxOff44(R,nm,out){ const sub=t=>` <span style="color:var(--muted)">${t}</span>`, z=v=>v||0, Q=R.filter(x=>x.pos==="QB"&&(z(x.s.att)||z(x.s.car))), q0=R.find(x=>x.pos==="QB");
  (Q.length?Q:q0?[q0]:[]).forEach(q=>{ if(z(q.s.att)||!Q.length)out.push({c:[nm(q)+sub("passing"),`${z(q.s.cmp)}/${z(q.s.att)}`,z(q.s.pyd),z(q.s.ptd),z(q.s.int)].map(String)}) });
  Q.concat(R.filter(x=>x.pos==="RB")).filter(x=>z(x.s.car)||z(x.s.rtd)).forEach(x=>out.push({c:[nm(x)+sub("rushing"),`${z(x.s.car)} car`,z(x.s.ryd),z(x.s.rtd),""].map(String)}));
  R.filter(x=>(x.pos==="WR"||x.pos==="WR2"||x.pos==="RB")&&(z(x.s.rec)||z(x.s.ctd))).sort((a,b)=>z(b.s.cyd)-z(a.s.cyd)).forEach(x=>out.push({c:[nm(x)+sub("receiving"),`${z(x.s.rec)} rec`,z(x.s.cyd),z(x.s.ctd),""].map(String)})) }

/* round 151 (Ian: "In top performers on the game page, it shows my quarterback in a game even when he had a weak
   performance. Probably this should show the top quarterback, top running back, top wide receiver, and defensive
   player combined from both teams"). The old selection took the best TWO of EACH SIDE on its own, so your man was
   there for leading his own club however the other side's played, which is exactly what Ian saw. Best at each role
   across both sides instead. That is also the sounder comparison, not just the one asked for: statProd is a total
   and is not comparable ACROSS positions (the note at 93_morale.js:689), and this only ever ranks a man against
   men of his own role. Core keeps its own two-a-side selection for the other six sports; this is football only.
   `gs` is passed in so the score is the page's own, not a second definition of it. */
function sportTopPerformers(g,BL,gs){
  const ROLE=[p=>p==="QB", p=>p==="RB", p=>p==="WR"||p==="WR2",
              p=>p==="EDGE"||p==="DT"||p==="LB"||p==="CB"||p==="S"];
  const all=[];
  ["away","home"].forEach(sd=>(BL[sd]||[]).forEach(r=>{ if(r)all.push({sd:sd,r:r,v:gs(r)}) }));
  const out=[];
  ROLE.forEach(is=>{ let best=null;
    all.forEach(x=>{ if(!is(String(x.r.pos)))return; if(!(x.v>0))return; if(!best||x.v>best.v)best=x });
    if(best)out.push(best) });
  return out;
}
