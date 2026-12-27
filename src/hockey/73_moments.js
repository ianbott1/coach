/* Hockey's big moments (round 73, core 96_moments): a hat-trick (the hats come down), the overtime winner, a shootout
   won. From the game's own events: the scorers the run of play and the box score name. */
function sportMoments(g,my,meHome){
  const out=[], side=meHome?"home":"away", D=g.drives||[];
  const goals=[]; D.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==="goal")goals.push(e) }));
  const by={}; goals.filter(e=>e.side===side).forEach(e=>{ const N=hkGoalNames(my,e), n=N.n; if(N.depth||!n||n==="a forward")return; (by[n]=by[n]||[]).push(e.m) });   // (the fourth line is nobody's hat-trick)
  Object.keys(by).filter(n=>by[n].length>=3).forEach(n=>{ const m=by[n];
    out.push({k:"hattrick", h:m.length===3?"Hat-trick":m.length===4?"Four goals":m.length+" goals", who:n,
      l:`${esc(n)} scored ${m.length===3?"three":m.length===4?"four":m.length}${m.length===3?", and the hats came down":""}: ${m.map(x=>x+"'").join(", ")}.`}) });
  const last=D[D.length-1];
  if(g.winner===my&&last&&last.seg>=SEGS){
    const e=(last.ev||[]).filter(x=>x.k==="goal").slice(-1)[0];
    if(!last.so&&e&&e.side===side){ const N=hkGoalNames(my,e), n=N.n;   /* the recap above has said who and when: this says how */
      out.push({k:"ot", h:"Overtime winner", who:n, l:N.a?`${esc(N.a)}${N.a2?" and "+esc(N.a2):""} set it up for ${esc(n)}.`:`${esc(n)} did it alone.`}) }
    else if(last.so)out.push({k:"so", h:"Shootout win", l:`Two points for you, and one for ${esc(g.home===my?g.away:g.home)}.`}) }
  return out;
}
/* how a game that went past sixty minutes was won, in one sentence with the score in it: the recap's first (core 96_moments, gameStory) */
function sportStoryLead(g,W,L,sc){
  const D=g.drives||[], last=D[D.length-1]; if(!last||last.seg<SEGS)return null;
  if(last.so){ const n=Math.min(g.hp,g.ap); return {s:`Level at ${n}&ndash;${n} after overtime, ${esc(W)} took the shootout to win ${sc}${compPhrase(g)}.`} }
  const e=(last.ev||[]).filter(x=>x.k==="goal").slice(-1)[0]; if(!e||g[e.side]!==W)return null;
  const N=hkGoalNames(W,e), n=N.n; if(N.depth||!n||n==="a forward")return null;
  const m=e.m-60; return {who:n, s:`${esc(n.split(" ").slice(-1)[0])} won it for ${esc(W)} ${sc}, ${m>=1?m+" minute"+(m===1?"":"s"):"seconds"} into overtime${compPhrase(g)}.`} }
